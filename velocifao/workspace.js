'use strict';
if(faoMode) globalThis.VelociFao=(()=>{
  const P=VelociFaoProject,F=VelociFaoFiles;
  const n=(tag,label)=>{const item=document.createElement(tag);if(label!==undefined)item.textContent=label;return item;};
  const t=key=>VelociFaoMessages[I18n.language]?.[key]??CamMessages[I18n.language]?.[key]??
    VelociFaoMessages.en[key]??I18n.t(key);
  const cam=()=>doc.pluginData?.cam??CamEngine.defaults();
  const downloadJSON=(data,name)=>download(JSON.stringify(data,null,2),name,'application/json');
  let project,sourceHandle,projectHandle,sourceRaw,sourceStamp,sourceStable=false,sourceCam,baseline;
  let busy=false, preview=[], timer=0, lastDrawing, stockSide='A', translations=[];
  const libraryKey='velocifao-library';
  const lock=()=>busy||saving;
  const hasIds=drawing=>{
    const ids=drawing.entities.map(e=>e.id);
    return new Set(ids).size===ids.length&&ids.every(id=>Number.isSafeInteger(id)&&id>0);
  };
  function library() {
    try {
      const user=JSON.parse(localStorage.getItem(libraryKey)??'null');
      if(Array.isArray(user)) return user.map(P.tool);
    } catch {}
    return P.mergeTools([],CamEngine.presets.filter(tool=>['flat','ball','drill'].includes(tool.shape)).map((tool,index)=>({
      ...P.newTool(),...tool,name:(CamMessages.en[tool.shape==='drill'?'drillBit':tool.shape])+' Ø'+tool.diameter,number:index+1
    })));
  }
  function documentState(drawing=doc) {
    return [drawing.layers,drawing.entities,drawing.constraints,drawing.texts,drawing.units];
  }
  const sourceChanged=()=>!baseline||documentState().some((part,i)=>part!==baseline[i]);
  let stockCache;
  function effectiveStock() {
    const stock=project?.stock;
    if(!stock?.layer) return stock;
    if(stockCache?.drawing===doc&&stockCache.stock===stock) return stockCache.value;
    const value={...stock,...layerBounds(stock.layer)};
    stockCache={drawing:doc,stock,value};return value;
  }
  const currentCam=()=>P.configure({...cam(),environment:project?.environment??'milling'},effectiveStock());
  function updateCam(change) {
    const existing=doc.pluginData?.cam, next=change(existing??CamEngine.defaults());
    if(JSON.stringify(existing)!==JSON.stringify(next))
      commit(d=>({...d,pluginData:{...d.pluginData,cam:next}}),false);
  }
  function fresh(environment) {
    return {type:'velocifao',version:1,id:crypto.randomUUID?.()??String(Date.now()),environment,source:'Dessin.vcv',stock:null};
  }
  function button(parent,key,run,{icon,translate=true}={}) {
    const control=n('button',icon??(translate?t(key):key));control.type='button';
    if(translate) {
      control.title=t(key);control.setAttribute('aria-label',t(key));
      const refresh=()=>{if(!icon) control.textContent=t(key);control.title=t(key);control.setAttribute('aria-label',t(key));};
      refresh.control=control;translations.push(refresh);
    }
    control.onclick=run;parent.append(control);return control;
  }
  function modal(parent,key) {
    const dialog=n('dialog');dialog.className='fao-dialog';dialog.setAttribute('aria-label',t(key));parent.append(dialog);
    return {
      dialog,show(build) {
        translations=translations.filter(fn=>fn.control?.isConnected);
        dialog.replaceChildren(n('h2',t(key)));build(dialog);dialog.showModal();
      }
    };
  }
  function field(parent,key,value,{choices,type='number',onChange}={}) {
    const label=n('label'),input=n(choices?'select':'input');label.append(n('span',t(key)),input);parent.append(label);
    if(choices) for(const [id,text] of choices) input.add(new Option(text,id));
    else if(type==='number') Numeric.install(input);
    else input.type=type;
    if(type==='checkbox') input.checked=Boolean(value);else input.value=value??'';
    if(onChange) input.onchange=()=>onChange(valueOf(input,type,choices));
    return input;
  }
  function valueOf(input,type,choices) {
    return choices||type==='text'?input.value.trim():type==='checkbox'?input.checked:input.valueAsNumber;
  }
  const showError=(target,error)=>{
    if(error.name!=='AbortError') target.textContent=t(error.message);
  };
  async function chooseFile(extensions) {
    if(typeof window.showOpenFilePicker==='function') {
      try {
        const [handle]=await window.showOpenFilePicker({types:[{description:'VelociFAO',accept:{'application/octet-stream':extensions}}]});
        if(handle) return {handle,file:await handle.getFile()};
      } catch(error) {if(!['SecurityError','NotSupportedError'].includes(error.name)) throw error;}
    }
    return new Promise((resolve,reject)=>{
      const input=n('input');input.type='file';input.accept=extensions.join(',');
      input.onchange=()=>resolve(input.files[0]?{file:input.files[0],handle:null}:null);
      input.oncancel=()=>reject(new DOMException('','AbortError'));input.click();
    });
  }
  async function chooseFolder() {
    if(typeof window.showDirectoryPicker!=='function') throw Error('folderUnavailable');
    return window.showDirectoryPicker({mode:'readwrite'});
  }
  async function readSource(file) {
    const raw=await file.text();
    if(/\.vcv$/i.test(file.name)) {
      const drawing=Formats.native(raw), stable=hasIds(drawing);
      if(!stable) drawing.entities=drawing.entities.map((entity,i)=>({...entity,id:i+1}));
      return {drawing,raw,stable};
    }
    const {doc:drawing}= /\.svg$/i.test(file.name)?Importing.readSVG(raw):
      Formats.read(Formats.decodeDXF(await file.arrayBuffer()));
    drawing.entities=drawing.entities.map((entity,i)=>({...entity,id:i+1}));
    const colors=['#000000',...layerSequence];
    drawing.layers=drawing.layers.map((layer,i)=>({...layer,color:colors[i%colors.length]}));
    return {drawing,raw:null,stable:true};
  }
  function activate(meta,loaded,source,handle,file) {
    project=meta;sourceHandle=source;projectHandle=handle;sourceRaw=loaded.raw;
    sourceStamp=file?F.stamp(file):null;sourceStable=loaded.stable;sourceCam=loaded.drawing.pluginData?.cam;
    const state=meta.cam??{...CamEngine.defaults(),tools:library(),fileGrouping:'tool'};
    const geometry={...loaded.drawing,pluginData:{...loaded.drawing.pluginData,
      cam:P.configure({...state,environment:meta.environment},meta.stock)}};
    load(geometry,meta.source.replace(/\.vcv$/i,''),!handle);
    undo=undo.map(state=>({...state,pluginData:{...state.pluginData,cam:geometry.pluginData.cam}}));
    baseline=documentState();stockSide='A';
    dirty=!handle;refresh();fit();
  }
  async function openProject(file,handle,linked,automatic=false) {
    const meta=P.parse(await file.text());
    const stored=linked??(await F.link(meta.id))?.source;
    let source=stored, selectedFile;
    if(await F.allowed(source,'read',false)) {
      try {selectedFile=await source.getFile();} catch {}
    }
    if(!selectedFile) {
      if(automatic) return false;
      linkDialog.show(d=>{
        d.append(n('p',t('relink')+' '+meta.source));
        const error=n('output');d.append(error);
        button(d,'openSource',async()=>{
          try {
            const chosen=await chooseFile(['.vcv']);
            if(!chosen) return;
            const loaded=await readSource(chosen.file);
            const sameSource=stored&&chosen.handle&&await stored.isSameEntry(chosen.handle).catch(()=>false);
            if(!sameSource&&(chosen.file.name!==meta.source||meta.sourceStamp!==F.stamp(chosen.file))) invalidateReferences(meta);
            await finishOpen(meta,handle,chosen.handle,chosen.file,loaded);
            d.close();
          } catch(e) {showError(error,e);}
        });
        button(d,'cancel',()=>d.close());
      });
      return false;
    }
    const loaded=await readSource(selectedFile);
    await finishOpen(meta,handle,source,selectedFile,loaded);
    return true;
  }
  function invalidateReferences(meta) {
    for(const operation of meta.cam?.operations??[]) if(Array.isArray(operation.entityIds)) operation.entityIds=[0];
  }
  async function finishOpen(meta,handle,source,file,loaded) {
    const changed=meta.sourceStamp&&meta.sourceStamp!==F.stamp(file);
    if(changed&&(!meta.sourceStable||!loaded.stable)) invalidateReferences(meta);
    activate(meta,loaded,source,handle,file);
    void F.remember(meta.id,handle,source);
    message(t(changed?'sourceUpdated':'projectOpened'));
    if(!project.stock&&project.environment==='milling') showStock();
  }
  async function open() {
    if(lock()||!canReplace()) return;
    try {
      const selection=await chooseFile(['.vcvfao','.vcv','.dxf','.svg']);
      if(!selection) return;
      const {file,handle}=selection;
      if(/\.vcvfao$/i.test(file.name)) await openProject(file,handle,null);
      else await importSource(file,handle,'milling');
    } catch(error) {if(error.name!=='AbortError') message(t(error.message));}
  }
  async function importSource(file,handle,environment,beforeActivate) {
    const loaded=await readSource(file), meta=fresh(environment);
    beforeActivate?.();
    meta.source=file.name.replace(/\.[^.]+$/,'.vcv');
    activate(meta,loaded,loaded.raw?handle:null,null,file);
    if(loaded.raw&&handle) void RecentProjects.remember(handle);
    if(environment==='milling') showStock();
  }
  function newProject() {
    if(lock()||!canReplace()) return;
    newDialog.show(d=>{
      const env=field(d,'environment','milling',{choices:['milling','laser','other'].map(key=>[key,t(key)])});
      const error=n('output');d.append(error);
      button(d,'openSource',async()=>{
        try {
          const chosen=await chooseFile(['.vcv','.dxf','.svg']);
          if(!chosen) return;
          await importSource(chosen.file,chosen.handle,env.value,()=>d.close());
        } catch(e) {showError(error,e);}
      });
      button(d,'cancel',()=>d.close());
    });
  }
  function sourceText() {
    const clean=drawing=>{
      const {pluginData:stored,...native}=drawing, pluginData={...stored};
      delete pluginData.cam;
      if(sourceCam!==undefined) pluginData.cam=sourceCam;
      return Object.keys(pluginData).length?{...native,pluginData}:native;
    };
    const drawing=clean(doc);
    return JSON.stringify({...drawing,dimensionTableCsv:DimensionTable.csv(doc),
      history:ProjectHistory.pack(drawing,undo.map(clean))},null,2);
  }
  function manifest() {
    const {cam:old,...meta}=project;
    let stock=meta.stock;
    try {stock=effectiveStock();} catch {}
    return JSON.stringify({...meta,source:sourceHandle?.name??meta.source,stock,sourceStamp,sourceStable,
      cam:P.withoutPrivateCam(cam())},null,2);
  }
  async function verifySource() {
    if(sourceHandle&&sourceRaw!==null&&await (await sourceHandle.getFile()).text()!==sourceRaw) throw Error('sourceConflict');
  }
  async function writeSource(handle) {
    const payload=sourceText();
    await F.write(handle,payload);
    const file=await handle.getFile();
    sourceRaw=await file.text();
    if(sourceRaw!==payload) throw Error('copyFailed');
    sourceStamp=F.stamp(file);sourceStable=true;
  }
  async function save(as=false) {
    if(!project||lock()) return;
    if(as||!projectHandle||!sourceHandle) {showSave();return;}
    busy=true;
    try {
      await verifySource();
      if(sourceChanged()) await writeSource(sourceHandle);
      await F.write(projectHandle,manifest());
      baseline=documentState();dirty=false;
      void F.remember(project.id,projectHandle,sourceHandle);message(t('saved'));
    } catch(error) {if(error.name!=='AbortError') message(t(error.message));}
    finally {busy=false;}
  }
  function showSave() {
    saveDialog.show(d=>{
      let target=null,originalParent=null;
      const name=field(d,'projectName',projectHandle?.name.replace(/\.vcvfao$/i,'')??filename,{type:'text'});
      const output=n('output');d.append(output);
      const selection=button(d,'destination',async()=>{
        try {target=await chooseFolder();selection.textContent=t('destination')+' · '+target.name;}
        catch(error) {showError(output,error);}
      });
      const move=field(d,'moveSource',false,{type:'checkbox'});
      move.disabled=!sourceHandle;
      const locate=button(d,'sourceFolder',async()=>{
        try {
          const parent=await chooseFolder(), file=await parent.getFileHandle(sourceHandle.name);
          if(!await file.isSameEntry(sourceHandle)) throw Error('wrongSourceFolder');
          originalParent=parent;locate.textContent=t('sourceFolder')+' · '+parent.name;
        } catch(error) {showError(output,error);}
      });
      locate.hidden=true;move.onchange=()=>{locate.hidden=!move.checked;};
      button(d,'save',async()=>{
        if(lock()) return;
        const label=name.value.trim();
        if(!target||!P.safeName(label)||move.checked&&!originalParent) {output.textContent=t('saveNeedsFolder');return;}
        const old=sourceHandle;
        const oldSource={project,sourceHandle,sourceRaw,sourceStamp,sourceStable,projectHandle};
        let published=false;
        busy=true;
        try {
          await verifySource();
          const folder=await target.getDirectoryHandle(label,{create:true});
          const localSource=!old||move.checked;
          if(localSource) {
            sourceHandle=await F.newFile(folder,project.source);
            await writeSource(sourceHandle);
          } else if(sourceChanged()) await writeSource(old);
          const destination=await F.newFile(folder,label+'.vcvfao');
          if(projectHandle) project={...project,id:crypto.randomUUID?.()??String(Date.now())};
          await F.write(destination,manifest());published=true;projectHandle=destination;
          void F.remember(project.id,projectHandle,sourceHandle);
          let copied=false;
          if(old&&move.checked) {
            void RecentProjects.relocate(old,sourceHandle);
            try {
              const verified=await originalParent.getFileHandle(old.name);
              if(!await verified.isSameEntry(old)) throw Error('wrongSourceFolder');
              if(await (await verified.getFile()).text()!==oldSource.sourceRaw) throw Error('sourceConflict');
              await originalParent.removeEntry(old.name);
            } catch {copied=true;}
          } else if(sourceHandle) void RecentProjects.remember(sourceHandle);
          baseline=documentState();dirty=false;d.close();message(t(copied?'sourceCopied':'saved'));
        } catch(error) {
          if(!published) ({project,sourceHandle,sourceRaw,sourceStamp,sourceStable,projectHandle}=oldSource);
          showError(output,error);
        } finally {busy=false;}
      });
      button(d,'cancel',()=>d.close());
    });
  }
  function layerBounds(name) {
    const mm=Formats.millimeters[doc.units], bounds=[Infinity,Infinity,-Infinity,-Infinity];
    for(const entity of doc.entities) {
      if(entity.layer!==name||entity.type==='point'||!G.hasRegularStroke(entity)) continue;
      for(const [x,y] of G.boundsPoints(entity)) {
        bounds[0]=Math.min(bounds[0],x*mm);bounds[1]=Math.min(bounds[1],y*mm);
        bounds[2]=Math.max(bounds[2],x*mm);bounds[3]=Math.max(bounds[3],y*mm);
      }
    }
    if(!bounds.every(Number.isFinite)||bounds[2]-bounds[0]<.01||bounds[3]-bounds[1]<.01) throw Error('invalidStockLayer');
    return {x:bounds[0],y:bounds[1],width:bounds[2]-bounds[0],height:bounds[3]-bounds[1]};
  }
  function showStock() {
    if(!project||project.environment!=='milling') return;
    let draft={...P.stockDefaults,...project.stock};
    stockDialog.show(d=>{
      const content=n('div'),error=n('output'), actions=n('div');d.append(content,error,actions);
      const draw=()=>{
        content.replaceChildren();
        const set=key=>value=>{draft[key]=value;};
        field(content,'material',draft.material,{choices:P.materials.map(key=>[key,t(key)]),onChange:set('material')});
        field(content,'sides',draft.sides,{choices:[[1,t('oneSide')],[2,t('twoSides')]],onChange:value=>{draft.sides=Number(value);draw();}});
        if(draft.sides===2) field(content,'flip',draft.flip,{choices:['x','y','none'].map(key=>[key,t('flip-'+key)]),onChange:set('flip')});
        field(content,'stockLayer',draft.layer,{choices:[['',t('manual')],...doc.layers.filter(layer=>!layer.raster).map(layer=>[layer.name,layer.name])],
          onChange:name=>{
            try {draft={...draft,...(name?layerBounds(name):null),layer:name};error.textContent='';}
            catch(e) {showError(error,e);}
            draw();
          }});
        for(const key of ['width','height','thickness','x','y','dx','dy'])
          field(content,key,draft[key],{onChange:set(key)}).disabled=Boolean(draft.layer)&&['width','height','x','y'].includes(key);
        field(content,'z',draft.z,{choices:['surface','table'].map(key=>[key,t(key)]),onChange:set('z')});
        const grid=n('div');grid.className='fao-origin-grid';grid.setAttribute('aria-label',t('anchor'));
        ['↖','↑','↗','←','⊙','→','↙','↓','↘'].forEach((mark,index)=>{
          const control=button(grid,mark,()=>{draft.anchor=index;draw();},{translate:false});
          control.title=t('anchor')+' '+(index+1);control.setAttribute('aria-label',control.title);
          control.setAttribute('aria-pressed',String(draft.anchor===index));
        });
        content.append(n('p',t('anchor')),grid);
      };
      draw();
      button(actions,'confirm',()=>{
        try {
          project.stock=P.stock(draft);
          updateCam(state=>P.configure(state,project.stock));dirty=true;stockSide='A';d.close();refresh();fit();
        } catch(e) {showError(error,e);}
      });
      button(actions,'cancel',()=>d.close());
      button(actions,'importStock',async()=>{
        try {
          const selection=await chooseFile(['.vcvstock']);
          if(!selection) return;
          const data=JSON.parse(await selection.file.text());
          if(data.type!=='velocifao-stock'||data.version!==1) throw Error('invalidStock');
          draft=P.stock({...data.stock,layer:''});draw();
        } catch(e) {showError(error,e);}
      });
      button(actions,'exportStock',()=>{
        try {downloadJSON({type:'velocifao-stock',version:1,stock:P.stock(draft)},'brut.vcvstock');}
        catch(e) {showError(error,e);}
      });
    });
  }
  async function machining(kind) {
    if(!project||project.environment!=='milling') return;
    if(!project.stock) {showStock();return;}
    try {
      updateCam(()=>currentCam());
      await VelocivectorPlugins.openWorkshop('cam','cam',kind?{requestedKind:kind,requestedFace:stockSide}:undefined);
    } catch(e) {message(t(e.message));}
  }
  function generate() {
    window.clearTimeout(timer);
    if(!project||project.environment!=='milling'||!project.stock||typeof CamEngine==='undefined') {downloads.replaceChildren();preview=[];requestDraw();return;}
    const factor=Formats.millimeters[doc.units];
    const geometry={trace:G.trace,parts:G.strokeParts,constructionAt:G.constructionAt,offset:Edit.offsetTrace};
    try {
      const state=currentCam();
      const result=CamEngine.analyze(state,doc,geometry,factor);
      preview=result.jobs;downloads.replaceChildren();
      const {files}=CamEngine.programs(state,doc,geometry,factor,result);
      for(const file of files) button(downloads,file.name,()=>download(file.encode(),file.name,file.type),{translate:false});
      exportReport.textContent='';
    } catch(error) {
      downloads.replaceChildren();
      exportReport.textContent=(error.operation?error.operation+' · ':'')+(CamMessages[I18n.language]?.[error.message]??t(error.message));
    }
    requestDraw();
  }
  function draw(ctx,projectPoint) {
    if(!project?.stock) return;
    const mm=Formats.millimeters[doc.units], toScreen=([x,y])=>projectPoint([x/mm,y/mm]);
    let s;
    try {s=effectiveStock();} catch {return;}
    const stroke=(points,color,width,dashes=[])=>{
      if(!points.length) return;
      ctx.beginPath();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.setLineDash(dashes);ctx.moveTo(...toScreen(points[0]));
      for(const point of points.slice(1)) ctx.lineTo(...toScreen(point));
      ctx.stroke();
    };
    ctx.save();
    const {x,y,width:w,height:h}=s;
    stroke([[x,y],[x+w,y],[x+w,y+h],[x,y+h],[x,y]],'#ad8550',1.5,[7,4]);
    if(typeof CamEngine!=='undefined') {
      const frame=P.frame(s,stockSide==='B'), inverse=CamEngine.transform(frame,true);
      const [u,v]=inverse([0,0]), size=7*mm/camera.scale;
      stroke([[u-size,v],[u+size,v]],'#d48b36',1.5);stroke([[u,v-size],[u,v+size]],'#d48b36',1.5);
      for(const job of preview) if(job.op.face===stockSide&&job.op.visible!==false) {
        const back=CamEngine.transform(job.frame,true);
        for(const path of [...job.paths,...job.finishing]) {
          const points=path.map(back);
          if(points.length>1) stroke(points,job.op.color??'#297fc4',2.6,[4,4]);
          else {
            ctx.beginPath();ctx.setLineDash([3,3]);ctx.strokeStyle=job.op.color??'#297fc4';
            ctx.arc(...toScreen(points[0]),Math.max(3,job.tool.diameter/2*camera.scale/mm),0,2*Math.PI);ctx.stroke();
          }
        }
      }
    }
    ctx.restore();
  }
  function reference(point) {
    if(stockSide!=='B') return point;
    let stock;
    try {stock=effectiveStock();} catch {return point;}
    if(stock?.sides!==2||stock.flip==='none') return point;
    const factor=Formats.millimeters[doc.units];
    return stock.flip==='x'?[(2*stock.x+stock.width)/factor-point[0],point[1]]:
      [point[0],(2*stock.y+stock.height)/factor-point[1]];
  }
  function bounds() {
    try {
      const s=effectiveStock();
      if(!s) return [];
      const mm=Formats.millimeters[doc.units];
      return [[s.x/mm,s.y/mm],[(s.x+s.width)/mm,(s.y+s.height)/mm]];
    } catch {return [];}
  }
  function writeLibrary(tools) {
    const ordered=P.sortTools(tools);
    if(JSON.stringify(ordered).length>400000) throw Error('invalidTool');
    for(const item of ordered) if(item.shape==='custom') {
      const profile=Formats.validateNative({version:1,...item.profile.drawing});
      if(profile.layers.length!==1||profile.layers[0].raster||!profile.entities.some(e=>e.type!=='point')) throw Error('invalidProfile');
    }
    try {localStorage.setItem(libraryKey,JSON.stringify(ordered));} catch {}
    if(project) updateCam(state=>({...state,tools:ordered}));
  }
  function showLibrary() {
    let items=project?cam().tools.slice():library(), selectedId=items[0]?.id;
    let draft=items[0]?{...items[0],vc:{...items[0].vc}}:P.newTool();
    let replacement=false, material=project?.stock?.material??'wood';
    libraryDialog.show(d=>{
      const body=n('div'), rack=n('div'), editor=n('div'), error=n('output');
      body.className='fao-tool-body';rack.className='fao-tool-list';editor.className='fao-tool-editor';
      body.append(rack,editor);d.append(body,error);
      const pick=item=>{
        selectedId=item?.id;
        draft=item?{...item,vc:{...item.vc}}:P.newTool();
        render();
      };
      function render() {
        rack.replaceChildren();editor.replaceChildren();
        for(const item of P.sortTools(items)) {
          const name=button(rack,item.number+' · '+item.name,()=>pick(item),{translate:false});
          name.setAttribute('aria-pressed',String(item.id===selectedId));
        }
        button(rack,'addTool',()=>pick());
        const columns=[n('div'),n('div'),n('div')];
        columns.forEach(column=>editor.append(column));
        const set=(column,key,options={})=>field(column,options.label??key,draft[key],{...options,onChange:value=>{
          draft[key]=value;
          if(key==='shape') {
            if(value==='drill') draft.angle=120;
            if(value==='chamfer') draft.angle=90;
            render();
          } else if(key==='speedMode') render();else speed();
        }});
        set(columns[0],'name',{type:'text'});
        set(columns[0],'number');
        set(columns[0],'shape',{choices:P.shapes.map(key=>[key,t(key==='drill'?'drillBit':key)])});
        set(columns[0],'diameter');
        if(draft.shape==='radius') set(columns[0],'radius',{label:'radiusValue'});
        if(['drill','chamfer'].includes(draft.shape)) set(columns[0],'angle');
        if(draft.shape==='custom') {
          button(columns[0],'toolProfile',async()=>{
            try {
              const selected=await chooseFile(['.vcv']);
              if(!selected) return;
              const {drawing}=await readSource(selected.file);
              if(drawing.layers.length!==1||drawing.layers[0].raster||!drawing.entities.some(e=>e.type!=='point')) throw Error('invalidProfile');
              draft.profile={name:selected.file.name,drawing:{units:drawing.units,layers:drawing.layers,entities:drawing.entities}};
              render();
            } catch(e) {showError(error,e);}
          });
          if(draft.profile) columns[0].append(n('p',draft.profile.name));
        }
        for(const key of ['maxStep','finishStep','maxDepth','feed','plunge']) set(columns[1],key);
        set(columns[2],'speedMode',{choices:[['rpm',t('rpm')],['cut',t('vc')]]});
        const rpmValue=n('output');
        if(draft.speedMode==='rpm') set(columns[2],'rpm');
        else {
          field(columns[2],'material',material,{choices:P.materials.map(key=>[key,t(key)]),onChange:value=>{material=value;render();}});
          field(columns[2],'vc',draft.vc[material]??'',{onChange:value=>{
            if(Number.isFinite(value)&&value>0) draft.vc[material]=value;else delete draft.vc[material];speed();
          }});
          columns[2].append(rpmValue);
        }
        function speed() {
          const vc=draft.vc[material];
          rpmValue.textContent=vc&&draft.diameter>0?t('rpm')+' · '+Math.round(P.rpm(draft.diameter,vc)):'';
        }
        speed();
        button(columns[2],'confirm',()=>{
          try {
            const next=P.tool(draft);
            if(selectedId) items=P.sortTools(items.map(item=>item.id===selectedId?{...next,id:selectedId}:item));
            else {
              const merged=P.mergeTools(items,[next]);
              const added=merged.find(item=>!items.some(old=>old.id===item.id));
              items=merged;selectedId=added?.id;
            }
            writeLibrary(items);error.textContent='';
            pick(items.find(item=>item.id===selectedId));
          } catch(e) {showError(error,e);}
        });
        button(columns[2],'removeTool',()=>{
          if(project&&cam().operations.some(op=>op.tool===selectedId)) {error.textContent=t('toolInUse');return;}
          items=items.filter(item=>item.id!==selectedId);writeLibrary(items);pick(items[0]);
        }).disabled=!selectedId;
      }
      const actions=n('div');d.append(actions);
      field(actions,'replaceTools',replacement,{type:'checkbox',onChange:value=>{replacement=value;}});
      button(actions,'importTools',async()=>{
        try {
          const selected=await chooseFile(['.vcvtools']);
          if(!selected) return;
          const data=JSON.parse(await selected.file.text());
          if(data.type!=='velocifao-tools'||data.version!==1||!Array.isArray(data.tools)) throw Error('invalidTool');
          if(replacement&&project&&cam().operations.some(op=>items.some(item=>item.id===op.tool))) throw Error('toolInUse');
          items=P.mergeTools(items,data.tools,replacement);writeLibrary(items);pick(items[0]);
        } catch(e) {showError(error,e);}
      });
      button(actions,'exportTools',()=>downloadJSON({type:'velocifao-tools',version:1,tools:items},'outils.vcvtools'));
      button(actions,'close',()=>d.close());
      render();
    });
  }
  function refresh() {
    if(!left||typeof CamEngine==='undefined') return;
    layerOpacity.value=doc.layers.find(layer=>layer.name===activeLayer)?.opacity??100;
    const enabled=project?.environment==='milling';
    for(const item of machiningButtons) item.disabled=!enabled;
    split.disabled=!enabled;openOperations.disabled=!enabled;
    workspaceType.textContent=project?t(project.environment):'VelociFAO';
    const stock=project?.stock;
    sidePicker.hidden=stock?.sides!==2;
    sidePicker.value=stockSide;
    split.checked=cam().fileGrouping!=='operation';
    if(tool==='select'&&!modification) {
      $('toolName').textContent=t('selection');$('help').textContent=t('selectTraces');
      $('hint').textContent=t('selectTraces');
    }
    const values=[doc,project?.stock,project?.environment];
    if(!lastDrawing||values.some((part,i)=>part!==lastDrawing[i])) {
      lastDrawing=values;window.clearTimeout(timer);downloads.replaceChildren();
      timer=setTimeout(generate,70);
    }
  }
  function refreshLanguage() {
    translations=translations.filter(item=>item.control?.isConnected);
    for(const item of translations) item();
    heading.textContent=t('programs');
    sidePicker.parentElement.firstElementChild.textContent=t('face');
    split.parentElement.firstElementChild.textContent=t('groupTool');
    layerOpacity.parentElement.firstElementChild.textContent=t('opacity');
    const selectButton=left.querySelector('[data-tool=select]');
    if(selectButton) {selectButton.title=t('selection');selectButton.setAttribute('aria-label',t('selection'));}
    if(tool==='select') {$('toolName').textContent=t('selection');$('help').textContent=t('selectTraces');}
    refresh();
  }
  const left=$('tools'),right=$('optionsScroll'),bar=document.querySelector('.menu-bar');
  document.body.classList.add('fao-mode');document.title='VelociFAO 0.0.1 pre-alpha';
  document.querySelector('.app-brand b').textContent=document.title;
  const logo='velocifao/logo.svg';
  document.querySelector('.app-brand img').src=logo;
  for(const item of document.querySelectorAll('link[rel=icon]')) {item.href=logo;item.type='image/svg+xml';}
  for(const id of ['drawingMenu','constraintMenu','pluginsMenu','modificationMenu']) $(id).closest('details').hidden=true;
  for(const id of ['recentProjects','import','importRaster','quickExport','openAbout']) $(id).hidden=true;
  for(const id of ['new','open','save','saveAs']) {
    const action={new:newProject,open,save:()=>save(),saveAs:()=>save(true)}[id];
    menuAction($(id),action);
  }
  const toolMenu=n('details');toolMenu.className='app-menu';
  const toolSummary=n('summary',t('tools')), toolActions=n('div');toolActions.className='menu-popup';
  toolMenu.append(toolSummary,toolActions);bar.insertBefore(toolMenu,bar.children[1]);menus.push(toolMenu);
  const openLibrary=button(toolActions,'library',showLibrary);menuAction(openLibrary,showLibrary);
  const refreshSummary=()=>{toolSummary.textContent=t('tools');};refreshSummary.control=toolSummary;translations.push(refreshSummary);
  const workspaceType=n('output');workspaceType.className='fao-workspace-type';bar.after(workspaceType);
  const machiningButtons=[
    button(left,'stock',showStock,{icon:'▣'}),
    ...[['profile','▱'],['pocket','▧'],['drill','⊕']].map(([kind,icon])=>button(left,kind,()=>machining(kind),{icon}))
  ];
  const toolsForSelection=(button)=>button.getAttribute('data-tool')==='select';
  for(const item of left.querySelectorAll('[data-tool]')) if(!toolsForSelection(item)) item.classList.add('fao-cad-only');
  const opacityRow=n('div');opacityRow.className='fao-layer-opacity';
  const layerOpacity=field(opacityRow,'opacity',100,{type:'range',onChange:()=>editLayer(activeLayer,{opacity:Number(layerOpacity.value)})});
  layerOpacity.min=0;layerOpacity.max=100;
  $('layers').after(opacityRow);
  const output=n('section');output.className='fao-outputs';right.append(output);
  const heading=n('h2',t('programs')),exportReport=n('output'),downloads=n('div');
  output.append(heading);
  const sidePicker=field(output,'face','A',{choices:[['A','A'],['B','B']],onChange:value=>{stockSide=value;fit();}});
  const setFaceVisible=(visible)=>{sidePicker.parentElement.hidden=!visible;};
  const split=field(output,'groupTool',true,{type:'checkbox',
    onChange:value=>updateCam(state=>({...state,fileGrouping:value?'tool':'operation',splitFace:true,splitTool:true}))});
  const openOperations=button(output,'operations',()=>machining());
  output.append(exportReport,downloads);
  const newDialog=modal(document.body,'newProject'),saveDialog=modal(document.body,'projectFolder'),
    stockDialog=modal(document.body,'stock'),linkDialog=modal(document.body,'openSource'),libraryDialog=modal(document.body,'library');
  dimensionOpacity=0;$('dimensionOpacity').value=0;$('dimensionOpacityValue').textContent='0 %';
  const refreshPanels=()=>{setFaceVisible(project?.stock?.sides===2);};
  void VelocivectorPlugins.start().then(async()=>{
    refreshPanels();refreshLanguage();
    const last=await F.link('last');
    if(last&&await F.allowed(last.project)&&!project&&!dirty) {
      try {await openProject(await last.project.getFile(),last.project,last.source,false);}
      catch(error) {message(t(error.message));}
    }
  });
  return {open,save,refresh:()=>{refreshPanels();refresh();},refreshLanguage,draw,reference,bounds};
})();

