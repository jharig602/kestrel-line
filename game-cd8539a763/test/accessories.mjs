import assert from 'node:assert/strict';
import { WEAPONS, modEffects } from '../shared/items/weapons.js';
import { makeItem, itemDef, itemsWhere, capacityOf, magShape, weightOf } from '../shared/items/registry.js';
import { addToGrid, makeInventory, makeInvGrid, locate, everyItem } from '../shared/items/inventory.js';
import { service } from '../shared/items/magazines.js';
import { RAID } from '../shared/tuning.js';
import { newProfile, useStore, loadProfile, saveProfile } from '../server/profiles.js';
import { buy } from '../server/economy.js';
import { build } from '../server/builds.js';
import { practice } from '../client/practice.js';

const files=new Map();
useStore({read:k=>files.get(k),write:(k,v)=>files.set(k,v)});
const deals=itemsWhere(d=>d.modeled||d.reserve);
assert.equal(deals.filter(d=>d.type!=='drone').length,157);
assert.equal(deals.filter(d=>d.type==='drone').length,6);
for (const d of deals) {
  const p=newProfile('Tester');
  p.money=500000;
  const trader=d.smart?'marchetti':'vessel';
  if(d.smart){p.traders[trader].rep=1;p.money=1000000;}
  if(d.lineSupply && d.rarity){
    assert.match(buy(p,trader,d.id,1),/loyalty/);
    p.traders[trader]={rep:6,spent:700000};
  }
  assert.equal(buy(p,trader,d.id,1),null,d.id);
  if(d.slot==='optic') assert(RAID.SPOTS_WITH[d.id]);
  if(d.slot==='light') assert(d.beam[0]>0 && d.beam[0]<1 && d.beam[1]>0);
}
for(const d of deals.filter(q=>q.reserve)) {
  const inv=makeInventory(), ctx={inv,stash:makeInvGrid(10,10)};
  const gun=inv.equip.primary=makeItem(d.gunId), mag=makeItem(d.id,{mag:500,fir:true});
  const n=WEAPONS[gun.id].magSize,weight=weightOf(gun);
  assert.equal(mag.mag,2*n);
  assert(addToGrid(ctx.stash,mag));
  const op=(op,part)=>service(ctx,{op,uid:gun.uid,part});
  assert.equal(op('insert',mag.uid),null);
  assert.equal(capacityOf(gun),2*n);
  assert.equal(magShape(gun),d.drum?'drum':'reserve');
  assert(weightOf(gun)>weight);
  assert.equal(op('unload'),null);
  assert.equal(service(ctx,{op:'load',uid:gun.uid,ammo:gun.ammoId}),null);
  assert.equal(gun.mag,2*n);
  assert.equal(op('eject'),null);
  const back=locate(ctx,mag.uid).item;
  assert(back.fir && back.mag===2*n);
}
{
  const inv=makeInventory(),gun=inv.equip.primary=makeItem('carbine-switch');
  const mag=makeItem('reserve-carbine-switch',{mag:80});
  inv.pockets=makeInvGrid(1,1);inv.bag=inv.secure=null;
  gun.magazine={id:mag.id,uid:mag.uid};gun.mag=80;
  const before=structuredClone(inv);
  assert.match(service({inv},{op:'unload',uid:gun.uid}),/room/);
  assert.deepEqual(inv,before);
}
const p=newProfile('Tester'), gun=p.inv.equip.primary;
p.stash=makeInvGrid(10,20);
const tryBuild=(op)=>build(p,{uid:gun.uid,slot:0,op});
for(const id of ['halo','midnight','fern','spot','brace','cheek']){
  const part=makeItem('mod-'+id);
  assert(addToGrid(p.stash,part));
  assert.equal(service(p,{op:'fit',uid:gun.uid,part:part.uid}),null);
}
const before=structuredClone(gun.mods);
assert.equal(tryBuild('saveBuild'),null);
for(const it of Object.values(before))assert.equal(service(p,{op:'strip',uid:gun.uid,part:it.uid}),null);
assert.equal(tryBuild('applyBuild'),null);
saveProfile(p);
const profile=loadProfile(p.id), restored=locate(profile,gun.uid).item;
assert.deepEqual(restored.mods,before);
const sim=practice(profile,restored,'Paper',42);
assert.deepEqual(sim.actor.weapon.mods,before);
assert.equal(modEffects(sim.actor.weapon,itemDef).loud,.21);
assert.equal(modEffects(sim.actor.weapon,itemDef).zoom,1.3);
const ids=[...everyItem(profile)].map(q=>q.uid);
assert.equal(new Set(ids).size,ids.length);
console.log('Passed '+deals.length+' purchases, magazine families, six-slot fitting, removal, saved builds, profile and range.');
