// A laser starts at the laser, stops where a round would, and is there on every gun that takes one. A lamp's light starts at its glass.
import assert from 'node:assert/strict';
import { ITEMS, fitsPart } from '../shared/items/registry.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { gridFromAscii } from '../shared/sim/grid.js';
import { MAT } from '../shared/sim/materials.js';
import { loadMap } from '../shared/world/maps/index.js';
import { shape } from '../client/render/people.js';
import { laserEnd } from '../client/render/sights.js';

const grid = gridFromAscii(['##########', '#........#', '#........#', '#........#', '##########']);
assert(Math.abs(laserEnd(grid, 1.5, 2.5, 0, 1.3) - 7.5) < 0.01, 'it stops at the wall');
assert(Math.abs(laserEnd(grid, 1.5, 2.5, 0, 1.3, [{ x: 5.5, y: 2.5 }]) - 3.76) < 0.01, 'and on whoever stands in it');
assert(laserEnd(grid, 1.5, 2.5, 0, 1.3, [{ x: 5.5, y: 3.5 }]) > 7, 'but not on whoever stands beside it');
assert(laserEnd(grid, 3.5, 2.5, 0, 1.3, [{ x: 2.5, y: 2.5 }]) > 5, 'or behind the gun');

// Past a tree it goes on, and into the trunk it does not.
const map = loadMap('blackpine'), g = map.floors[0].walls; let through = 0, met = 0;
for (let i = 0; i < g.cells.length && met + through < 600; i++) {
  if (g.cells[i] !== MAT.TREE) continue; const x = i % g.w, y = Math.floor(i / g.w); if (g.cells[i - 1] !== MAT.OPEN || g.cells[i + 1] !== MAT.OPEN) continue;
  for (const v of [0.05, 0.5, 0.95]) laserEnd(g, x - 0.5, y + v, 0, 1.3, [], 1.6) > 1.55 ? through++ : met++;
}
assert(through > 100 && met > 100, `some go by a tree and some do not: ${through} and ${met}`);

// On the gun: in front of the hands, and not past the end of what the drawing makes of it.
let guns = 0;
for (const id of Object.keys(WEAPONS)) for (const slot of ['light', 'laser']) {
  const part = Object.values(ITEMS).find((d) => d.type === 'mod' && d.slot === slot && fitsPart(ITEMS[id], d)); if (!part) continue;
  const { tip, mounts } = shape(['a', 'contractor', id, null, null, null, null, 0, [part.id], 5, null, undefined, []], true), m = mounts[slot];
  assert(m && m.every(Number.isFinite), `${id} knows where its ${slot} is`); guns++;
  assert(m[0] > 0.2 && m[0] < tip + 0.12, `${id}: the ${slot} is at the front of the gun, ${m[0].toFixed(2)} of ${tip.toFixed(2)}`);
  assert(slot === 'light' ? m[2] < 0.05 : m[2] > 0.05, 'one on each side');
}
assert(guns > 60);
console.log(`${guns} lights and lasers sit on their guns`);
