// The shortest walk round the places you chose, on the real maps.
import assert from 'node:assert/strict';
import { loadMap } from '../shared/world/maps/index.js';
import { tour, walksFrom } from '../shared/world/tour.js';
import { navFor, findPath, snap } from '../shared/world/nav.js';
import { makeRng } from '../shared/core/rng.js';
import { fromHere } from '../client/ui/routePicker.js';

const long = (path) => path.reduce((d, p, k) => d + (k ? Math.hypot(p.x - path[k - 1].x, p.y - path[k - 1].y) : 0), 0);
let slowest = 0;
for (const id of ['checkpoint', 'freight', 'resort', 'tunnels']) {
  const map = loadMap(id), nav = navFor(map), rng = makeRng(7), zones = map.zones.filter((q) => !q.openAir && snap(nav, (q.x0 + q.x1 + 1) / 2, (q.y0 + q.y1 + 1) / 2, q.z || 0, 4) >= 0);
  const at = (q) => ({ x: (q.x0 + q.x1 + 1) / 2, y: (q.y0 + q.y1 + 1) / 2, z: q.z || 0 }), pick = (n) => Array.from({ length: n }, () => at(zones[rng.int(0, zones.length - 1)]));
  // Distances agree with the way people are really led there.
  const [a, b] = pick(2), far = walksFrom(nav, snap(nav, a.x, a.y, a.z, 4)), path = findPath(nav, a, b);
  if (path) assert(far[snap(nav, b.x, b.y, b.z, 4)] / 10 <= long(path) * 1.6 + 12, id + ' walk');
  const walk = (order, places, start) => { const all = start ? [start, ...order.map((i) => places[i])] : order.map((i) => places[i]); let d = 0; for (let k = 1; k < all.length; k++) d += walksFrom(nav, snap(nav, all[k - 1].x, all[k - 1].y, all[k - 1].z, 4))[snap(nav, all[k].x, all[k].y, all[k].z, 4)]; return d; };
  // No order of five is shorter, with and without a start.
  const five = pick(5), orders = [[]]; for (let k = 0; k < 5; k++) orders.splice(0, orders.length, ...orders.flatMap((o) => [0, 1, 2, 3, 4].filter((i) => !o.includes(i)).map((i) => [...o, i])));
  const start = { ...map.spawns[0], z: map.spawns[0].z || 0 };
  const legs = new Map(); const leg = (p, q) => { const k = JSON.stringify([p, q]); if (!legs.has(k)) legs.set(k, walk([0], [q], p)); return legs.get(k); };
  const quick = (o, s) => o.reduce((d, i, k) => d + (k ? leg(five[o[k - 1]], five[i]) : s ? leg(s, five[i]) : 0), 0);
  for (const s of [null, start]) { const got = tour(map, five, { start: s }); assert.deepEqual([...got].sort(), [0, 1, 2, 3, 4]); assert.equal(quick(got, s), Math.min(...orders.map((o) => quick(o, s))), id); }
  // A way out is always last, and as many stops as a route can have does not take long.
  const many = pick(32); many[3].last = true; const t0 = performance.now(), got = tour(map, many, { start }); slowest = Math.max(slowest, performance.now() - t0);
  assert.equal(got.at(-1), 3); assert.equal(new Set(got).size, 32);
  // In the raid it is put in order once more from where you start, and only if you asked for the best order.
  const stops = ['a', 'b', 'c', 'd', 'e']; stops.spots = Object.fromEntries(stops.map((k, i) => [k, five[i]]));
  assert.equal(fromHere(map, stops, start), stops); stops.best = true;
  assert.deepEqual(fromHere(map, stops, start), tour(map, five, { start }).map((i) => stops[i]));
}
assert(slowest < 4000, 'slow ' + slowest);
console.log(`Shortest walks, ways out last, start of the raid: passed. 32 stops in ${Math.round(slowest)} ms at most.`);
