/**
 * Which tree stands where, and which of them hide somebody.
 *
 * Asked for by the user: trees should help hide people, but if you would see them from where you are standing, you should. So it goes by
 * the line at eye level, never by what the camera has over them. A pine or a spruce has boughs down to the ground and hides whoever is
 * tucked in behind it. The crown of a birch or a broad-leaved tree is overhead, and hides nobody. A clump of brush hides somebody low.
 *
 * The picture asks the same function which tree to draw, so what looks like a pine is one.
 */
import { MAT } from '../sim/materials.js';
import { STANCE } from '../sim/actor.js';
import { gunUp, laserOn, lampOn } from '../sim/beams.js';
import { BOUGHS } from '../tuning.js';
import { surfaceAt } from './floors.js';

export const treeHash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

/** What the ordinary tree is at this spot (its middle, so .5 of a metre in). */
export const wildKind = (x, y) => treeHash(x + 31, y + 17) < 0.21 ? 'birch' : 'fir';
/** What is drawn on a tree's square: 'fir', 'birch', 'linden', 'scar' (burnt) or null for a pillar indoors. And how big across. */
export function treeAt(map, x, y) {
  const cx = x + 0.5, cy = y + 0.5, r = treeHash(x, y);
  if (map.id === 'blackpine' && Math.hypot((cx - 104) / 1.45, cy - 25) < 18 + 3 * Math.sin(cx * 0.42)) return { kind: 'scar', size: 1 };
  if (!['snow', 'road', 'rock'].includes(surfaceAt(map, cx, cy, 0))) return { kind: null, size: 1 };
  if (map.id === 'blackpine' || map.id === 'resort') return { kind: r > 0.94 ? 'birch' : 'fir', size: 1.26 + 0.43 * r };
  if (map.id === 'checkpoint' || map.id === 'freight') return { kind: 'linden', size: 1 };
  return { kind: wildKind(cx, cy), size: 0.86 + treeHash(cy + 9, cx + 3) * 0.28 };
}

const known = new WeakMap();
/** Everything outside that hides somebody, by the square it is in: `[x, y, reach, low]`, `low` meaning only somebody who is down. */
export function boughsOf(map) {
  let all = known.get(map); if (all) return all;
  all = new Map(); known.set(map, all);
  const f = map.floors?.[0]; if (!f || !map.land || map.light === 'dark') return all;
  for (let i = 0; i < f.walls.cells.length; i++) if (f.walls.cells[i] === MAT.TREE) {
    const x = i % f.w, y = Math.floor(i / f.w), t = treeAt(map, x, y);
    if (t.kind === 'fir') all.set(i, [x + 0.5, y + 0.5, BOUGHS.FIR * t.size, false]);
  }
  for (const b of map.land.brush || []) all.set(Math.floor(b.y) * f.w + Math.floor(b.x), [b.x, b.y, BOUGHS.BRUSH, true]);
  return all;
}

/** A laser is a line that leads straight back to them, whenever the gun is up; a lamp is lit while they aim. Infrared only for those who can see it. */
const alight = (a, infrared) => {
  if (!a.weapon?.mods || !gunUp(a)) return false;
  const laser = laserOn(a.weapon), lamp = a.aiming && lampOn(a.weapon);
  return !!(laser && (!laser.ir || infrared) || lamp && (!lamp.ir || infrared));
};

/** Is `target` tucked in behind something green, from where these eyes are? Only somebody quiet, nearly still and showing no light. */
export function tucked(map, ox, oy, target, infrared = false) {
  if (target.z || !target.alive || Math.hypot(target.vx || 0, target.vy || 0) > BOUGHS.MOVING) return false;
  if ((target.weapon?.sinceShot ?? Infinity) < BOUGHS.SHOT || alight(target, infrared)) return false;
  const dx = target.x - ox, dy = target.y - oy, d = Math.hypot(dx, dy);
  if (d < BOUGHS.NEAR) return false;
  const all = boughsOf(map); if (!all.size) return false;
  const w = map.floors[0].w, x = Math.floor(target.x), y = Math.floor(target.y);
  for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) {
    const b = all.get((y + j) * w + x + i); if (!b || (b[3] && target.stance === STANCE.STAND)) continue;
    const u = b[0] - target.x, v = b[1] - target.y;
    if (Math.hypot(u, v) > b[2]) continue;
    // Between them and whoever is looking, and across the whole of them: from the side or from behind they show.
    if (-(u * dx + v * dy) / d > 0 && Math.abs(u * dy - v * dx) / d < b[2] * BOUGHS.COVERS) return true;
  }
  return false;
}
