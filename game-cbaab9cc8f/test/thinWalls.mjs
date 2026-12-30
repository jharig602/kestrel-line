// A house wall is as thick as it looks, and worth about what it was when it was a metre thick.
import assert from 'node:assert/strict';
import { loadMap } from '../shared/world/maps/index.js';
import { wallsOf } from '../shared/world/floors.js';
import { traceGeometry } from '../shared/sim/ballistics.js';
import { MAT } from '../shared/sim/materials.js';
import { ammo } from '../shared/items/ammo.js';
let outer = 0, inner = 0;
for (const id of ['checkpoint', 'freight', 'resort']) {
  const map = loadMap(id), g = wallsOf(map, 0);
  for (let y = 1; y < map.h - 1; y++) for (let x = 1; x < map.w - 1; x++) {
    const i = y * map.w + x, p = g.parts?.[i]; if (!p || p.length !== 1 || g.cells[i] !== MAT.BRICK || g.cells[i - 1] || g.cells[i + 1]) continue;
    const wide = p[0].x1 - p[0].x0, shot = (pen) => traceGeometry(g, x - 0.5, y + 0.5, 1, 0, 2, pen, { height: 1.2, slope: 0 }), r = shot(1000);
    assert(!r.stop); assert(Math.abs(r.solidMetres - wide) < 1e-6, 'as thick as it looks'); const cost = 1000 - r.penLeft;
    if (wide > 0.3 && wide < 0.6) { outer++; assert(cost > 30 && cost < 60, 'an outer wall: ' + cost); assert(shot(ammo('9mm-ball').pen).stop && shot(ammo('545-standard').pen).stop, 'which stops an ordinary round'); }
    else if (wide < 0.3) { inner++; assert(cost > 15 && cost < 30); }
    // Close along the outside of it there is nothing in the way.
    assert.equal(traceGeometry(g, p[0].x0 - 0.05, y + 0.01, 0, 1, 0.98, 5, { height: 1.2, slope: 0 }).stop, null);
  }
}
assert(outer > 50, String(outer)); console.log(outer, 'pieces of outer wall and', inner, 'of partition');
