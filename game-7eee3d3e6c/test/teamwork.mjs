// A team of contractors with somebody shooting at them from where they cannot see: all of them hear of it, they spread out, and one keeps your head down for the others.
import assert from 'node:assert/strict';
import { createRaid, tickRaid, joinRaid, acceptCommands } from '../server/raid.js';
import { navFor, randomPoint } from '../server/ai/nav.js';
import { sees } from '../server/ai/tactics.js';
import { newProfile } from '../server/profiles.js';
import { BTN } from '../shared/sim/commands.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), whole = (q) => { for (const w of Object.values(q.health.parts)) Object.assign(w, { max: 9999, hp: 9999, bleed: 0, fractured: false }); };
const told = [], apart = [], covered = [], still = [];
for (let seed = 1; seed <= 60 && told.length < 12; seed++) {
  const raid = createRaid('checkpoint', seed * 389, { populate: true, startMinute: 720, startDay: 172 }); tickRaid(raid);
  const conn = { id: 1, rtt: 0, send() {}, close() {} }, p = joinRaid(raid, conn, 'you', { inv: newProfile('x').inv }), a = p.actor, nav = navFor(raid.map);
  const squads = Map.groupBy(raid.bots.filter((b) => b.kind === 'contractor' && b.squad && b.actor.alive), (b) => b.squad), team = [...squads.values()].find((s) => s.length >= 3); if (!team) continue;
  for (const o of raid.bots) if (!team.includes(o)) o.actor.alive = false;
  a.x = a.y = 2; for (let k = 0; k < 90; k++) tickRaid(raid);
  const mark = team[0].actor; let at = null;
  for (let k = 0; k < 400 && !at; k++) { const q = randomPoint(nav, raid.rng, { near: mark, range: 24 }); if (q && q.z === mark.z && gap(q, mark) > 15 && sees(raid, q, mark)) at = q; }
  if (!at) continue;
  let seq = 0, first = null, knew = null, volleys = 0, rounds = 0, spread = [];
  for (let k = 0; k < 30 * 60; k++) {
    whole(a); for (const b of team) whole(b.actor); Object.assign(a, { x: at.x, y: at.y, z: at.z }); a.weapon.mag = 20; a.weapon.jam = 0;
    const near = team.map((b) => b.actor).filter((q) => sees(raid, a, q)).sort((x, y) => gap(x, a) - gap(y, a))[0], aim = near ? Math.atan2(near.y - a.y, near.x - a.x) : Math.atan2(mark.y - a.y, mark.x - a.x);
    acceptCommands(raid, conn, [{ seq: ++seq, mx: 0, my: 0, aim, buttons: BTN.ADS | (k > 15 && k % 90 < 30 && k % 6 < 3 ? BTN.FIRE : 0) }]);
    const was = team.map((b) => b.coverUntil); tickRaid(raid);
    if (a.weapon.justFired) first ??= k; if (first === null) continue;
    if (knew === null && team.every((b) => b.foe?.id === a.id)) knew = (k - first) / 30;
    team.forEach((b, i) => { if (was[i] > 0 && b.coverUntil < 0) volleys++; if (b.actor.weapon?.justFired && !b.target) rounds++; });
    if (k % 30 === 0 && k - first > 300) { const d = []; team.forEach((b, i) => team.slice(i + 1).forEach((m) => { if (m.actor.z === b.actor.z) d.push(gap(b.actor, m.actor)); })); if (d.length) spread.push(Math.min(...d)); }
  }
  if (first === null) continue;
  told.push(knew ?? 99); covered.push(volleys); still.push(rounds); apart.push(spread.reduce((x, y) => x + y, 0) / (spread.length || 1));
}
const mid = (l) => l.slice().sort((x, y) => x - y)[l.length >> 1], mean = (l) => l.reduce((x, y) => x + y, 0) / l.length;
console.log(`Teamwork: ${told.length} teams. All of them know within ${mid(told).toFixed(1)}s of the first round, the nearest two keep ${mean(apart).toFixed(1)} m apart, and in a minute they cover each other ${mean(covered).toFixed(1)} times with ${mean(still).toFixed(0)} rounds at a place, not a person.`);
assert(told.length >= 8, 'enough teams'); assert(mid(told) < 4, 'they tell each other'); assert(mean(apart) > 4.5, 'they split up'); assert(mean(covered) > 0.5, 'and cover each other');
process.exit(0);
