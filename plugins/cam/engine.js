'use strict';
const CamEngine=(()=>{
  const eps=1e-7, maxMoves=200000;
  const frames={x:0,y:0,angle:0,flipX:false,flipY:false,minX:0,minY:0,width:300,height:300,safeZ:5,maxZ:30};
  const machineKeys=['minX','minY','width','height','safeZ','maxZ'];
  const palette=['#e35454','#dd852b','#b99b16','#389858','#297fc4','#9857c3','#278e99','#b95586'];
  const presets=[
    ['flat-2','flat',2,.5,6],['flat-3175','flat',3.175,1,10],['flat-6','flat',6,1.5,15],
    ['ball-2','ball',2,.4,5],['ball-3175','ball',3.175,.5,8],
    ['v-30','vee',.1,.2,2],['v-60','vee',.2,.2,2],
    ['drill-15','drill',1.5,1,5],['drill-2','drill',2,1,8],['drill-3','drill',3,1.5,10]
  ].map(([id,shape,diameter,maxStep,maxDepth])=>({id,shape,diameter,maxStep,maxDepth}));
  const operation=(kind,layer)=>({name:'',face:'',layer,kind,tool:'flat-3175',side:'center',depth:1,step:.5,stepover:45,
    feed:300,plunge:80,spindle:10000,reverse:false,allowance:0,finish:false,peck:1,tabs:0,tabWidth:4,tabHeight:.5,
    passes:1,power:20,maxPower:1000,dynamic:true,spacing:.2,kerf:0});
  const environments={
    milling:{operations:['profile','pocket','drill'],posts:['grbl','planet'],boards:{grbl:'Arduino Uno',planet:'Mk3'},plan:planMilling},
    laser:{operations:['cut','engrave','fill'],posts:['diode','k40-code','k40'],boards:{diode:'Arduino Uno'},plan:planLaser}
  };
  const defaults=()=>({version:1,environment:'milling',posts:{milling:'grbl',laser:'diode'},
    programName:'Velocivector',operations:[],tools:[],faces:{},recipes:[],
    machine:{},machines:[],activeMachines:{},splitFace:true,splitTool:true});
  const number=(v,min,max,key)=>{
    if(!Number.isFinite(v)||v<min||v>max) throw Error(key);
    return v;
  };
  const integer=(v,min,max,key)=>{
    if(!Number.isInteger(v)) throw Error(key);
    return number(v,min,max,key);
  };
  const same=(a,b,tol=eps)=>Math.hypot(a[0]-b[0],a[1]-b[1])<=tol;
  const pairs=p=>p.slice(1).map((b,i)=>[p[i],b]);
  const cross=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
  const pointDistance=(p,a,b)=>{
    const x=b[0]-a[0],y=b[1]-a[1], length=x*x+y*y;
    const t=length?Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/length)):0;
    return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y);
  };
  function edgeDistance(a,b,c,d) {
    if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0) return 0;
    return Math.min(pointDistance(a,c,d),pointDistance(b,c,d),pointDistance(c,a,b),pointDistance(d,a,b));
  }
  function transform(frame,inverse=false) {
    const angle=number(frame.angle,-360,360,'badFrame')*Math.PI/180;
    const cos=Math.cos(angle),sin=Math.sin(angle),x=number(frame.x,-1e6,1e6,'badFrame'),y=number(frame.y,-1e6,1e6,'badFrame');
    const sx=frame.flipX?-1:1,sy=frame.flipY?-1:1;
    if(inverse) return ([a,b])=>[x+a*sx*cos-b*sy*sin,y+a*sx*sin+b*sy*cos];
    return ([u,v])=>{const a=u-x,b=v-y;return [(a*cos+b*sin)*sx,(-a*sin+b*cos)*sy];};
  }
  const frameFor=(state,face)=>({...frames,...(Object.hasOwn(state.faces,face)?state.faces[face]:null),
    ...state.stockFrames?.[face],...state.machine?.[state.environment]});
  function traces(entities,geometry,mm) {
    return entities.flatMap(entity=>{
      if(entity.type==='point') return [];
      const parts=geometry.parts(entity);
      const items=entity.type==='poly'||entity.type==='path'||entity.type==='spline'&&entity.constructionParts
        ?parts.map((part,i)=>geometry.constructionAt(entity,i)?null:part).filter(Boolean)
        :entity.construction?[]:[entity];
      return items.map(part=>geometry.trace(part,Math.max(1,mm*80)).map(p=>p.map(v=>v*mm)))
        .map(points=>points.filter((p,i)=>!i||!same(p,points[i-1]))).filter(points=>points.length>1);
    });
  }
  function contours(paths) {
    const ends=new Map(), used=new Set();
    const key=p=>p.map(x=>Math.round(x*100000)).join(',');
    for(const [i,path] of paths.entries()) if(!same(path[0],path.at(-1))) for(const [end,p] of [[0,path[0]],[1,path.at(-1)]]) {
      const id=key(p);
      if(!ends.has(id)) ends.set(id,[]);
      ends.get(id).push([i,end]);
    }
    return paths.flatMap((path,i)=>{
      if(used.has(i)) return [];
      used.add(i);
      const points=path.slice();
      for(const prepend of [false,true]) {
        while(!same(points[0],points.at(-1))) {
          const node=ends.get(key(prepend?points[0]:points.at(-1)));
          if(node?.length!==2) break;
          const next=node.find(([index])=>!used.has(index));
          if(!next) break;
          const [index,end]=next, source=paths[index];
          used.add(index);
          if(prepend) points.unshift(...(end?source.slice(0,-1):source.slice(1).reverse()));
          else points.push(...(end?source.slice(0,-1).reverse():source.slice(1)));
        }
      }
      if(same(points[0],points.at(-1))) points[points.length-1]=points[0];
      return [points];
    });
  }
  const closed=p=>p.length>=4&&same(p[0],p.at(-1));
  function crossings(edges,y) {
    return edges.filter(([[,a],[,b]])=>(a>y)!==(b>y))
      .map(([[a,b],[c,d]])=>a+(y-b)*(c-a)/(d-b)).sort((a,b)=>a-b);
  }
  const inside=(edges,p)=>crossings(edges,p[1]).filter(x=>x>p[0]).length%2===1;
  function checkRing(path) {
    if(!closed(path)||path.length>2500) throw Error('closedRequired');
    const edges=pairs(path);
    for(let i=0;i<edges.length;i++) for(let j=i+2;j<edges.length;j++)
      if((i||j!==edges.length-1)&&edgeDistance(...edges[i],...edges[j])<=eps) throw Error('complexContour');
    return edges;
  }
  function offset(path,amount,side,geometry) {
    if(!amount||side==='center') return path;
    const edges=checkRing(path);
    const result=geometry.offset({type:'poly',p:path.slice(0,-1),closed:true},amount,side);
    if(!result?.closed) throw Error('badOffset');
    const route=[...result.p,result.p[0]];
    const candidate=checkRing(route);
    if(result.p.some(p=>inside(edges,p)!==(side==='inside'))||
      candidate.some(edge=>edges.some(original=>edgeDistance(...edge,...original)<amount-1e-5)))
      throw Error('badOffset');
    return route;
  }
  function capsuleRange([a,b],y,r) {
    const x=[];
    for(const p of [a,b]) {
      const dy=Math.abs(y-p[1]);
      if(dy<=r) {const dx=Math.sqrt(r*r-dy*dy);x.push(p[0]-dx,p[0]+dx);}
    }
    const dx=b[0]-a[0],dy=b[1]-a[1],length=Math.hypot(dx,dy);
    if(length>eps) {
      const nx=-dy*r/length,ny=dx*r/length;
      const quad=[[a[0]+nx,a[1]+ny],[b[0]+nx,b[1]+ny],[b[0]-nx,b[1]-ny],[a[0]-nx,a[1]-ny]];
      for(const [[u,v],[w,z]] of pairs([...quad,quad[0]])) {
        if(y>=Math.min(v,z)&&y<=Math.max(v,z)) {
          if(v===z) x.push(u,w);else x.push(u+(w-u)*(y-v)/(z-v));
        }
      }
    }
    return x.length?[Math.min(...x),Math.max(...x)]:null;
  }
  function raster(paths,pitch,radius) {
    const edges=paths.flatMap(checkRing);
    if(edges.length>5000) throw Error('tooLarge');
    for(let i=0;i<edges.length;i++) for(let j=i+1;j<edges.length;j++) {
      const [a,b]=edges[i],[c,d]=edges[j];
      if(cross(a,b,c)*cross(a,b,d)<0&&cross(c,d,a)*cross(c,d,b)<0) throw Error('complexContour');
    }
    const all=paths.flat();
    const lo=Math.min(...all.map(p=>p[1]))+radius,hi=Math.max(...all.map(p=>p[1]))-radius;
    if(hi-lo<=eps) throw Error('emptyPath');
    const rows=Math.max(1,Math.ceil((hi-lo)/pitch));
    if(rows*edges.length>4000000) throw Error('tooLarge');
    const routes=[];
    for(let row=0;row<rows;row++) {
      const y=lo+(row+.5)*(hi-lo)/rows, xs=crossings(edges,y);
      const blocked=radius?edges.map(edge=>capsuleRange(edge,y,radius)).filter(Boolean).sort((a,b)=>a[0]-b[0]):[];
      const runs=[];
      for(let i=0;i<xs.length-1;i+=2) {
        let begin=xs[i];const end=xs[i+1];
        for(const [a,b] of blocked) {
          if(b<=begin) continue;
          if(a>=end) break;
          if(a>begin+eps) runs.push([[begin,y],[a,y]]);
          begin=Math.max(begin,b);
        }
        if(end>begin+eps) runs.push([[begin,y],[end,y]]);
      }
      if(row%2) routes.push(...runs.reverse().map(run=>run.reverse()));
      else routes.push(...runs);
    }
    return routes;
  }
  function depthPasses(depth,step) {
    depth=number(depth,.001,1000,'badDepth');
    step=number(step,.001,1000,'badDepth');
    const count=Math.ceil(depth/step-1e-9);
    if(count>500) throw Error('tooLarge');
    return Array.from({length:count},(_,i)=>Math.min(depth,(i+1)*step));
  }
  function toolLabel(tool,t) {
    const angle=tool.shape==='vee'&&/^v-\d+$/.test(tool.id)?' '+tool.id.slice(2)+'°':'';
    return tool.name||t(tool.shape==='drill'?'drillBit':tool.shape)+angle+' Ø'+tool.diameter;
  }
  function planMilling(op,frame,tool,drawing,geometry,mm,postId) {
    return plan(op,frame,tool,drawing,geometry,mm,postId,true);
  }
  function planLaser(op,frame,tool,drawing,geometry,mm,postId) {
    return plan(op,frame,tool,drawing,geometry,mm,postId,false);
  }
  function plan(op,frame,tool,drawing,geometry,mm,postId,milling) {
    let entities;
    if(milling&&Array.isArray(op.entityIds)) {
      const ids=new Set(op.entityIds);
      entities=drawing.entities.filter(e=>ids.has(e.id));
      if(!ids.size) throw Error('selectTraces');
      if(entities.length!==ids.size) throw Error('missingTraces');
    } else {
      entities=drawing.entities.filter(e=>e.layer===op.layer);
      if(!entities.length) throw Error('emptyLayer');
    }
    const machine=transform(frame);
    const minX=number(frame.minX,-10000,10000,'badFrame'),minY=number(frame.minY,-10000,10000,'badFrame');
    const maxX=minX+number(frame.width,.1,10000,'badFrame'),maxY=minY+number(frame.height,.1,10000,'badFrame');
    const feed=number(op.feed,1,100000,'badFeed');
    let paths, finishing=[], depths, finishDepths=[], safeZ, plunge, spindle, surfaceZ=0, tabCount=0, tabHeight=0, tabWidth=0;
    let passes=1,power=0;
    if(milling) {
      if(!tool||!['flat','radius','ball','rounded','vee','chamfer','custom','drill'].includes(tool.shape)||op.kind==='drill'&&tool.shape!=='drill'||
        op.kind!=='drill'&&tool.shape==='drill'||op.kind==='pocket'&&tool.shape!=='flat'||
        op.kind==='profile'&&op.side!=='center'&&tool.shape!=='flat') throw Error('badTool');
      const radius=number(tool.diameter,.01,200,'badTool')/2;
      const depth=number(op.depth,.001,number(tool.maxDepth,.001,1000,'badDepth'),'badDepth');
      const step=number(op.step,.001,number(tool.maxStep,.001,1000,'badDepth'),'badDepth');
      depths=depthPasses(depth,op.kind==='drill'?Math.min(step,number(op.peck,.001,1000,'badDepth')):step);
      surfaceZ=number(frame.surfaceZ??0,0,1000,'badFrame');
      if(surfaceZ&&depth>surfaceZ+eps) throw Error('badDepth');
      safeZ=number(frame.safeZ+surfaceZ,surfaceZ+.1,number(frame.maxZ,.1,1000,'badFrame'),'badFrame');
      plunge=number(op.plunge,1,100000,'badFeed');
      const vc=op.cutSpeed, rpm=tool.speedMode==='cut'&&vc!==undefined?1000*vc/(Math.PI*tool.diameter):op.spindle;
      spindle=number(rpm,1,100000,'badFeed');
      if(op.kind==='drill') paths=entities.filter(e=>!e.construction&&(e.type==='point'||e.type==='circle'))
        .map(e=>[e.type==='point'?e.p[0]:e.c]).map(path=>path.map(p=>machine(p.map(v=>v*mm))));
      else {
        const runs=contours(traces(entities,geometry,mm)).map(path=>path.map(machine));
        const extra=number(op.allowance,0,100,'badOffset');
        if(op.kind==='pocket') {
          paths=raster(runs,2*radius*number(op.stepover,1,95,'badTool')/100,radius+extra+.002);
          if(op.finish) {
            const boundaries=runs.map(checkRing);
            finishing=runs.map((path,i)=>{
              const nested=boundaries.reduce((n,edges,j)=>n+(i!==j&&inside(edges,path[0])?1:0),0);
              const route=offset(path,radius,nested%2?'outside':'inside',geometry);
              if(pairs(route).some(edge=>boundaries.some((edges,j)=>i!==j&&edges.some(other=>edgeDistance(...edge,...other)<radius-1e-5))))
                throw Error('badOffset');
              return route;
            });
          }
        } else {
          if(!['center','inside','outside'].includes(op.side)) throw Error('badOffset');
          paths=runs.map(path=>offset(path,radius+extra,op.side,geometry));
          if(op.finish&&extra&&op.side!=='center') finishing=runs.map(path=>offset(path,radius,op.side,geometry));
          tabCount=integer(op.tabs,0,50,'badTabs');
          if(tabCount) {
            tabWidth=number(op.tabWidth,.1,100,'badTabs');
            tabHeight=number(op.tabHeight,.01,depth-.001,'badTabs');
            for(const path of [...paths,...finishing]) {
              const length=pairs(path).reduce((sum,[a,b])=>sum+Math.hypot(a[0]-b[0],a[1]-b[1]),0);
              if(!closed(path)||tabCount*tabWidth>=length*.85) throw Error('badTabs');
            }
          }
        }
      }
      if(finishing.length) finishDepths=tool.finishStep?depthPasses(depth,tool.finishStep):[depth];
    } else {
      const runs=contours(traces(entities,geometry,mm)).map(path=>path.map(machine));
      passes=integer(op.passes,1,100,'badLaser');
      if(postId==='diode') {
        const max=integer(op.maxPower,1,100000,'badLaser');
        power=Math.max(1,Math.min(max,Math.round(number(op.power,.1,100,'badLaser')*max/100)));
      }
      const kerf=number(op.kerf,0,10,'badOffset');
      if(!['center','inside','outside'].includes(op.side)) throw Error('badOffset');
      paths=op.kind==='fill'?raster(runs,number(op.spacing,.02,20,'badLaser'),0):
        runs.map(path=>op.kind==='cut'?offset(path,kerf/2,op.side,geometry):path);
    }
    if(!paths.length) throw Error('emptyPath');
    if(op.reverse) {paths.forEach(p=>p.reverse());finishing.forEach(p=>p.reverse());}
    const bound=[minX,minY,maxX,maxY];
    if([...paths,...finishing].some(path=>path.some(([x,y])=>
      !Number.isFinite(x)||!Number.isFinite(y)||x<minX-eps||x>maxX+eps||y<minY-eps||y>maxY+eps))) throw Error('outside');
    const moves=paths.reduce((n,p)=>n+p.length+6,0)*(depths?.length??passes)+
      finishing.reduce((n,p)=>n+p.length+6,0)*finishDepths.length+tabCount*paths.length*(depths?.length??0)*4;
    if(moves>maxMoves) throw Error('tooLarge');
    return {op,paths,finishing,tool,depths,finishDepths,safeZ,surfaceZ,plunge,spindle,feed,passes,power,bound,tabCount,tabWidth,tabHeight,moves};
  }
  const f=x=>String(Number(x.toFixed(4)));
  const xy=([x,y])=>'X'+f(x)+' Y'+f(y);
  const comment=text=>'('+String(text).normalize('NFD').replace(/[^\x20-\x7E]|[()]/g,' ').slice(0,48)+')';
  function millingPath(lines,job,path,depth) {
    lines.push('G0 Z'+f(job.safeZ),'G0 '+xy(path[0]));
    const z=job.surfaceZ-depth, top=job.surfaceZ-job.depths.at(-1)+job.tabHeight;
    lines.push('G1 Z'+f(z)+' F'+f(job.plunge));
    if(!job.tabCount||z>=top) {
      for(const p of path.slice(1)) lines.push('G1 '+xy(p)+' F'+f(job.feed));
      return;
    }
    const edges=pairs(path).map(([a,b])=>[a,b,Math.hypot(a[0]-b[0],a[1]-b[1])]);
    const length=edges.reduce((sum,[,,size])=>sum+size,0);
    const boundaries=Array.from({length:job.tabCount},(_,i)=>{
      const center=(i+.5)*length/job.tabCount;
      return [center-job.tabWidth/2,center+job.tabWidth/2];
    }).flat();
    let begin=0, tab=false, next=0;
    for(const [a,b,span] of edges) {
      while(next<boundaries.length&&boundaries[next]<=begin+span) {
        const r=(boundaries[next++]-begin)/span;
        lines.push('G1 '+xy([a[0]+r*(b[0]-a[0]),a[1]+r*(b[1]-a[1])])+' F'+f(job.feed));
        tab=!tab;
        lines.push('G1 Z'+f(tab?top:z)+' F'+f(job.plunge));
      }
      lines.push('G1 '+xy(b)+' F'+f(job.feed));begin+=span;
    }
  }
  function millingCode(jobs,post) {
    const lines=[comment(post==='planet'?'PlanetCNC TNG':'GRBL - milling'),'G21 G90 G17 G94 G54','M5'];
    for(const job of jobs) {
      lines.push(comment(job.op.name));
      if(Number.isSafeInteger(job.tool.number)) lines.push(comment('T'+job.tool.number+' '+(job.tool.name??'')));
      lines.push('G0 Z'+f(job.safeZ),'M3 S'+f(job.spindle));
      if(job.op.kind==='drill') for(const path of job.paths) for(const depth of job.depths) millingPath(lines,job,path,depth);
      else for(const depth of job.depths) for(const path of job.paths) millingPath(lines,job,path,depth);
      for(const depth of job.finishDepths) for(const path of job.finishing) millingPath(lines,job,path,depth);
      lines.push('G0 Z'+f(job.safeZ),'M5');
    }
    return lines.concat('M30','').join('\n');
  }
  function laserCode(jobs) {
    const lines=[comment('GRBL 1.1 - laser mode'),'G21 G90 G17 G94 G54','M5'];
    for(const job of jobs) {
      lines.push(comment(job.op.name));
      for(let n=0;n<job.passes;n++) for(const path of job.paths) {
        lines.push('G0 '+xy(path[0]),(job.op.dynamic?'M4':'M3')+' S'+job.power);
        for(const p of path.slice(1)) lines.push('G1 '+xy(p)+' F'+f(job.feed));
        lines.push('M5');
      }
    }
    return lines.concat('M5','M30','').join('\n');
  }
  function k40Svg(job) {
    const [x,y,right,top]=job.bound;
    const width=f(right-x),height=f(top-y);
    const paths=job.paths.map(path=>'<path d="'+path.map(([u,v],i)=>(i?'L':'M')+f(u-x)+' '+f(top-v)).join(' ')+'"/>');
    return '<svg xmlns="http://www.w3.org/2000/svg" width="'+width+'mm" height="'+height+'mm" viewBox="0 0 '+width+' '+height+'">\n'+
      '<g fill="none" stroke="'+(job.op.kind==='cut'?'#ff0000':'#0000ff')+'" stroke-width="0.1">\n'+paths.join('\n')+'\n</g>\n</svg>\n';
  }
  function k40Code(jobs) {
    const lines=[comment('K40 Whisperer - G-Code Run'),'G21','G90'];
    for(const job of jobs) {
      lines.push(comment(job.op.name));
      for(let n=0;n<job.passes;n++) for(const path of job.paths) {
        lines.push('G0 '+xy(path[0])+' Z0');
        for(const p of path.slice(1)) lines.push('G1 '+xy(p)+' F'+f(job.feed));
      }
    }
    return lines.concat('M2','').join('\n');
  }
  const slug=value=>String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,36)||'cam';
  const posts={
    grbl:{ext:'.nc',encode:jobs=>millingCode(jobs,'grbl')},planet:{ext:'.nc',encode:jobs=>millingCode(jobs,'planet')},
    diode:{ext:'.gcode',encode:laserCode},'k40-code':{ext:'.ngc',encode:k40Code},
    k40:{ext:'.svg',perOperation:true,encode:jobs=>k40Svg(jobs[0])}
  };
  function analyze(state,drawing,geometry,mm) {
    const environment=environments[state.environment],postId=state.posts[state.environment],post=posts[postId];
    if(!environment?.posts.includes(postId)) throw Error('badPost');
    const tools=new Map([...presets,...state.tools].map(t=>[t.id,t]));
    const operations=state.operations.filter(op=>environment.operations.includes(op.kind));
    const jobs=[],errors=[];
    let budget=0;
    for(const op of operations) {
      const frame=frameFor(state,op.face);
      try {
        if(state.stockFrames&&state.environment==='milling'&&!Object.hasOwn(state.stockFrames,op.face)) throw Error('badFrame');
        const tool=tools.get(op.tool);
        const vc=tool?.speedMode==='cut'?tool.vc?.[state.material]:undefined;
        if(tool?.speedMode==='cut'&&vc===undefined) throw Error('badFeed');
        const job=environment.plan(vc===undefined?op:{...op,cutSpeed:vc},frame,tool,drawing,geometry,mm,postId);
        budget+=job.moves;
        if(budget>maxMoves) throw Error('tooLarge');
        jobs.push({...job,op,frame});
      } catch(error) {
        error.operation=op.name;errors.push(error);
        if(budget>maxMoves) break;
      }
    }
    return {post,jobs,errors};
  }
  function programs(state,drawing,geometry,mm,analysis=analyze(state,drawing,geometry,mm)) {
    const {post,jobs,errors}=analysis;
    if(errors.length) throw errors[0];
    if(!jobs.length) throw Error('noOperations');
    const groups=[];
    for(const [index,job] of jobs.entries()) {
      const {op}=job;
      const key=JSON.stringify([state.splitFace?op.face:'',state.environment==='milling'&&state.splitTool?op.tool:'',
        post.perOperation||state.fileGrouping==='operation'?index:-1]);
      if(groups.at(-1)?.key!==key) groups.push({key,jobs:[]});
      groups.at(-1).jobs.push(job);
    }
    const files=groups.map(({jobs:group},i)=>{
      if(new Set(group.map(j=>j.op.face)).size>1||state.environment==='milling'&&new Set(group.map(j=>j.op.tool)).size>1)
        throw Error('splitRequired');
      const {op}=group[0];
      const elements=[state.programName||'velocivector',String(i+1).padStart(2,'0'),op.face,group[0].tool?.name||(state.environment==='milling'?op.tool:''),
        group.length===1?op.name:''].filter(Boolean).map(slug);
      return {name:elements.join('-')+post.ext,encode:()=>post.encode(group),type:post.ext==='.svg'?'image/svg+xml':'text/plain'};
    });
    return {jobs,files};
  }
  return {defaults,frames,machineKeys,palette,presets,operation,environments,analyze,programs,toolLabel,transform,frameFor,pointDistance};
})();
if(typeof module!=='undefined') module.exports=CamEngine;
