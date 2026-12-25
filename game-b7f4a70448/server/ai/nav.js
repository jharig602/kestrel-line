/**
 * Getting from here to there, across storeys.
 *
 * A* over tiles a body actually fits in. One graph per map, built once; stairs are simply
 * edges between floors, so nothing above this file has to know a route goes upstairs.
 */

import { circleFits } from '../../shared/sim/grid.js';
import { stairAt } from '../../shared/world/maps/index.js';
import { BODY } from '../../shared/tuning.js';

const cache = new Map();
const NEIGHBOURS = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.42], [1, -1, 1.42], [-1, 1, 1.42], [-1, -1, 1.42]];

export function navFor(map) {
  if (cache.has(map)) return cache.get(map);
  const { w, h } = map;
  const n = w * h;
  const walk = new Uint8Array(n * map.floors.length);
  const stair = new Int8Array(walk.length);
  const tight = new Uint8Array(walk.length);
  map.floors.forEach((f, z) => {
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = z * n + y * w + x;
      walk[i] = circleFits(f.walls, x + 0.5, y + 0.5, BODY.RADIUS) ? 1 : 0;
      stair[i] = walk[i] ? stairAt(map, x + 0.5, y + 0.5, z) : 0;
    }
  });
  // Hugging walls looks robotic and gets bodies caught on corners, so it costs a little.
  for (let i = 0; i < walk.length; i++) if (walk[i] && NEIGHBOURS.some(([dx, dy]) => !walk[i + dy * w + dx])) tight[i] = 1;

  const nav = { map, w, h, n, walk, stair, tight, main: null, open: [] };
  // Only ever send anybody to somewhere connected to a spawn.
  const s = map.spawns[0];
  if (s) {
    nav.main = flood(nav, indexOf(nav, s.x, s.y, s.z || 0));
    for (let i = 0; i < walk.length; i++) if (nav.main[i]) nav.open.push(i);
  }
  cache.set(map, nav);
  return nav;
}

export function indexOf(nav, x, y, z) { return z * nav.n + Math.floor(y) * nav.w + Math.floor(x); }
export function pointOf(nav, i) {
  const z = Math.floor(i / nav.n), k = i - z * nav.n;
  return { x: (k % nav.w) + 0.5, y: Math.floor(k / nav.w) + 0.5, z };
}

function flood(nav, start) {
  const seen = new Uint8Array(nav.walk.length);
  const stack = [start];
  while (stack.length) {
    const i = stack.pop();
    if (seen[i] || !nav.walk[i]) continue;
    seen[i] = 1;
    stack.push(i + 1, i - 1, i + nav.w, i - nav.w);
    if (nav.stair[i]) stack.push(i + nav.stair[i] * nav.n);
  }
  return seen;
}

/** Nearest walkable, connected tile to a point. Bodies end up slightly off-grid. */
export function snap(nav, x, y, z, reach = 2) {
  const i = indexOf(nav, x, y, z);
  if (nav.main[i]) return i;
  let best = -1, bd = Infinity;
  for (let dy = -reach; dy <= reach; dy++) for (let dx = -reach; dx <= reach; dx++) {
    const j = indexOf(nav, x + dx, y + dy, z);
    if (!nav.main[j]) continue;
    const p = pointOf(nav, j), d = Math.hypot(p.x - x, p.y - y);
    if (d < bd) { bd = d; best = j; }
  }
  return best;
}

/** Shortest route as a list of {x, y, z}, or null. */
export function findPath(nav, from, to, limit = 9000) {
  const a = snap(nav, from.x, from.y, from.z), b = snap(nav, to.x, to.y, to.z);
  if (a < 0 || b < 0) return null;
  const goal = pointOf(nav, b);
  const g = new Map([[a, 0]]), came = new Map(), done = new Set();
  const heap = [[0, a]];
  const push = (f, i) => {
    heap.push([f, i]);
    let k = heap.length - 1;
    while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; }
  };
  const pop = () => {
    const top = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      for (let k = 0; ;) {
        let m = 2 * k + 1;
        if (m >= heap.length) break;
        if (m + 1 < heap.length && heap[m + 1][0] < heap[m][0]) m++;
        if (heap[k][0] <= heap[m][0]) break;
        [heap[k], heap[m]] = [heap[m], heap[k]]; k = m;
      }
    }
    return top[1];
  };
  const h = (i) => { const p = pointOf(nav, i); return Math.hypot(p.x - goal.x, p.y - goal.y) + Math.abs(p.z - goal.z) * 4; };

  while (heap.length && done.size < limit) {
    const i = pop();
    if (i === b) {
      const path = [];
      for (let k = b; k !== undefined; k = came.get(k)) path.push(pointOf(nav, k));
      return path.reverse();
    }
    if (done.has(i)) continue;
    done.add(i);
    const gi = g.get(i);
    const relax = (j, cost) => {
      const v = gi + cost;
      if (v < (g.get(j) ?? Infinity)) { g.set(j, v); came.set(j, i); push(v + h(j), j); }
    };
    for (const [dx, dy, c] of NEIGHBOURS) {
      const j = i + dy * nav.w + dx;
      if (!nav.walk[j] || done.has(j)) continue;
      if (dx && dy && !(nav.walk[i + dx] && nav.walk[i + dy * nav.w])) continue;   // no corner cutting
      relax(j, c + (nav.tight[j] ? 0.5 : 0));
    }
    if (nav.stair[i]) relax(i + nav.stair[i] * nav.n, 4);
  }
  return null;
}

/** Can a body walk straight from a to b on one storey? */
export function clearWalk(nav, a, b) {
  if (a.z !== b.z) return false;
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const px = -(b.y - a.y) / (d || 1) * 0.33, py = (b.x - a.x) / (d || 1) * 0.33;
  for (let t = 0; t <= d; t += 0.3) {
    const x = a.x + (b.x - a.x) * t / (d || 1), y = a.y + (b.y - a.y) * t / (d || 1);
    if (!nav.walk[indexOf(nav, x + px, y + py, a.z)] || !nav.walk[indexOf(nav, x - px, y - py, a.z)]) return false;
  }
  return true;
}

/** A random connected point, optionally inside a zone or within range of somewhere. */
export function randomPoint(nav, rng, { zone = null, near = null, range = 0 } = {}) {
  for (let k = 0; k < 60; k++) {
    const p = pointOf(nav, nav.open[rng.int(0, nav.open.length - 1)]);
    if (zone && (p.z !== (zone.z || 0) || p.x < zone.x0 || p.x > zone.x1 + 1 || p.y < zone.y0 || p.y > zone.y1 + 1)) continue;
    if (near && (p.z !== near.z || Math.hypot(p.x - near.x, p.y - near.y) > range)) continue;
    return p;
  }
  return null;
}
