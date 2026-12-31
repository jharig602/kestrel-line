/**
 * The space at the source controls late reverb. First reflections are
 * separate paths, measured from the source to the listener via a wall.
 */
import { castRay, lineOfSight } from '../shared/sim/grid.js';
import { MAT, isOpaque } from '../shared/sim/materials.js';
import { wallsOf, indoors } from '../shared/world/floors.js';

const FAR = 30, SPEED = 343;
const cardinal = [[1, 0], [0, 1], [-1, 0], [0, -1]];
const rays = Array.from({ length: 16 }, (_, i) => {
  const a = i * Math.PI / 8;
  return i % 4 === 0 ? cardinal[i / 4] : [Math.cos(a), Math.sin(a)];
});
// Trunks, snow, fences and movable cover never act as planar reflectors.
const returnGain = {
  [MAT.CONCRETE]: .29, [MAT.SHEET]: .27, [MAT.BRICK]: .23,
  [MAT.ROCK]: .20, [MAT.PLYWOOD]: .14,
};
function wallFace(grid, hit) {
  // Outside the survey the simulation supplies solid concrete by default.
  return hit.hit && hit.tx >= 0 && hit.ty >= 0 && hit.tx < grid.w && hit.ty < grid.h &&
    returnGain[hit.mat] && (hit.nx || hit.ny);
}

// Mirror the source in the wall plane. For a local shot the perpendicular
// probe already gives the exact point of return, so no extra rays are needed.
function reflection(grid, face, x, y, ex, ey, direct, inside) {
  const { nx, ny } = face;
  const sourceDepth = (x - face.x) * nx + (y - face.y) * ny;
  const earDepth = (ex - face.x) * nx + (ey - face.y) * ny;
  if (sourceDepth < .03 || earDepth < .03) return;
  const across = sourceDepth + earDepth;
  const dx = x - 2 * nx * sourceDepth - ex, dy = y - 2 * ny * sourceDepth - ey;
  const path = Math.hypot(dx, dy), extra = path - direct;
  if (extra < .3 || extra > 2 * FAR) return;
  let material = face.mat;
  if (direct > 0) {
    // The estimated plane may have a doorway at the reflection point.
    // The listener must hit the actual face and the other leg must be clear.
    const distance = path * earDepth / across;
    const hit = castRay(grid, ex, ey, dx / path, dy / path, distance + .01, isOpaque);
    if (!wallFace(grid, hit) || hit.nx !== nx || hit.ny !== ny || Math.abs(hit.dist - distance) > .005) return;
    if (!lineOfSight(grid, x, y, hit.x + nx * .01, hit.y + ny * .01)) return;
    material = hit.mat;
  }
  const gain = returnGain[material] * (inside ? 1 : .75) * (across / path) / (1 + .075 * extra);
  return { delay: extra / SPEED, pan: dx / path, gain };
}

export function acoustics(map, x, y, z = 0, ear = null) {
  const walls = wallsOf(map, z), floor = map.floors[z];
  const open = floor?.openAir?.[Math.floor(y) * walls.w + Math.floor(x)];
  const inside = !open && (map.light === 'dark' || !!floor?.basement ||
    !!(floor?.surface && x >= 0 && y >= 0 && x < walls.w && y < walls.h && indoors(floor, x, y, walls.w)));
  const ex = ear?.x ?? x, ey = ear?.y ?? y, direct = Math.hypot(ex - x, ey - y);
  const differentFloor = (ear?.z ?? z) !== z;
  const blocked = differentFloor || !lineOfSight(walls, x, y, ex, ey);
  const early = [];
  let sum = 0, close = 0;
  // Reuse the existing sixteen room probes. At most four wall planes
  // need a return-path check, even in dense yards or on automatic fire.
  for (let k = 0; k < rays.length; k++) {
    const [dx, dy] = rays[k], hit = castRay(walls, x, y, dx, dy, FAR, isOpaque);
    const d = hit.hit && (hit.tx < 0 || hit.ty < 0 || hit.tx >= walls.w || hit.ty >= walls.h) ? FAR : hit.dist;
    sum += d;
    if (d < 13) close++;
    if (differentFloor || k % 4 || !wallFace(walls, hit)) continue;
    const bounce = reflection(walls, hit, x, y, ex, ey, direct, inside);
    if (bounce) early.push(bounce);
  }
  early.sort((a, b) => b.gain - a.gain || a.delay - b.delay);
  if (early.length > 3) early.length = 3;
  const result = { inside, early, blocked }, wide = sum / rays.length;
  if (inside && map.light === 'dark') {
    const big = Math.min(1, Math.max(0, (wide - 2.2) / 3));
    return { ...result, room: .35 * (1 - big), tunnel: .65 + .35 * big };
  }
  if (inside) {
    const big = Math.min(1, Math.max(0, (wide - 2.4) / 2.6));
    return { ...result, room: 1 - big * .85, hall: big };
  }
  const shut = close / rays.length;
  return { ...result, yard: Math.min(1, shut * 1.5), valley: 1 - shut * .45 };
}
