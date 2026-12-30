// Enemies fighting each other give up after a few seconds and leave each other alone. Not a boss's people and whoever walked in on them while a player is there: at
// peace with each other and at war with you was what made a boss room a swarm (found from the user's own raid, 2026-12-30).
import assert from 'node:assert/strict';
import { createRaid, joinRaid, tickRaid } from '../server/raid.js';
import { newProfile, useStore } from '../server/profiles.js';
import { randomPoint, navFor } from '../shared/world/nav.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { SIM, RAID } from '../shared/tuning.js';
useStore({ read: () => null, write() {} });
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), whole = (a) => { for (const q of Object.values(a.health.parts)) { q.hp = q.max; q.bleed = 0; q.fractured = false; } };

/** A guard and a rival Viper face to face, at peace. How long until one is after the other, in 6 s? The player is near by or a long way off. */
function meet(seed, near) {
  const raid = createRaid('checkpoint', seed, { populate: true }); raid.nextWave = 0; tickRaid(raid);
  const g = raid.bots.find((b) => b.kind === 'guard'), v = raid.bots.find((b) => b.kind === 'contractor'); if (!g || !v) return null;
  for (const b of raid.bots) if (b !== g && b !== v) { raid.world.actors.delete(b.actor.id); raid.drivers.delete(b.actor.id); raid.squads.delete(b.actor.id); } raid.bots = [g, v];
  const p = joinRaid(raid, { id: 1, rtt: 0, send() {}, close() {} }, 'You', { inv: newProfile('x').inv }), nav = navFor(raid.map); let at = null, far = null;
  for (let k = 0; k < 400 && !at; k++) { const q = randomPoint(nav, raid.rng, { near: g.actor, range: 8 }); if (q && q.z === g.actor.z && gap(q, g.actor) > 3 && visibilityOf(raid.map, { ...g.actor, aim: Math.atan2(q.y - g.actor.y, q.x - g.actor.x) }, { ...v.actor, ...q }) === SEEN.SEEN) at = q; }
  for (let k = 0; k < 900 && !far; k++) { const q = randomPoint(nav, raid.rng); if (q && q.z === g.actor.z && (near ? gap(q, g.actor) < RAID.THREE_WAY - 8 && visibilityOf(raid.map, g.actor, { ...p.actor, ...q }) === SEEN.NONE && visibilityOf(raid.map, { ...v.actor, ...at }, { ...p.actor, ...q }) === SEEN.NONE : gap(q, g.actor) > 60)) far = q; }
  if (!at || !far) return null;
  Object.assign(v.actor, { x: at.x, y: at.y, z: at.z }); v.path = g.path = null; v.leader = null; Object.assign(p.actor, { x: far.x, y: far.y, z: far.z, vx: 0, vy: 0 });
  g.actor.aim = Math.atan2(at.y - g.actor.y, at.x - g.actor.x); v.actor.aim = g.actor.aim + Math.PI; const until = raid.world.tick * SIM.DT + 60; g.truce.set(v.actor.id, until); v.truce.set(g.actor.id, until);
  for (let i = 0; i < 6 * SIM.HZ; i++) { tickRaid(raid); for (const b of [g, v]) whole(b.actor); whole(p.actor); if (g.target === v.actor.id || v.target === g.actor.id) return true; }
  return false;
}
const tell = (near) => { const l = []; for (let seed = 1; seed <= 16 && l.length < 6; seed++) { const r = meet(seed, near); if (r !== null) l.push(r); } return l; };
const close = tell(true), away = tell(false); console.log('with a player there', close.join(), '| nobody there', away.join());
assert(close.length >= 3 && away.length >= 3, 'enough of them met'); assert(close.filter(Boolean).length >= close.length * 0.8, 'they kept the peace with a player in the middle of it'); assert(away.every((q) => !q), 'they broke the peace with nobody there');
console.log('Passed three-way: no peace round a boss while a player is there.');
process.exit(0);
