// Read-only comparisons for the counter, Exchange and home bench.
import { isWear } from '../../shared/items/lineSupply.js';
import { itemDef, capacityOf, weightOf } from '../../shared/items/registry.js';
import { className } from '../../shared/data/training.js';
import { weapon, modEffects } from '../../shared/items/weapons.js';
import { ARMOUR_ITEMS } from '../../shared/items/armour.js';
import { TRADERS, knows, loyaltyOf } from '../../shared/data/traders.js';
import { askPrice, remaining } from '../../shared/data/rotation.js';
import { matchesGun } from './kitGuide.js';

const metrics=[['kg','Weight'],['zoom','Zoom'],['recoil','Recoil'],['loud','Noise'],
  ['ads','Aim spread'],['moving','Move spread'],['hip','Hip spread'],['spread','Spread']];

export function readings(base,trial=base){
  const read=g=>({...modEffects(g,itemDef),kg:weightOf(g)});
  const a=read(base),b=read(trial);
  return metrics.map(([key,label])=>{
    const format=n=>key==='kg'?n.toFixed(2)+' kg':key==='zoom'?n.toFixed(2)+'×':Math.round(n*100)+'%';
    const before=format(a[key]),after=format(b[key]);
    return {key,label,before,after,from:a[key],to:b[key],changed:before!==after,
      better:key==='zoom'?b[key]>a[key]:b[key]<a[key]};
  });
}

export function kitMatches(equip,item){
  const d=itemDef(item.id);
  return Object.entries(equip).filter(([slot,g])=>{
    if(!g)return false;
    if(['mod','ammo','magazine'].includes(d.type))
      return ['primary','secondary','sidearm'].includes(slot)&&matchesGun(g,item);
    if(d.type==='weapon')return d.sidearm?slot==='sidearm':['primary','secondary'].includes(slot);
    return slot===(isWear(d)?d.slot:d.type);
  });
}

export function facts(it){
  const d=itemDef(it.id), armor=ARMOUR_ITEMS[it.id],gun=d.type==='weapon'&&weapon(it.id);
  const stats=[];
  if(gun)stats.push(['Class',className(it.id)],['Caliber',gun.calibre],['Rate',gun.rpm+' rpm'],['Capacity',d.magId&&it.magazine===null?'No mag':capacityOf(it)]);
  if(armor)stats.push(['Class',armor.class||'None'],['Material',armor.material||d.family||'—']);
  if(d.grid)stats.push([armor?'Pockets':'Storage',d.grid.join('×')+' · '+d.grid[0]*d.grid[1]]);
  if(it.durability!=null)stats.push(['Condition',Math.round(it.durability)+' / '+Math.round(it.maxDurability)]);
  if(d.type==='magazine')stats.push(['Capacity',capacityOf(it)]);
  stats.push(['Weight',weightOf(it).toFixed(2)+' kg'],['Size',d.w+'×'+d.h]);
  return stats;
}

// Quotes compare the same number of units. A used or fitted listing can
// still differ from factory stock, so never claim guaranteed savings.
export function counterQuote(profile,item,cycle){
  const n=item.n||1;
  let best=null;
  for(const t of TRADERS){
    if(!knows(profile,t.id))continue;
    const row=t.stock.find(r=>r.includes(item.id)),tier=loyaltyOf(profile.traders[t.id]);
    if(!row||row[0]>tier||item.id===cycle.short&&remaining(profile,cycle)<n)continue;
    const price=askPrice(tier,item.id,n,cycle);
    if(!best||price<best.price)best={name:t.name,price};
  }
  return best;
}

export const unitCost=row=>row.cost/(row.item.n||1);
export function orderRows(rows,sort){
  if(!sort)return rows;
  const by={unit:(a,b)=>unitCost(a)-unitCost(b),low:(a,b)=>a.cost-b.cost,high:(a,b)=>b.cost-a.cost,
    name:(a,b)=>a.d.name.localeCompare(b.d.name)};
  return by[sort]?rows.slice().sort(by[sort]):rows;
}

export function boardLow(item,offers,skipId){
  let lowest=Infinity;
  for(const o of offers||[]){
    if(o.mine||o.id===skipId||o.item.id!==item.id)continue;
    lowest=Math.min(lowest,o.price/(o.item.n||1));
  }
  return Number.isFinite(lowest)?lowest:null;
}
