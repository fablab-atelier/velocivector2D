'use strict';
VelocivectorPlugins.registerAsync('cam',async load=>{
  await Promise.all([load('cam/cam-engine.js'),load('cam/cam-messages.js')]);
  const E=CamEngine;
  return {id:'cam',apiVersion:1,messages:CamMessages,
    preferences:[{key:'environment',label:'environment',default:'milling',options:Object.keys(E.environments)}],
    about:{version:'0.0.1 pre-alpha',description:'description',authors:['Velocivector 2D CAD'],license:'GNU GPL v3'},
    workshops:[{id:'cam',title:'title',mount}]};

  function mount(root,api,snapshot={}) {
    const t=api.t, drawing=api.drawing(), factor=api.units().millimeters, saved=api.documentData();
    const state=saved?.version===1?{...E.defaults(),...saved}:E.defaults();
    state.operations=state.operations.map((op,index)=>({...op,color:op.color??E.palette[index%E.palette.length]}));
    if(!saved) state.environment=api.toolDefault('environment','milling');
    if(!Object.hasOwn(E.environments,state.environment)) state.environment='milling';
    const layers=drawing.layers.filter(layer=>!layer.raster).map(layer=>layer.name);
    const n=(tag,text)=>{const item=document.createElement(tag);if(text!==undefined)item.textContent=text;return item;};
    const shell=n('div'),body=n('div'),side=n('aside'),fields=n('div'),operationList=n('div'),figure=n('div'),canvas=n('canvas');
    const toolbar=n('div'),machinePopup=n('dialog');
    const report=n('div'),status=n('output'),downloads=n('div');
    shell.className='transmission-form plugin-workspace cam-workspace';
    body.className='transmission-body cam-body';side.className='cam-sidebar';fields.className='cam-settings';
    operationList.className='cam-operation-list';toolbar.className='cam-toolbar';
    machinePopup.className='cam-machine-popup';machinePopup.setAttribute('aria-label',t('machineSetup'));
    figure.className='transmission-preview';report.className='plugin-report';
    canvas.setAttribute('aria-label',t('preview'));status.setAttribute('aria-live','polite');
    figure.append(canvas);side.append(fields,operationList);body.append(figure,side);
    report.append(status,downloads);shell.append(body,report,machinePopup);root.append(shell);
    let active=snapshot.active??-1, activeTool=snapshot.activeTool??'', jobs=[], timer, zoom=snapshot.zoom??1;
    let pan=snapshot.pan??[0,0], drag=null, projection=null, disposed=false;
    const visibleLayers=new Map(drawing.layers.filter(layer=>layer.visible).map(layer=>[layer.name,layer]));
    const scalePoint=p=>p.map(value=>value*factor);
    const scene=drawing.entities.filter(e=>visibleLayers.has(e.layer)).flatMap(e=>{
      const layer=visibleLayers.get(e.layer);
      const parts=api.geometry.parts(e);
      const traces=(parts.length&&e.constructionParts?parts:[e]).flatMap((part,index)=>{
        const construction=api.geometry.constructionAt(e,part===e?undefined:index);
        return construction&&(faoMode?layer.faoConstructionVisible!==true:layer.constructionVisible===false)?[]:[{construction,
          points:api.geometry.trace(part,Math.max(1,20*factor)).map(scalePoint)}];
      });
      return traces.length?[{entity:e,traces,color:api.previewLayerColor(layer.color)}]:[];
    });
    const visibleIds=new Set(scene.map(({entity})=>entity.id));
    let selected=new Set((snapshot.selected??api.selectionIds()).filter(id=>visibleIds.has(id)));
    let hover=null, selectionOutput, selectionActions=[];
    const references=api.previewReferences(drawing,()=>{if(!disposed) paint();});
    const bounds=[Infinity,Infinity,-Infinity,-Infinity];
    for(const point of references.bounds) extendBounds(scalePoint(point));
    for(const {traces} of scene) for(const {points} of traces) for(const point of points) extendBounds(point);
    function extendBounds([x,y]) {
      bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y);
      bounds[2]=Math.max(bounds[2],x);bounds[3]=Math.max(bounds[3],y);
    }
    function button(container,key,run) {
      const control=n('button',t(key));control.type='button';control.onclick=run;container.append(control);return control;
    }
    const icons={
      profile:'M5 5h14v14H5z M2 2h20v20H2z',pocket:'M3 3h18v18H3z M6 6h12v12H6z M9 9h6v6H9z',
      drill:'M12 2v5 M12 17v5 M2 12h5 M17 12h5 M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z',
      cut:'M3 20 20 3 M7 4l2 2 M16 18l2 2 M20 11v4 M18 13h4',
      engrave:'M3 19c4-1 4-12 9-12s5 9 9 8 M7 21h14',
      fill:'M3 3h18v18H3z M5 9l4-4 M5 15 15 5 M7 19 19 7 M13 19l6-6',
      showPath:'M2 12q10-15 20 0-10 15-20 0z M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
      hidePath:'M2 12q10-15 20 0-10 15-20 0z M3 3l18 18',up:'M5 15l7-7 7 7',
      down:'M5 9l7 7 7-7',remove:'M6 6l12 12 M18 6 6 18'
    };
    function iconButton(parent,key,run) {
      const control=button(parent,key,run), ns='http://www.w3.org/2000/svg';
      const svg=document.createElementNS(ns,'svg'), path=document.createElementNS(ns,'path');
      control.title=t(key);control.setAttribute('aria-label',t(key));control.className='cam-icon-button';
      svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
      path.setAttribute('d',icons[key]);svg.append(path);control.replaceChildren(svg);
      return control;
    }
    function control(parent,key,value,change,{choices,type='number',label=key}={}) {
      const row=n('label'), input=n(choices?'select':'input');
      row.append(n('span',t(label)),input);parent.append(row);
      if(choices) {
        for(const [id,text] of choices) input.add(new Option(text,id));
        input.value=value;
      } else if(type==='checkbox') {
        input.type='checkbox';input.checked=value;
      } else if(type==='text') {
        input.type='text';input.maxLength=80;input.value=value??'';
      } else {api.setupNumber(input);input.value=value;}
      input.addEventListener('change',()=>{
        const next=choices?input.value:type==='checkbox'?input.checked:type==='text'?input.value.trim():input.valueAsNumber;
        if(!choices&&type==='number'&&!Number.isFinite(next)) {input.value=value;return;}
        change(next);
      });
      return input;
    }
    const choices=keys=>keys.map(key=>[key,t(key)]);
    const toolChoices=()=>{
      const tools=[...E.presets,...state.tools];
      return ['flat','radius','drill','custom','rounded','ball','chamfer','vee'].flatMap(shape=>tools.filter(tool=>tool.shape===shape).map(tool=>[tool.id,E.toolLabel(tool,t)]));
    };
    function setOperationTool(op,id) {
      op.tool=id;
      if(!faoMode) return;
      const tool=state.tools.find(item=>item.id===id);
      if(!tool) return;
      if(tool.feed) op.feed=tool.feed;
      if(tool.plunge) op.plunge=tool.plunge;
      if(tool.rpm) op.spindle=tool.rpm;
      op.step=Math.min(op.step,tool.maxStep);op.depth=Math.min(op.depth,tool.maxDepth);
    }
    function group(key,open=true) {
      const section=n('details');section.open=open;section.append(n('summary',t(key)));fields.append(section);return section;
    }
    function store(redraw=false) {
      api.setDocumentData(state);
      if(redraw) render();
      schedule();
    }
    function schedule() {
      clearTimeout(timer);downloads.replaceChildren();status.textContent=t('calculating');
      timer=setTimeout(calculate,75);
    }
    function calculate() {
      try {
        const analysis=E.analyze(state,drawing,api.geometry,factor);
        jobs=analysis.jobs;
        const result=E.programs(state,drawing,api.geometry,factor,analysis);
        const post=state.posts[state.environment];
        status.textContent=t('ready')+' '+result.files.length+' · '+t(post==='k40'?'k40Note':post==='k40-code'?'k40CodeNote':'runNote');
        for(const file of result.files) {
          const item=n('button',file.name);item.type='button';
          item.onclick=()=>api.download(file.encode(),file.name,file.type);downloads.append(item);
        }
      } catch(error) {
        const key=error.message==='noOperations'&&state.environment==='milling'&&!selected.size?'selectTraces':error.message;
        status.textContent=(error.operation?error.operation+' · ':'')+t(key);
      }
      paint();
    }
    const operationColor=op=>op.color??E.palette[state.operations.indexOf(op)%E.palette.length];
    function paint() {
      const ratio=window.devicePixelRatio||1;
      const w=Math.max(1,figure.clientWidth),h=Math.max(1,figure.clientHeight);
      canvas.width=Math.floor(w*ratio);canvas.height=Math.floor(h*ratio);
      const ctx=canvas.getContext('2d');
      ctx.setTransform(ratio,0,0,ratio,0,0);
      const frame=E.frameFor(state,state.operations[active]?.face);
      let bed=[],origin;
      try {
        const inverse=E.transform(frame,true);
        const {minX:x,minY:y,width,height}=frame, right=x+width,top=y+height;
        if([x,y,right,top].every(Number.isFinite)&&width>0&&height>0)
          bed=[[x,y],[right,y],[right,top],[x,top],[x,y]].map(inverse);
        origin=inverse([0,0]);
      } catch {}
      const [x,y,right,top]=Number.isFinite(bounds[0])?bounds:[0,0,300,300];
      const s=Math.max(.001,zoom*Math.min((w-36)/Math.max(5,right-x),(h-36)/Math.max(5,top-y)));
      const project=([u,v])=>[w/2+pan[0]+(u-(x+right)/2)*s,h/2+pan[1]-(v-(y+top)/2)*s];
      projection=project;
      const stroke=(path,color,width=1)=>{
        if(!path.length) return;
        ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.moveTo(...project(path[0]));
        for(const p of path.slice(1)) ctx.lineTo(...project(p));
        ctx.stroke();
      };
      references.paint(ctx,p=>project(scalePoint(p)),s*factor);
      stroke(bed,'#727f90');
      if(origin) {
        const [u,v]=origin,d=7/s;
        stroke([[u-d,v],[u+d,v]],'#bf7937',1.4);stroke([[u,v-d],[u,v+d]],'#bf7937',1.4);
      }
      for(const {entity,traces,color} of scene) {
        const picked=selected.has(entity.id), over=hover===entity.id;
        const ink=picked?'#167fcb':over?'#258d9d':color;
        for(const {points,construction} of traces) {
          if(points.length===1) {
            const [u,v]=project(points[0]);ctx.fillStyle=ink;ctx.fillRect(u-2.5,v-2.5,5,5);
          } else {
            ctx.setLineDash(construction?[4,4]:[]);
            stroke(points,ink,picked?3:over?2:1.2);
          }
        }
      }
      for(const job of jobs) {
        if(job.op.visible===false||!state.operations.includes(job.op)) continue;
        const color=operationColor(job.op), inverse=E.transform(job.frame,true);
        ctx.setLineDash([5,4]);
        for(const path of [...job.paths,...job.finishing]) {
          if(path.length===1) {
            ctx.beginPath();ctx.arc(...project(inverse(path[0])),Math.max(3,job.tool.diameter*s/2),0,2*Math.PI);
            ctx.strokeStyle=color;ctx.lineWidth=1.6;ctx.stroke();
          } else stroke(path.map(inverse),color,1.7);
        }
      }
      ctx.setLineDash([]);
    }
    function traceAt(event) {
      if(!projection||state.environment!=='milling') return null;
      const box=canvas.getBoundingClientRect(), at=[event.clientX-box.left,event.clientY-box.top];
      let best=7,id=null;
      for(const {entity,traces} of scene) for(const {points} of traces) {
        let a;
        if(points.length===1) {
          const p=projection(points[0]),distance=Math.hypot(p[0]-at[0],p[1]-at[1]);
          if(distance<best) {best=distance;id=entity.id;}
        }
        for(const point of points) {
          const b=projection(point);
          if(a) {
            const distance=E.pointDistance(at,a,b);
            if(distance<best) {best=distance;id=entity.id;}
          }
          a=b;
        }
      }
      return id;
    }
    function showSelection() {
      if(selectionOutput) selectionOutput.textContent=t('selectionCount').replace('{count}',selected.size);
      for(const action of selectionActions) action.disabled=selected.size===0;
    }
    const resize=new ResizeObserver(paint);resize.observe(figure);
    canvas.onwheel=event=>{
      event.preventDefault();
      const next=Math.max(.5,Math.min(20,zoom*Math.exp(-event.deltaY*.001)));
      const box=canvas.getBoundingClientRect(), anchor=[event.clientX-box.left-box.width/2,event.clientY-box.top-box.height/2];
      pan=pan.map((value,i)=>anchor[i]+(value-anchor[i])*next/zoom);
      zoom=next;paint();
    };
    canvas.onpointerdown=event=>{
      if(event.button!==0||drag) return;
      drag={id:event.pointerId,x:event.clientX,y:event.clientY,pan};
      canvas.setPointerCapture(event.pointerId);
    };
    canvas.onpointermove=event=>{
      if(drag?.id===event.pointerId) {
        const dx=event.clientX-drag.x,dy=event.clientY-drag.y;
        if(!drag.moved&&Math.hypot(dx,dy)<4) return;
        drag.moved=true;pan=[drag.pan[0]+dx,drag.pan[1]+dy];paint();
      } else {
        const next=traceAt(event);
        if(next!==hover) {hover=next;canvas.classList.toggle('cam-trace-hover',hover!==null);paint();}
      }
    };
    canvas.onpointerup=event=>{
      if(drag?.id!==event.pointerId||drag.moved||state.environment!=='milling') return;
      const hit=traceAt(event), multiple=event.ctrlKey||event.metaKey||event.shiftKey;
      if(!multiple) selected.clear();
      if(hit!==null) {
        if(multiple&&selected.has(hit)) selected.delete(hit);else selected.add(hit);
      }
      showSelection();paint();
    };
    canvas.onpointerleave=()=>{if(!drag&&hover!==null) {hover=null;canvas.classList.remove('cam-trace-hover');paint();}};
    canvas.onlostpointercapture=()=>{drag=null;};
    canvas.ondblclick=()=>{zoom=1;pan=[0,0];paint();};

    function chooseEnvironment(value) {
      state.environment=value;active=-1;hover=null;
      canvas.classList.remove('cam-trace-hover');jobs=[];
      store(true);paint();
    }
    function renderToolbar() {
      toolbar.replaceChildren();
      if(faoMode) toolbar.append(n('span',t(state.environment)));
      else control(toolbar,'environment',state.environment,chooseEnvironment,{choices:choices(Object.keys(E.environments))});
      const setup=button(toolbar,'machineSetup',()=>{
        renderMachine();machinePopup.showModal();
      });
      setup.textContent=t('machineSetup')+' · '+t(state.posts[state.environment]);
    }
    function renderMachine(activePreset=state.activeMachines[state.environment]??'') {
      machinePopup.replaceChildren(n('h2',t('machineSetup')));
      const form=n('div'), actions=n('div');
      form.className='cam-machine-fields';machinePopup.append(form,actions);
      const environment=E.environments[state.environment], configured=E.frameFor(state,state.operations[active]?.face);
      const controllers=environment.posts.map(post=>[post,[t(post),environment.boards?.[post]].filter(Boolean).join(' · ')]);
      control(form,'controller',state.posts[state.environment],value=>{
        state.posts[state.environment]=value;delete state.activeMachines[state.environment];
        store();renderToolbar();render();renderMachine('');
      },{choices:controllers});
      const machines=state.machines.filter(preset=>preset.environment===state.environment);
      const picker=control(form,'machinePreset',activePreset,value=>{
        if(value==='') return;
        if(value===':default') {
          setMachine(Object.fromEntries(E.machineKeys.map(key=>[key,E.frames[key]])));
          renderMachine('');return;
        }
        const preset=machines.find(item=>item.name===value);
        if(!preset) return;
        state.posts[state.environment]=preset.post;
        setMachine(preset.settings,value);
        renderToolbar();render();renderMachine(value);
      },{choices:[['','—'],[':default',t('ui.reset')+' · 300 × 300 mm'],...machines.map(preset=>[preset.name,preset.name])]});
      for(const key of E.machineKeys.filter(key=>state.environment==='milling'||!['safeZ','maxZ'].includes(key))) {
        control(form,key,configured[key],value=>{
          if(!Number.isFinite(value)||(['width','height','safeZ','maxZ'].includes(key)&&value<=0)) {
            renderMachine(activePreset);return;
          }
          configured[key]=value;setMachine({[key]:value});
          picker.value='';
        });
      }
      const name=control(form,'recipeName',activePreset,()=>{},{type:'text',label:'machineName'});
      button(actions,'saveMachine',()=>{
        const label=name.value.trim();
        if(!label||label===':default'||state.machines.length>=100&&!machines.some(item=>item.name===label)) return;
        const preset={name:label,environment:state.environment,post:state.posts[state.environment],
          settings:Object.fromEntries(E.machineKeys.map(key=>[key,configured[key]]))};
        state.machines=state.machines.filter(item=>item.environment!==preset.environment||item.name!==label);
        state.machines.push(preset);setMachine(preset.settings,label);renderMachine(label);
      });
      button(actions,'removeMachine',()=>{
        const label=name.value.trim();
        state.machines=state.machines.filter(item=>item.environment!==state.environment||item.name!==label);
        if(state.activeMachines[state.environment]===label) delete state.activeMachines[state.environment];
        store();renderMachine();
      }).disabled=!machines.length;
      button(actions,'ui.close',()=>machinePopup.close());
    }
    function setMachine(values,preset) {
      const environment=state.environment;
      state.machine={...state.machine,[environment]:{...state.machine[environment],...values}};
      if(preset) state.activeMachines[environment]=preset;else delete state.activeMachines[environment];
      store();paint();
    }

    function render() {
      fields.replaceChildren();operationList.replaceChildren();selectionActions=[];
      const environment=E.environments[state.environment], milling=state.environment==='milling';
      const currentOps=state.operations.map((op,index)=>({op,index})).filter(({op})=>environment.operations.includes(op.kind));
      if(!currentOps.some(({index})=>index===active)) active=-1;
      const actions=n('div');actions.className='cam-operation-toolbar';
      actions.setAttribute('aria-label',t('operations'));fields.append(actions);
      for(const kind of environment.operations) {
        const create=iconButton(actions,kind,()=>{
          if(state.operations.length>=150||milling&&!selected.size) return;
          const op=E.operation(kind,layers.includes(api.activeLayer())?api.activeLayer():layers[0]);
          let suffix=1;
          while(state.operations.some(item=>item.name===t(kind)+' '+suffix)) suffix++;
          op.name=t(kind)+' '+suffix;
          op.face=snapshot.requestedFace??state.operations[active]?.face??currentOps[0]?.op.face??Object.keys(state.stockFrames??{})[0]??t('defaultFace');
          op.color=E.palette[state.operations.length%E.palette.length];
          if(kind==='drill') op.tool='drill-2';
          if(faoMode&&milling) {
            const preferred=state.tools.find(tool=>tool.shape===(kind==='drill'?'drill':'flat'));
            if(preferred) setOperationTool(op,preferred.id);
          }
          if(milling) op.entityIds=[...selected];
          state.operations.push(op);active=state.operations.length-1;store(true);
        });
        if(milling) selectionActions.push(create);
        create.dataset.camKind=kind;
      }
      selectionOutput=milling?n('output'):null;
      if(selectionOutput) {selectionOutput.className='cam-selection-count';fields.append(selectionOutput);}
      const op=state.operations[active];
      if(op) {
        const details=group('parameters');
        const value=(key,opts={})=>control(details,key,op[key],next=>{op[key]=next;store(['name','kind','face','layer','tool','side','tabs'].includes(key));},opts);
        value('name',{type:'text'});
        if(milling) {
          if(!op.entityIds) details.append(n('p',t('legacyLayer')+' '+op.layer));
          selectionActions.push(button(details,'replaceSelection',()=>{
            op.entityIds=[...selected];store(true);
          }));
        } else {
          const layerChoices=layers.map(name=>[name,name]);
          if(!layers.includes(op.layer)) layerChoices.push([op.layer,op.layer+' · '+t('missing')]);
          value('layer',{choices:layerChoices});
        }
        if(faoMode&&state.stockFrames) value('face',{choices:Object.keys(state.stockFrames).map(id=>[id,t('face')+' '+id])});
        else value('face',{type:'text'});
        value('feed');if(op.kind!=='drill') value('reverse',{type:'checkbox'});
        if(milling) {
          control(details,'tool',op.tool,id=>{setOperationTool(op,id);store(true);},{choices:toolChoices()});
          for(const key of ['depth','step','plunge']) value(key);
          const tool=state.tools.find(item=>item.id===op.tool);
          if(faoMode&&tool?.speedMode==='cut') {
            const vc=tool.vc?.[state.material];
            const spindle=vc?Math.round(VelociFaoProject.rpm(tool.diameter,vc)):'';
            control(details,'spindle',spindle,()=>{}).disabled=true;
          } else value('spindle');
          if(op.kind==='drill') value('peck');
          else {
            value('allowance');value('finish',{type:'checkbox'});
            if(op.kind==='pocket') value('stepover');
            if(op.kind==='profile') {
              value('side',{choices:choices(['center','inside','outside'])});
              value('tabs');if(op.tabs) {value('tabWidth');value('tabHeight');}
            }
          }
        } else {
          if(state.posts.laser==='diode') {
            for(const key of ['power','maxPower']) value(key);
            value('dynamic',{type:'checkbox'});
          }
          value('passes');
          if(op.kind==='fill') value('spacing');
          if(op.kind==='cut') {value('side',{choices:choices(['center','inside','outside'])});value('kerf');}
          if(state.recipes.length) {
            control(details,'recipe','',value=>{
              const item=state.recipes.find(r=>r.name===value);
              if(item) {Object.assign(op,item.values);store(true);}
            },{choices:[['','—'],...state.recipes.map(r=>[r.name,r.name])]});
          }
          const name=control(details,'recipeName',op.name,()=>{},{type:'text'});
          button(details,'saveRecipe',()=>{
            const label=name.value.trim();
            if(!label||state.recipes.length>=100&&!state.recipes.some(r=>r.name===label)) return;
            const values=Object.fromEntries(['feed','reverse','power','maxPower','dynamic','passes','spacing','side','kerf'].map(key=>[key,op[key]]));
            const entry=state.recipes.find(r=>r.name===label);
            if(entry) entry.values=values;else state.recipes.push({name:label,values});
            store(true);
          });
          button(details,'removeRecipe',()=>{
            const label=name.value.trim();
            state.recipes=state.recipes.filter(r=>r.name!==label);store(true);
          });
        }
        if(!faoMode||!state.stockFrames) {
          const frame=group('frame',false), setup=E.frameFor(state,op.face);
          const setFrame=values=>{
            state.faces={...state.faces,[op.face]:{...(Object.hasOwn(state.faces,op.face)?state.faces[op.face]:null),...values}};
            store();
          };
          const origins=drawing.layers.flatMap(layer=>(layer.origins??[]).map(origin=>[origin.name,origin.target]));
          control(frame,'origin','',id=>{
            const origin=id==='POA'?[0,0]:origins.find(([name])=>name===id)?.[1];
            if(origin) {setFrame({x:origin[0]*factor,y:origin[1]*factor});render();}
          },{choices:[['','—'],['POA','POA'],...origins.map(([id])=>[id,id])]});
          for(const key of ['x','y','angle','flipX','flipY']) {
            control(frame,key,setup[key],next=>{setup[key]=next;setFrame({[key]:next});},{type:typeof setup[key]==='boolean'?'checkbox':'number'});
          }
        }
      }
      const settings=group('configuration',false);
      control(settings,'name',state.programName,value=>{state.programName=value;store();},{type:'text'});
      control(settings,'splitFace',state.splitFace,value=>{state.splitFace=value;store();},{type:'checkbox'});
      if(milling) control(settings,'splitTool',state.splitTool,value=>{state.splitTool=value;store();},{type:'checkbox'});
      if(milling&&!faoMode) {
        const library=group('library',false);
        button(library,'addTool',()=>{
          if(state.tools.length>=100) return;
          let index=1;while(state.tools.some(tool=>tool.id==='custom-'+index)) index++;
          const tool={id:'custom-'+index,name:t('tool')+' '+index,shape:'flat',diameter:3.175,maxStep:1,maxDepth:5};
          state.tools.push(tool);activeTool=tool.id;store(true);fields.lastElementChild.open=true;
        });
        const tools=[...E.presets,...state.tools];
        const selected=tools.find(tool=>tool.id===activeTool)??tools[0];
        control(library,'tool',selected.id,id=>{activeTool=id;render();fields.lastElementChild.open=true;},
          {choices:toolChoices()});
        const editable=state.tools.includes(selected);
        for(const key of ['name','shape','diameter','maxStep','maxDepth']) {
          if(key==='name'&&!editable) continue;
          const field=control(library,key,selected[key],next=>{
            selected[key]=next;store(key==='shape');fields.lastElementChild.open=true;
          },key==='shape'?{choices:[...choices(['flat','ball','vee']),['drill',t('drillBit')]]}:key==='name'?{type:'text'}:{});
          field.disabled=!editable;
        }
        if(editable) button(library,'removeTool',()=>{
          state.tools=state.tools.filter(tool=>tool!==selected);activeTool='';store(true);fields.lastElementChild.open=true;
        }).disabled=state.operations.some(op=>op.tool===selected.id);
        button(library,'useTool',()=>{if(op) {setOperationTool(op,selected.id);store(true);}}).disabled=!op;
      }
      operationList.append(n('h2',t('operations')));
      for(const [position,{op:item,index}] of currentOps.entries()) {
        const row=n('div'), swatch=n('input'), name=n('button',item.name);
        row.className='cam-operation-row';
        const visibility=iconButton(row,item.visible===false?'showPath':'hidePath',()=>{
          item.visible=item.visible===false;api.setDocumentData(state);render();paint();
        });
        visibility.setAttribute('aria-pressed',String(item.visible!==false));
        swatch.type='color';swatch.value=operationColor(item);swatch.title=t('operationColor');
        swatch.setAttribute('aria-label',t('operationColor'));
        const setColor=()=>{item.color=swatch.value;paint();};
        swatch.oninput=setColor;swatch.onchange=()=>{setColor();api.setDocumentData(state);};
        name.type='button';name.className='cam-operation-name';name.title=item.name;
        name.setAttribute('aria-expanded',String(active===index));
        name.onclick=()=>{
          active=active===index?-1:index;
          if(milling&&active!==-1) selected=new Set((item.entityIds??
            scene.filter(({entity})=>entity.layer===item.layer).map(({entity})=>entity.id)).filter(id=>visibleIds.has(id)));
          render();paint();
        };
        row.append(swatch,name);
        for(const [direction,key] of [[-1,'up'],[1,'down']]) {
          const next=currentOps[position+direction];
          const move=iconButton(row,key,()=>{
            [state.operations[index],state.operations[next.index]]=[state.operations[next.index],state.operations[index]];
            if(active===index) active=next.index;else if(active===next.index) active=index;
            store(true);
          });
          move.disabled=!next;
        }
        iconButton(row,'remove',()=>{
          state.operations.splice(index,1);
          if(active===index) active=-1;else if(active>index) active--;
          store(true);
        });
        operationList.append(row);
      }
      showSelection();
    }
    renderToolbar();render();schedule();
    if(snapshot.requestedKind) fields.querySelector('[data-cam-kind="'+snapshot.requestedKind+'"]')?.click();
    return {toolbar,snapshot:()=>({active,activeTool,zoom,pan,selected:[...selected]}),dispose:()=>{
      disposed=true;clearTimeout(timer);resize.disconnect();
      if(machinePopup.open) machinePopup.close();
    }};
  }
});
