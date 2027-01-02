// Run with node test/searchMemory.mjs. Exercise the real arrival/decision path.
import assert from 'node:assert/strict';
import { createRaid, spawnBot } from '../server/raid.js';
import { driveBot } from '../server/ai/brain.js';
import { justSearched } from '../server/ai/tactics.js';
import { followRoute } from '../server/ai/sections.js';
import { trail, clue } from '../server/ai/pursuit.js';
import { MAT } from '../shared/sim/materials.js';
import { SIM } from '../shared/tuning.js';

const raid = createRaid('checkpoint', 6, { populate: false, startDay: 150, startMinute: 720 });
const point = x => ({ x, y: 32.5, z: 0 });
const corner = point(174.5), other = point(179.5);
const b = spawnBot(raid, 'contractor', corner, 'patrol', { level: 10, face: 3 });
const a = b.actor;
Object.assign(b, { phase: 0, state: 'search', step: 0, path: [corner], goal: corner, spots: [other] });
raid.world.tick = 10 * SIM.HZ;
driveBot(raid, b);
assert.equal(b.path, null);
assert.equal(b.checkedCorners.length, 1);
assert(b.surveyUntil > 10.5 && b.surveyUntil < 11.3);
raid.world.tick += 5;
const cmd = driveBot(raid, b);
assert(!cmd.mx && !cmd.my && !b.path && b.state === 'search', 'stop and look around before the next leg');
raid.world.tick += 40;
driveBot(raid, b);
assert.equal(b.goal, other);
assert(b.path, 'move on after the pause');
Object.assign(a, other);
assert(justSearched(raid, b, corner));
assert(justSearched(raid, b, point(175.5)), 'a different tile in the same cleared corner');
assert(!justSearched(raid, b, { ...corner, z: 1 }), 'floor above is a separate search');
assert(!justSearched(raid, b, point(183.5)), 'walking towards it does not mean it was searched');

// A wall between adjacent corners keeps them distinct.
const floor = raid.map.floors[0], walls = floor.walls;
floor.walls = { ...walls, cells: walls.cells.slice() };
for (let y = 29; y <= 35; y++) floor.walls.cells[y * walls.w + 175] = MAT.CONCRETE;
assert(!justSearched(raid, b, point(176.5)));
const hunt = { foe: 90, began: 4, fresh: 4, round: 1, clue: { ...corner, at: 4 } };
raid.hunts = new Map([[b.squad, hunt]]);
b.foe = { id: 90 };
const drop = { ...corner, at: 11, squad: 'other' };
raid.blood = [drop];
a.aim = Math.PI;
assert.equal(trail(raid, b, hunt), null, 'no trail behind concrete');
floor.walls = walls;
a.aim = 0;
assert.equal(trail(raid, b, hunt), null, 'no reading blood behind your back');
a.aim = Math.PI;
assert.equal(trail(raid, b, hunt), drop);
a.dazzled = 1;
assert.equal(trail(raid, b, hunt), null);
a.dazzled = 0;
clue(raid, b, corner, 3);
assert(justSearched(raid, b, corner), 'old evidence does not reopen a corner');
clue(raid, b, drop, drop.at);
assert(!justSearched(raid, b, corner), 'a newer clue merits a second look');
raid.hunts.clear();
raid.world.tick += 20 * SIM.HZ;
assert(!justSearched(raid, b, corner), 'a later sweep can revisit old ground');
// Turn the stationary leader through a complete scan. A well-spaced follower
// can cover the halt, a straggler still closes, and movement resumes on departure.
const leader = spawnBot(raid, 'contractor', corner, b.squad, { level: 10 });
const team = b.section = { leader, role: 'recon', members: [leader, b] };
leader.path = null;
let orders = [];
const follow = t => followRoute(raid, b, t, (r, bot, p) => !!orders.push(p), () => false);
for (let i = 0; i < 8; i++) {
  leader.actor.aim = i * Math.PI / 4;
  follow(40 + i);
}
assert.equal(orders.length, 0, 'cover the stationary leader instead of orbiting');
Object.assign(a, point(188.5));
follow(48);
leader.actor.aim = Math.PI;
follow(49);
assert.equal(orders.length, 2);
assert.deepEqual(orders[0], orders[1], 'turning the head does not move the rally point');
leader.path = [point(185.5)];
leader.step = 0;
follow(50);
assert.equal(team.haltFacing, null);
assert.equal(orders.length, 3);
assert.notDeepEqual(orders[2], orders[1]);
console.log('Search arrival, room memory, new evidence, blood visibility and formation halts passed.');
