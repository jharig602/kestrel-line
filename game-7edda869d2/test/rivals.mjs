// Rivals, through the real server: killed by a Viper, they come back with the same name, face and gear and the gun they took, far off, one at most, and never two of a gun.
import assert from 'node:assert/strict';
import { hello, ask, goodbye } from '../server/session.js';
import { useStore, mend, saveProfile } from '../server/profiles.js';
import { insure } from '../server/economy.js';
import { tickRaid } from '../server/raid.js';
import { S2C } from '../shared/net/protocol.js';
import { RIVAL, SIM } from '../shared/tuning.js';
import { makeItem } from '../shared/items/registry.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { everyItem, makeInventory } from '../shared/items/inventory.js';
import { bountyOf, soundRivals } from '../shared/data/rivals.js';

const files = new Map(); useStore({ read: (k) => files.get(k) ?? null, write: (k, v) => files.set(k, v) }); const quiet = console.log; console.log = () => {};
const said = [], c = { id: 'one', close() {}, send(m) { if (m.t === S2C.ANSWER) this.error = m.err; if (m.t === S2C.PROFILE) this.view = structuredClone(m.p); if (m.t === S2C.NOTE && m.text) said.push(m.text); if (m.t === S2C.RESULT) this.result = m; } };
hello(c, { name: 'Alder' }); const p = c.profile, does = (op, a = {}) => { ask(c, { op, ...a, i: 1 }); assert(!c.error, `${op}: ${c.error}`); };
const holds = (inv, uid) => [...everyItem({ inv })].some((it) => it.uid === uid), gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const start = (insured = false) => {
  p.inv = makeInventory(); const gun = p.inv.equip.primary = makeItem('carbine-talus', { condition: 0.7, mods: { optic: makeItem('mod-reflex') } }); p.body = undefined; mend(p); if (insured) { p.money = 1e6; p.traders.marchetti.rep = 1; does('insure'); }
  does('deploy', { role: 'pmc', map: 'checkpoint' }); const raid = c.raid, me = raid.players.get(c.id); me.actor.level = 10; return { raid, me, gun: gun.uid };
};
/** Stopped by this one, as a round of theirs would. */
const killedBy = (raid, me, bot) => { const a = me.actor; a.killer = { id: bot.actor.id, name: bot.actor.name, kind: bot.kind, weaponId: bot.actor.weapon?.id, part: 'thorax', metres: 20 }; a.health.alive = false; a.health.causeOfDeath = 'thorax'; a.alive = false; tickRaid(raid); assert(me.over); };
const viper = (raid) => raid.bots.find((b) => b.kind === 'contractor' && b.actor.alive && !b.rival);
const home = () => { does('leave'); };

// Killed, and they got out with it. Nearly always; how often is RIVAL.ESCAPES.
let tries = 0, got = 0, uid = null, foe = null;
for (; tries < 60; tries++) { p.rivals = []; const { raid, me, gun } = start(), b = viper(raid); killedBy(raid, me, b); if (p.rivals.length) { got++; uid = gun; foe = { name: b.actor.name, face: b.actor.face, level: b.actor.level, worn: b.actor.inv.equip.body?.id }; assert.deepEqual([c.result.r.detail.rival.sure, c.result.r.detail.rival.took], [true, true]); assert(!holds(p.inv, gun) && !p.returns.some((r) => r.items.some((it) => it.uid === gun))); const corpse=raid.ground.get('c'+me.actor.id);assert(![...everyItem({loot:corpse.grid})].some(it=>it.uid===gun));assert(!p.returnBody?.items.some(it=>it.uid===gun)); } home(); if (got && tries > 39) break; }
assert(got / (tries + 1) > RIVAL.ESCAPES - 0.25 && got / (tries + 1) < 0.97, `${got} of ${tries + 1}`);
if (!p.rivals.length) for (;;) { const { raid, me, gun } = start(), b = viper(raid); killedBy(raid, me, b); if (p.rivals.length) { uid = gun; foe = { name: b.actor.name, face: b.actor.face, level: b.actor.level, worn: b.actor.inv.equip.body?.id }; home(); break; } home(); }
// `mend` makes a new list each time, so look it up each time.
const R = () => p.rivals[0]; let r = R(); assert.equal(r.gun.uid, uid); assert.equal(r.gun.mods.optic.id, 'mod-reflex'); assert(!r.gun.fir); assert.equal(r.level, Math.min(10 + RIVAL.ABOVE, foe.level + RIVAL.LEARNS)); assert.equal(r.name, foe.name);
assert.deepEqual(c.view.rivals, [{ name: r.name, level: r.level, times: 1, map: 'checkpoint', gun: 'carbine-talus', bounty: bountyOf(r) }], 'the page is told no more than that');
// It survives being saved and read again.
saveProfile(p); { const back = JSON.parse(files.get(`profiles/${p.id}.json`)); mend(back); assert.equal(back.rivals[0].gun.uid, uid); } assert.deepEqual(soundRivals([null, 3, { name: 'x' }]), []);

// Back they come: not in the very next raid, then about as often as it says. Same person, your gun, a Viper's place and not one more, and far off.
const back = () => { for (let k = 0; k < 80; k++) { const q = start(); if (q.raid.rival) return { ...q, bot: q.raid.rival, k }; assert.equal(q.raid.bots.filter((b) => b.rival).length, 0); q.me.gaveUp = true; q.me.actor.alive = false; q.me.actor.health.alive = false; q.me.actor.health.causeOfDeath = 'thorax'; tickRaid(q.raid); home(); } assert.fail('never came'); };
assert.equal(r.wait, RIVAL.WAIT); let came = 0; const waits = []; for (let k = 0; k < 12; k++) { R().wait = RIVAL.WAIT; const q = back(); r = R(); assert(q.k >= RIVAL.WAIT, 'not at once'); waits.push(q.k); came++;
  const { bot, raid, me } = q, a = bot.actor; assert.deepEqual([a.name, a.face, a.level], [r.name, r.face, r.level]); assert.equal(a.inv.equip.body?.id, foe.worn || a.inv.equip.body?.id); assert.equal(a.weapon.uid, uid); assert.equal(a.inv.equip.primary.uid, uid); assert.equal(a.weapon.mag, WEAPONS['carbine-talus'].magSize);
  assert([...everyItem({ inv: a.inv })].some((it) => it.ammoId === a.weapon.ammoId && it.uid !== uid || it.id === a.weapon.ammoId), 'and something to put in it'); assert(gap(a, me.actor) >= RIVAL.FAR, `${gap(a, me.actor)} m`); assert(raid.bots.some((b) => b === bot.leader) && raid.squads.get(a.id) === raid.squads.get(bot.leader.actor.id), 'with a team');
  assert.equal(raid.bots.filter((b) => b.rival).length, 1); const n = raid.world.actors.size; assert.equal(n, new Set(raid.world.actors.keys()).size);
  if (k === 11) { said.length = 0; for (let t = 0; t < SIM.HZ * RIVAL.TOLD + 3 && !me.over; t++) { tickRaid(raid); for (const w of Object.values(me.actor.health.parts)) w.hp = w.max; } assert(said.some((t) => t.startsWith(`${r.name} is out here, with your `)), said.join(' / '));
    // They kill you again: worse than before, and still the one gun.
    if (a.alive && !me.over) { const before = r.level; killedBy(raid, me, bot); assert.equal(p.rivals.length, 1); assert.equal(r.times, 2); assert(r.level >= before); assert.equal(r.gun.uid, uid); } }
  else { me.gaveUp = true; me.actor.alive = false; me.actor.health.alive = false; me.actor.health.causeOfDeath = 'thorax'; tickRaid(raid); } home(); }

// Stopped: the bounty is paid, the gun is on them, and they are nobody's rival any more.
{ const { raid, me, bot } = back(); r = R(); const a = bot.actor, money = p.money, pay = bountyOf(r); said.length = 0; assert(pay > 0);
  a.killer = { id: me.actor.id, name: 'Alder', kind: 'player', weaponId: 'carbine-talus', part: 'head', metres: 30 }; a.health.alive = false; a.health.causeOfDeath = 'head'; a.alive = false; tickRaid(raid);
  assert.equal(p.rivals.length, 0); assert.equal(p.money, money + pay); assert(said.some((t) => t.includes(`${r.name} is dead · Bounty`)), said.join(' / ')); const body = raid.ground.get(`c${a.id}`); assert([...everyItem({ loot: body.grid })].some((it) => it.uid === uid), 'it is on the body');
  me.gaveUp = true; me.actor.alive = false; me.actor.health.alive = false; me.actor.health.causeOfDeath = 'thorax'; tickRaid(raid); home(); assert.equal(p.rivals.length, 0); assert.equal(raid.rival, null); }

// Insured: Marchetti brings it, so they never had it.
for (let k = 0; ; k++) { p.rivals = []; p.returns = []; const { raid, me, gun } = start(true); killedBy(raid, me, viper(raid)); home(); assert(p.returns.some((q) => q.items.some((it) => it.uid === gun))); if (p.rivals.length) { assert.equal(p.rivals[0].gun, null); break; } assert(k < 60); }
// Stopped by somebody else: no bounty, and you hear of it. And they put your gun down for another: it is no longer theirs.
{ p.rivals[0].gun = { ...makeItem('carbine-talus'), fir: false }; p.rivals[0].wait = 0; const { raid, me, bot } = back(), money = p.money; const g = bot.actor.inv.equip.primary; bot.actor.inv.equip.primary = null; bot.actor.weapon = null;
  me.gaveUp = true; me.actor.alive = false; me.actor.health.alive = false; me.actor.health.causeOfDeath = 'thorax'; tickRaid(raid); assert.equal(p.rivals[0].gun, null); assert(g);
  bot.actor.health.alive = false; bot.actor.health.causeOfDeath = 'head'; bot.actor.alive = false; tickRaid(raid); assert.equal(p.rivals.length, 0); assert.equal(p.money, money); assert(p.mail.at(-1).includes('was killed by somebody else'), p.mail.at(-1)); home(); }
// Never more than so many, and nobody who has only just begun has one.
for (let k = 0; k < 14; k++) { const { raid, me } = start(); killedBy(raid, me, viper(raid)); home(); } assert.equal(p.rivals.length, RIVAL.MOST);
p.rivals = []; for (let k = 0; k < 8; k++) { const { raid, me } = start(); me.actor.level = RIVAL.LEVEL - 1; killedBy(raid, me, viper(raid)); home(); } assert.equal(p.rivals.length, 0);
console.log = quiet; console.log(`Rivals passed: ${got} of ${tries + 1} got away, back after ${waits.join()} raids`); goodbye(c); process.exit(0);
