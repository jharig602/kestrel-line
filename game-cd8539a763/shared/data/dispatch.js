import { sectionPlan } from '../items/sections.js';
import { BIVOUAC, TRACE, rung } from '../tuning.js';
import { SIGHTINGS } from './sightings.js';
import { itemDef, hasItem, valueOf } from '../items/registry.js';
import { RECIPES } from './workshop.js';
import { rotation } from './rotation.js';
import { knows } from './traders.js';

export const dayMs=86400000;
export const weekOf=now=>Math.floor((Math.floor(now/dayMs)+3)/7);
export const prizes=[
  ['dye-line-brass','Signal brass','#99652d','25 kills with one weapon'],
  ['dye-line-frost','Blue frost','#7099a3','10 kills each with three weapons'],
  ['dye-line-sunset','Last light','#a44e37','Extract from all eight districts as a Viper'],
  ['dye-line-rook','Rook black','#20222c','Extract with 100,000 mk of loot and five kills in one raid']
].map(([id,name,colour,goal])=>({id,name,colour,goal,reward:true}));
export function weekly(now=Date.now()){
  const week=weekOf(now);
  return [
    ['ridgeway','Ward rounds','Bring out 6 medical finds',6],
    ['vessel','Empty cases','Record 12 weapon kills',12],
    ['marchetti','Valuable freight','Extract with 90,000 mk of new finds',90000]
  ][week%3];
}
export function shipments(p,now=Date.now()){
  const {day,short}=rotation(now);
  const offers=[
    ['vessel','med-tourniquet',2,{'l-screws':2,'l-tape':1}],
    ['ridgeway','med-tin',2,{'l-saline':1,'l-battery':1}],
    ['marchetti','bag-sling',1,{'l-tape':2,'l-thread':3}],
    ['cousin','l-clean',3,{'l-thread':1,'l-screws':1}],
    ['halvard','l-battery',2,{'l-wires':2}],
  ];
  const visitor=day%5===0;
  if(visitor)offers.push(['visitor','med-field',1,{'l-motor':1}]);
  return offers.flatMap(([handler,id,max,trade],i)=>{
    if(handler!=='visitor'&&!knows(p,handler))return [];
    const bartering=(day+i)%2===0 || handler==='visitor';
    if(id===short)return [];
    const used=p.logistics?.delivery?.day===day?p.logistics.delivery.used[handler]||0:0;
    return [{day,handler,id,left:Math.max(0,max-used),trade:bartering?trade:null,
      cost:bartering?0:Math.ceil(itemDef(id).price*.91)}];
  });
}
// Dismantling cannot convert cheap shells, loaded guns or packed bags into
// valuable materials. Only empty, unmodified pieces qualify.
export function salvage(it,level){
  if(!level||!it||it.pack?.items.length||it.mag||it.magazine||Object.values(it.mods||{}).some(Boolean))return null;
  const d=itemDef(it.id);
  if(!['weapon','mod','body','helmet','backpack','magazine'].includes(d.type))return null;
  const id=d.type==='backpack'?'l-thread':d.type==='mod'?'l-wires':'l-screws';
  const n=Math.min(level*2,Math.floor(valueOf(it)*.28/itemDef(id).price));
  return n>0?{id,n}:null;
}
export function logOf(p){
  const l=p.logistics||{};
  const list=(v,max)=>Array.isArray(v)?v.slice(0,max):[];
  const recipe=id=>RECIPES.some(r=>r.id===id);
  const counts=(v)=>Object.fromEntries(Object.entries(v||{}).filter(([k,n])=>hasItem(k)&&Number.isSafeInteger(n)&&n>0));
  return {sections:sectionPlan(l.sections,p.stash)||[],locks:list(l.locks,500),wishes:counts(l.wishes),pins:list(l.pins,12).filter(recipe),
    queue:list(l.queue,8).filter(recipe),seen:list(l.seen,3000).filter(hasItem),kills:counts(l.kills),
    maps:list(l.maps,50),history:list(l.history,80).filter(r=>r&&hasItem(r.id)&&r.n>0&&r.price>0),records:l.records||{},weekly:l.weekly,
    delivery:l.delivery?.used?l.delivery:null,intel:l.intel,trace:list(l.trace,2).filter(t=>t&&hasItem(t.id)&&SIGHTINGS[t.id]&&t.paid>=0&&t.paid<=tracePrice(t.id)).map(t=>({id:t.id,paid:t.paid})),readyAt:l.readyAt||0};
}
/** What the Intelligence Office can look for in a raid, and what it asks for that. */
export const traceable=(id,level)=>!!SIGHTINGS[id]&&hasItem(id)&&(itemDef(id).rarity||0)<=rung(TRACE.RARITY,level);
export const tracePrice=id=>Math.round((TRACE.FEE[itemDef(id).rarity||0]+itemDef(id).price*TRACE.SHARE)/100)*100;
/** What the Intelligence Office asks for one forecast. */
export const forecastPrice=p=>rung(BIVOUAC.FORECAST,p.stations.intel);
