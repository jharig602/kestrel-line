/** Enemies with somewhere to be: jobs of their own level, a team to a job, home with a full bag, and eyes for a doorway. */
import assert from 'node:assert/strict';
import { createRaid, tickRaid } from '../server/raid.js';
import { takeJob, nextStop, startWork, checkWork, setOff, laden, calledIt, another } from '../server/ai/orders.js';
import { throughDoor } from '../server/ai/rooms.js';
import { questsFor, quest } from '../shared/data/quests.js';
import { mapDef, mapIds } from '../shared/world/maps/index.js';
import { navFor, findPath } from '../server/ai/nav.js';
import { thresholds } from '../shared/world/doorways.js';
import { ORDERS, DOORS } from '../shared/tuning.js';
const at = { populate: true, startMinute: 720, startDay: 172, level: 6 };

let jobs = 0;
for (const map of mapIds()) {
  const raid = createRaid(map, 41, at), nav = navFor(raid.map), low = mapDef(map).level, seen = new Set();
  const all = [...raid.sections.map((s) => [s.leader, s.orders, 'contractor']), ...raid.bots.filter((b) => b.orders).map((b) => [b, b.orders, b.kind])].filter(([, o]) => o);
  for (const [b, o, side] of all) {
    jobs++; const q = quest(o.quest), level = side === 'contractor' ? b.actor.level : low + b.actor.face % 10;
    assert.ok(questsFor(side).includes(q), `${map}: ${q.id} is not a job for a ${side}`);
    assert.ok(q.level <= level, `${map}: level ${level} has ${q.id}, which is level ${q.level}`);
    assert.ok(!seen.has(q.id), `${map}: two teams on ${q.id}`); seen.add(q.id);
    for (const s of o.stops) {
      assert.ok(raid.map.zones.some((z) => (z.z || 0) === s.z && s.x >= z.x0 && s.x <= z.x1 + 1 && s.y >= z.y0 && s.y <= z.y1 + 1), `${map} ${q.id}: a stop outside every zone`);
      assert.ok(findPath(nav, b.actor, s), `${map} ${q.id}: no way there`);
    }
  }
  // A long list of takers never gets one above them, and it runs out rather than doubling up.
  const b = raid.bots.find((n) => n.kind === 'contractor'), had = new Set(seen);
  for (let k = 0; k < 60; k++) { const o = takeJob(raid, b, 'contractor'); if (!o) continue; assert.ok(!had.has(o.quest)); had.add(o.quest); assert.ok(quest(o.quest).level <= b.actor.level); }
}
assert.ok(jobs > 12, `only ${jobs} jobs on eight maps`);

// A stop is done once they have been at it long enough without a break, and one that cannot be got to ends the job without it counting as done.
const raid = createRaid('mill', 7, at), lead = raid.bots.find((b) => b.kind === 'contractor');
const job = { quest: 'v-pay', stops: [{ x: 1, y: 1, z: 0, tries: 0 }, { x: 2, y: 2, z: 0, tries: 0 }], n: 0, done: false, later: 5 };
assert.equal(nextStop(job, 0), null); assert.equal(nextStop(job, 6), job.stops[0]);
assert.equal(another(raid, lead, job, 'contractor'), job);
{ const b = { ...lead, section: null, target: null, hurtAt: -999 }, a = b.actor = { ...lead.actor, x: 1, y: 1, z: 0 };
  let over = startWork(raid, b, job, 10) + 10; checkWork(b, over - 0.1); assert.equal(job.n, 0); checkWork(b, over); assert.equal(job.n, 1); assert.ok(!job.done);
  a.x = a.y = 2; over = startWork(raid, b, job, 30) + 30; b.hurtAt = 30.5; checkWork(b, over); assert.equal(job.n, 1, 'shot at in the middle of it'); assert.ok(job.later > over); assert.equal(nextStop(job, over), null);
  over = startWork(raid, b, job, 60) + 60; checkWork(b, over); assert.ok(job.done); assert.equal(nextStop(job, 99), null); }
const lost = { quest: 'v-pay', stops: [{ x: 1, y: 1, z: 0, tries: 0 }], n: 0, done: false, later: 0 };
for (let k = 0; k < ORDERS.TRIES; k++) assert.ok(setOff(lost)); assert.ok(!setOff(lost)); assert.ok(lost.abandoned && !lost.done); assert.equal(nextStop(lost, 6), null);

// A full bag is thought about once, and half of a team has to have one.
const men = raid.bots.filter((b) => b.kind === 'contractor').slice(0, 4); for (const m of men) { m.full = false; m.callsIt = undefined; m.actor.inv.bag = null; }
assert.ok(!laden(men[0])); assert.ok(!calledIt(raid, men[0], men));
men[0].full = true; assert.ok(!calledIt(raid, men[0], men)); assert.equal(men[0].callsIt, undefined);
men[1].full = true; const said = calledIt(raid, men[0], men); assert.equal(typeof said, 'boolean');
for (let k = 0; k < 20; k++) assert.equal(calledIt(raid, men[0], men), said, 'no second thoughts');

// Somebody with a full bag goes home with it, and is gone.
let home = 0, tried = 0;
for (const map of ['checkpoint', 'freight', 'mill']) {
  const r = createRaid(map, 19, at); tickRaid(r); const locals = r.bots.filter((b) => b.kind === 'scav' && !b.leader); for (const b of locals) { b.full = true; b.callsIt = true; } tried += locals.length;
  for (let k = 0; k < 30 * 240; k++) { for (const b of locals) for (const w of Object.values(b.actor.health.parts)) { w.hp = w.max; w.bleed = 0; } tickRaid(r); }
  home += locals.filter((b) => b.actor.alive && !r.bots.includes(b)).length;
}
assert.ok(home >= tried * 0.5, `${home} of ${tried} went home`);

// Through a door: a look to each side, at a walk, and a stop first if they are looking for somebody.
{
  const r = createRaid('checkpoint', 3, at), b = r.bots.find((n) => n.kind === 'contractor'), a = b.actor, f = r.map.baseMap.floors[0], doors = [...thresholds(f)]; let both = 0, crossed = 0, stops = 0;
  b.leader = null; const chance = r.rng.chance; r.rng.chance = () => true;
  for (const i of doors.filter((_, n) => n % 4 === 0)) for (const way of [0, Math.PI / 2]) {
    const x = i % f.w + 0.5, y = Math.floor(i / f.w) + 0.5; b.door = null; b.state = 'search'; const looks = new Set(); let d = -2.5, held = 0;
    for (let k = 0; k < 200 && d < 5; k++) { r.world.tick++; a.x = x + Math.cos(way) * d; a.y = y + Math.sin(way) * d; a.z = 0; const s = throughDoor(r, b, way); if (s !== null) looks.add(Math.sign(s - way)); if (b.holdUp) held++; else d += 2.6 / 30; }
    if (!b.door?.sides) continue; crossed++; if (held) stops++; if (looks.size === b.door.sides.length) both++;
  }
  r.rng.chance = chance;
  assert.ok(crossed > 20); assert.ok(both > crossed * 0.9, `${both} of ${crossed}`); assert.ok(stops > crossed * 0.9);
  assert.ok(DOORS.PRO > DOORS.LOCAL_WARY && DOORS.LOCAL_WARY > DOORS.LOCAL);
}
console.log(`Orders: ${jobs} jobs on ${mapIds().length} maps, none above their level or given twice; ${home} of ${tried} with a full bag got home; doorways looked through.`);
process.exit(0);
