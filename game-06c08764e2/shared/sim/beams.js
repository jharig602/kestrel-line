/**
 * Lasers, lamps and night vision: what is switched on, what it is worth to whoever holds it, and how far it gets.
 *
 * A laser helps your aim and tells everybody where you are. An infrared one does both only for those looking through night vision.
 * Night vision strengthens the light there is. It makes none, and it cannot see through the long glass on a gun.
 */
import { itemDef } from '../items/registry.js';
import { traverse } from './grid.js';
import { isOpaque } from './materials.js';
import { SHAPED, meets } from '../world/solids.js';

export const REACH = 45, SHOULDER = 1.32, BODY = 0.24;
/** From this much magnification on you cannot get your eye to it with goggles in the way. */
export const LONG_GLASS = 1.4;

/** The night vision somebody has with them, on their eyes or pushed up. */
export const nightSight = (equip) => { const d = equip?.eyes && itemDef(equip.eyes.id); return d?.kind === 'night' ? d : null; };
const fitted = (w, slot) => { const m = w?.mods?.[slot]; return m ? itemDef(m.id) : null; };
/** Whether there is anything on the gun to switch on or off. */
export const hasBeam = (w) => !!(fitted(w, 'laser') || fitted(w, 'light'));
/** What is on, whether or not anybody could see it. */
export const laserOn = (w) => (w?.dark ? null : fitted(w, 'laser'));
export const lampOn = (w) => (w?.dark ? null : fitted(w, 'light'));

/** A part that does nothing for you as things are: a laser you have off or cannot see, or long glass you cannot get behind. */
export function idlePart(actor, d) {
  if (d.slot === 'laser') return !!actor.weapon?.dark || !!d.ir && !actor.nvg;
  return d.slot === 'optic' && !!actor.nvg && d.zoom >= LONG_GLASS;
}

/** A gun that is up and pointing at something. Nobody lights the way with it while they run or are on the floor. */
export const gunUp = (a) => a.alive !== false && !a.dead && !a.down && !a.sprinting && !a.reload && !(a.weapon?.reloading > 0);

/** How far a laser gets. `bodies` are the people on that floor, without whoever holds it. */
export function laserEnd(grid, x, y, aim, height, bodies = [], reach = REACH) {
  const dx = Math.cos(aim), dy = Math.sin(aim), flight = { height, slope: 0 }; let end = reach;
  traverse(grid, x, y, dx, dy, reach, (tx, ty, mat, dist) => {
    if (SHAPED.has(mat) && grid.shape) {
      const [first] = meets(grid, tx, ty, x, y, dx, dy, dist, dist + 1.5, flight).filter(([a]) => { const u = x + dx * (a + 0.02), v = y + dy * (a + 0.02); return Math.floor(u) === tx && Math.floor(v) === ty; });
      if (first) { end = Math.min(reach, first[0]); return false; }
      return true;
    }
    if (isOpaque(mat)) { end = dist; return false; }
    return true;
  });
  for (const b of bodies) {
    const along = (b.x - x) * dx + (b.y - y) * dy, off = Math.abs((b.x - x) * dy - (b.y - y) * dx);
    if (along > 0.3 && off < BODY) end = Math.min(end, along - Math.sqrt(BODY * BODY - off * off));
  }
  return Math.max(0, end);
}
