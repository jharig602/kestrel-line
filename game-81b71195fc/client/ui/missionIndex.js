// Read only. One quest can have several stops, but each stop lists it just once.
import { anywhereQuest } from './questSignals.js';
import { questsFor } from '../../shared/data/quests.js';
import { whose } from '../../shared/data/sides.js';
import { mapDef } from '../../shared/world/maps/index.js';
import { objectivePlace } from '../../shared/world/floors.js';

export function series(q){
  if(q.chapter)return {id:'train',name:'Train 217',part:q.chapter};
  if(q.nightChapter)return {id:'night',name:'Night Line',part:q.nightChapter};
  return q.arc||{id:'single',name:'Independent jobs'};
}
export function stopFor(q,g){
  const map=g.map||q.district;
  if(!map)return null;
  const def=mapDef(map),zone=g.zone;
  const spot=zone&&def.zones.find(z=>z.id===zone);
  const exit=g.via&&def.extracts?.find(e=>e.id===g.via);
  const label=spot?objectivePlace(def,zone):exit?.name||'Map-wide';
  return {map,name:def.name,label,spot,exit,key:map+'/'+(zone||g.via||'*')};
}
export function jobStops(q){
  if(anywhereQuest(q))return [];
  const sites=new Map();
  for(const g of q.goals){
    const stop=stopFor(q,g);
    if(stop)sites.set(stop.key,stop);
  }
  // A generic leg (such as extracting) doesn't need a second entry if the
  // job already has a named destination on that same map.
  for(const s of sites.values())if(s.spot||s.exit)sites.delete(s.map+'/*');
  return [...sites.values()];
}
export function journalGroups(rows,mode,map=''){
  const groups=new Map();
  for(const row of rows){
    const q=row[0], arc=series(q);
    const sites=jobStops(q).filter(s=>!map||s.map===map);
    const bins=mode==='story'?[arc]:sites.length?sites.map(s=>mode==='map'?{id:s.map,name:s.name}:
      {id:s.key,name:s.name+' · '+s.label}):[{id:'any',name:'Any map'}];
    for(const {id,name} of bins){
      if(!groups.has(id))groups.set(id,{id,name,rows:[]});
      const group=groups.get(id);
      if(group.rows.at(-1)!==row)group.rows.push(row);
    }
  }
  const result=[...groups.values()];
  if(mode==='story'){
    for(const group of result)if(group.id!=='single')group.rows.sort(([a],[b])=>series(a).part-series(b).part);
    return result.sort((a,b)=>Number(a.id==='single')-Number(b.id==='single'));
  }
  return result.sort((a,b)=>Number(a.id==='any')-Number(b.id==='any')||a.name.localeCompare(b.name));
}
export const needsExit=g=>['visit','event','plant','leave','extract'].includes(g.do);
export function startLog(p,role){
  if(!p)return null;
  const side=role==='scav'?'scav':'contractor', jobs=whose(p,side).quests;
  return {side,rows:questsFor(side).filter(q=>jobs[q.id]?.s==='active').map(q=>[q,[...jobs[q.id].g]])};
}
// Only count streamed progress. Held visits are called out separately because
// the host settles them and exit-only goals after the last field update.
export function fieldLog(start,p,held,result){
  if(!start||!p)return [];
  const now=whose(p,start.side).quests,out=result.how==='extracted';
  const rows=[];
  for(const [q,prior] of start.rows){
    const job=now[q.id];
    if(!job)continue;
    const steps=[];
    q.goals.forEach((g,i)=>{
      const from=prior[i]||0,to=job.g[i]||0,n=g.n||1;
      if(from>=n)return;
      if(to>from)steps.push({g,text:from+' → '+to+' of '+n});
      else if(held?.some(([id,k])=>q.id===id&&k===i))steps.push({g,text:out?'Reached · extracted':'Lost on departure'});
      else if(out&&g.do==='leave'&&(!g.map||g.map===result.map))steps.push({g,text:'Extracted · check Tasks'});
      else if(out&&g.do==='extract'&&(!g.map||g.map===result.map)&&(!g.via||g.via===result.detail.via))
        steps.push({g,text:'Exit reached'});
    });
    if(steps.length)rows.push({q,steps});
  }
  return rows;
}
