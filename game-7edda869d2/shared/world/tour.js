/**
 * In which order to walk to a few places, so that the whole walk is short. Distances are on foot: round walls, through doors
 * and up stairs. Up to EXACT stops every order is looked at; above that it starts from the nearest and swaps until nothing helps.
 */
import { navFor, sectorNav, snap } from './nav.js';

const EXACT = 11, FAR = 1e7, BUCKETS = 64;
const STEPS = [[1, 0, 10], [-1, 0, 10], [0, 1, 10], [0, -1, 10], [1, 1, 14], [1, -1, 14], [-1, 1, 14], [-1, -1, 14]];

/** Tenths of a metre on foot from one tile to every other, with the costs findPath() uses. */
export function walksFrom(nav, start) {
  const { w, walk, stair, links, tight } = nav, far = new Int32Array(walk.length).fill(FAR);
  const line = Array.from({ length: BUCKETS }, () => []);
  let left = 1; far[start] = 0; line[0].push(start);
  const reach = (j, d) => { if (d < far[j]) { far[j] = d; line[d % BUCKETS].push(j); left++; } };
  for (let d = 0; left; d++) {
    const now = line[d % BUCKETS];
    while (now.length) {
      const i = now.pop(); left--;
      if (far[i] !== d) continue;
      for (const [dx, dy, c] of STEPS) {
        const j = i + dy * w + dx;
        if (!walk[j] || dx && dy && !(walk[i + dx] && walk[i + dy * w])) continue;
        reach(j, d + c + (tight[j] ? 5 : 0));
      }
      if (stair[i] && walk[links.get(i)]) reach(links.get(i), d + 50);
    }
  }
  return far;
}

/**
 * The best order as a list of indices into `places` ({x, y, z, last}). `start` is where you are; without it any place may be the
 * first. Whatever has `last` is a way out and comes after everything else.
 */
export function tour(map, places, { start = null, sector = null } = {}) {
  const nav = sector ? sectorNav(map, sector) : navFor(map);
  const tile = (p) => snap(nav, p.x, p.y, p.z || 0, 4), goals = places.map(tile);
  const legs = (p) => {
    const at = tile(p), far = at < 0 ? null : walksFrom(nav, at);
    // Nowhere anybody can walk to, as far as the map knows: a straight line, dearer than any walk of that length.
    return places.map((q, j) => (far && goals[j] >= 0 && far[goals[j]] < FAR ? far[goals[j]] : 30 * Math.hypot(p.x - q.x, p.y - q.y) + 100 * Math.abs((p.z || 0) - (q.z || 0))));
  };
  const cost = places.map(legs), first = start ? legs(start) : places.map(() => 0);
  const body = places.map((_, i) => i).filter((i) => !places[i].last), ends = places.map((_, i) => i).filter((i) => places[i].last);
  const out = ends[0], close = (i) => (out == null ? 0 : cost[i][out]);
  return [...(body.length <= EXACT ? every(body, cost, first, close) : swapped(body, cost, first, close)), ...ends];
}

function every(body, cost, first, close) {
  const n = body.length; if (n < 2) return body;
  const size = 1 << n, best = new Float64Array(size * n).fill(Infinity), from = new Int8Array(size * n).fill(-1);
  for (let i = 0; i < n; i++) best[(1 << i) * n + i] = first[body[i]];
  for (let set = 1; set < size; set++) for (let i = 0; i < n; i++) {
    const d = best[set * n + i]; if (d === Infinity) continue;
    for (let j = 0; j < n; j++) {
      if (set & 1 << j) continue;
      const k = (set | 1 << j) * n + j, v = d + cost[body[i]][body[j]];
      if (v < best[k]) { best[k] = v; from[k] = i; }
    }
  }
  let set = size - 1, end = 0;
  for (let i = 1; i < n; i++) if (best[set * n + i] + close(body[i]) < best[set * n + end] + close(body[end])) end = i;
  const order = [];
  for (let i = end; i >= 0;) { order.unshift(body[i]); const k = from[set * n + i]; set ^= 1 << i; i = k; }
  return order;
}

const total = (order, cost, first, close) => order.reduce((d, i, k) => d + (k ? cost[order[k - 1]][i] : first[i]), 0) + close(order.at(-1));

function swapped(body, cost, first, close) {
  let best = null, least = Infinity;
  for (const head of body) {
    let order = [head]; const left = new Set(body); left.delete(head);
    while (left.size) { const at = order.at(-1), i = [...left].reduce((a, b) => (cost[at][b] < cost[at][a] ? b : a)); order.push(i); left.delete(i); }
    let d = total(order, cost, first, close);
    for (let better = true; better;) {
      better = false;
      for (let a = 0; a < order.length - 1; a++) for (let b = a + 1; b < order.length; b++) {
        // A stretch the other way round, or one stop moved somewhere else.
        const turned = [...order.slice(0, a), ...order.slice(a, b + 1).reverse(), ...order.slice(b + 1)];
        const moved = [...order]; moved.splice(b, 0, ...moved.splice(a, 1));
        const back = [...order]; back.splice(a, 0, ...back.splice(b, 1));
        for (const next of [turned, moved, back]) { const v = total(next, cost, first, close); if (v < d - 1e-6) { order = next; d = v; better = true; } }
      }
    }
    if (d < least) { least = d; best = order; }
  }
  return best;
}
