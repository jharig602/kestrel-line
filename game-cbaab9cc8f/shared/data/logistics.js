// Personal lists stay on the owner. Only shortfalls and active objectives
// leave this module for squadmates. Never include profile or inventory IDs.
import { EVIDENCE } from './evidence.js';
import { postRun } from './postmaster.js';
import { canGive, everyItem, gridsIn, WEAPON_SLOTS, sizeOf } from '../items/inventory.js';
import { itemDef, hasItem, valueOf, weightOf, fitsMag } from '../items/registry.js';
import { AMMO } from '../items/ammo.js';
import { WEAPONS } from '../items/weapons.js';
import { RECIPES } from './workshop.js';
import { needsOf } from './wanted.js';
import { leftHere } from './quests.js';
import { bestOffer } from './traders.js';
import { ARMOUR_ITEMS } from '../items/armour.js';

export const locked=(p,it)=>!!it && !!p?.logistics?.locks?.includes(it.uid);
export const fixed=(p,it)=>!!it&&(locked(p,it)||locked(p,it.magazine)||Object.values(it.mods||{}).some(m=>locked(p,m))||
  it.pack?.items.some(e=>fixed(p,e.item))||it.keys?.some(k=>locked(p,k)));
export function demand(p) {
  const map=needsOf(p);
  const add=(id,row)=>map.set(id,[...(map.get(id)||[]),row]);
  const log=p.logistics||{};
  for(const [id,n] of Object.entries(log.wishes||{})) if(hasItem(id)&&n>0)add(id,{name:'Wishlist',kind:'wish',n});
  const batch=[...(log.queue||[])];
  for(const id of log.pins||[]) if(!batch.includes(id))batch.push(id);
  for(const id of new Set(batch)){
    const r=RECIPES.find(q=>q.id===id);
    if(r)for(const [key,n] of Object.entries(r.needs))add(key,{kind:'craft',name:itemDef(id).name,n:n*batch.filter(k=>k===id).length});
  }
  return map;
}
export function shortages(p,inv) {
  const all=demand(p),counts=new Map();
  for(const it of everyItem({stash:p.stash,inv:inv||p.inv})){
    if(!all.has(it.id))continue;
    const q=counts.get(it.id)||{fir:0,any:0};
    q.any+=it.n||1;if(it.fir)q.fir+=it.n||1;
    counts.set(it.id,q);
  }
  const rows=[];
  for(const [id,list] of all){
    const q=counts.get(id)||{fir:0,any:0};
    for(const need of list){
      const fir=['job','build'].includes(need.kind);
      const have=Math.min(need.n,fir?q.fir:q.any);
      q.any-=have;if(fir)q.fir-=have;
      if(have<need.n) rows.push({id,name:need.name,kind:need.kind,n:need.n-have,fir});
    }
  }
  return rows;
}
export function readiness(inv) {
  const items=[...everyItem({inv})], guns=WEAPON_SLOTS.map(k=>inv.equip[k]).filter(Boolean);
  const warnings=[];
  if(!guns.length)warnings.push('No weapon');
  for(const gun of guns){
    const d=itemDef(gun.id), mags=items.filter(m=>itemDef(m.id).type==='magazine'&&fitsMag(gun,m));
    if(d.magId&&!gun.magazine)warnings.push(d.name+' · magazine missing');
    if(!gun.mag&&!mags.some(m=>m.mag))warnings.push(d.name+' · unloaded');
    if(!mags.some(m=>m.mag)&&!items.some(i=>AMMO[i.id]?.calibre===WEAPONS[gun.id].calibre))warnings.push(d.name+' · no reserve ammo');
  }
  if(items.some(it=>itemDef(it.id).type==='magazine'&&!guns.some(g=>fitsMag(g,it))))warnings.push('Unmatched magazine');
  if(!items.some(it=>itemDef(it.id).type==='med'&&!itemDef(it.id).revive&&!itemDef(it.id).buff&&it.left!==0))warnings.push('No medical supplies');
  return warnings;
}
// Public objective references only. Resolve descriptions and coordinates on
// the receiving client. A hand-in is relevant only while its pickup is missing.
export function fieldPlan(p,map,scav,includeNames=false){
  const side=scav?'scav':'contractor',jobs=[],pickups=[];
  for(const {q,g,n,have} of leftHere(side,(scav?p.scav:p)?.quests||{},map)){
    const job={id:q.id,step:q.goals.indexOf(g),n:n-have};
    if(g.do!=='give')jobs.push(includeNames?{...job,name:q.name,zone:g.zone||''}:job);
    else if(EVIDENCE.some(e=>e.id===g.item&&e.side===side&&e.map===map)&&!canGive(p,g.item))pickups.push(job);
  }
  const run=!scav&&postRun(p,map);
  const post=run?{round:run.round,stops:run.stops,text:run.text,target:run.target}:undefined;
  return {jobs,pickups,post};
}
export function sharePlan(p,map,scav) {
  return {...fieldPlan(p,map,scav,true),needs:shortages(p),warnings:scav?[]:readiness(p.inv)};
}
export function labels(p,sq,it,own) {
  const rows=[];
  for(const req of own||[]) if(req.id===it.id&&!req.fir)rows.push(req.name+' · need '+req.n);
  for(const mate of sq?.members||[])if(!mate.you&&mate.here){
    const requests=mate.plan?.needs?.filter(n=>n.id===it.id&&(!n.fir||it.fir))||[];
    if(requests.length)rows.push(mate.name+' needs '+requests.reduce((n,r)=>n+r.n,0)+' · '+requests[0].name+(requests.length>1?' +'+(requests.length-1):''));
  }
  return rows;
}
export function compare(inv,it){
  const d=itemDef(it.id),[w,h]=sizeOf(it);
  const lines=[Math.floor(valueOf(it)/(w*h)).toLocaleString('en-US')+' mk / slot · base value'];
  const slot=d.type==='weapon'?(d.sidearm?'sidearm':'primary'):d.type;
  if(!['primary','sidearm','body','helmet','backpack'].includes(slot))return lines;
  const equipped=inv?.equip;
  for(const key of slot==='primary'?['primary','secondary']:[slot]){
    const other=equipped?.[key];if(!other||other.uid===it.uid)continue;
    const facts=t=>{
      const def=itemDef(t.id),armor=ARMOUR_ITEMS[t.id],gun=WEAPONS[t.id];
      return [weightOf(t).toFixed(1)+' kg',armor&&'C'+armor.class,def.grid?.join('×'),gun&&gun.rpm+' rpm',t.durability!=null&&Math.round(t.durability)+' HP'].filter(Boolean).join(' · ');
    };
    lines.push(itemDef(other.id).name+' → '+d.name+' · '+facts(other)+' → '+facts(it));
  }
  return lines;
}

// Conservative, whole-stack sale. Keep stamped items first, then other
// requirements. Equipment, insured possessions and loaded containers stay put.
export function surplus(p) {
  const keep=demand(p),rows=[];
  const items=[...everyItem({stash:p.stash})].sort((a,b)=>Number(b.fir)-Number(a.fir));
  const saved=new Map();
  for(const it of items){
    const d=itemDef(it.id);
    if(!['loot','ammo','med','mod','utility'].includes(d.type)||it.dogtag||it.pack||it.keys||it.funds||it.cash||d.tag==='streamer')continue;
    if(fixed(p,it)||p.insured?.includes(it.uid)||p.stash.items.some(e=>locked(p,e.item)&&e.item.pack?.items.some(row=>row.item===it)))continue;
    const needs=keep.get(it.id)||[];
    const total=needs.reduce((n,r)=>n+r.n,0);
    const count=saved.get(it.id)||0;
    if(count<total){saved.set(it.id,count+it.n);continue;}
    const offer=bestOffer(p,it);
    if(offer?.price)rows.push({uid:it.uid,id:it.id,n:it.n,price:offer.price,to:offer.trader.id});
  }
  return rows;
}

export function consolidate(p,only=null){
  const merged=new Map();
  for(const [c,g] of gridsIn({stash:p.stash})){
    const holder=c==='stash'?null:p.stash.items.find(e=>e.item.pack===g)?.item;
    if(locked(p,holder)||only&&holder?.uid!==only)continue;
    for(const e of [...g.items]){
      const it=e.item,d=itemDef(it.id);
      if(locked(p,it)||p.insured.includes(it.uid)||!['ammo','med'].includes(d.type))continue;
      const field=d.type==='ammo'?'n':'left',cap=field==='n'?d.stack:d.pool||d.uses;
      if(!(cap>1&&it[field]>0&&it[field]<cap))continue;
      const key=it.id+':'+!!it.fir;
      let dest=merged.get(key);
      if(dest){
        const n=Math.min(it[field],cap-dest[field]);
        it[field]-=n;dest[field]+=n;
        if(dest[field]===cap)merged.delete(key);
        if(!it[field])g.items.splice(g.items.indexOf(e),1);
      }
      if(it[field])merged.set(key,it);
    }
  }
  return null;
}
