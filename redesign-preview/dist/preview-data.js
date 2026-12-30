(function(){
"use strict";
const database=new Promise((resolve,reject)=>{const r=indexedDB.open('ps-preview-control-v1',1);r.onupgradeneeded=()=>r.result.createObjectStore('settings');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
const operation=async(mode,fn)=>{const db=await database;return new Promise((resolve,reject)=>{const t=db.transaction('settings',mode),r=fn(t.objectStore('settings'));t.oncomplete=()=>resolve(r.result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error)})};
const get=k=>operation('readonly',s=>s.get(k)),set=(k,v)=>operation('readwrite',s=>s.put(v,k)),remove=k=>operation('readwrite',s=>s.delete(k));
const safeUrl=u=>typeof u==='string'&&(/^\/assets\/[\w./-]+$/.test(u)||/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(u));
window.PSPreview={get,set,remove,safeUrl,ready:database,defaultGallery:id=>(window.PS_ADMIN_CATALOG||[]).find(p=>p.id===id)?.gallery||[]};
})();
