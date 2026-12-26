import assert from 'node:assert/strict';
import { WEAPONS, modEffects } from '../shared/items/weapons.js';
import { makeItem, itemDef, capacityOf, fitsPart } from '../shared/items/registry.js';
import { addToGrid, everyItem, makeInventory, makeInvGrid, locate } from '../shared/items/inventory.js';
import { service, spares } from '../shared/items/magazines.js';
import { STATIONS } from '../shared/data/traders.js';
import { RAID } from '../shared/tuning.js';
import { newProfile, useStore, loadProfile, saveProfile } from '../server/profiles.js';
import { buy, upgrade } from '../server/economy.js';
import { build } from '../server/builds.js';
import { createRaid, joinRaid, tickRaid, acceptCommands } from '../server/raid.js';
import { emptyCommand, BTN } from '../shared/sim/commands.js';
import { practice } from '../client/practice.js';

const files = new Map(), store = { read:k => files.get(k), write:(k,v) => files.set(k,v) };
useStore(store);
const p = newProfile('Mountaineer');
p.money = 2000000;
const start = structuredClone(p);
assert.ok(upgrade(p,'range'));
assert.deepEqual(p,start);
let count=0;
for (const { id, cost } of STATIONS) {
  for (const [price, requirements] of cost) {
    for (const [key,n] of Object.entries(requirements))
      for (let j=0;j<n;j++) assert(addToGrid(p.stash,makeItem(key)));
    const before = p.money;
    assert.equal(upgrade(p,id),null);
    assert.equal(p.money,before-price);
    count++;
  }
  assert.equal(p.stations[id],cost.length);
  assert.ok(upgrade(p,id));
}
assert.equal(count,11);
let xl=0;
for (const [id,spec] of Object.entries(WEAPONS)) {
  const ctx = { inv: makeInventory(), stash:makeInvGrid(5,5) };
  const gun=ctx.inv.equip.primary=makeItem(id);
  const long=itemDef(id).extendedId;
  if (long) {
    xl++;
    const capacity=itemDef(long).capacity;
    const mag=makeItem(long,{mag:capacity});
    assert(addToGrid(ctx.inv.pockets,mag));
    assert.equal(spares(ctx.inv,gun)[0].uid,mag.uid);
    const uid=gun.magazine.uid;
    assert.equal(service(ctx,{op:'insert',uid:gun.uid,part:mag.uid}),null);
    assert.equal(locate(ctx,uid).item.mag,spec.magSize);
    assert.equal(gun.mag,capacity);
    assert(capacityOf(gun)>spec.magSize);
    assert.equal(service(ctx,{op:'unload',uid:gun.uid}),null);
    assert.equal(service(ctx,{op:'load',uid:gun.uid,ammo:gun.ammoId}),null);
    assert.equal(gun.mag,capacity);
  }
  const before=structuredClone(ctx), sim=practice(gun,()=>.5);
  const aim={offsetX:0,offsetY:0,distance:25,ads:true};
  const shot=sim.tick({...aim,fire:true});
  assert.equal(shot.holes.length,spec.pellets);
  assert.equal(shot.best,10);
  assert.equal(sim.score.hits,1);
  assert.equal(sim.gun.mag,gun.mag-1);
  sim.tick({...aim,reload:true});
  for(let t=0;t<180;t++) sim.tick(aim);
  assert.equal(sim.gun.mag,gun.mag);
  assert.deepEqual(ctx,before);
}
assert.equal(xl,12);
const uid=p.inv.equip.primary.uid;
const current=()=>locate(p,uid).item;
const act=(op,part)=>service(p,{uid,op,part});
const preset=(op,slot)=>build(p,{uid,op,slot});
const loose=id=>[...everyItem(p)].find(i=>i.id===id);
assert.equal(preset('saveBuild',0),null);
for (const id of ['mod-handstop','mod-grip','mod-wire','mod-stock','mod-prism','mod-hush','mod-laser']) {
  assert.equal(buy(p,'vessel',id,1),null);
  assert.equal(act('fit',loose(id).uid),null);
}
assert(!fitsPart(makeItem('pistol-mk3'),makeItem('mod-stock')));
assert(RAID.SPOTS_WITH['mod-prism']);
const fx=modEffects(current(),itemDef);
assert(fx.loud<.6 && fx.hip<1 && fx.recoil<1 && fx.zoom>1 && fx.ads<1);
const mag=makeItem(itemDef(current().id).extendedId,{mag:29});
assert(addToGrid(p.stash,mag));
assert.equal(act('insert',mag.uid),null);
assert.equal(preset('saveBuild',1),null);
assert.equal(preset('applyBuild',0),null);
assert.equal(current().mods.laser,null);
const at=locate(p,mag.uid);
at.grid.items.splice(at.grid.items.indexOf(at.entry),1);
const original=structuredClone(p);
assert.match(preset('applyBuild',1),/Missing/);
assert.deepEqual(p,original);
assert(addToGrid(p.stash,at.item));
assert.equal(preset('applyBuild',1),null);
assert.equal(current().magazine.uid,mag.uid);
assert.equal(current().mag,29);
assert.equal(current().mods.laser.id,'mod-laser');
saveProfile(p);
useStore(store);
const recovered=loadProfile(p.id);
assert.deepEqual(recovered.stations,p.stations);
assert.deepEqual(recovered.builds,p.builds);
assert.equal(recovered.inv.equip.primary.mag,29);
assert.equal(capacityOf(recovered.inv.equip.primary),30);

// The raid swaps in a full XL, then a standard spare after the next shot.
const kit=newProfile('Reload').inv;
const carbine=kit.equip.primary, originalMag=carbine.magazine.uid;
const extra=makeItem(itemDef(carbine.id).extendedId,{mag:30});
assert(addToGrid(kit.bag,extra));
const raid=createRaid('freight',479,{populate:false});
const conn={id:2,send(){}};
const {actor}=joinRaid(raid,conn,'XL',{inv:kit});
let seq=0;
function tick(buttons=0) {
  acceptCommands(raid,conn,[{...emptyCommand(++seq),buttons}]);
  tickRaid(raid);
}
for(const expected of [30,20]) {
  tick(BTN.FIRE); tick(); tick(BTN.RELOAD);
  for (let i=0;i<100;i++) tick();
  assert.equal(actor.weapon.mag,expected);
  assert.equal(capacityOf(actor.weapon),expected);
}
assert.equal(locate({inv:kit},originalMag).item.mag,19);
assert.equal(locate({inv:kit},extra.uid).item.mag,29);
console.log('Passed 11 station upgrades, practice with every gun, 12 XL magazines, parts, build rollback and persistence.');
