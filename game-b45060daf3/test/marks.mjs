// What enemies point at is a choice made before the trigger: the middle of you as a rule, whatever sticks out when you are behind something,
// and your head on purpose only now and then. A round that skids off a wall keeps its height.
import assert from 'node:assert/strict';
import { markOn, levelAt } from '../server/ai/marks.js';
import { anatomy, castBody } from '../shared/sim/anatomy.js';
import { makeActor, STANCE } from '../shared/sim/actor.js';
import { makeGrid } from '../shared/sim/grid.js';
import { MAT } from '../shared/sim/materials.js';
import { makeRng } from '../shared/core/rng.js';
import { makeProjectile, stepProjectile } from '../shared/sim/ballistics.js';
import { AIMING } from '../shared/tuning.js';

const walls = makeGrid(64, 64), map = { floors: [{ walls }], light: 'day' }, a = makeActor({ id: 1, x: 10.5, y: 20.5 }), o = makeActor({ id: 2, x: 20.5, y: 20.5, aim: Math.PI });
const raid = { map, rng: makeRng(4), world: { map, tick: 0, actors: new Map([[1, a], [2, o]]) } }, HEAD = /head|neck/;
/** What they are pointing at: the first thing a perfectly true round would find. */
function pointed(kind, looked, n = 4000, set = {}) {
  Object.assign(o, { vx: 0, vy: 0, peek: 0, stance: STANCE.STAND, y: 20.5 }, set); const bot = { kind, actor: a, onTarget: looked, mark: null }, seen = {};
  for (let k = 0; k < n; k++) { bot.mark = null; const m = markOn(raid, bot, o), h = 1.37, d = [m[0] - a.x, m[1] - a.y, m[2] - h], hit = castBody([a.x, a.y, h], d, anatomy(map, o)); seen[hit?.part] = (seen[hit?.part] || 0) + 1; }
  return (re) => Object.entries(seen).reduce((x, [p, c]) => x + (re.test(p) ? c : 0), 0) / n;
}
a.skill = 5;
const start = pointed('contractor', 0), later = pointed('contractor', AIMING.LOOK + 1), boss = pointed('boss', AIMING.LOOK + 1), local = pointed('scav', AIMING.LOOK + 1), running = pointed('boss', AIMING.LOOK + 1, 1500, { vy: 2 });
assert.equal(start(HEAD), 0, 'nobody opens a fight by going for the head'); assert.equal(running(HEAD), 0, 'nor at somebody on the move');
assert(later(HEAD) > 0.02 && later(HEAD) < 0.12, `now and then later on: ${later(HEAD)}`); assert(boss(HEAD) > later(HEAD) && boss(HEAD) < 0.2, 'a boss more often, and still not often'); assert(local(HEAD) < later(HEAD), 'a local hardly ever');
assert(later(/undefined/) < 0.02, 'and it is always at some part of them');

// Behind a wall with a head and a shoulder out: at what there is, and mostly not at the head.
for (let k = 0; k < 4; k++) walls.cells[(20 - k) * 64 + 18] = MAT.CONCRETE;
const lean = pointed('contractor', 0, 1500, { y: 20.88, peek: -0.32 }), none = pointed('contractor', 0, 1500, { y: 20.88, peek: 0.32 });
assert(lean(/undefined/) < 0.01, 'something that can be seen'); assert(lean(HEAD) < 0.35, `a shoulder or an arm more than a head: ${lean(HEAD)}`); assert(Number.isFinite(none(HEAD)));
walls.cells.fill(MAT.OPEN);

// Firing where you were last seen, or at nothing they can see, is at about waist height. Never level, which is where a neck is.
for (const at of [null, { x: 20, y: 20.5, z: 0 }, { x: 10, y: 40, z: 0 }, { x: 20, y: 20.5, z: 1 }]) { const up = 1.37 + Math.tan(levelAt(raid, a, at)) * 10; assert(up > 0.8 && up < 1.2, `${up} metres up, ten metres out`); }
a.stance = STANCE.PRONE; assert(levelAt(raid, a, { x: 20, y: 20.5, z: 0 }) > 0.02, 'up from the ground'); a.stance = STANCE.STAND; assert(levelAt(raid, a, { x: 20, y: 20.5, z: 0 }) < 0, 'and a little down when standing');

// Twenty metres is twenty metres, bounced or not.
let bounced = 0; for (let y = 0; y < 64; y++) walls.cells[y * 64 + 40] = MAT.STEEL ?? MAT.CONCRETE;
for (let k = 0; k < 400 && bounced < 5; k++) {
  const p = Object.assign(makeProjectile({ x: 30, y: 10, z: 0, angle: 1.35, ammoId: '545-standard', ownerId: 9 }), { height: 1, slope: 0.01 }), world = { map, rng: makeRng(k + 1), actors: new Map(), tick: 0 }; let way = 0;
  for (let j = 0; j < 20 && p.alive && !p.bounced; j++) { const x = p.x, y = p.y; stepProjectile(world, p); way += Math.hypot(p.x - x, p.y - y); }
  if (p.bounced) { bounced++; assert(Math.abs(p.travelled - way) < 0.05, `${p.travelled} travelled, ${way} covered`); }
}
assert(bounced > 0, 'some do skid off');
console.log(`Marks: heads on purpose ${(100 * later(HEAD)).toFixed(0)}% of the time once settled, ${(100 * boss(HEAD)).toFixed(0)}% for a boss, none to begin with, ${(100 * lean(HEAD)).toFixed(0)}% round a corner.`);
