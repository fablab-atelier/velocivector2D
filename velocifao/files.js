'use strict';
const VelociFaoFiles=(()=>{
  const database=new Promise(resolve=>{
    try {
      const request=indexedDB.open('velocifao-links',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('projects');
      request.onsuccess=()=>resolve(request.result);
      request.onerror=request.onblocked=()=>resolve(null);
    } catch {resolve(null);}
  });
  async function databaseLink(key,record) {
    const db=await database;
    if(!db) return null;
    return new Promise(resolve=>{
      try {
        const transaction=db.transaction('projects',record===undefined?'readonly':'readwrite');
        const store=transaction.objectStore('projects');
        const request=record===undefined?store.get(key):store.put(record,key);
        transaction.oncomplete=()=>resolve(request.result??null);
        transaction.onabort=()=>resolve(null);
      } catch {resolve(null);}
    });
  }
  function link(key,record) {
    const result=databaseLink(key,record);
    if(record!==undefined) return result;
    return new Promise(resolve=>{
      const deadline=setTimeout(()=>resolve(null),750);
      result.then(data=>{clearTimeout(deadline);resolve(data);},()=>{clearTimeout(deadline);resolve(null);});
    });
  }
  async function write(handle,text) {
    const stream=await handle.createWritable();
    try {await stream.write(text);await stream.close();}
    catch(error) {await stream.abort().catch(()=>{});throw error;}
  }
  async function newFile(folder,name) {
    try {
      await folder.getFileHandle(name);
      throw Error('fileExists');
    } catch(error) {
      if(error.name!=='NotFoundError') throw error;
    }
    return folder.getFileHandle(name,{create:true});
  }
  async function allowed(handle,mode='read',prompt=false) {
    if(!handle) return false;
    try {
      if(!handle.queryPermission||await handle.queryPermission({mode})==='granted') return true;
      return prompt&&await handle.requestPermission({mode})==='granted';
    } catch {return false;}
  }
  async function remember(id,project,source) {
    if(!project||!source) return;
    const record={project,source};
    await link(id,record);await link('last',record);
  }
  const stamp=file=>file.lastModified+':'+file.size;
  return {link,write,newFile,allowed,remember,stamp};
})();
