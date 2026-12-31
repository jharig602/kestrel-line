import { makeActor } from "../shared/sim/actor.js";
import { makeHealth } from "../shared/sim/health.js";
import { makeProjectile } from "../shared/sim/ballistics.js";
import { soundsFor, NOISE, makeSound } from "../shared/sim/sound.js";
import { resolveHit, resistanceOf } from "../shared/rules/damage.js";
import assert from 'node:assert/strict';
import { outfit } from '../shared/items/outfit.js';
import { ARMOUR_ITEMS, protectorOf, bulkOf, PART, PARTS } from '../shared/items/armour.js';
import { makeItem, itemDef, weightOf } from '../shared/items/registry.js';
import { makeInventory, makeInvGrid, moveItem, addToGrid, allowedIn, layOut, sizeOf } from '../shared/items/inventory.js';
import { trader, LOYALTY } from '../shared/data/traders.js';
import { newProfile, mend, useStore } from '../server/profiles.js';
import { buy, repair, repairQuote, insure, fleaTradable } from '../server/economy.js';
import { fillContainer, looseItem, makeKit } from '../server/loot.js';
import { mapIds,loadMap } from '../shared/world/maps/index.js';
import { makeRng } from '../shared/core/rng.js';
import { equipmentModel } from '../client/render/equipment.js';
import { shape } from '../client/render/people.js';
import { kitLook } from '../client/render/studio.js';
import { findText } from '../client/ui/kitGuide.js';

useStore({read(){},write(){}});
const ids=new Set(outfit.map(q=>q.id));
assert.equal(ids.size,30);
for(const type of ['helmet','body','backpack'])assert.equal(outfit.filter(q=>q.type===type).length,10);
for(const {id,tier,type,size,grid,kg,protection,bulk} of outfit){
  const d=itemDef(id), p=newProfile('Outfitter');
  p.inv=makeInventory();p.stash=makeInvGrid(10,18);p.money=500000;
  p.traders.marchetti={...LOYALTY[tier],spent:LOYALTY[tier].spent+1};
  assert.equal(trader('marchetti').stock.filter(r=>r.includes(id)).length,1);
  assert.equal(buy(p,'marchetti',id,1),null,id);
  const it=p.stash.items[0].item;
  assert.equal(weightOf(it),kg);
  assert.deepEqual(sizeOf(it),size);
  assert(!allowedIn('secure',it));
  assert(moveItem(p,it.uid,{c:'equip',slot:'primary'}));
  assert.equal(moveItem(p,it.uid,{c:'equip',slot:type}),null);
  assert(fleaTradable(d));
  assert.equal(insure(p),null);
  assert(p.insured.includes(it.uid));
  if(protection?.class){
    assert.equal(ARMOUR_ITEMS[id],protection);
    assert(findText(it).includes('class '+protection.class));
    assert.equal(bulkOf(p.inv.equip),protection.bulk);
    assert.equal(it.durability,protection.maxDurability);
    for (const part of PARTS) assert.equal(!!protectorOf(p.inv.equip,part),protection.covers.includes(part));
    it.durability-=10;
    const quote=repairQuote(p,it,false);
    assert(Math.abs(quote.max-(it.maxDurability-2.2*protection.repairWear))<1e-6);
    const roll=makeItem("l-repairkit"),before=roll.left??itemDef(roll.id).uses;
    assert(addToGrid(p.stash,roll));
    const usingKit=repairQuote(p,it,true);
    assert.equal(repair(p,it.uid,true),null);
    assert.equal(roll.left,before-10);
    assert.equal(it.durability,usingKit.after);
    assert(it.maxDurability>quote.max);
  }else if(protection){
    assert.equal(repairQuote(p,it,false),null);
    assert(!protection.covers.length);
  }else assert.equal(d.bulk,bulk);
  if(grid){
    assert.deepEqual(d.grid,grid);
    const rounds=makeItem('9mm-ball',{n:9});
    assert(addToGrid(p.stash,rounds));
    const c=protection?'pack:'+it.uid:'bag';
    if(protection)assert.equal(allowedIn(c,makeItem('med-tin'),it),['rig-sorter','rig-pathfinder','rig-redoubt'].includes(id));
    assert.equal(moveItem(p,rounds.uid,{c,x:0,y:0,r:0}),null);
    const box=protection?it.pack:p.inv.bag;
    assert.deepEqual([box.w,box.h],grid);
    assert.equal(layOut(p.inv).parts[type].items[0].item.pack.items[0].item.n,9);
  }
  const restored=structuredClone(p);
  mend(restored);
  assert.equal(restored.inv.equip[type].id,id);
  assert(equipmentModel(id)?.length,id);
  for(const self of [true,false]){
    const {arrays}=shape(kitLook(p),self);
    assert(arrays.position.length && arrays.position.every(Number.isFinite),id);
  }
}
// Every item that can fit in a crate or locker must actually drop in one.
const boxes=mapIds().flatMap(id=>loadMap(id).containers.filter(c=>!c.locked && !c.rations && !c.arms && ['crate','locker'].includes(c.kind)));
const rng=makeRng(217);
for(const d of outfit){
  const [w,h]=d.size;
  if(!boxes.some(c=>w<=c.gw && h<=c.gh || w<=c.gh && h<=c.gw))ids.delete(d.id);
}
for(let i=0;ids.size && i<100000;i++){
  const box=fillContainer(boxes[i%boxes.length],rng,2);
  for(const {item} of box.items) if(ids.delete(item.id)) assert(item.fir);
}
assert.deepEqual([...ids],[]);
const ground=new Set(outfit.map(d=>d.id));
for(let i=0;i<150000 && ground.size;i++){
  const it=looseItem(rng,2);
  if(ground.delete(it.id))assert(it.fir);
}
assert.deepEqual([...ground],[]);
for(const kind of ['scav','contractor','guard','boss']){
  let changed=0;
  for(let n=0;n<100;n++){
    const inv=makeKit(kind,rng,kind==='boss'?'warden':null);
    if(outfit.some(d=>inv.equip[d.type]?.id===d.id))changed++;
  }
  assert(changed>0 && changed<100,kind);
}
console.log('30 equipment purchases, fitting, repair, insurance, persistence, equipment models, loadouts and loot passed.');
const crossing=loadMap('checkpoint');
for(const {id,type,protection} of outfit){
  if(!protection?.class)continue;
  const piece=makeItem(id);
  assert.equal(resistanceOf(piece),10*protection.class);
  piece.durability*=.25;
  assert.equal(resistanceOf(piece),5*protection.class);
  piece.durability=0;
  assert.equal(protectorOf({[type]:piece},protection.covers[0]),null);
  if(type!=='helmet')continue;
  const target=makeActor({id:2,x:3,y:3});
  target.loadout={helmet:makeItem(id)};
  const shot=makeSound(NOISE.GUNSHOT,3,3,0,20,1,0);
  assert.equal(soundsFor(crossing,target,[shot])[0].strength,1-protection.hearing);
  for(const [aim,roll,zone,protectedHit] of [
    [Math.PI,.08,'jaw',protection.face==='mask'],
    [Math.PI,.25,'face',protection.face!=='open'],
    [Math.PI,.65,PART.HEAD,true],
    [0,.08,PART.HEAD,true]
  ]){
    target.aim=aim;
    target.health=makeHealth();
    target.loadout.helmet=makeItem(id);
    const p=makeProjectile({ammoId:'9mm-ball',angle:0,x:0,y:0,ownerId:1});
    const hit=resolveHit(target,p,{...makeRng(211),weighted:()=>PART.HEAD,next:()=>roll});
    assert.equal(hit.zone,zone);
    assert.equal(hit.armourId,protectedHit?id:null,id);
  }
}
console.log('Frontal openings, rear coverage, hearing and wear passed.');
