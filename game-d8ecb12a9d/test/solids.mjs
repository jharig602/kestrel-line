/** A round stops where something is, and nowhere else. */
import assert from 'node:assert/strict';
import { loadMap, mapIds } from '../shared/world/maps/index.js';
import { MAT } from '../shared/sim/materials.js';
import { traceGeometry } from '../shared/sim/ballistics.js';
import { filled, SHAPED } from '../shared/world/solids.js';
import { SHAPES } from '../shared/world/shapes.js';
import { packAll } from '../tools/solids.mjs';

const fresh = packAll(mapIds()), total = {};
for (const id of mapIds()) {
  const map = loadMap(id);
  for (const f of map.floors) assert(f.walls.shape, `${id}: the map is not the one that was measured. Run node tools/solids.mjs --write`);
  const g = map.grid, s = g.shape, open = (x, y) => g.cells[y * g.w + x] === MAT.OPEN;
  for (let i = 0; i < g.cells.length; i++) {
    const m = g.cells[i], x = i % g.w, y = Math.floor(i / g.w); if (!SHAPED.has(m) || !open(x - 1, y) || !open(x + 1, y)) continue;
    const base = s.base(x + 0.5, y + 0.5), n = total[m] ||= { squares: 0, head: 0, past: 0, over: 0 }; n.squares++;
    // Eleven rounds side by side, at chest height and over the top, from one side to the other.
    for (let k = 0; k < 10; k++) for (const [h, key] of [[1.1, 'past'], [1.9, 'over']]) {
      const at = y + 0.05 + k / 10, shot = traceGeometry(g, x - 0.2, at, 1, 0, 1.4, 9, { height: base + h, slope: 0 }); let there = 0; for (let q = 0; q < 10; q++) there += filled(s, i, x + 0.05 + q / 10, at, h);
      if (!there) { assert(!shot.stop && shot.penLeft === 9, `${id} ${x},${y}: stopped by nothing at ${h} m`); n[key]++; } else assert(shot.solidMetres > 0, `${id} ${x},${y}: went through what is there`);
    }
  }
}
const pc = (n, k) => Math.round(10 * n[k] / n.squares);
assert(pc(total[MAT.TREE], 'past') > 45, 'half of the square and more with a tree in it is air'); assert(pc(total[MAT.TREE], 'past') < 95, 'and there is a tree in it'); assert(pc(total[MAT.LOW], 'over') > 85, 'over the top of a crate');
// The middle of a trunk is as good as the whole square was: a pistol round stops in it.
{
  const map = loadMap('blackpine'), g = map.grid; let n = 0, held = 0;
  for (let i = 0; i < g.cells.length; i++) if (g.cells[i] === MAT.TREE && g.cells[i - 1] === 0 && g.cells[i + 1] === 0) { n++; const x = i % g.w, y = Math.floor(i / g.w); if (traceGeometry(g, x - 0.2, y + 0.5, 1, 0, 1.4, 12, { height: g.shape.base(x + 0.5, y + 0.5) + 1.2, slope: 0 }).stop) held++; }
  assert(n > 300 && held > n * 0.9, `${held} of ${n} trunks stop a pistol round`);
}
// Without a height, as on the flat range, a square is a square. Walls are walls either way.
{ const g = loadMap('blackpine').grid, i = g.cells.indexOf(MAT.TREE), x = i % g.w, y = Math.floor(i / g.w); assert(traceGeometry(g, x + 0.01, y + 0.02, 1, 0, 0.98, 9).stop); const w = g.cells.indexOf(MAT.BRICK), f = { height: g.shape.base(w % g.w, Math.floor(w / g.w)) + 1.2, slope: 0 }; const p = g.parts?.[w]?.[0] || { x0: w % g.w, x1: w % g.w + 1, y0: Math.floor(w / g.w), y1: Math.floor(w / g.w) + 1 }; assert(traceGeometry(g, p.x0 - 0.01, (p.y0 + p.y1) / 2, 1, 0, p.x1 - p.x0 + 0.02, 5, f).stop); }
for (const [id, now] of Object.entries(await fresh)) assert.deepEqual(now, SHAPES[id], `${id}: something has been moved or remodelled since it was measured. Run node tools/solids.mjs --write`);
console.log(Object.entries(total).map(([m, n]) => `${{ [MAT.TREE]: 'trees', [MAT.LOW]: 'crates', [MAT.TALL]: 'lockers' }[m]}: ${pc(n, 'past')}% of rounds at chest height and ${pc(n, 'over')}% at 1.9 m go by`).join('; '));
