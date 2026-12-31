import assert from 'node:assert/strict';
import { acoustics } from '../client/acoustics.js';
import { makeGrid } from '../shared/sim/grid.js';
import { MAT } from '../shared/sim/materials.js';
import { SURFACES } from '../shared/world/floors.js';
import { panel } from '../shared/world/wallProfiles.js';

function scene(surface = 'snow') {
  const w = 16, h = 14;
  const floor = { w, h, walls: makeGrid(w, h), surface: new Uint8Array(w * h).fill(SURFACES.indexOf(surface)), openAir: new Uint8Array(w * h) };
  const grid = floor.walls;
  const put = (x, y, mat) => { grid.cells[y * w + x] = mat; };
  const vertical = (x, mat) => { for (let y = 0; y < h; y++) put(x, y, mat); };
  const horizontal = (y, mat) => { for (let x = 0; x < w; x++) put(x, y, mat); };
  return { map: { floors: [floor] }, floor, grid, put, vertical, horizontal };
}
function approx(a, b) { assert(Math.abs(a - b) < 1e-7, a + ' vs ' + b); }

{
  const { map, floor, vertical } = scene('metal');
  const listen = () => acoustics(map, 4.5, 4.5);
  assert(listen().inside);
  floor.openAir[4 * floor.w + 4] = 1;
  const air = listen();
  assert.equal(air.inside, false);
  assert.equal(air.blocked, false);
  assert.equal(air.yard, 0);
  assert.equal(air.valley, 1);
  assert.deepEqual(air.early, []); // No reflection off the artificial boundary.
  for (const m of [MAT.TREE, MAT.SNOWBANK, MAT.LOW, MAT.TALL, MAT.FENCE]) {
    vertical(8, m);
    assert.deepEqual(listen().early, []);
  }
  vertical(8, MAT.PLYWOOD);
  const wood = listen().early[0];
  vertical(8, MAT.CONCRETE);
  const right = listen().early[0];
  assert(right.gain > wood.gain);
  approx(right.delay, 7 / 343);
  approx(right.pan, 1);
  vertical(1, MAT.BRICK);
  const echo = listen().early;
  assert.equal(echo.length, 2);
  approx(echo.find(q => q.pan < 0).delay, 5 / 343);
}
{
  const { map, grid, vertical, horizontal } = scene('wood');
  vertical(2, MAT.CONCRETE); vertical(6, MAT.CONCRETE);
  horizontal(2, MAT.SHEET); horizontal(7, MAT.BRICK);
  const room = acoustics(map, 4.5, 4.5);
  assert(room.room > room.hall);
  assert.equal(room.early.length, 3);
  assert.deepEqual(acoustics(map, 4.5, 4.5), room);
  assert(room.early.some(e => e.pan < 0) && room.early.some(e => e.pan > 0));
  for (const e of room.early) {
    assert(e.gain > 0 && e.gain <= .3 && Math.abs(e.pan) <= 1);
    assert(e.delay > 0 && e.delay < .02);
  }
  grid.parts = [];
  grid.parts[4 * grid.w + 6] = [panel(6, 4, false, .2)];
  approx(acoustics(map, 4.5, 4.5).early.find(e => e.pan > 0).delay, 3.8 / 343);
  map.light = 'dark';
  assert(acoustics(map, 4.5, 4.5).tunnel >= .65);
}
{
  const { map, put, vertical } = scene();
  vertical(9, MAT.BRICK);
  const listen = (x, y, z = 0) => acoustics(map, 4.5, 4.5, 0, { x, y, z });
  const remote = listen(4.5, 8.5), length = Math.hypot(9, 4);
  assert.equal(remote.blocked, false);
  assert.equal(remote.early.length, 1);
  approx(remote.early[0].delay, (length - 4) / 343);
  approx(remote.early[0].pan, 9 / length);
  assert(listen(11, 4).blocked);
  assert.deepEqual(listen(11, 4).early, []);
  assert(listen(4.5, 4.5, 1).blocked);
  assert.deepEqual(listen(4.5, 4.5, 1).early, []);
  // The normal probe still hits brick. The actual return runs through a gap.
  put(9, 6, MAT.OPEN);
  assert.deepEqual(listen(4.5, 8.5).early, []);
  put(9, 6, MAT.BRICK);
  for (const y of [5, 7]) {
    put(7, y, MAT.TALL); // Interrupt one leg without obstructing the direct shot.
    assert.deepEqual(listen(4.5, 8.5).early, []);
    put(7, y, MAT.OPEN);
  }
}
console.log('Gun acoustics passed: open decks, natural cover, room and tunnel returns, stereo delay and both legs of remote reflections.');
