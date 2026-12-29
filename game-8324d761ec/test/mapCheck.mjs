// tools/check-maps.mjs is only worth having if it notices. So: spoil a map on purpose, one way at a time, and see that it does.
import assert from 'node:assert/strict';
import { inspect } from '../tools/check-maps.mjs';

const near = (r, kind, x, y, far = 6) => r.found.filter((f) => f.kind === kind && !f.z && Math.hypot(f.x - x, f.y - y) <= far);
const fill = (map, x0, y0, x1, y1, m) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) map.grid.cells[y * map.w + x] = m; };
/** An empty square of ground out of doors, `size` across. */
const field = (map, size) => { for (let y = 20; y < map.h - 20; y++) for (let x = 20; x < map.w - 20; x++) { let ok = map.containers.every((c) => c.x < x - 2 || c.y < y - 2 || c.x > x + size + 2 || c.y > y + size + 2) && [...map.spawns, ...map.extracts, ...map.posts].every((p) => Math.hypot(p.x - x, p.y - y) > size + 12); for (let b = 0; b < size && ok; b++) for (let a = 0; a < size; a++) if (map.grid.cells[(y + b) * map.w + x + a] || map.floors[0].surface[(y + b) * map.w + x + a] > 1) { ok = false; break; } if (ok) return { x, y }; } throw new Error('no room to spoil'); };

const spots = {};
const spoilt = await inspect('blackpine', { before(map, MAT) {
  // A hut with one door, a hut with none, and a block nobody can go into. The huts have a wooden floor.
  for (const [name, size] of [['one', 9], ['none', 9], ['block', 9]]) {
    const { x, y } = spots[name] = field(map, size), a = x + 1, b = y + 1, c = x + 7, d = y + 7;
    fill(map, a, b, c, d, MAT.BRICK); if (name === 'block') continue;
    fill(map, a + 1, b + 1, c - 1, d - 1, MAT.OPEN); for (let v = b; v <= d; v++) for (let u = a; u <= c; u++) { map.floors[0].surface[v * map.w + u] = 2; if (map.floors[0].openAir) map.floors[0].openAir[v * map.w + u] = 0; }
    if (name === 'one') fill(map, a + 3, d, a + 3, d, MAT.OPEN);
  }
} });
const mid = (n) => [spots[n].x + 4, spots[n].y + 4];
assert(near(spoilt, 'one way', ...mid('one')).length, 'a hut with one door');
assert(near(spoilt, 'empty', ...mid('one')).length, 'with nothing in it');
assert(near(spoilt, 'blocked', ...mid('none')).length, 'a hut with no door');
assert(near(spoilt, 'solid', ...mid('block')).length, 'a building that is not one');

// Something in a doorway that the routes do not know about: the bot walks into it and does not get there.
let shut = null;
const jammed = await inspect('mill', { after(map, MAT, { doors, at, w }) {
  const d = doors.find((q) => !q.stairs && q.tiles.length <= 2 && q.tiles.every((i) => i < w * map.h) && q.to.size === 2); shut = at(d.tiles[0]);
  for (const i of d.tiles) map.grid.cells[i] = MAT.CONCRETE;
} });
assert(jammed.walks > 200, 'and it does walk'); assert(near(jammed, 'stuck', shut.x, shut.y, 4).length, 'a doorway that does not let anybody through');
assert(jammed.found.filter((f) => f.kind === 'stuck').length < 12, 'and only that one');
console.log(`Map check: finds a hut with one door, one with none, a solid block and a jammed doorway, in ${jammed.walks} walks.`);
