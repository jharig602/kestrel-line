// A boss is somebody to be careful of: the guards the menu promises are there, on their feet and on the same floor, and neither makes much allowance for you.
import assert from 'node:assert/strict';
import { createRaid, tickRaid } from '../server/raid.js';
import { mapIds, mapDef } from '../shared/world/maps/index.js';
import { threat, mercyOn } from '../shared/data/threat.js';
import { navFor, clearWalk } from '../server/ai/nav.js';
import { RAID } from '../shared/tuning.js';

const log = console.log, seen = []; const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
for (const id of mapIds()) {
  let raid = null, n = 0;
  for (let seed = 1; seed <= 30 && n < 3; seed++) {
    console.log = () => {}; raid = createRaid(id, seed * 13, { populate: true, startMinute: 720, startDay: 172 }); console.log = log;
    const men = raid.bots.filter((b) => b.kind === 'guard'), bosses = raid.bots.filter((b) => b.kind === 'boss'); if (!bosses.length) { assert.equal(men.length, 0, `${id}: no guards without a boss`); continue; }
    n++; const due = threat(raid.map, raid.startedAt); assert(men.length >= Math.min(3, due.guards), `${id}: ${men.length} guards`); assert.equal(men.length, due.guards, `${id}: as many as the menu says`);
    for (const g of men) { assert(g.home && navFor(raid.map).walk, 'a post'); for (const o of [...men, ...bosses]) if (o !== g) assert(gap(g.actor, o.actor) > 0.5 || g.actor.z !== o.actor.z, `${id}: nobody on top of anybody`); }
    assert(men.filter((g) => bosses.some((b) => b.actor.z === g.actor.z && gap(g.actor, b.actor) < 14)).length >= 2, `${id}: two of them beside the boss`);
    for (let k = 0; k < 60; k++) { console.log = () => {}; tickRaid(raid); console.log = log; }
  }
  assert(n, `${id}: a boss in thirty raids`); seen.push(`${id} ${threat(raid.map).guards}`);
}
assert(RAID.UNFORGIVING.boss < RAID.UNFORGIVING.guard && RAID.UNFORGIVING.guard < 1 && RAID.UNFORGIVING.boss > 0, 'the boss least of all, and never harder than two strangers are on each other');
log(`Guards: ${seen.join(', ')}. The allowance for you is ${mercyOn(mapDef('checkpoint')).toFixed(1)} at the Checkpoint, ${(mercyOn(mapDef('checkpoint')) ** RAID.UNFORGIVING.boss).toFixed(1)} from the boss.`);
