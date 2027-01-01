// A line to somewhere upstairs still goes to that building: on the squad plan, and on the map in a raid.
import assert from 'node:assert/strict';
import { loadMap, mapIds } from '../shared/world/maps/index.js';
import { questsFor } from '../shared/data/quests.js';
import { newProfile } from '../server/profiles.js';
import { objectives } from '../client/ui/planner.js';
import { drawWalk, guide } from '../client/ui/exfil.js';
import { navFor, findPath } from '../shared/world/nav.js';

/** What was drawn: every stretch, and how faint. */
function pen() {
  const runs = []; let run = [], g;
  return g = { runs, globalAlpha: 1, save() {}, restore() {}, setLineDash() {}, beginPath() { run = []; },
    moveTo(x, y) { run.push([[x, y]]); }, lineTo(x, y) { assert(run.length, 'a line starts somewhere'); run.at(-1).push([x, y]); }, stroke() { for (const r of run) if (r.length > 1) runs.push({ a: g.globalAlpha, r }); } };
}
let targets = 0, upstairs = 0;
for (const id of typeof mapIds === 'function' ? mapIds() : mapIds) {
  const map = loadMap(id), p = newProfile('x'), nav = navFor(map), s = map.spawns[0], from = { x: s.x, y: s.y, z: s.z || 0 };
  p.quests = {}; for (const q of questsFor('contractor')) p.quests[q.id] = { s: 'active', g: q.goals.map(() => 0) };
  const seen = new Set();
  for (const t of objectives(map, p, 'contractor', () => '')) {
    if (!t.at) continue; const at = { ...t.at, z: t.at.z || 0 }, k = [at.x, at.y, at.z].join(); if (seen.has(k)) continue; seen.add(k); targets++;
    assert(findPath(nav, from, at), `${id} ${t.key}: nobody can walk to ${k}`);
    if (at.z === from.z) continue; upstairs++;
    const route = guide(map, at)(from, 1e9), end = route.path.at(-1);
    for (const z of [from.z, at.z]) {
      const g = pen(); drawWalk(g, route, z, 1, 1);
      const pts = g.runs.flatMap((r) => r.r);
      assert(pts.some(([x, y]) => Math.hypot(x - end.x, y - end.y) < 1.5), `${id} ${t.key}: the line gets there`);
      assert(pts.some(([x, y]) => Math.hypot(x - from.x, y - from.y) < 3), 'and starts from you');
      assert(g.runs.some((r) => r.a === 1) && g.runs.some((r) => r.a < 1), 'the floor on show is plain, the rest faint');
    }
  }
}
assert(targets > 100 && upstairs > 20);
console.log(`${targets} places to go on every map can be walked to, and the line to the ${upstairs} on another floor goes all the way.`);
