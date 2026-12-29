// Enemies and what is on the ground: out of a fire, not into one, no pushing at a door that will not open, and whatever is in the pocket gets thrown.
import assert from 'node:assert/strict';
import { createRaid, tickRaid } from '../server/raid.js';
import { shutOut } from '../server/ai/brain.js';
import { fireAt } from '../server/ai/hazards.js';
import { flushOut, screen } from '../server/ai/lobs.js';
import { findPath, navFor } from '../server/ai/nav.js';
import { GRENADES } from '../shared/sim/throws.js';
import { ITEMS } from '../shared/items/registry.js';
import { floorsFromAscii } from '../shared/world/floors.js';
import { SIM } from '../shared/tuning.js';

const ours = { fuse: 1, radius: 3.4, life: 5, effect: 'fire', name: 'Test', colour: '#fff' }; GRENADES.testfire = ours;
const W = 40, H = 18, gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function room(seed, wall, kind, at) {
  const raid = createRaid('checkpoint', seed, { populate: true }), b = raid.bots.find((q) => q.kind === kind && !q.leader); raid.nextWave = 1e9;
  for (const q of raid.bots) if (q !== b) { raid.world.actors.delete(q.actor.id); raid.drivers.delete(q.actor.id); }
  raid.bots = [b]; raid.containers.clear();
  const rows = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => (wall(x, y) || !x || !y || x === W - 1 || y === H - 1 ? '#' : '.')).join(''));
  raid.map = raid.world.map = { ...raid.map, baseMap: null, land: null, w: W, h: H, floors: floorsFromAscii([rows]), basement: null, spawns: [{ ...at, z: 0 }] }; raid.map.grid = raid.map.floors[0].walls;
  Object.assign(b.actor, { ...at, z: 0, aim: 0 }); Object.assign(b, { path: null, state: 'idle', target: null, job: null, errand: null, until: 0 });
  return { raid, b };
}
const burn = (raid, x, y) => { const g = { kind: 'testfire', owner: 999, start: raid.world.tick - Math.ceil(ours.fuse * SIM.HZ), age: ours.fuse, x, y, z: 0, fromX: x, fromY: y, flight: 0.05, height: 0, burst: true, next: raid.world.tick }; (raid.world.thrown ??= []).push(g); return g; };
const walkTo = (raid, b, x, y, state = 'walk') => { const goal = { x, y, z: 0 }; Object.assign(b, { path: findPath(navFor(raid.map), b.actor, goal), step: 0, goal, state, repath: 1e9, stuck: 0 }); assert(b.path); };

// In the middle of one that is already burning: out within a couple of seconds, and not back in.
let slow = 0;
for (const kind of ['contractor', 'scav']) for (let s = 1; s <= 8; s++) {
  const { raid, b } = room(s * 7, () => false, kind, { x: 20, y: 9 }), g = burn(raid, 20.4, 9.2); let t = 0, back = 0;
  for (let k = 0; k < 4.5 * SIM.HZ; k++) { tickRaid(raid); if (fireAt(raid, b.actor)) { if (t && k > t + 2) back++; else t = k; } }
  assert(t < 2.6 * SIM.HZ, `${kind} stood in it for ${(t * SIM.DT).toFixed(1)}s`); assert.equal(back, 0, 'and stays out'); assert(b.actor.alive); slow = Math.max(slow, t * SIM.DT);
}

// On the way somewhere: round it where there is room, and wait for it where there is not. Never through.
for (const [name, wall] of [['open', () => false], ['corridor', (x, y) => (y < 8 || y > 10) && x > 3 && x < 30]]) for (let s = 1; s <= 8; s++) {
  const { raid, b } = room(s * 7, wall, 'contractor', { x: 5, y: 9.5 }), g = burn(raid, 12, 9.5); walkTo(raid, b, 24, 9.5); let far = 0, through = 0;
  for (let k = 0; k < 16 * SIM.HZ; k++) { if (!b.path && far < 20 && b.state !== 'fight') walkTo(raid, b, 24, 9.5); tickRaid(raid); if (raid.world.thrown.length && fireAt(raid, b.actor)) through++; far = Math.max(far, b.actor.x); }
  assert.equal(through, 0, `${name}: through the fire`); assert(far > 15, `${name}: and on their way after it (${far.toFixed(1)})`);
}

// A door that will not open. After somebody: back off and watch it. With another way round: take that.
for (let s = 1; s <= 8; s++) {
  const door = { x: 20.5, y: 9.5, z: 0, horizontal: false, width: 1 }, shut = (x, y) => x === 20 && y !== 9, two = (x, y) => x === 20 && y !== 9 && y !== 14;
  { const { raid, b } = room(s * 5, shut, 'contractor', { x: 19.2, y: 9.5 }); walkTo(raid, b, 30, 9.5, 'hunt'); shutOut(raid, b, door); assert(['camp', 'listen'].includes(b.state)); assert(!b.path?.some((p) => gap(p, door) < 1), 'not through it'); }
  { const { raid, b } = room(s * 5, shut, 'scav', { x: 19.2, y: 9.5 }); walkTo(raid, b, 30, 9.5); shutOut(raid, b, door); assert.equal(b.path, null, 'somewhere else, then'); }
  { const { raid, b } = room(s * 5, two, 'contractor', { x: 19.2, y: 9.5 }); walkTo(raid, b, 30, 9.5, 'hunt'); shutOut(raid, b, door); assert.equal(b.state, 'hunt'); assert(b.path.some((p) => p.x > 20 && p.y > 13), 'by the other door'); }
}

// Every kind that is an item can be thrown by whoever has it, by what it does.
const seen = [];
for (const [kind, g] of Object.entries(GRENADES)) { const id = `g-${kind}`, does = g.effect || kind; if (!ITEMS[id] || !['frag', 'fire', 'flash', 'smoke'].includes(does)) continue;
  const { raid, b } = room(3, () => false, 'contractor', { x: 8, y: 9 }), at = { x: 20, y: 9, z: 0 }; b.actor.inv.pockets.items = []; if (b.actor.inv.bag) b.actor.inv.bag.items = []; if (b.actor.inv.equip.body?.pack) b.actor.inv.equip.body.pack.items = [];
  b.actor.inv.pockets.items.push({ item: { id, uid: 'one', n: 1 }, x: 0, y: 0, r: 0 }); raid.rng.chance = () => true; raid.world.tick += 900; const t = raid.world.tick * SIM.DT;
  b.seen = { ...at, at: t - 2, vx: 0, vy: 0 }; b.foe = { id: 999, ...at, hx: 20, hy: 9, at: t - 2, since: t - 2 };
  assert(does === 'smoke' ? screen(raid, b) : flushOut(raid, b, () => false), id); assert.equal(b.windup.kind, kind); seen.push(kind); }
assert(seen.length >= 3);
console.log(`Hazards: out of a fire within ${slow.toFixed(1)}s, none of 16 walked through one, a door that will not open is left alone, and ${seen.join(', ')} all get thrown.`);
process.exit(0);
