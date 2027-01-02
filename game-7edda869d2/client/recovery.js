// Keep recovery copies out of localStorage so a long raid log does not crowd
// out the live game. A file download is still needed for device loss.
import { packSave, readCopy } from './backup.js';

let opening;
function database(){
  if(!opening)opening=new Promise((resolve,reject)=>{
    const req=indexedDB.open('kestrel-recovery',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('careers');
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>resolve(req.result);
  }).catch(e=>{opening=null;throw e;});
  return opening;
}

export function validPoints(rows,id){
  return (Array.isArray(rows)?rows:[]).map(readCopy).filter(r=>r.who?.id===id && Number.isFinite(Date.parse(r.who.made)));
}

export function rotatePoints(rows,id,text,force=false){
  const fresh=readCopy(text);
  if(!fresh.who || fresh.who.id!==id)throw Error('Save unavailable');
  const valid=validPoints(rows,id), last=valid[0];
  if(last){
    const elapsed=Date.parse(fresh.who.made)-Date.parse(last.who.made);
    if(!force && fresh.who.raids===last.who.raids && elapsed>=0 && elapsed<1200000)return null;
    if(JSON.stringify(fresh.copy.files)===JSON.stringify(last.copy.files))return null;
  }
  return [text,...valid.slice(0,2).map(p=>JSON.stringify(p.copy))];
}

export async function recoveryPoints(id,store=null,force=false){
  const db=await database();
  const text=store?packSave(store,id):null;
  if(store&&!text)throw Error('No local save');
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('careers',store?'readwrite':'readonly'),table=tx.objectStore('careers');
    const request=table.get(id);
    let points;
    request.onsuccess=()=>{
      const rows=request.result||[];
      const next=store&&rotatePoints(rows,id,text,force);
      if(next)table.put(next,id);
      points=validPoints(next||rows,id);
    };
    tx.oncomplete=()=>resolve(points);
    tx.onabort=()=>reject(tx.error);
  });
}

export async function forgetRecovery(id){
  const db=await database();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('careers','readwrite');
    tx.objectStore('careers').delete(id);
    tx.oncomplete=()=>resolve();
    tx.onabort=()=>reject(tx.error);
  });
}
