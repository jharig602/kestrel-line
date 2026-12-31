/**
 * What a bullet can hit in a square with a thing in it.
 *
 * A square is solid or it is not, and for walking about and for walls that is all there is to know. A tree is not a metre wide,
 * and a crate is not as high as the ceiling. Their real shape is measured from the models by tools/solids.mjs: ten centimetre cells at
 * eight heights. Only rounds in flight go by it, everybody's alike. Feet, eyes and ears still go by the square.
 */
import { MAT } from '../sim/materials.js';
import { SHAPES } from './shapes.js';
import { RISE } from './flights.js';
import { heightAt } from './maps/grades.js';

export const CELLS = 10, LAYER = 0.25, LAYERS = 8;
/** Things. Walls, glass and fences are drawn as wide as they are, and stay as they were. */
export const SHAPED = new Set([MAT.TREE, MAT.LOW, MAT.TALL]);
const BYTES = 13, STEP = 0.04;

const bytes = (t) => { const s = atob(t), out = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i); return out; };
const words = (t) => new Uint16Array(bytes(t).buffer);

/** Called once when a map is made: hangs the shapes on each floor's walls. */
export function giveShapes(map) {
  const packed = SHAPES[map.id]; if (!packed) return map;
  const piles = words(packed.piles), slices = bytes(packed.slices);
  map.floors.forEach((f, z) => {
    const list = words(packed.floors[z] || ''), cells = f.walls.cells, at = new Uint16Array(cells.length); let n = 0;
    for (let i = 0; i < cells.length; i++) if (SHAPED.has(cells[i])) at[i] = list[n++];
    // The map has changed since it was measured. A whole square is wrong, but not as wrong as somebody else's shape.
    if (n === list.length) f.walls.shape = { at, piles, slices, base: (x, y) => z * RISE + heightAt(map, x, y) };
  });
  return map;
}

/** Is there anything at this point? `h` is metres above the ground there. */
export function filled(shape, tile, x, y, h) {
  const layer = h <= 0 ? 0 : Math.min(LAYERS - 1, Math.floor(h / LAYER)), n = shape.piles[shape.at[tile] * LAYERS + layer]; if (!n) return false;
  const k = Math.min(CELLS - 1, Math.floor((y - Math.floor(y)) * CELLS)) * CELLS + Math.min(CELLS - 1, Math.floor((x - Math.floor(x)) * CELLS));
  return (shape.slices[n * BYTES + (k >> 3)] >> (k & 7) & 1) === 1;
}

/** How a round goes through one square, from `from` to `to` metres along its way: where it meets something, and how much of it there is. */
export function meets(grid, tx, ty, ox, oy, dx, dy, from, to, flight) {
  const s = grid.shape, tile = ty * grid.w + tx, base = s.base(tx + 0.5, ty + 0.5), out = []; let open = null;
  for (let d = from + STEP / 2; d < to; d += STEP) {
    const x = Math.min(tx + 0.9999, Math.max(tx, ox + dx * d)), y = Math.min(ty + 0.9999, Math.max(ty, oy + dy * d));
    if (filled(s, tile, x, y, flight.height + flight.slope * d - base)) open ??= d - STEP / 2; else if (open !== null) { out.push([open, d - STEP / 2]); open = null; }
  }
  if (open !== null) out.push([open, to]); return out;
}
