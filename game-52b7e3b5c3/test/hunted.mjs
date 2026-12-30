// Hunted: one or two good people come for you, both sides, on every map; they keep coming, find you if you stay put, and can be outlasted.
import assert from 'node:assert/strict';
import { SIM, BOUNTY } from '../shared/tuning.js';
import { mapIds } from '../shared/world/maps/index.js';
import { makeInventory } from '../shared/items/inventory.js';
import { createRaid, joinRaid, tickRaid } from '../server/raid.js';
import { stepIncidents } from '../server/incidents.js';
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), whole = (a) => { a.health.down = null; for (const w of Object.values(a.health.parts)) Object.assign(w, { hp: w.max, bleed: 0, fractured: false, blacked: false }); };
const only = process.argv[2]; let found = 0, n = 0, times = [], far = [], fell = 0;
for (const id of mapIds()) for (const role of ['pmc', 'scav']) for (let seed = 1; seed <= (only ? 6 : 1); seed++) {
  if (only && only !== id) continue;
  const raid = createRaid(id, 400 + seed, { populate: true, events: true, startMinute: 720, startDay: 172 }), log = [], conn = { id: 1, send: (m) => log.push(m) }, p = joinRaid(raid, conn, 'Goer', { role, inv: makeInventory(), profileId: 'goer', level: 12 });
  p.actor.level = 12; for (const w of Object.values(p.actor.health.parts)) w.max = w.hp = 1e6; const at = 30.5; raid.queue = [{ kind: 'hunted', at, until: at + BOUNTY.LASTS, seed: seed * 91 }];
  let e = null, near = 999, when = null, words = 0, was = null, k = 0;
  for (; k < 30 * (at + BOUNTY.LASTS + 5) && !p.over; k++) {
    tickRaid(raid); whole(p.actor); p.actor.food = p.actor.water = 100;
    if (raid.incident && !e) { e = raid.incident; assert.equal(e.kind, 'hunted', `${id} ${role}`); assert(e.hunters.length >= 1 && e.hunters.length <= 2); for (const b of e.hunters) { far.push(gap(b.actor, p.actor)); assert(gap(b.actor, p.actor) > BOUNTY.FROM[0] - 5 && b.kind === 'guard'); } }
    if (e && raid.incident) { if (raid.incident.wordAt !== was) { was = raid.incident.wordAt; words++; } for (const b of e.hunters) if (b.actor.alive && b.actor.z === p.actor.z) { near = Math.min(near, gap(b.actor, p.actor)); if (when === null && b.target === p.actor.id) when = k / 30 - at; } }
    if (e && !raid.incident) break;
  }
  assert(e, `${id} ${role}: it began`); n++; const said = log.filter((m) => m.t && m.text).map((m) => m.text);
  assert(said.some((t) => /Hunted in 30 seconds/.test(t)), 'fair warning'); assert(said.some((t) => /after you/.test(t)));
  if (when !== null) { found++; times.push(when); }
  const dead = e.hunters.every((b) => !b.actor.alive); if (dead) fell++;
  assert(!raid.incident, 'and it ends'); assert(p.stats.events.includes('hunted')); assert(said.some((t) => (dead ? /hunters are dead/ : /given up/).test(t)), said.slice(-3).join(' / ')); assert(words >= 1);
  assert(e.hunters.every((b) => b.quarry === null || !b.actor.alive), 'and then they go home like anybody');
}
times.sort((a, b) => a - b);
// Nobody who has just started playing is hunted: they get the ambush, and are told so.
{ const raid = createRaid('checkpoint', 9, { events: true }), log = [], p = joinRaid(raid, { id: 1, send: (m) => log.push(m) }, 'New', { inv: makeInventory(), profileId: 'new' }); p.actor.level = 1; raid.queue = [{ kind: 'hunted', at: 31, until: 331, seed: 5 }]; for (let k = 0; k < 30 * 3; k++) tickRaid(raid); assert(log.some((m) => /Ambush warning/.test(m.text || ''))); assert(!log.some((m) => /Hunted/.test(m.text || ''))); }
console.log(`${n} hunts: they start ${Math.min(...far).toFixed(0)} to ${Math.max(...far).toFixed(0)} m off, found somebody standing still ${found} times, after ${times[times.length >> 1]?.toFixed(0)} s as a rule; ${fell} times others got them first.`);
if (!only) assert(found > n * 0.5, `found ${found} of ${n}`);
process.exit(0);
