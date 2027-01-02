// One more stop: asked near an open exit, paid only after waiting, everybody hears it, and leaving at once still works.
import assert from 'node:assert/strict';
import { STOP, SIM, STAY } from '../shared/tuning.js';
import { S2C } from '../shared/net/protocol.js';
import { createRaid, joinRaid } from '../server/raid.js';
import { makeInventory } from '../shared/items/inventory.js';
import { stepStop, stopPay, stopRow } from '../server/oneMore.js';
import { schedule } from '../server/incidents.js';
let raid, p, other, said, asked = 0, n = 0;
const start = (seed, map = 'checkpoint') => {
  said = []; raid = createRaid(map, seed, { populate: true });
  const join = (id) => joinRaid(raid, { id, send() {} }, 'Goer ' + id, { role: 'pmc', inv: makeInventory(), profileId: 'g' + id }); p = join(1); other = join(2);
  const e = p.exits.find((q) => !q.require); raid.world.tick = 70 * SIM.HZ; raid.world.ticksLeft = raid.map.durationTicks - raid.world.tick; Object.assign(p.actor, { x: e.x + 5, y: e.y, z: e.z || 0 }); return e;
}, go = (s) => { for (let k = 0; k < s * 2; k++) { raid.world.tick += SIM.HZ / 2; raid.world.ticksLeft -= SIM.HZ / 2; stepStop(raid, raid.world.tick / SIM.HZ, (q, text) => said.push([q, text])); } };
let hit;
for (let seed = 1; seed <= 40; seed++) { start(seed); go(3); n++; if (raid.stop) { asked++; hit ??= seed; } go(3); assert(raid.stopAsked.size >= 1); }
assert(asked >= 5 && asked <= 20, `${asked} of ${n} were asked`);
const e = start(hit); go(1); assert(raid.stop && raid.stop.exit === e.id); assert(said.some(([q, t]) => q === p && /double/.test(t)) && said.some(([q, t]) => q === other && /Somebody is waiting/.test(t)));
const pay = (worth, via = e.id, who = p) => { const d = { via }, xp = who.stats.xp; stopPay(raid, who, 'extracted', d, worth); return d.stop?.money ?? (assert.equal(who.stats.xp, xp), 0); };
assert.equal(pay(30000), 0, 'not before it is there'); assert.equal(stopRow(raid, p).length, 1); assert.equal(stopRow(raid, other).length, 0);
go(STOP.HOLD); assert(raid.stop.until); assert.equal(pay(30000), 30000); assert.equal(pay(1), STOP.LEAST[0]); assert.equal(pay(9e6), STOP.MOST[0]); assert.equal(pay(30000, 'another'), 0); assert.equal(pay(30000, e.id, other), 0);
go(STOP.WAITS + 1); assert(raid.stop.gone); assert.equal(pay(30000), 0); assert.equal(stopRow(raid, p).length, 0);
start(hit); go(1); p.actor.x += 60; go(STOP.AWAY + 2); assert(raid.stop.gone, 'nobody waited');
let early = 0; for (let seed = 1; seed <= 300; seed++) { const q = schedule({ seed, map: raid.map, world: { ticksLeft: raid.map.durationTicks } }); if (q[0].at <= STAY.EARLY[1]) early++; assert(q[0].at >= STAY.EARLY[0] && q.every((x, i) => !i || x.at >= q[i - 1].until + 15)); }
assert(early > 75 && early < 135, `${early} of 300 begin early`);
console.log(`Asked in ${asked} of ${n} raids; an event in the first minute of ${early} in 300.`); process.exit(0);
