// Owner-only quotes. A client picks one row once, never an arbitrary home
// operation, another player's seat, a price, or an inventory instance.
import { gridsIn, carriedGrids, pointsIn, locate, takeItem, stowLoot, WEAPON_SLOTS, EQUIP_SLOTS } from '../shared/items/inventory.js';
import { AMMO } from '../shared/items/ammo.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { itemDef, fitsMag, fitsPart } from '../shared/items/registry.js';
import { rested, healthOf, isWhole, patchCost } from '../shared/data/recovery.js';
import { locked } from '../shared/data/logistics.js';
import { knows } from '../shared/data/traders.js';
import { neediest, usedUp } from '../shared/sim/medicine.js';
import { worthEating } from '../shared/sim/strain.js';
import { repairQuote } from './economy.js';
import { cleaningFee } from './maintenance.js';
import { protect } from './logistics.js';

const tickets=new WeakMap();
let serial=0;
const tabs=['Heal','Eat','Drink','Repair','Clean','Ammo','Gunsmith'];
const roots={stash:'Stash',bag:'Backpack',pockets:'Pockets',secure:'Case',rig:'Rig'};
const delta=(n,label)=>n?(n>0?'+':'')+n+' '+label:'';
const equipped=p=>WEAPON_SLOTS.map(k=>p.inv.equip[k]).filter(Boolean);
const matches=(gun,it)=>AMMO[it.id]?.calibre===WEAPONS[gun.id].calibre;
function reserved(p,c,it){
  return locked(p,it)||(c.startsWith('pack:')&&locked(p,locate(p,c.slice(5))?.item));
}
function takeSupply(p,uid){
  const at=locate(p,uid);
  if(at?.root!=='stash'||!at.entry||reserved(p,at.c,at.item))return 'Check your stash';
  return stowLoot(p.inv,takeItem(p,uid))?null:'No room for this stack in your kit';
}
// Private bench view. Only send equipped guns and relevant loose supplies
// to the requesting connection, never put a stash on the squad card.
function benchView(p){
  const guns=equipped(p),bag={items:[]},stash={items:[]};
  for(const [c,g,root] of gridsIn(p))for(const {item} of g.items){
    // Magazine service draws loose rounds from top-level grids. Ammo
    // inside cases is available through the separate Take stack action.
    if(AMMO[item.id]&&c.startsWith('pack:')&&root!=='rig')continue;
    if(!reserved(p,c,item)&&guns.some(g=>matches(g,item)||fitsMag(g,item)||fitsPart(g,item)))
      (root==='stash'?stash:bag).items.push({item});
  }
  const equip=Object.fromEntries(WEAPON_SLOTS.map(k=>[k,p.inv.equip[k]]));
  return {inv:{equip,bag},stash,builds:p.builds||{}};
}
function editGun(p,{op,uid,part,slot,ammo,one},ops){
  const guns=equipped(p),at=locate(p,uid);
  if(!at||reserved(p,at.c,at.item))return 'Select an unlocked equipped gun or spare';
  const mag=at.entry&&guns.some(g=>fitsMag(g,at.item));
  if(mag&&op==='quick')return takeSupply(p,uid);
  if(!(mag&&['load','unload'].includes(op))&&
    !(guns.includes(at.item)&&['load','unload','insert','eject','fit','strip','saveBuild','applyBuild'].includes(op)))
    return 'Choose an equipped gun and a bench action';
  if(['fit','insert'].includes(op)){
    const src=locate(p,part);
    if(!src?.entry||reserved(p,src.c,src.item))return 'Choose an unlocked spare';
  }
  return ops[op](p,{op,uid,part,slot,ammo,one:one===true});
}
function commitSupplies(p,fn){
  const draft=structuredClone(p),err=fn(draft);
  if(err)return err;
  for(const uid of p.logistics?.locks||[]){
    const old=locate(p,uid),now=locate(draft,uid);
    if(old&&(old.c!==now?.c||JSON.stringify(old.item)!==JSON.stringify(now.item)))return 'Unlock reserved supplies first';
  }
  Object.assign(p,draft);
}
function options(p,tab){
  const rows=[];
  const add=(op,it,label,details,method,fee=0,kit=false,slot=null)=>{
    rows.push({op,uid:it?.uid,kit,view:{label,details,method,fee,slot,...(op==='heal'?{medId:it.id}:{})}});
  };
  if(tab==='Gunsmith')return rows;
  if(tab==='Ammo'){
    const guns=equipped(p);
    for(const [c,g,root] of gridsIn(p)){
      if(root!=='stash')continue;
      for(const {item} of g.items){
        const compatible=guns.filter(g=>matches(g,item));
        if(!compatible.length||reserved(p,c,item))continue;
        const names=compatible.map(g=>itemDef(g.id).name).join(' / ');
        add('takeAmmo',item,itemDef(item.id).name+' ×'+item.n,
          names+' · Stash'+(item.fir?' · Found in raid':''),'Take stack');
      }
    }
    return rows;
  }
  if(tab==='Repair'||tab==='Clean'){
    const kits=pointsIn([p.stash,...carriedGrids(p.inv)],'l-clean');
    for(const slot of EQUIP_SLOTS){
      const it=p.inv.equip[slot];
      if(!it)continue;
      const def=itemDef(it.id);
      if(tab==='Clean'){
        if(def.type!=='weapon'||!(it.fouling>=1))continue;
        const detail=Math.floor(it.fouling)+'% fouling → ';
        if(kits)add('cleanGun',it,def.name,detail+Math.max(0,Math.ceil(it.fouling-kits))+'%','Cleaning kit · '+Math.min(kits,Math.ceil(it.fouling))+' of '+kits+' points',0,true,slot);
        if(p.stations.bench)add('cleanGun',it,def.name,detail+'0%','Workbench',cleaningFee(p),false,slot);
        if(!kits&&!p.stations.bench)add(null,it,def.name,detail+'0%','Need a kit or Workbench',0,false,slot);
      }else{
        if(!it.maxDurability||it.maxDurability-it.durability<.5)continue;
        const roll=repairQuote(p,it,true),paid=knows(p,'marchetti');
        const points=n=>Number(n.toFixed(2));
        const life=(hp,max)=>points(hp)+'/'+points(max);
        const before=life(it.durability,it.maxDurability);
        const change=q=>before+' → '+life(q.after,q.max);
        if(roll.available)add('repair',it,def.name,change(roll),'Armourer Roll · '+roll.spend+' pts',0,true,slot);
        if(paid){
          const q=repairQuote(p,it,false);
          add('repair',it,def.name,change(q),'Marchetti',q.cost,false,slot);
        }
        if(!paid&&!roll.available)add(null,it,def.name,before,'Need a roll or Marchetti',0,false,slot);
      }
    }
    return rows;
  }
  const body=rested(p.body,Date.now(),p.stations);
  const health=healthOf(body),best=new Map();
  if(tab==='Heal'&&!isWhole(body))add('patch',null,'Ridgeway','Treat all injuries','Treat all',patchCost(body));
  for(const [,grid,root] of gridsIn(p))for(const {item:it} of grid.items){
    const def=itemDef(it.id);
    if(locked(p,it))continue;
    if(tab==='Heal'){
      if(def.type!=='med'||def.buff||def.revive||usedUp(it)||!neediest(def,health))continue;
    }else if(!def.eat||!worthEating({...body,pulse:0},def.eat)||
             !(tab==='Eat'?def.eat.food>0:def.eat.water>0))continue;
    const key=[it.id,root,!!it.fir].join('/');
    const left=it.left??def.uses??1;
    if(!best.has(key)||left<best.get(key).left)best.set(key,{it,def,left,root});
  }
  for(const {it,def,left,root} of best.values()){
    const details=[roots[root]||'Carried',it.fir&&'Found in raid',
      def.eat&&delta(def.eat.food,'food'),def.eat&&delta(def.eat.water,'water'),
      def.pool?Math.ceil(left)+' HP left':left>1&&left+' uses'].filter(Boolean).join(' · ');
    add(def.eat?'eat':'heal',it,def.name,details,tab);
  }
  return rows;
}

export function prepare(conn,m,ops){
  const p=conn.profile,tab=m.tab;
  if(!tabs.includes(tab))return {err:'Unknown preparation'};
  const rows=options(p,tab);
  const prior=tickets.get(conn);
  tickets.delete(conn);
  let applied=false,err;
  if(m.edit!==undefined){
    if(!m.edit||tab!=='Gunsmith'||!prior||prior.ticket!==m.ticket||prior.tab!==tab||
      prior.id!==m.id||prior.owner!==p.id)err='Reopen Gunsmith to refresh this kit';
    else{
      err=commitSupplies(p,q=>editGun(q,m.edit,ops));
      applied=!err;
    }
  }else if(m.pick!==undefined){
    const row=Number.isInteger(m.pick)&&rows[m.pick];
    const old=row&&prior?.rows[m.pick];
    if(!row?.op||!old||prior.ticket!==m.ticket||prior.tab!==tab||prior.id!==m.id||prior.owner!==p.id||
       row.op!==old.op||row.uid!==old.uid||row.kit!==old.kit||row.view.fee>old.view.fee||
       row.view.label!==old.view.label||row.view.details!==old.view.details||row.view.method!==old.view.method){
      err='Options changed. Check the new list.';
    }else if(row.op==='takeAmmo'){
      err=commitSupplies(p,q=>takeSupply(q,row.uid));
      applied=!err;
    }else{
      const {op,uid,kit}=row;
      const request={op,uid,kit};
      // Work on a copy so failed treatments never advance the stored body.
      const draft=structuredClone(p);
      err=protect(draft,request,q=>ops[op](q,request));
      if(!err){Object.assign(p,draft);applied=true;}
    }
  }
  const next=applied?options(p,tab):rows;
  const ticket=++serial;
  tickets.set(conn,{ticket,rows:next,owner:p.id,tab,id:m.id});
  return {applied,err,data:{ticket,money:p.money,bench:tab==='Gunsmith'?benchView(p):undefined,rows:next.map(r=>({...r.view,disabled:!r.op||r.view.fee>p.money}))}};
}
