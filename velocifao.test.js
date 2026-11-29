'use strict';
const assert=require('node:assert/strict'), {test}=require('node:test');
const P=require('./velocifao/project'), E=require('./velocifao/cam-engine'), G=require('./geometry'), Edit=require('./editing');
const geometry={trace:G.trace,parts:G.strokeParts,constructionAt:G.constructionAt,offset:Edit.offsetTrace};

test('A VelociFAO project configures a table zero and flips the back around the stock',()=>{
  const s=P.stock({x:20,y:35,width:90,height:80,thickness:12,anchor:4,dx:3,dy:-2,sides:2,flip:'x',z:'table'});
  assert.deepEqual([P.frame(s).x,P.frame(s).y],[68,73]);
  assert.deepEqual([P.frame(s,true).x,P.frame(s,true).y],[62,73]);
  const cam=P.configure(E.defaults(),s);
  assert.equal(cam.stockFrames.B.flipX,true);
  assert.equal(E.frameFor(cam,'A').surfaceZ,12);
  assert.equal(P.withoutPrivateCam(cam).stockFrames,undefined);
});

test('The tool library merges, sorts, validates corners and converts cutting speed',()=>{
  const standard=(name,shape,diameter,feed)=>({...P.newTool(),name,shape,diameter,feed});
  const a=standard('A','flat',5,150),b=standard('B','flat',5,90),c=standard('C','drill',2,120);
  const merged=P.mergeTools([], [a,c,b,a]);
  assert.deepEqual(merged.map(tool=>tool.name),['B','A','C']);
  assert.equal(new Set(merged.map(tool=>tool.id)).size,3);
  assert.equal(P.mergeTools(merged,[b]).length,3);
  assert.equal(P.mergeTools(merged,[b],true).length,1);
  assert.throws(()=>P.tool({...b,shape:'radius',radius:3}),/invalidTool/);
  assert.ok(Math.abs(P.rpm(10,Math.PI*10)-1000)<1e-9);
});

test('Drill uses material speed and Z surface from the stock with optional operation splitting',()=>{
  const cam=P.configure(E.defaults(),P.stock({width:70,height:40,thickness:12,z:'table',anchor:6}));
  const drill={...P.newTool(),id:'one',name:'Drill',shape:'drill',diameter:2,
    speedMode:'cut',vc:{wood:30},maxDepth:40};
  const job={...E.operation('drill','0'),face:'A',entityIds:[37],name:'Drill',tool:drill.id};
  cam.operations=[job,{...job,name:'Drill 2'}];cam.tools=[drill];
  const drawing={entities:[{id:37,type:'point',p:[[15,14]],layer:'0'}]};
  const run=()=>E.programs(cam,drawing,geometry,1);
  const combined=run();
  assert.equal(combined.files.length,1);
  assert.match(combined.files[0].encode(),/G0 Z17\nM3 S4774\.6483/);
  assert.match(combined.files[0].encode(),/G0 X15 Y14\nG1 Z11\.5 F80/);
  assert.doesNotMatch(combined.files[0].encode(),/G1 X/);
  cam.fileGrouping='operation';assert.equal(run().files.length,2);
  job.depth=13;assert.throws(run,/badDepth/);
});
