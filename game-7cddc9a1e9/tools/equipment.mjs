// node tools/equipment.mjs > equipment.json
import assert from 'node:assert/strict';
import { SIM, MOVE } from '../shared/tuning.js';
import { makeActor } from '../shared/sim/actor.js';
import { makeHealth } from '../shared/sim/health.js';
import { BTN, emptyCommand } from '../shared/sim/commands.js';
import { makeGrid } from '../shared/sim/grid.js';
import { stepActor } from '../shared/sim/movement.js';
import { makeRng } from '../shared/core/rng.js';
import { makeProjectile } from '../shared/sim/ballistics.js';
import { resolveHit, resistanceOf } from '../shared/rules/damage.js';
import { packSelf, unpackSelf } from '../shared/net/protocol.js';
import { ARMOUR_ITEMS, bulkOf } from '../shared/items/armour.js';
import { makeItem, itemsWhere, itemDef } from '../shared/items/registry.js';
import { makeInventory, stow, carriedWeight, addToGrid } from '../shared/items/inventory.js';
import { outfit, equipmentDrain } from '../shared/items/outfit.js';
import { trader, offerFor } from '../shared/data/traders.js';
import { askPrice } from '../shared/data/rotation.js';
import { repairQuote } from '../server/economy.js';
import { looseItem, makeKit } from '../server/loot.js';
import { pattern, trials } from './range.mjs';

const round=n=>Math.round(n*100)/100;
const mark=trader('marchetti');
const arms=[['smg-cutter','9mm-ball'],['carbine-marker','545-standard'],['carbine-marker','545-ap'],['rifle-drift','762-ap']];
const samples=1000;
const grid=makeGrid(150,8);
function sprint(id,fill){
  const inv=makeInventory();
  if(id)assert(stow({inv},makeItem(id)));
  if(fill){
    for(let n=0;n<inv.bag.w*inv.bag.h;n++)assert(addToGrid(inv.bag,makeItem('l-water')));
    assert(!addToGrid(inv.bag,makeItem('l-water')));
  }
  // Common 10 kg background kit for each individual comparison.
  const kg=10+carriedWeight(inv);
  const a=makeActor({x:3,y:3}), bag=inv.equip.backpack;
  a.mobility=1-bulkOf(inv.equip)-(bag?itemDef(bag.id).bulk:0);
  a.burden=(1+Math.max(0,kg-MOVE.FREE_KG)*MOVE.DRAIN_PER_KG)*equipmentDrain(inv.equip);
  const wire=unpackSelf(packSelf(a));
  assert(Math.abs(a.burden-wire.burden)<.006 && Math.abs(a.mobility-wire.mobility)<.001);
  const cmd={...emptyCommand(),mx:1,buttons:BTN.SPRINT};
  let ticks=0;
  while(!a.winded && ticks<600){stepActor(a,cmd,grid);ticks++;}
  assert(a.winded && a.vx>0);
  return {kg:round(kg),speed:round(a.vx),seconds:round(ticks*SIM.DT),distance:round(a.x-3)};
}

function impact(id,ammoId){
  const def=ARMOUR_ITEMS[id], rng=makeRng(123), part=def.covers[0];
  let pen=0,blocked=0,damage=0,wear=0,deflected=0;
  const p=makeProjectile({ammoId,angle:0,x:0,y:0,ownerId:1});
  // Isolate the first crown or chest hit by excluding every other location.
  const target=makeActor({id:2,aim:0});
  for(let i=0;i<samples;i++){
    target.health=makeHealth();
    const it=makeItem(id);
    target.loadout={[def.slot]:it};
    p.spares=Object.keys(target.health.parts).filter(key=>key!==part);
    const hit=resolveHit(target,p,rng);
    assert.equal(hit.part,part);
    if(hit.deflected)deflected++;
    else if(hit.blocked)blocked++;
    else pen++;
    damage+=hit.damage;
    wear+=it.maxDurability-it.durability;
  }
  return {penetrated:pen,blocked,deflected,damage:round(damage/samples),wear:round(wear/samples)};
}
const groups=arms.map(([gun,ammo])=>[gun,ammo,pattern(gun,1,{},Infinity,'player',ammo)]);
const definitions=itemsWhere(d=>['body','helmet','backpack'].includes(d.type));
const rows=[null,...definitions].map(d=>{
  const id=d?.id, spec=ARMOUR_ITEMS[id], fresh=outfit.find(q=>q.id===id);
  const row={id:id||'none',name:d?.name||'No gear',type:d?.type,added:!!fresh,stats:fresh,
    sprint:sprint(id,false),full:d?.type==='backpack'?sprint(id,true):null};
  if(id){
    const it=makeItem(id);
    row.level=mark.stock.find(r=>r.includes(id))?.[0];
    row.ask=askPrice(row.level||1,id,1,{});
    row.resale=offerFor(mark,4,it,{});
    assert(row.resale<d.price && row.resale>0);
    if(spec?.class){
      row.resistance=resistanceOf(it);
      it.durability*=.5;
      row.worn=resistanceOf(it);
      const profile={stations:{}};
      const quote=repairQuote(profile,it,false);
      profile.stash={items:[{item:makeItem('l-repairkit')}]};
      profile.inv=makeInventory();
      const roll=repairQuote(profile,it,true);
      row.repair={cash:quote.cost,after:round(quote.after),roll:roll.spend,kitAfter:round(roll.after)};
    }
  }
  if(!id || spec){
    row.fire={};
    for(const [gun,ammo,shots] of groups){
      assert.equal(shots[0].round,ammo);
      row.fire[ammo]={...(spec?.class?impact(id,ammo):{}),
        ttk:trials(shots,gun,10,id?{[d.type]:id}:false,samples)};
    }
  }
  return row;
});
const rates={};
for(const kind of ['scav','contractor','guard','boss','ground']){
  const rng=makeRng(1707), n=kind==='ground'?100000:2000;
  let high=0,added=0;
  for(let i=0;i<n;i++){
    const items=kind==='ground'?[looseItem(rng,1.5)]:Object.values(makeKit(kind,rng,kind==='boss'?'warden':null).equip);
    const gear=items.map(it=>outfit.find(d=>it?.id===d.id)).filter(Boolean);
    if(gear.length)added++;
    if(gear.some(d=>d.tier===4))high++;
  }
  rates[kind]={n,added,high};
}
console.log(JSON.stringify({samples,rates,rows}));
