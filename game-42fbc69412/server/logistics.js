import { forecastPrice } from '../shared/data/dispatch.js';
import { TRACE, rung } from '../shared/tuning.js';
import { itemDef, hasItem, makeItem } from '../shared/items/registry.js';
import { locate, addToGrid, consume, takeItem } from '../shared/items/inventory.js';
import { RECIPES, craftLevel, skillFor } from '../shared/data/workshop.js';
import { sectionPlan } from '../shared/items/sections.js';
import { consolidate, locked, fixed, surplus } from '../shared/data/logistics.js';
import { traceable, tracePrice, logOf, prizes, shipments, salvage, weekly, weekOf, dayMs } from '../shared/data/dispatch.js';
import { sellBest, putOnBench, learn } from './economy.js';
import { mapIds } from '../shared/world/maps/index.js';
import { WEAPONS } from '../shared/items/weapons.js';

export function rememberItems(p,items){
  const seen=new Set(p.logistics.seen);
  for(const it of items){
    if(!it||!hasItem(it.id))continue;
    seen.add(it.id);
    for(const part of [it.magazine,...Object.values(it.mods||{}),...(it.keys||[])])if(part&&hasItem(part.id))seen.add(part.id);
  }
  p.logistics.seen=[...seen];
}
export function recordRun(p,r,now=Date.now()){
  const log=p.logistics??=logOf(p), s=r.stats, out=r.how==='extracted';
  if(out)rememberItems(p,s.loot||[]);
  const kills=s.kills.filter(k=>Object.hasOwn(WEAPONS,k.weapon));
  for(const k of kills)log.kills[k.weapon]=(log.kills[k.weapon]||0)+1;
  const best=log.records;
  for(const [key,value] of Object.entries({kills:s.kills.length,damage:Math.round(s.damage||0),loot:out?s.looted:0,
    metres:Math.round(Math.max(0,...kills.map(k=>k.metres||0))),revives:s.lifts||0,assists:s.assists||0}))
    best[key]=Math.max(best[key]||0,value||0);
  if(out&&r.role!=='scav'&&!log.maps.includes(r.map))log.maps.push(r.map);
  const scores=Object.values(log.kills);
  const goals=[scores.some(n=>n>=25),scores.filter(n=>n>=10).length>=3,mapIds().every(id=>log.maps.includes(id)),
    out&&s.looted>=100000&&kills.length>=5];
  for(const [i,c] of prizes.entries())if(goals[i]&&!p.wardrobe.owned.includes(c.id)){
    p.wardrobe.owned.push(c.id);(r.distinctions??=[]).push(c.name+' dye');
  }
  if(r.role==='scav')return;
  const week=weekOf(now),[id,name,,target]=weekly(now);
  if(log.weekly?.week!==week)log.weekly={week,n:0};
  const w=log.weekly;
  if(w.n>=target)return;
  const gain=id==='vessel'?kills.length:!out?0:id==='marchetti'?s.looted:
    (s.loot||[]).filter(it=>itemDef(it.id).type==='med').reduce((n,it)=>n+it.n,0);
  w.n=Math.min(target,w.n+(gain||0));
  if(w.n===target){
    p.money+=16000;s.xp+=450;
    (r.bounties??=[]).push({name,pay:16000,xp:450});
  }
}

export function protect(p,m,fn){
  const locks=p.logistics?.locks;
  if(!locks?.length)return fn(p);
  const at=m.uid&&locate(p,m.uid);
  if(['reclaim','sell','sellBest','fleaList','teamMail','recycle'].includes(m.op)&&at&&fixed(p,at.item))return 'Unlock this item first';
  if(!['give','upgrade','addParts','craft','cleanGun','repair','exchange','shipment','startBatch'].includes(m.op))return fn(p);
  // Commit consumption only after checking the protected quantities.
  const draft=structuredClone(p),err=fn(draft);
  if(err)return err;
  for(const uid of locks){
    const old=locate(p,uid)?.item,next=locate(draft,uid)?.item;
    if(old&&(!next||next.n<old.n||next.left<old.left))return 'Unlock reserved supplies first';
  }
  Object.assign(p,draft);return null;
}
export function logistics(p,m,now=Date.now()){
  const log=p.logistics??=logOf(p),id=m.id;
  const item=()=>locate({stash:p.stash},m.uid)?.item;
  const recipe=RECIPES.find(r=>r.id===id);
  const toggle=(list,value,max)=>{
    if(list.includes(value))list.splice(list.indexOf(value),1);
    else if(list.length<max)list.push(value);
    else return 'No more space on this list';
    return null;
  };
  switch(m.op){
    case 'stashSections':{
      const plan=sectionPlan(m.sections,p.stash);
      if(!plan)return 'Check the sections for overlap or cells outside your stash';
      log.sections=plan;
      return null;
    }
    case 'lockItem':{
      const at=locate(p,m.uid);
      if(!at?.entry&&at?.c!=='equip')return 'Select gear or a stack first';
      return toggle(log.locks,m.uid,500);
    }
    case 'wish':
      if(typeof id!=='string'||!hasItem(id)||!Number.isSafeInteger(m.n)||m.n<0||m.n>999)return 'Choose a quantity from 0 to 999';
      if(!m.n)delete log.wishes[id];
      else if(!log.wishes[id]&&Object.keys(log.wishes).length>=40)return 'Remove a request first';
      else log.wishes[id]=m.n;
      return null;
    case 'combineSupplies':return consolidate(p);
    case 'surplus':{
      const rows=surplus(p);
      if(!rows.length||JSON.stringify(rows)!==m.quote)return 'Stock changed. Review the sale again';
      const draft=structuredClone(p);
      for(const row of rows){const err=sellBest(draft,row.uid,row.price);if(err)return err;}
      Object.assign(p,draft);return null;
    }
    case 'pinRecipe':return recipe?toggle(log.pins,id,12):'Unknown recipe';
    case 'queueRecipe':
      if(!recipe||log.queue.length>=8)return 'Choose up to eight recipes';
      log.queue.push(id);return null;
    case 'unqueue':
      if(!Number.isInteger(m.index)||log.queue[m.index]!==id)return 'The queue changed';
      log.queue.splice(m.index,1);return null;
    case 'startBatch':{
      if(!log.queue.length||JSON.stringify(log.queue)!==m.quote)return 'Review the queue again';
      const stash=structuredClone(p.stash),deliveries=[];
      for(const key of log.queue){
        const r=RECIPES.find(x=>x.id===key);
        if(!r||(p.stations[r.station]||0)<r.level)return 'Upgrade the station for '+itemDef(key).name;
        if(craftLevel(p)<skillFor(r))return itemDef(key).name+' needs Crafting level '+skillFor(r);
        const err=putOnBench(p,r,stash,deliveries,now);
        if(err)return err;
      }
      for(const key of log.queue)learn(p,RECIPES.find(x=>x.id===key));
      p.returns.push(...deliveries);p.stash=stash;log.queue=[];return null;
    }
    case 'shipment':{
      const offer=shipments(p,now).find(o=>o.handler===m.handler);
      if(!offer?.left||m.quote!==JSON.stringify(offer))return 'Shipment changed or sold out';
      const stash=structuredClone(p.stash);
      if(offer.cost>p.money)return 'Not enough marks';
      for(const [part,n] of Object.entries(offer.trade||{}))if(consume([stash],part,n)!==n)return 'Missing '+itemDef(part).name;
      if(!addToGrid(stash,makeItem(offer.id,{mag:0})))return 'Make room in your stash';
      if(log.delivery?.day!==offer.day)log.delivery={day:offer.day,used:{}};
      log.delivery.used[offer.handler]=(log.delivery.used[offer.handler]||0)+1;
      p.stash=stash;p.money-=offer.cost;return null;
    }
    case 'recycle':{
      const it=item(),out=salvage(it,p.stations.recycler);
      if(!out||m.quote!==JSON.stringify(out)||locked(p,it)||p.insured.includes(m.uid))return 'Select empty, unlocked, uninsured equipment';
      const stash=structuredClone(p.stash);
      if(!takeItem({stash},m.uid,true))return 'Empty the item first';
      for(let i=0;i<out.n;i++)if(!addToGrid(stash,makeItem(out.id)))return 'Free up stash space';
      p.stash=stash;return null;
    }
    case 'intel':{
      if(!p.stations.intel||!mapIds().includes(id))return 'Build the intelligence desk and choose a map';
      const day=Math.floor(now/dayMs),price=forecastPrice(p);
      if(log.intel?.day===day&&log.intel.maps.includes(id))return 'Report already available';
      if(p.money<price||price!==m.price)return 'Check the report price';
      if(log.intel?.day!==day)log.intel={day,maps:[]};
      log.intel.maps.push(id);p.money-=price;return null;
    }
    case 'trace':{
      if(!traceable(id,p.stations.intel))return 'The office cannot look for that yet';
      const price=tracePrice(id),seats=rung(TRACE.SEATS,p.stations.intel);
      if(log.trace.some(t=>t.id===id))return 'They are looking for it already';
      if(log.trace.length>=seats)return seats>1?'They can look for two things a raid':'They can look for one thing a raid';
      if(price!==m.price)return 'Check the price';
      if(p.money<price)return 'Not enough marks';
      p.money-=price;log.trace.push({id,paid:price});return null;
    }
    case 'untrace':{
      const t=log.trace.find(t=>t.id===id);if(!t)return 'They are not looking for that';
      log.trace=log.trace.filter(q=>q!==t);p.money+=t.paid;return null;
    }
    default:return 'Unknown supply action';
  }
}
export const actions=Object.fromEntries(['stashSections','lockItem','wish','combineSupplies','surplus','pinRecipe','queueRecipe','unqueue','startBatch','shipment','recycle','intel','trace','untrace'].map(op=>[op,(p,m)=>logistics(p,m)]));
