/**
 * Somebody's laser, or their lamp. Seen from the side it is a line that leads back to them, and a dot on your own coat is hard to miss.
 *
 * What a bot gets out of it is what it gets out of a noise: roughly where, and a reason to look that way. Whether it then makes
 * anybody out is still up to its eyes, and those reach no further than your picture does. Infrared is only there for those with
 * night vision on.
 */
import { GLINT, RAID, SIM } from '../../shared/tuning.js';
import { gunUp, lampOn, laserEnd, laserOn, nightSight, SHOULDER, REACH } from '../../shared/sim/beams.js';
import { BTN } from '../../shared/sim/commands.js';
import { NOISE } from '../../shared/sim/sound.js';
import { SEEN, visibilityOf } from '../../shared/sim/vision.js';
import { shoulderOf } from '../../shared/sim/actor.js';
import { wallsOf } from '../../shared/world/floors.js';

/** How dark it is there, from 0 at noon to 1. */
export const gloom = (raid, z) => (raid.map.light === 'dark' || raid.map.basement != null && z === raid.map.basement ? 1 : 1 - (raid.daylight ?? (raid.map.light === 'night' ? 0 : 1)));
/** They put it on when it gets dark, if they have it. */
export const goggled = (raid, a) => (a.kind === 'player' ? !!a.nvg : !!nightSight(a.inv?.equip) && gloom(raid, a.z) > 0.6);

/** What this one is shining, for whoever could see it, or null. */
export function shining(raid, a, infrared) {
  if (!gunUp(a) || a.busy) return null;
  const aiming = !!(raid.drivers.get(a.id)?.last?.buttons & BTN.ADS), laser = laserOn(a.weapon, aiming), lamp = lampOn(a.weapon, aiming), seen = (d) => d && (!d.ir || infrared);
  const line = seen(laser), glow = !!seen(lamp);
  if (!line && !glow) return null;
  raid.glints ??= new Map(); let b = raid.glints.get(a.id);
  if (!b || raid.world.tick - b.tick > 4) {
    const s = shoulderOf(a), others = [...raid.world.actors.values()].filter((o) => o !== a && o.alive && o.z === a.z);
    raid.glints.set(a.id, b = { tick: raid.world.tick, x: s.x, y: s.y, end: laserEnd(wallsOf(raid.map, a.z), s.x, s.y, a.aim, SHOULDER, others) });
  }
  return { ...b, line, glow };
}

/** Whether they see any of it from there: `on` when it is on them. */
export function catches(raid, bot, o, b, reach) {
  const a = bot.actor, dx = Math.cos(o.aim), dy = Math.sin(o.aim), along = (a.x - b.x) * dx + (a.y - b.y) * dy;
  const far = (x, y) => Math.hypot((x - a.x) * RAID.PICTURE, y - a.y), open = (x, y) => visibilityOf(raid.map, a, { id: -1, x, y, z: a.z, stance: 0 }) === SEEN.SEEN;
  if (b.line) {
    if (b.end < REACH && Math.hypot(b.x + dx * b.end - a.x, b.y + dy * b.end - a.y) < 0.6) return 'on';
    // The nearest of it first, then either way along.
    const mid = Math.max(0, Math.min(b.end, along));
    for (const d of [mid, mid - 4, mid + 4, mid - 8, mid + 8, b.end - 0.3]) { if (d < 0 || d > b.end) continue; const x = b.x + dx * d, y = b.y + dy * d; if (far(x, y) <= reach && open(x, y)) return 'line'; }
  }
  return b.glow && far(b.x, b.y) <= Math.min(reach, GLINT.LAMP) && open(b.x, b.y) ? 'lamp' : null;
}

/** Each time they think. `hear` is what they do about a noise. */
export function glints(raid, bot, reach, every, hear, hostile) {
  const a = bot.actor, t = raid.world.tick * SIM.DT, infrared = a.infrared = goggled(raid, a);
  if (bot.target || t < (bot.glintAt ?? -99) + GLINT.AGAIN) return;
  for (const o of raid.world.actors.values()) {
    if (o === a || !o.alive || o.z !== a.z || !o.weapon?.mods || Math.hypot(o.x - a.x, o.y - a.y) > REACH + reach) continue;
    if (!o.weapon.mods.laser && !o.weapon.mods.light || !hostile(raid, a, o)) continue;
    const b = shining(raid, o, infrared), how = b && catches(raid, bot, o, b, reach); if (!how) continue;
    const dark = gloom(raid, a.z), odds = (GLINT.DAY + (GLINT.DARK - GLINT.DAY) * dark) * (how === 'on' ? GLINT.ON_THEM : 1);
    if (!raid.rng.chance(1 - Math.exp(-odds * every * SIM.DT))) continue;
    bot.glintAt = t; bot.incoming = Math.atan2(o.y - a.y, o.x - a.x); bot.alertUntil = Math.max(bot.alertUntil, t + 2.5);
    const out = () => raid.rng.range(-GLINT.OFF, GLINT.OFF);
    hear(raid, bot, { kind: NOISE.HANDLING, x: o.x + out(), y: o.y + out(), z: o.z, strength: 0.9 }, o);
    return;
  }
}
