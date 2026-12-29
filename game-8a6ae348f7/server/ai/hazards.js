/**
 * Ground nobody should stand on, and doors that will not open.
 *
 * Works from what is lying there, by what it does and not by its name, so anything new that burns counts.
 */
import { SIM } from '../../shared/tuning.js';
import { GRENADES } from '../../shared/sim/throws.js';
import { castRay, lineOfSight } from '../../shared/sim/grid.js';
import { wallsOf } from '../../shared/world/floors.js';
import { overlaps } from '../../shared/world/controls.js';
import { findPath, navFor } from './nav.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), now = (raid) => raid.world.tick * SIM.DT;
export const effectOf = (kind) => GRENADES[kind]?.effect || kind;

/** The fire that would burn somebody standing here, or null. Walls stop it, as they do in burst(). */
export function fireAt(raid, p, z = p.z) {
  const thrown = raid.world.thrown; if (!thrown?.length) return null;
  for (const g of thrown) if (g.burst && g.z === z && effectOf(g.kind) === 'fire' && gap(g, p) < GRENADES[g.kind].radius && lineOfSight(wallsOf(raid.map, z), g.x, g.y, p.x, p.y)) return g;
  return null;
}

/** Standing in it: out, the shortest way there is. Fills in the command and says whether it did. */
export function leaveFire(raid, a, cmd) {
  const g = fireAt(raid, a); if (!g) return false;
  const away = Math.atan2(a.y - g.y, a.x - g.x), out = GRENADES[g.kind].radius - gap(a, g) + 0.4, grid = wallsOf(raid.map, a.z);
  let best = -1;
  for (const turn of [0, 0.7, -0.7, 1.4, -1.4, 2.4, -2.4]) {
    const x = Math.cos(away + turn), y = Math.sin(away + turn), room = Math.min(out + 1.5, castRay(grid, a.x, a.y, x, y, out + 1.5).dist), score = room + 1.2 * Math.cos(turn);
    if (score > best) { best = score; cmd.aim = away + turn; cmd.mx = x; cmd.my = y; }
  }
  return true;
}

/** Metres added to a tile, for a route: fire, and a door that would not open for them. Undefined when there is neither. */
export function roughGround(raid, bot) {
  const shut = bot.barred?.filter((d) => d.until > now(raid)), hot = raid.world.thrown?.some((g) => g.burst && effectOf(g.kind) === 'fire');
  return shut?.length || hot ? { wary: (p) => (shut?.some((d) => overlaps(d, p, 0.1)) ? 60 : 0) + (hot && fireAt(raid, p) ? 25 : 0) } : undefined;
}

/** About to walk into it: round it if there is a way, and otherwise it burns out soon enough. */
export function mindTheFire(raid, bot, cmd) {
  const a = bot.actor, speed = Math.hypot(cmd.mx, cmd.my); if (!speed || !raid.world.thrown?.length) return;
  const g = fireAt(raid, { x: a.x + cmd.mx / speed * 0.9, y: a.y + cmd.my / speed * 0.9, z: a.z }); if (!g) return;
  if (bot.path && bot.goal && bot.roundFire !== g) {
    bot.roundFire = g;
    const path = findPath(navFor(raid.map), a, bot.goal, roughGround(raid, bot));
    if (path && !path.some((p) => fireAt(raid, p)) && path.length < 60) { bot.path = path; bot.step = 0; }
  }
  cmd.mx = cmd.my = 0; bot.stuck = 0;
}
