/**
 * PORTALS: how a 3D problem stays two 2D problems.
 *
 * This is the load-bearing idea of the whole verticality design, and it is worth stating
 * why it is correct rather than merely convenient.
 *
 * A sight line from somebody standing on floor 1 to somebody standing on floor 0 is a line
 * in three dimensions. It has to cross the deck plane between the two floors exactly once,
 * and it can only do so where there IS no deck - through a hole, a stairwell, or over a
 * balcony edge. Project that 3D line onto the map and you get the ordinary 2D segment
 * between the two actors. So the hole it passes through must lie ON that segment.
 *
 * AND NOT JUST ANYWHERE ON IT. Eyes, chests and ceilings are at fixed heights, so the line meets
 * the deck at a fixed fraction of the way along: about half (VISION.DECK_CROSSING). A hole at one
 * end of the line is no use to anybody. Accepting it anyway let people downstairs see, and shoot
 * at, somebody across the far side of the floor above, because there was a stairwell between them.
 *
 * Which means the cross-floor query is: walk that middle stretch of the 2D segment, find a hole in
 * it, and ask two ordinary same-floor questions - can the upper actor see that point, and can the
 * lower actor see that point. It gives the same answer both ways: if they can see you, you can
 * see them.
 *
 * A gap in the storey above is not a hole if there is a roof under it: see `roofed` in floors.js.
 *
 * The same shape does all three jobs:
 *
 *   VISION      - line of sight to the portal on each floor.
 *   BALLISTICS  - the round travels as two 2D segments joined at the portal, so drag,
 *                 penetration and hit resolution work unchanged on each.
 *   SOUND       - a floor attenuates like material, and a portal costs nothing.
 *
 * LIMIT: adjacent floors only. Seeing down two storeys through two aligned holes is
 * possible in principle, rare in practice, and would need a search rather than a scan. If
 * a map ever wants it, this is where it goes.
 */

import { traverse } from './grid.js';
import { isOpaque } from './materials.js';
import { DECK } from './deck.js';
import { SOUND, VISION } from '../tuning.js';

/** Open to the storey below: no floor here, and nothing over the room underneath either. */
export function isHole(upper, tx, ty) {
  if (tx < 0 || ty < 0 || tx >= upper.w || ty >= upper.h) return false;
  const i = ty * upper.w + tx;
  return upper.deck[i] === DECK.NONE && !upper.roofed?.[i];
}

/**
 * Find the portals on `upper` that lie along the 2D segment from (ax, ay) to (bx, by).
 *
 * Returns tile centres, nearest first, because the nearest usable portal is almost always
 * the answer and stopping early is the common case.
 */
export function portalsAlong(upper, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const d = Math.hypot(dx, dy);
  if (d < 1e-9) return [];

  const found = [];
  const inv = 1 / d;
  traverse(upper.walls, ax, ay, dx * inv, dy * inv, d, (tx, ty) => {
    if (tx < 0 || ty < 0 || tx >= upper.w || ty >= upper.h) return true;
    if (isHole(upper, tx, ty)) {
      found.push({ x: tx + 0.5, y: ty + 0.5, tx, ty });
    }
    return found.length < 24;      // a sane cap; no real sight line crosses more holes
  });
  return found;
}

/**
 * Line of sight on ONE floor, from a point to a point. A thin wrapper so the portal code
 * reads as two same-floor questions rather than as raycasting.
 */
function seesOnFloor(floor, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const d = Math.hypot(dx, dy);
  if (d < 1e-9) return true;
  const inv = 1 / d;

  let blocked = false;
  traverse(floor.walls, ax, ay, dx * inv, dy * inv, d, (tx, ty, mat) => {
    if (isOpaque(mat)) { blocked = true; return false; }
    return true;
  });
  return !blocked;
}

/**
 * Can an actor on `upperZ` see a point on the floor immediately below, through a hole?
 *
 * Returns the portal it goes through, or null. The caller wants the portal itself for
 * ballistics - the round has to be routed through it - so this returns more than a boolean.
 */
export function portalBetween(floors, upperZ, ax, ay, bx, by) {
  const upper = floors[upperZ];
  const lower = floors[upperZ - 1];
  if (!upper || !lower) return null;

  // Only the stretch where a line from one to the other really is at the height of the deck.
  const [near, far] = VISION.DECK_CROSSING;
  const steps = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) * (far - near) / 0.2));
  for (let k = 0; k <= steps; k++) {
    const t = 1 - (near + (far - near) * k / steps);          // measured from the lower end
    const x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
    if (!isHole(upper, Math.floor(x), Math.floor(y))) continue;
    // Two ordinary same-floor questions, joined at the hole.
    if (seesOnFloor(upper, ax, ay, x, y) && seesOnFloor(lower, x, y, bx, by)) return { x, y };
  }
  return null;
}

/**
 * The cross-floor visibility primitive.
 *
 * `from` and `to` are {x, y, z}. Returns the portal joining them, `true` for a same-floor
 * clear line, or null. Adjacent floors only - see the note at the top of this file.
 */
export function crossFloorSight(floors, from, to) {
  if (from.z === to.z) {
    const f = floors[from.z];
    return f && seesOnFloor(f, from.x, from.y, to.x, to.y) ? true : null;
  }
  if (Math.abs(from.z - to.z) !== 1) return null;

  // The hole is always in the deck of the UPPER of the two floors, whichever end you are
  // standing at - a floor separates the pair, and it belongs to the storey above it.
  const upperZ = Math.max(from.z, to.z);
  return from.z > to.z
    ? portalBetween(floors, upperZ, from.x, from.y, to.x, to.y)
    : portalBetween(floors, upperZ, to.x, to.y, from.x, from.y);
}

/**
 * Metres of "material" a sound crosses going between two floors.
 *
 * A deck attenuates like a wall unless the sound has a hole to come through - which is why
 * an open stairwell carries a firefight up a building and a sealed ceiling does not. The
 * result is fed into the same per-metre attenuation the horizontal path uses, so there is
 * exactly one attenuation model rather than two that can disagree.
 */
export function floorSoundCost(floors, from, to) {
  if (from.z === to.z) return 0;
  const height = z => floors[z]?.basement ? -1 : z;
  const dz = Math.abs(height(from.z) - height(to.z));
  if (dz > 1) return SOUND.FLOOR_METRES * dz;

  const upperZ = Math.max(from.z, to.z);
  const upper = floors[upperZ];
  if (!upper) return SOUND.FLOOR_METRES;

  // Any hole roughly on the path is enough - sound does not need line of sight, it just
  // needs somewhere to get through.
  const holes = from.z > to.z
    ? portalsAlong(upper, from.x, from.y, to.x, to.y)
    : portalsAlong(upper, to.x, to.y, from.x, from.y);

  return holes.length ? 0 : SOUND.FLOOR_METRES;
}
