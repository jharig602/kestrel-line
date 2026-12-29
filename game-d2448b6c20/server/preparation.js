// Owner-only quotes. A client picks one row once, never an arbitrary home
// operation, another player's seat, a price, or an inventory instance.
import { gridsIn, carriedGrids, countIn, EQUIP_SLOTS } from '../shared/items/inventory.js';
import { itemDef } from '../shared/items/registry.js';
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
const tabs=['Heal','Eat','Drink','Repair','Clean'];
const roots={stash:'Stash',bag:'Backpack',pockets:'Pockets',secure:'Case',rig:'Rig'};
const delta=(n,label)=>n?(n>0?'+':'')+n+' '+label:'';
function options(p,tab){
  const rows=[];
  const add=(op,it,label,details,method,fee=0,kit=false,slot=null)=>{
    rows.push({op,uid:it?.uid,kit,view:{label,details,method,fee,slot}});
  };
  if(tab==='Repair'||tab==='Clean'){
    const kits=countIn([p.stash,...carriedGrids(p.inv)],'l-clean');
    for(const slot of EQUIP_SLOTS){
      const it=p.inv.equip[slot];
      if(!it)continue;
      const def=itemDef(it.id);
      if(tab==='Clean'){
        if(def.type!=='weapon'||!(it.fouling>=1))continue;
        const detail=Math.floor(it.fouling)+'% fouling → 0%';
        if(kits)add('cleanGun',it,def.name,detail,'Cleaning kit ×1',0,true,slot);
        if(p.stations.bench)add('cleanGun',it,def.name,detail,'Workbench',cleaningFee(p),false,slot);
        if(!kits&&!p.stations.bench)add(null,it,def.name,detail,'Need a kit or Workbench',0,false,slot);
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
  if(m.pick!==undefined){
    const row=Number.isInteger(m.pick)&&rows[m.pick];
    const old=row&&prior?.rows[m.pick];
    if(!row?.op||!old||prior.ticket!==m.ticket||prior.tab!==tab||prior.id!==m.id||prior.owner!==p.id||
       row.op!==old.op||row.uid!==old.uid||row.kit!==old.kit||row.view.fee>old.view.fee||
       row.view.details!==old.view.details||row.view.method!==old.view.method){
      err='Options changed. Check the new list.';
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
  return {applied,err,data:{ticket,money:p.money,rows:next.map(r=>({...r.view,disabled:!r.op||r.view.fee>p.money}))}};
}
