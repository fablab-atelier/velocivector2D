'use strict';
const {test}=require('node:test'), assert=require('node:assert/strict');
const CAM=require('./velocifao/cam-engine'), G=require('./geometry'), Edit=require('./editing'), Formats=require('./formats');
const geometry={trace:G.trace,parts:G.strokeParts,constructionAt:G.constructionAt,offset:Edit.offsetTrace};
const rectangle=(layer,x,y,w,h)=>({layer,type:'poly',closed:true,p:[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]});
const drawing={...Formats.empty(),layers:[{name:'0',color:'#000000',visible:true},{name:'Drill',color:'#f50000',visible:true}],
  entities:[rectangle('0',10,10,50,40),rectangle('0',25,20,15,20),{type:'point',layer:'Drill',p:[[30,30]]}]};
const operation=(kind,layer,patch={})=>({...CAM.operation(kind,layer),face:'Top',name:kind,...patch});
const run=state=>CAM.programs(state,drawing,geometry,1);

test('CAM splits milling setup and tool, validates depth and emits portable peck moves',()=>{
  const state=CAM.defaults();
  state.operations=[operation('profile','0',{side:'outside',depth:2,tabs:2}),
    operation('drill','Drill',{tool:'drill-2',depth:2,step:1,peck:.7,face:'Back'})];
  const result=run(state);
  assert.equal(result.files.length,2);
  assert.match(result.files[1].name,/back-drill-2/);
  const code=result.files[1].encode();
  assert.match(code,/G0 Z5\nG0 X30 Y30\nG1 Z-0.7 F80/);
  assert.match(code,/G1 Z-2 F80\nG0 Z5\nM5\nM30/);
  assert.doesNotMatch(code,/G83|M6/);
  assert.match(result.files[0].encode(),/G1 Z-1.5 F80/);
  state.posts.milling='planet';
  assert.match(run(state).files[0].encode(),/PlanetCNC TNG/);
  state.operations[1].depth=50;
  assert.throws(()=>run(state),/badDepth/);
});

test('CAM pocket respects the tool radius against both the wall and an island',()=>{
  const state=CAM.defaults();
  state.operations=[operation('pocket','0',{finish:true})];
  const {jobs:[job]}=run(state);
  assert.equal(job.finishing.length,2);
  assert.ok(job.paths.length>8);
  for(const path of job.paths){
    assert.ok(path.every(([x,y])=>x>=11.5875&&x<=58.4125&&y>11.5875&&y<48.4125));
    if(path[0][1]>22&&path[0][1]<38) {
      assert.ok(path.every(([x])=>x<=23.4125)||path.every(([x])=>x>=41.5875));
    }
  }
});

test('CAM laser posts use beam-off rapid motion and K40 Whisperer vector colors',()=>{
  const state=CAM.defaults();
  state.environment='laser';state.operations=[operation('cut','0',{power:35,passes:2}),operation('engrave','0')];
  const result=run(state), code=result.files[0].encode();
  assert.match(code,/M5\n\(cut\)\nG0 X10 Y10\nM4 S350\nG1/);
  assert.doesNotMatch(code,/ Z-?\d/);
  state.posts.laser='k40';
  const {files}=run(state);
  assert.equal(files.length,2);
  assert.match(files[0].encode(),/stroke="#ff0000"/);
  assert.match(files[1].encode(),/stroke="#0000ff"/);
  assert.ok(files.every(file=>file.name.endsWith('.svg')));
  state.posts.laser='k40-code';
  const [program]=run(state).files;
  const whisperer=program.encode();
  assert.ok(program.name.endsWith('.ngc'));
  assert.match(whisperer,/G21\nG90\n\(cut\)\nG0 X10 Y10 Z0\nG1 X60 Y10 F300/);
  assert.doesNotMatch(whisperer,/M[345]|S350/);
});

test('CAM coordinate transform is shared by the preview and export and settings survive VCV serialization',()=>{
  const state=CAM.defaults();
  state.operations=[operation('drill','Drill',{tool:'drill-2'})];
  state.faces.Top={x:30,y:20,angle:90,minX:0,minY:-5};
  const parsed=Formats.native(JSON.stringify({...drawing,pluginData:{cam:state}}));
  assert.deepEqual(parsed.pluginData.cam,state);
  const {jobs:[job],files:[file]}=run(parsed.pluginData.cam);
  assert.ok(Math.abs(job.paths[0][0][0]-10)<1e-9);
  assert.match(file.encode(),/G0 X10 Y0/);
  state.faces.Top.width=5;
  assert.throws(()=>run(state),/outside/);
});

test('Milling traces are selected by stable entity ID across layers with independent preview visibility',()=>{
  const doc={...drawing,entities:drawing.entities.map((entity,index)=>({...entity,id:index+1}))};
  const state=CAM.defaults();
  state.operations=[operation('profile','Drill',{entityIds:[2],visible:false}),operation('drill','0',{entityIds:[3],tool:'drill-2'})];
  const {jobs,files}=CAM.programs(state,doc,geometry,1);
  assert.equal(jobs[0].paths.length,1);
  assert.deepEqual(jobs[0].paths[0][0],[25,20]);
  assert.deepEqual(jobs[1].paths[0][0],[30,30]);
  assert.equal(files.length,2);
  state.operations[0].entityIds.push(42);
  const analysis=CAM.analyze(state,doc,geometry,1);
  assert.equal(analysis.errors[0].message,'missingTraces');
  assert.equal(analysis.jobs[0].op.kind,'drill');
  assert.throws(()=>CAM.programs(state,doc,geometry,1),/missingTraces/);
});

test('Machine configuration is isolated by environment and preview inverts the face transform',()=>{
  const state=CAM.defaults(), frame=CAM.frameFor(state,'Top');
  assert.equal(frame.width,300);assert.equal(frame.height,300);
  state.machine.milling={width:180,height:240};
  state.faces.Top={x:13,y:-3,angle:60,flipX:true,flipY:true};
  const milling=CAM.frameFor(state,'Top'), point=[20,30];
  const roundtrip=CAM.transform(milling,true)(CAM.transform(milling)(point));
  assert.ok(roundtrip.every((value,i)=>Math.abs(value-point[i])<1e-9));
  assert.equal(milling.width,180);assert.equal(milling.height,240);
  state.environment='laser';
  assert.equal(CAM.frameFor(state,'Top').width,300);
});
