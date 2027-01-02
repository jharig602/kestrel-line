// Detailed reports can include squad names and positions. Keep them on this
// device, out of profile transfers, raid telemetry, and the shareable log.
// The host supplies the same start timestamp as the Stats row. Never match
// by order, duration, or the end timestamp on the result.
const recent=new Map();
let connection;
async function owner(token){
  const bytes=new TextEncoder().encode('kestrel-report/'+token);
  const hash=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
}

function open(){
  if(!connection)connection=new Promise((resolve,reject)=>{
    const req=indexedDB.open('kestrel.reports',1);
    req.onupgradeneeded=()=>req.result.createObjectStore('reports');
    req.onerror=()=>reject(req.error);
    req.onsuccess=()=>{
      const db=req.result;
      db.onversionchange=()=>{db.close();connection=null;};
      resolve(db);
    };
  });
  return connection;
}

async function access(mode,run){
  const db=await open();
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('reports',mode);
    const request=run(tx.objectStore('reports'));
    tx.oncomplete=()=>resolve(request.result);
    tx.onabort=()=>reject(tx.error);
  });
}

export async function archiveReport(token,at,r,changes,goalLine){
  if(!token||!Number.isSafeInteger(at)||!r?.stats||!r.detail)return;
  try{
    // Snapshot only the debrief. Quest definitions can include callbacks.
    const {map,role,how,detail,stats,story,seconds,training,distinctions,
      levelUp,rep,courier,bounties,badge,team,ledger}=r;
    const entry=JSON.parse(JSON.stringify({
      result:{map,role,how,detail,stats,story,seconds,training,distinctions,
        levelUp,rep,courier,bounties,badge,team,ledger},
      changes:changes.map(({q:{name,side,chapter,nightChapter,arc},steps})=>
        ({q:{name,side,chapter,nightChapter,arc},steps:steps.map(({g,text})=>({label:goalLine(g),text}))}))
    }));
    // A small session cache also works in browsers without persistent storage.
    recent.set(at,{token,entry});
    if(recent.size>40)recent.delete(recent.keys().next().value);
    const key=[await owner(token),at];
    await access('readwrite',store=>store.put(entry,key));
  }catch{ /* Storage restrictions must never block a result or save. */ }
}

export async function reportDates(token){
  const dates=new Set();
  if(!token)return dates;
  for(const [at,row] of recent)if(row.token===token)dates.add(at);
  if(typeof indexedDB==='undefined')return dates;
  try{
    const id=await owner(token);
    const range=IDBKeyRange.bound([id,0],[id,Number.MAX_SAFE_INTEGER]);
    const keys=await access('readonly',store=>store.getAllKeys(range));
    for(const [,at] of keys)dates.add(at);
  }catch{ /* Session only. */ }
  return dates;
}

export async function readReport(token,row){
  if(!token||row.how==='unfinished')return null;
  try{
    const cached=recent.get(row.at);
    const key=cached?.token===token?null:[await owner(token),row.at];
    const entry=key?await access('readonly',store=>store.get(key)):cached.entry;
    const r=entry?.result;
    if(r?.map===row.map&&r.role===row.role&&r.how===row.how&&r.stats&&r.detail)return entry;
  }catch{ /* An unreadable entry still has its original Stats summary. */ }
  return null;
}

export async function forgetReports(token){
  for(const [at,row] of recent)if(row.token===token)recent.delete(at);
  if(typeof indexedDB==='undefined')return;
  const id=await owner(token);
  await access('readwrite',store=>store.delete(IDBKeyRange.bound([id,0],[id,Number.MAX_SAFE_INTEGER])));
}
