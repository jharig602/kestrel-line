import assert from 'node:assert/strict';
import { WEAPONS } from '../shared/items/weapons.js';
import { makeItem, itemDef, weightOf, valueOf } from '../shared/items/registry.js';
import { addToGrid, gridFor, everyItem, makeInventory, makeInvGrid, locate, countCarried } from '../shared/items/inventory.js';
import { service, spares } from '../shared/items/magazines.js';
import { newProfile, useStore, loadProfile, saveProfile } from '../server/profiles.js';
import { createRaid, putBack, joinRaid, tickRaid, raidAsk, acceptCommands } from '../server/raid.js';
import { emptyCommand, BTN } from '../shared/sim/commands.js';
import { buy } from '../server/economy.js';

const files = new Map(), store = { read: k => files.get(k), write: (k,v) => files.set(k,v) };
useStore(store);
const narrow = makeInvGrid(1,1);
putBack(narrow, makeItem('carbine-line'));
assert(narrow.w >= 2 && narrow.items.length === 1);
const pile = gridFor([makeItem('rig-canvas')], 1);
assert(pile.w >= 3 && pile.items.length === 1);
const p = newProfile('Test'); p.money = 1e6; // one magazine for every gun there is
const rounds = ctx => [...everyItem(ctx)].reduce((n, i) => n + (itemDef(i.id).type === 'ammo' ? i.n : i.mag || 0), 0);
for (const [id, def] of Object.entries(WEAPONS)) {
  const inv = makeInventory(), ctx = { inv, stash: makeInvGrid(1,1) }, gun = inv.equip.primary = makeItem(id);
  const doIt = (op, args = {}) => service(ctx, { op, uid: gun.uid, ...args });
  const n = gun.mag;
  assert.equal(doIt('unload'), null);
  assert.equal(rounds(ctx), n);
  // In a raid, only what has no magazine is loaded by hand.
  if (itemDef(id).magId) assert.match(service({ inv }, { op: 'load', uid: gun.uid, ammo: gun.ammoId, one: true }), /Take the magazine out/);
  assert.equal(doIt('load', { ammo: gun.ammoId, one: true }), null);
  assert.equal(gun.mag, 1);
  assert.equal(doIt('load', { ammo: gun.ammoId }), n === 1 ? 'Already full' : null);
  assert.equal(gun.mag, n);
  if (!itemDef(id).magId) { assert.ok(doIt('eject')); continue; }
  const magId = itemDef(id).magId, orig = gun.magazine.uid;
  assert.equal(buy(p, 'vessel', magId, 1), null);
  const kg = weightOf(gun), price = valueOf(gun);
  assert.equal(doIt('eject'), null);
  assert.equal(gun.magazine, null);
  assert.equal(gun.mag, 0);
  const mag = locate(ctx, orig).item;
  assert.equal(mag.id, magId);
  assert.equal(mag.mag, n);
  assert(Math.abs(kg - weightOf(gun) - weightOf(mag)) < .001);
  assert.equal(price, valueOf(gun) + valueOf(mag));
  assert.ok(doIt('load', { ammo: gun.ammoId }));
  assert.equal(doIt('insert', { part: orig }), null);
  assert.equal(gun.magazine.uid, orig);
  assert.equal(rounds(ctx), n);
}
const ctx = { inv: makeInventory(), stash: makeInvGrid(4,4) };
const gun = ctx.inv.equip.primary = makeItem('carbine-line', { mag: 8 });
const run = (op, args = {}) => service(ctx, { op, uid: gun.uid, ...args });
const other = makeItem('mag-carbine-rime', { mag: 10 });
const optic = makeItem('mod-reflex'), scope = makeItem('mod-scope');
for (const it of [other, optic, scope, makeItem('545-ap', { n: 5 })]) assert(addToGrid(ctx.stash, it));
assert.ok(run('insert', { part: other.uid }));
assert.equal(run('load', { ammo: '545-ap' }),null);
assert.equal(gun.mag,13);
assert.equal(gun.ammoId,'545-ap');
assert.ok(run('load', { ammo: '9mm-ball' }));
assert.equal(run('unload'), null);
assert.equal(run('load', { ammo: '545-ap' }), null);
assert.equal(gun.mag, 5);
assert.equal(run('fit', { part: optic.uid }), null);
assert.equal(run('fit', { part: scope.uid }), null);
assert.equal(gun.mods.optic.uid, scope.uid);
assert.equal(run('strip', { part: scope.uid }), null);
assert(locate(ctx, optic.uid) && locate(ctx, scope.uid));
const tiny = { inv: makeInventory() };
tiny.inv.equip.primary = gun;
tiny.inv.pockets = makeInvGrid(1,1); tiny.inv.secure = null;
addToGrid(tiny.inv.pockets, makeItem('545-ap', { n: 59 }));
for (const op of ['unload','eject']) {
  const before = JSON.stringify(tiny);
  assert.ok(service(tiny, { uid: gun.uid, op }));
  assert.equal(JSON.stringify(tiny), before);
}
// A timed transfer can finish the last open stack, then must stop without losing the next round.
const single = { op:'unload', uid:gun.uid, one:true };
const roundTotal = rounds(tiny);
assert.equal(service(tiny,single), null);
assert.equal(gun.mag,4);
assert.equal(tiny.inv.pockets.items[0].item.n,60);
assert.match(service(tiny,single), /room/);
assert.equal(gun.mag,4);
assert.equal(rounds(tiny),roundTotal);
// Old profile, then a second load where a deliberately ejected magazine must stay out.
const old = newProfile('Legacy');
delete old.magVersion;
for (const i of everyItem(old)) delete i.magazine;
const before = rounds(old);
saveProfile(old); useStore(store);
const migrated = loadProfile(old.id);
assert(migrated.inv.equip.primary.magazine);
assert.equal(rounds(migrated), before);
assert.equal(service(migrated, { uid: migrated.inv.equip.primary.uid, op: 'eject' }), null);
saveProfile(migrated); useStore(store);
assert.equal(loadProfile(old.id).inv.equip.primary.magazine, null);

const raid = createRaid('freight', 479, { populate: false });
const conn = { id: 2, send() {} };
const player = joinRaid(raid, conn, 'Magazine test', { inv: p.inv });
const held = player.actor.weapon, first = held.magazine.uid;
const total = rounds({ inv: p.inv }), initialLoose = countCarried(p.inv, held.ammoId);
let seq = 0;
function tick(buttons = 0) {
  acceptCommands(raid, conn, [{ ...emptyCommand(++seq), buttons }]); tickRaid(raid);
}
tick(BTN.FIRE); tick();
assert.equal(held.mag, 19);
tick(BTN.RELOAD);
assert(held.reloading > 0);
assert(raidAsk(raid, conn, { op: 'eject', uid: held.uid }));
for (let i = 0; i < 90; i++) tick();
assert.equal(held.mag, 20);
assert.notEqual(first, held.magazine.uid);
assert.equal(locate({ inv: p.inv }, first).item.mag, 19);
assert.equal(countCarried(p.inv, held.ammoId), initialLoose);
// Both directions must transfer the same number of rounds on every tick.
function timedRounds(it, op) {
  const before = it.mag, progress = [];
  assert.equal(raidAsk(raid,conn,{op,uid:it.uid,ammo:it.ammoId}),null);
  assert.equal(it.mag,before);
  assert.equal(player.action.label,op === 'unload' ? 'Unloading rounds' : 'Loading rounds');
  for (let i=0; player.action && i<450; i++) {
    tick();
    progress.push(Math.abs(it.mag-before));
    assert.equal(rounds({inv:p.inv}),total-1);
  }
  assert(!player.action);
  assert.equal(progress[0],0);
  return progress;
}
assert.equal(raidAsk(raid,conn,{op:'unload',uid:held.uid}),null);
assert(raidAsk(raid,conn,{op:'load',uid:held.uid,ammo:held.ammoId}));
for(let i=0;i<24;i++) tick();
const leftInGun=held.mag;
assert(leftInGun>14 && leftInGun<19);
assert.equal(raidAsk(raid,conn,{op:'cancel'}),null);
for(let i=0;i<20;i++) tick();
assert.equal(held.mag,leftInGun);
assert.equal(rounds({inv:p.inv}),total-1);
assert.match(raidAsk(raid,conn,{op:'load',uid:held.uid,ammo:held.ammoId}),/Take the magazine out/);
timedRounds(held,'unload');
for (const it of spares(p.inv,held)) {
  timedRounds(it,'unload');
  assert.equal(it.mag,0);
  const filling=timedRounds(it,'load');
  assert.deepEqual(timedRounds(it,'unload'),filling);
  assert.equal(it.mag,0);
}
tick(BTN.RELOAD);
assert.equal(held.reloading, 0);
assert.equal(rounds({ inv:p.inv }), total - 1);
// One round after another, and what has gone in stays in.
const spare = () => locate({ inv: p.inv }, first).item.mag;
assert.equal(raidAsk(raid, conn, { op:'load', uid:first, ammo:held.ammoId }), null);
assert.equal(spare(), 0); for (let i = 0; i < 24; i++) tick();
assert(spare() > 1 && spare() < 6, `a few by now: ${spare()}`); const partly = spare();
assert(raidAsk(raid, conn, { op:'insert', uid:held.uid, part:first }), 'not while it is being filled');
raidAsk(raid, conn, { op:'cancel' }); for (let i = 0; i < 30; i++) tick(); assert.equal(spare(), partly); assert.equal(rounds({ inv:p.inv }), total - 1);
for (let i = 0; i < 3; i++) assert.equal(raidAsk(raid, conn, { op:'load', uid:first, ammo:held.ammoId, one:true }), null);
for (let i = 0; i < 45; i++) tick(); assert.equal(spare(), partly + 3, 'three asked for quickly is three');
assert(raidAsk(raid, conn, { op:'load', uid:first, ammo:'12g-buck' }), 'the wrong kind is refused at once');
raidAsk(raid, conn, { op:'load', uid:first, ammo:held.ammoId }); tick(BTN.FIRE); assert(!raid.players.get(conn.id).action, 'the trigger stops it'); tick();
assert.equal(raidAsk(raid, conn, { op:'load', uid:first, ammo:held.ammoId }), null);
let took = 0; while (raid.players.get(conn.id).action && took < 600) { tick(); took++; } assert(took > 60 && took < 200, `a magazine takes seconds: ${took}`);
const insert = {op:'insert',uid:held.uid,part:first};
assert.equal(raidAsk(raid, conn, insert), null);
assert.equal(held.mag,0,'dragging a magazine never loads the gun immediately');
assert(raidAsk(raid,conn,insert),'one reload at a time');
tick();
assert.equal(raidAsk(raid,conn,{op:'cancel'}),null);
assert.equal(held.mag,0);
assert.equal(spare(),20);
assert.equal(raidAsk(raid,conn,insert),null);
for(let i=0;player.action && i<240;i++) tick();
assert.equal(held.magazine.uid,first);
assert.equal(held.mag, 20);
assert.equal(rounds({ inv:p.inv }), total - 1);
console.log('Passed all guns, magazine identity, mixed ammo and wrong-calibre rejection, full bags, parts, old saves and live raid reloads.');

import { stepWeapon } from '../shared/sim/weapon.js';
import { makeActor } from '../shared/sim/actor.js';
import { SIM } from '../shared/tuning.js';
function duration(id, gait, stopAt = Infinity) {
  const gun = makeItem(id);
  gun.mag = 0;
  const a = makeActor({id:99,weapon:gun});
  a.reserve = 1;
  a.vx = gait;
  a.sprinting = gait === 5;
  const cmd = {...emptyCommand(),mx:gait?1:0,buttons:a.sprinting?BTN.SPRINT:0};
  stepWeapon(a,{...cmd,buttons:cmd.buttons|BTN.RELOAD},SIM.DT);
  assert(gun.reloading>0);
  let ticks=0;
  while (gun.reloading>0 && ticks<300) {
    if (ticks===stopAt) { a.vx=0; a.sprinting=false; cmd.buttons=cmd.mx=0; }
    stepWeapon(a,cmd,SIM.DT);
    ticks++;
  }
  assert.equal(gun.mag,1);
  return ticks;
}
for (const id of ['carbine-line','shotgun-farm']) {
  const still=duration(id,0), walk=duration(id,2), run=duration(id,5);
  assert(Math.abs(walk-1.2*still)<2);
  assert(Math.abs(run-1.5*still)<2);
  const mixed=duration(id,5,Math.floor(run/2));
  assert(still<mixed && mixed<run);
}
console.log('Passed stationary, walking, sprinting and mid-reload speed changes for magazines and shells.');

// Compare the regular reload's actual tick count with the in-raid inventory path.
// A second, fuller spare makes replacing the chosen magazine by the fullest one detectable.
function raidDuration(gait,method) {
  const r=createRaid('checkpoint',732,{populate:false}), inv=makeInventory();
  const gun=makeItem('carbine-line',{mag:1}), selected=makeItem('mag-carbine-line',{mag:11});
  inv.equip.primary=method==='other'?makeItem('pistol-mk3'):gun;
  if(method==='other')inv.equip.secondary=gun;
  for(const it of [selected,makeItem('mag-carbine-line',{mag:20})])assert(addToGrid(inv.pockets,it));
  const q=joinRaid(r,conn,'Reload',{inv}), actor=q.actor;
  const old=gun.magazine.uid,action={op:'insert',uid:gun.uid,part:selected.uid};
  let seq=0;
  function step(buttons=0){
    acceptCommands(r,conn,[{...emptyCommand(++seq),mx:gait?1:0,buttons:buttons|(gait===5?BTN.SPRINT:0)}]);
    tickRaid(r);
  }
  step(method==='key'?BTN.RELOAD:0);
  if(method!=='key') {
    assert.equal(raidAsk(r,conn,action),null);
    assert.equal(gun.magazine.uid,old);
    if(method==='drop'){
      assert.equal(raidAsk(r,conn,{op:'drop',uid:selected.uid}),null);
      assert.equal(q.action.kind,'transfer');
      while(q.action)step();
      assert.equal(q.action,null);
      assert.equal(gun.magazine.uid,old);
      assert(!actor.busy);
      return;
    }
  }
  const ammo=actor.weapon.mag;
  let ticks=0;
  while(gun.magazine.uid===old && ticks<300) {
    if(method==='other')assert.equal(actor.weapon.mag,ammo);
    step(method==='other'?BTN.FIRE:0);
    ticks++;
  }
  assert(ticks<300);
  if(method!=='key')assert.equal(gun.magazine.uid,selected.uid);
  assert.equal(locate({inv},old).item.mag,1);
  assert(!actor.busy);
  return ticks;
}
raidDuration(0,'drop');
for(const gait of [0,2,5]){
  const regular=raidDuration(gait,'key');
  for(const method of ['held','other'])assert.equal(raidDuration(gait,method),regular,method+' gait '+gait);
  console.log('Reload duration matched for held and secondary guns, gait',gait,'ticks',regular);
}
