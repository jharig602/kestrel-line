/**
 * Going through a door. Whoever does this for a living looks in before they go in, and then at the corners on either side,
 * nearest first, which is where somebody would be. Two of them take a side each. Locals forget as often as not.
 * They only turn their head: what they see there they see the way anybody does. The numbers are DOORS in shared/tuning.js.
 */
import { DOORS, SIM } from '../../shared/tuning.js';
import { thresholds } from '../../shared/world/doorways.js';
import { castRay } from '../../shared/sim/grid.js';
import { isOpaque } from '../../shared/sim/materials.js';
import { wallsOf } from '../../shared/world/floors.js';

const known = new WeakMap();
function doorway(map, x, y, z) {
  const f = (map.baseMap || map).floors[z]; let s = known.get(f); if (!s) known.set(f, s = thresholds(f));
  return s.has(Math.floor(y) * f.w + Math.floor(x));
}

/** Which way to look, walking `way`, or null for straight ahead. Sets bot.holdUp while they stand at the door. */
export function throughDoor(raid, bot, way) {
  const a = bot.actor, t = raid.world.tick * SIM.DT, d = bot.door, c = Math.cos(way), s = Math.sin(way);
  bot.holdUp = false;
  if (!d || d.over || t > d.at + DOORS.FORGET) {
    if ((raid.world.tick + bot.phase) % 3 || !doorway(raid.map, a.x + c * DOORS.NEAR, a.y + s * DOORS.NEAR, a.z)) return null;
    const pro = bot.kind !== 'scav', careful = ['search', 'investigate', 'hunt'].includes(bot.state);
    const minds = raid.rng.chance(pro ? DOORS.PRO : careful ? DOORS.LOCAL_WARY : DOORS.LOCAL);
    bot.door = { at: t, z: a.z, in: false, over: false, minds, stop: minds && careful && pro ? t + raid.rng.range(...DOORS.STOP) : 0, sides: null };
    return null;
  }
  if (d.z !== a.z) { d.over = true; return null; }
  if (t < d.stop) { bot.holdUp = true; return null; }
  if (!d.sides) {
    const inIt = doorway(raid.map, a.x, a.y, a.z);
    if (inIt) d.in = true;
    // Through, or as good as: turned the corner with them already.
    if (!d.in || inIt) return null;
    if (!d.minds) { d.over = true; return null; }
    const g = wallsOf(raid.map, a.z), room = (w) => castRay(g, a.x, a.y, Math.cos(w), Math.sin(w), 6, isOpaque).dist;
    const first = bot.leader ? -1 : 1;
    d.sides = [way + first * DOORS.ANGLE, way - first * DOORS.ANGLE].filter((w) => room(w) > DOORS.ROOM); d.began = t;
  }
  const k = Math.floor((t - d.began) / DOORS.LOOK);
  if (k >= d.sides.length) { d.over = true; return null; }
  return d.sides[k];
}
