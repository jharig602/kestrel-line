/** Where a boss may be: two buildings (Blackpine has its woods), the run of either, guards in a ring, and nobody in the way of the rest of the raid. */
import assert from 'node:assert/strict';
import { createRaid, tickRaid } from '../server/raid.js';
import { loadMap, mapIds } from '../shared/world/maps/index.js';
import { RAID, SIM } from '../shared/tuning.js';
import { inside, reach } from '../server/ai/haunts.js';
import { navFor, findPath } from '../server/ai/nav.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), said = console.log; console.log = () => {};
for (const id of mapIds()) {
  RAID.THREAT[id][1] = 1; const map = loadMap(id), nav = navFor(map), places = new Set(), floors = new Set(); let far = 0, n = 0;
  if (id === 'blackpine') { assert.equal(map.haunts.length, 0); assert(map.land.hides.length > 1); continue; }
  assert(map.haunts.length >= 2, `${id}: two places at least`);
  for (const q of map.haunts) assert(map.spawns.every((s) => !inside(q, s, 12)), `${id}: nobody starts beside ${q.id}`);
  for (let seed = 1; seed <= 24; seed++) {
    const raid = createRaid(id, seed * 104729, { populate: true }), crew = raid.bots.filter((b) => b.kind === 'boss' || b.kind === 'guard'), boss = crew.find((b) => b.kind === 'boss'), area = boss.home.area;
    places.add(area.id); floors.add(area.id + boss.actor.z); assert.equal(crew.filter((b) => b.kind === 'guard').length, Math.max(2, RAID.GUARDS[id] - 2 * (crew.filter((b) => b.kind === 'boss').length - 1)), id + ': all of the guards');
    for (const b of crew) {
      const p = b.actor; assert(inside(area, p, b.kind === 'guard' ? reach(area) : 0), `${id}: ${b.kind} in or beside ${area.id}`); assert(findPath(nav, p, map.spawns[0]), id + ': can be got at');
      assert(map.extracts.every((e) => (e.z || 0) !== p.z || gap(e, p) >= RAID.HAUNT.EXIT - 1), `${id}: nobody stands on a way out`);
      assert(crew.every((o) => o === b || o.actor.z !== p.z || gap(o.actor, p) > 1), id + ': not on top of each other'); if (b !== boss) { n++; if (p.z !== boss.actor.z || gap(p, boss.actor) > 14) far++; }
    }
  }
  assert.equal(places.size, map.haunts.length, `${id}: all of its places are used`); assert(far <= n * 0.05, `${id}: guards round the boss (${far} of ${n} far off)`);
  said(id.padEnd(11), [...places].join(' or '), '·', floors.size, 'floors used');
}
// They go about the building, and the guards go too.
{
  const raid = createRaid('checkpoint', 17, { populate: true }), crew = raid.bots.filter((b) => b.kind === 'boss' || b.kind === 'guard'), boss = crew.find((b) => b.kind === 'boss'), men = crew.filter((b) => b !== boss), been = new Set(); let near = 0, n = 0;
  for (const b of raid.bots) if (!crew.includes(b)) { raid.world.actors.delete(b.actor.id); raid.drivers.delete(b.actor.id); } raid.bots = crew; raid.nextWave = 1e9; raid.queue = null;
  for (let k = 0; k < 300 * SIM.HZ; k++) { tickRaid(raid); raid.bots = raid.bots.filter((b) => crew.includes(b)); if (k % 60) continue; been.add(`${boss.actor.x >> 2},${boss.actor.y >> 2},${boss.actor.z}`); for (const b of men) { n++; if (b.actor.z === boss.actor.z && gap(b.actor, boss.actor) < 14) near++; } }
  assert(been.size >= 6, `about the building (${been.size} parts of it)`); assert(near > n * 0.85, `and not alone (${near} of ${n})`);
  said(`Five minutes: the boss was in ${been.size} parts of the building, a guard within 14 m ${Math.round(100 * near / n)}% of the time.`);
}
process.exit(0);
