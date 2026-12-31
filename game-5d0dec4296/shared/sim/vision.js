/**
 * Who can perceive whom.
 *
 * THIS MODULE IS THE ANTI-CHEAT. The server calls it to decide which actors go into a
 * client's snapshot at all; the client calls the same functions only to draw the fog and
 * to assert that the server behaved. A client cannot draw what it was never sent, so the
 * fog is a property of the protocol rather than a property of the renderer - which is the
 * difference between a fog of war and a fog of war that gets removed in an afternoon.
 *
 * Two channels, and they are NOT the same thing:
 *
 *   SEEN  - inside the sight cone, in range, with line of sight. You see the person.
 *   AWARE - inside the short all-round radius, with line of sight. You know someone is
 *           there. Being flanked at arm's length should not be silent.
 *
 * Both are blocked by geometry. AWARE is not x-ray vision; it is the difference between
 * looking at somebody and noticing them.
 */

import { obscured } from './throws.js';
import { tucked } from '../world/boughs.js';
import { VISION, BODY } from '../tuning.js';
import { STANCE, shoulderOf } from './actor.js';
import { lineOfSight, castRay } from './grid.js';
import { MAT, isSolid } from './materials.js';
import { portalBetween } from './portal.js';
import { wallsOf } from '../world/floors.js';
import { angleDelta } from '../core/mathx.js';

export const SEEN = { NONE: 0, AWARE: 1, SEEN: 2 };

/**
 * Line of sight to a BODY, not to a point.
 *
 * Tests the centre and both flanks. A body is 0.7m across, so a target edging out of a
 * doorway has a visible shoulder long before its centre clears the wall - and if only the
 * centre were tested, players would be shot by someone their own client was entitled to
 * hide. Testing the flanks costs two extra rays and removes an entire category of
 * "how did he see me" complaint.
 */
export function bodyVisible(grid, ox, oy, tx, ty, radius = BODY.RADIUS) {
  if (lineOfSight(grid, ox, oy, tx, ty)) return true;

  const dx = tx - ox, dy = ty - oy;
  const d = Math.hypot(dx, dy);
  if (d < 1e-6) return true;

  // Perpendicular to the line of sight, one radius either side.
  const px = (-dy / d) * radius, py = (dx / d) * radius;
  return lineOfSight(grid, ox, oy, tx + px, ty + py)
      || lineOfSight(grid, ox, oy, tx - px, ty - py);
}

/** Walls, windows and fences stop a hand. Furniture does not: you reach over it or round it. */
const stopsHand = (mat) => isSolid(mat) && mat !== MAT.LOW && mat !== MAT.TALL && mat !== MAT.TREE && mat !== MAT.VOID;

/**
 * Can this person lay a hand on that thing? Distance alone would let you empty a locker
 * through the wall of the room it is in, and the prompt for it would tell you it was there.
 */
export function canTouch(map, a, b, reach) {
  const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
  if (a.z !== b.z || d > reach) return false;
  if (d < 1e-6) return true;
  const grid = wallsOf(map, a.z), px = -dy / d * BODY.RADIUS, py = dx / d * BODY.RADIUS;
  return [0, 1, -1].some((k) => {
    const tx = dx + px * k, ty = dy + py * k, l = Math.hypot(tx, ty);
    return !castRay(grid, a.x, a.y, tx / l, ty / l, l, stopsHand).hit;
  });
}

/** How far a target of a given stance can be picked out. Low bodies are harder to spot. */
export function rangeFactorFor(stance) {
  if (stance === STANCE.PRONE) return VISION.PRONE_RANGE_FACTOR;
  if (stance === STANCE.CROUCH) return VISION.CROUCH_RANGE_FACTOR;
  return 1;
}

/**
 * What `viewer` perceives of `target`. Returns a SEEN value.
 *
 * The cone test widens by the target's angular size, so a body half-in and half-out of the
 * edge of your view is visible rather than snapping into existence when its centre
 * crosses the boundary.
 *
 * `friend`: one of yours. You know where they went, so a tree does not hide them from you.
 */
export function visibilityOf(map, viewer, target, friend = false) {
  if (viewer === target) return SEEN.SEEN;
  if((viewer.whiteout||target.whiteout)&&Math.hypot(viewer.x-target.x,viewer.y-target.y)>23)return SEEN.NONE;
  if (viewer.dazzled > 0 || obscured(viewer, target, viewer.clouds)) return SEEN.NONE;

  const vz = viewer.z || 0;
  const tz = target.z || 0;

  // CROSS-FLOOR. A sight line between storeys has to come through a hole in the deck, and
  // that hole must lie on the 2D segment between the two - see shared/sim/portal.js for
  // why. Everything else about perception is unchanged: same cone, same ranges.
  if (vz !== tz) return crossFloorVisibility(map, viewer, target, vz, tz);

  const grid = wallsOf(map, vz);
  const {x:ox,y:oy} = shoulderOf(viewer);
  const dx = target.x - ox, dy = target.y - oy;
  const d = Math.hypot(dx, dy);

  const awarenessRange = VISION.AWARENESS_RADIUS;
  const coneRange = VISION.CONE_RANGE * rangeFactorFor(target.stance);

  // Cheap rejections first. Raycasting is the expensive part and most pairs fail here.
  if (d > Math.max(coneRange, awarenessRange)) return SEEN.NONE;

  let inCone = false;
  if (d <= coneRange) {
    // Half the angle the body subtends at this distance. asin is undefined closer than one
    // radius, and at that range you are touching them, so treat it as fully surrounding.
    const halfWidth = d > BODY.RADIUS ? Math.asin(BODY.RADIUS / d) : Math.PI;
    inCone = Math.abs(angleDelta(viewer.aim, Math.atan2(dy, dx)))
      <= VISION.CONE_HALF_ANGLE + halfWidth;
  }
  const inAwareness = d <= awarenessRange;

  if (!inCone && !inAwareness) return SEEN.NONE;
  if (!bodyVisible(grid, ox, oy, target.x, target.y)) {
    if (!target.peek) return SEEN.NONE;
    const exposed=shoulderOf(target);
    if (!bodyVisible(grid,ox,oy,exposed.x,exposed.y,BODY.HEAD_RADIUS)) return SEEN.NONE;
  }
  if (!vz && !friend && tucked(map, ox, oy, target, !!(viewer.nvg || viewer.infrared))) return SEEN.NONE;

  return inCone ? SEEN.SEEN : SEEN.AWARE;
}

/**
 * Perceiving somebody on the storey above or below.
 *
 * Deliberately stricter than same-floor sight: you have to be LOOKING at the hole, and
 * the range is measured horizontally. There is no awareness channel between floors - the
 * radius exists so that being flanked at arm's length is not silent, and somebody directly
 * beneath your feet behind a solid deck is not flanking you. Hearing covers that case
 * instead, which is why footsteps carry through a floor at all.
 */
function crossFloorVisibility(map, viewer, target, vz, tz) {
  if (Math.abs(vz - tz) !== 1) return SEEN.NONE;

  const dx = target.x - viewer.x, dy = target.y - viewer.y;
  const d = Math.hypot(dx, dy);
  const coneRange = VISION.CONE_RANGE * rangeFactorFor(target.stance) * VISION.FLOOR_RANGE_FACTOR;
  if (d > coneRange) return SEEN.NONE;

  const halfWidth = d > BODY.RADIUS ? Math.asin(BODY.RADIUS / d) : Math.PI;
  const inCone = Math.abs(angleDelta(viewer.aim, Math.atan2(dy, dx)))
    <= VISION.CONE_HALF_ANGLE + halfWidth;
  if (!inCone) return SEEN.NONE;

  const upperZ = Math.max(vz, tz);
  const portal = vz > tz
    ? portalBetween(map.floors, upperZ, viewer.x, viewer.y, target.x, target.y)
    : portalBetween(map.floors, upperZ, target.x, target.y, viewer.x, viewer.y);

  return portal ? SEEN.SEEN : SEEN.NONE;
}

/**
 * The interest set for one viewer: every actor id it is entitled to know about, mapped to
 * how it perceives them.
 *
 * The viewer is always in its own set. Dead bodies are still visible - a corpse is loot
 * and a landmark, and hiding it would make the map lie about what just happened.
 */
export function perceivedBy(world, viewer, friend = null) {
  const out = new Map();
  out.set(viewer.id, SEEN.SEEN);

  for (const [id, a] of world.actors) {
    if (id === viewer.id) continue;
    const v = visibilityOf(world.map, viewer, a, !!friend?.(id));
    if (v !== SEEN.NONE) out.set(id, v);
  }
  return out;
}
