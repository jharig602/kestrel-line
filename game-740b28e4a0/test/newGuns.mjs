// The thirteen of v2.64: three to a pull, silencers that are part of the gun, a tube that loads one at a time, and what only a boss carries.
import assert from 'node:assert/strict';
import { WEAPONS, FIRE_MODE, modEffects, weaponIds } from '../shared/items/weapons.js';
import { ITEMS, itemDef, makeItem } from '../shared/items/registry.js';
import { TRADERS } from '../shared/data/traders.js';
import { makeActor } from '../shared/sim/actor.js';
import { BTN, emptyCommand } from '../shared/sim/commands.js';
import { stepWeapon } from '../shared/sim/weapon.js';
import { makeKit } from '../server/loot.js';
import { createRaid, tickRaid } from '../server/raid.js';
import { onFire } from '../shared/sim/shots.js';
import { makeRng } from '../shared/core/rng.js';
import { SIM } from '../shared/tuning.js';

// New ones go on the end: the place in the list is what goes over the wire.
assert.deepEqual(weaponIds().slice(70), ['rifle-gannet', 'carbine-nightmail', 'smg-lowtide', 'shotgun-highwater', 'rifle-oldgrowth', 'rifle-foolsgold', 'carbine-callsign', 'smg-roomservice', 'rifle-lockdown',
  'carbine-tern', 'pistol-hornet', 'carbine-moth', 'rifle-saddler', 'rifle-boulder']);

const cmd = (b) => Object.assign(emptyCommand(), { buttons: b }), held = (id) => makeActor({ weapon: makeItem(id) });
/** Ticks with these buttons. Returns how many went off. */
const run = (a, n, b) => { let shots = 0; for (let i = 0; i < n; i++) shots += stepWeapon(a, cmd(b), SIM.DT); return shots; };
for (const id of ['carbine-tern', 'carbine-callsign']) {
  const a = held(id), full = a.weapon.mag; assert.equal(a.weapon.mode, FIRE_MODE.BURST);
  assert.equal(run(a, 1, BTN.FIRE) + run(a, SIM.HZ, 0), 3, `${id}: one short pull is three`);
  assert.equal(run(a, SIM.HZ * 2, BTN.FIRE), 3, `${id}: holding it is no more than three`); assert.equal(a.weapon.mag, full - 6);
  run(a, 20, 0); a.weapon.mag = 2; assert.equal(run(a, 1, BTN.FIRE) + run(a, 40, 0), 2, 'what is left is what comes out');
  const b = held(id); run(b, 1, BTN.FIRE); b.weapon.jam = 9; assert.equal(run(b, 30, 0), 0); b.weapon.jam = 0; assert.equal(run(b, 30, 0), 0, 'a stoppage ends it');
  const c = held(id); run(c, 1, BTN.FIRE); c.sprinting = true; assert.equal(run(c, 30, 0), 0, 'so does running'); c.sprinting = false; assert.equal(run(c, 30, 0), 0);
}
const single = held('carbine-tern'); single.weapon.mode = FIRE_MODE.SEMI; assert.equal(run(single, 60, BTN.FIRE), 1);
const hornet = held('pistol-hornet'); assert(itemDef('pistol-hornet').sidearm && run(hornet, SIM.HZ, BTN.FIRE) >= 14, 'a full-auto sidearm');

// Quiet by itself. Another silencer does not add up, a brake spoils it.
for (const id of Object.keys(WEAPONS).filter((k) => WEAPONS[k].hush)) {
  const w = makeItem(id), loud = () => modEffects(w, itemDef).loud, bare = loud(); assert(bare < .4, id);
  w.mods.muzzle = makeItem('mod-hush'); assert.equal(loud(), bare); w.mods.muzzle = makeItem('mod-midnight'); assert.equal(loud(), ITEMS['mod-midnight'].loud); w.mods.muzzle = makeItem('mod-brake'); assert(loud() > bare && loud() < .5);
}
const raid = createRaid('checkpoint', 5, { populate: true }); tickRaid(raid); const shooter = raid.bots[0].actor;
const pen = (id) => { const w = shooter.weapon = makeItem(id); w.ammoId = '300-ball'; const n = raid.world.projectiles.length; onFire(raid, shooter, emptyCommand(0, shooter.aim)); return raid.world.projectiles[n].pen; };
assert(pen('carbine-moth') < pen('carbine-basin') * .8, 'slow rounds are worse against plate');

const lever = held('rifle-saddler'); lever.weapon.mag = 3; lever.reserve = 20; assert.equal(itemDef('rifle-saddler').magId, null);
run(lever, 2, BTN.RELOAD); run(lever, Math.ceil(SIM.HZ * .5), 0); assert(lever.weapon.mag > 3 && lever.weapon.mag < 8, 'one at a time');

// Each boss has a gun of their own, and nobody sells it or has it by chance.
const own = new Map(); for (const b of ['switcher', 'reed', 'flint', 'forester', 'assay', 'echo', 'registrar', 'concierge', 'warden']) { const g = makeKit('guard', makeRng(3), b).equip.primary; own.set(g.id, b); assert.equal(WEAPONS[g.id].calibre, ITEMS[g.ammoId] && g.ammoId ? WEAPONS[g.id].calibre : null); }
assert.equal(own.size, 9); for (const id of own.keys()) { assert.equal(itemDef(id).rarity, 4); assert(!TRADERS.some((t) => t.stock.some((r) => r.includes(id))), id); }
for (const kind of ['scav', 'contractor', 'guard']) for (let i = 0; i < 600; i++) { const k = makeKit(kind, makeRng(i)); for (const s of ['primary', 'sidearm']) assert(!own.has(k.equip[s]?.id)); }
console.log('Passed the new guns: bursts, built-in silencers, the lever, the auto sidearm, and nine guns that belong to bosses.');
