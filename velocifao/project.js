'use strict';
const VelociFaoProject=(()=>{
  const shapes=['flat','radius','drill','custom','rounded','ball','chamfer'];
  const materials=['wood','plastic','aluminium','steel'];
  const stockDefaults={material:'wood',width:100,height:100,thickness:10,x:0,y:0,anchor:0,dx:0,dy:0,
    z:'surface',sides:1,flip:'x',layer:''};
  const number=(value,min,max)=>Number.isFinite(value)&&value>=min&&value<=max;
  const validName=value=>typeof value==='string'&&value.length>0&&value.length<=120;
  const safeName=value=>typeof value==='string'&&value.length>0&&value.length<=160&&
    !/[\\/:*?"<>|\x00-\x1f]/.test(value)&&value!=='.'&&value!=='..'&&!/[. ]$/.test(value)&&
    !/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(value);
  function stock(value) {
    const result={...stockDefaults,...value};
    if(!materials.includes(result.material)||![1,2].includes(result.sides)||!['x','y','none'].includes(result.flip)||
      !['surface','table'].includes(result.z)||!Number.isInteger(result.anchor)||!number(result.anchor,0,8)||
      !['width','height','thickness'].every(key=>number(result[key],.01,10000))||
      !['x','y','dx','dy'].every(key=>number(result[key],-1e6,1e6))||
      typeof result.layer!=='string') throw Error('invalidStock');
    return Object.fromEntries(Object.keys(stockDefaults).map(key=>[key,result[key]]));
  }
  function frame(stockInput,back=false) {
    const s=stock(stockInput), column=s.anchor%3,row=Math.floor(s.anchor/3);
    const x=s.x+column*s.width/2+s.dx,y=s.y+(2-row)*s.height/2+s.dy;
    const cx=s.x+s.width/2,cy=s.y+s.height/2;
    const flipX=back&&s.flip==='x',flipY=back&&s.flip==='y';
    return {x:flipX?2*cx-x:x,y:flipY?2*cy-y:y,angle:0,flipX,flipY,
      surfaceZ:s.z==='table'?s.thickness:0,
      minX:Math.min(0,s.x-x),minY:Math.min(0,s.y-y)};
  }
  function configure(cam,rawStock) {
    if(!rawStock) return cam;
    const s=stock(rawStock);
    return {...cam,material:s.material,stockFrames:Object.fromEntries([
      ['A',frame(s)],...(s.sides===2?[['B',frame(s,true)]]:[])
    ])};
  }
  const newTool=()=>({id:'',name:'',shape:'flat',diameter:3.175,radius:.5,angle:120,maxStep:.5,finishStep:.2,
    maxDepth:5,feed:300,plunge:80,number:1,speedMode:'rpm',rpm:10000,vc:{},profile:null});
  function tool(input) {
    const t={...newTool(),...input};
    if(!validName(t.name)||!shapes.includes(t.shape)||!number(t.diameter,.01,200)||
      t.shape==='radius'&&!number(t.radius,.001,t.diameter/2)||
      ['drill','chamfer'].includes(t.shape)&&!number(t.angle,1,179.9)||
      !['maxStep','finishStep','maxDepth'].every(key=>number(t[key],.001,1000))||
      t.maxStep>t.maxDepth||t.finishStep>t.maxDepth||
      !['feed','plunge','rpm'].every(key=>number(t[key],1,100000))||
      !Number.isInteger(t.number)||!number(t.number,1,9999)||
      !['rpm','cut'].includes(t.speedMode)||!t.vc||typeof t.vc!=='object'||Array.isArray(t.vc)||
      Object.entries(t.vc).some(([key,value])=>!materials.includes(key)||!number(value,.01,5000))||
      t.shape==='custom'&&(!t.profile||!validName(t.profile.name)||!t.profile.drawing)) throw Error('invalidTool');
    return Object.fromEntries(Object.keys(newTool()).map(key=>[key,t[key]]));
  }
  const rpm=(diameter,cutSpeed)=>1000*cutSpeed/(Math.PI*diameter);
  const sortTools=items=>items.slice().sort((a,b)=>shapes.indexOf(a.shape)-shapes.indexOf(b.shape)||
    a.diameter-b.diameter||a.feed-b.feed||a.number-b.number);
  const toolKey=t=>JSON.stringify({...t,id:undefined,vc:Object.fromEntries(Object.entries(t.vc).sort())});
  function mergeTools(current,incoming,replace=false) {
    const next=replace?[]:current.slice(), keys=new Set(next.map(toolKey)), ids=new Set(next.map(t=>t.id));
    let ordinal=1;
    for(const item of incoming.map(tool)) {
      const key=toolKey(item);
      if(keys.has(key)) continue;
      while(ids.has('fao-'+ordinal)) ordinal++;
      const id='fao-'+ordinal++;
      if(next.length>=100) throw Error('invalidTool');
      next.push({...item,id});ids.add(id);keys.add(key);
    }
    return sortTools(next);
  }
  function parse(raw) {
    const data=JSON.parse(raw.replace(/^\uFEFF/,''));
    if(data?.type!=='velocifao' || data.version!==1 || !safeName(data.source) || !/\.vcv$/i.test(data.source)||
      !['milling','laser','other'].includes(data.environment)||
      !validName(data.id)||!data.cam||data.cam.version!==1||!Array.isArray(data.cam.operations)||!Array.isArray(data.cam.tools)||
      !data.cam.faces||!data.cam.posts||!Array.isArray(data.cam.recipes)) throw Error('invalidProject');
    return {...data,stock:data.stock?stock(data.stock):null};
  }
  function withoutPrivateCam(cam) {
    const {stockFrames,material,...result}=cam;
    return result;
  }
  return {shapes,materials,stockDefaults,stock,frame,configure,newTool,tool,rpm,sortTools,mergeTools,parse,withoutPrivateCam,safeName};
})();
if(typeof module!=='undefined') module.exports=VelociFaoProject;
