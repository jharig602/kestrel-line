/**
 * Somebody on the ground with a pistol (FLOOR in shared/tuning.js; what it does to their shooting is in shared/sim/weapon.js).
 *
 * They get it out a moment after they fall, if they have one and there is a round for it. Being down has always meant being left alone; `outOfIt` is that rule,
 * and firing from the floor is how to lose it for a while. Enemies have the same choice, and not all of them the nerve.
 */
import { FLOOR, SIM } from '../../shared/tuning.js';
import { BTN } from '../../shared/sim/commands.js';
import { weapon } from '../../shared/items/weapons.js';
import { spareLocations } from '../../shared/items/magazines.js';
import { angleDelta } from '../../shared/core/mathx.js';
import { visibilityOf, SEEN } from '../../shared/sim/vision.js';
import { trait } from './supplies.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** On the ground, and no danger to anybody. */
export const outOfIt = (raid, a) => !!a.health?.down && (raid.world.tick - (a.floorShot ?? -1e9)) * SIM.DT > FLOOR.MARKED;
export const pistolOut = (a) => !!a.weapon && !!weapon(a.weapon.id).sidearm && !!a.floorGun;

/** Once a tick for whoever is down. `take(slot)` puts that gun in their hands. True on the tick it comes out. */
export function reach(a, take) {
  if (a.floorGun) return false;
  a.floorFor = (a.floorFor || 0) + SIM.DT; if (a.floorFor < FLOOR.DRAW) return false;
  const it = a.inv?.equip.sidearm; if (!it || !weapon(it.id)?.sidearm) return false;
  if (!(it.mag > 0) && !spareLocations(a.inv, it).length) return false;
  a.floorWas = a.hand; a.floorGun = true; if (a.hand !== 'sidearm') take('sidearm');
  a.weapon.cooldown = 0; return true; // getting it out was the wait
}
/** Up again, or gone. What they had in their hands before goes back there. */
export function holster(a, take) {
  if (a.floorGun && a.floorWas && a.floorWas !== a.hand && a.inv?.equip[a.floorWas] && a.alive) take(a.floorWas);
  a.floorFor = 0; a.floorGun = false; a.floorWas = null;
}

/** An enemy on the floor: whoever they can see, close by. `fair` is who they would shoot standing up; `kind(o)` how forgiving the map is of that one. */
export function fromTheFloor(raid, bot, cmd, fair, kind, perception) {
  const a = bot.actor, t = raid.world.tick * SIM.DT, w = a.weapon; if (!pistolOut(a) || w.jam > 0) return cmd;
  if (!bot.floor || bot.floor.fall !== bot.falls) bot.floor = { fall: bot.falls, brave: trait(a, 11) < (FLOOR.NERVE[bot.kind] || 0), next: t + raid.rng.range(...FLOOR.START), off: 0, at: null };
  const f = bot.floor; if (!f.brave) return cmd;
  if (w.mag === 0) { if (a.reserve !== 0 && !(w.reloading > 0)) cmd.buttons |= BTN.RELOAD; return cmd; }
  const eligible = o => o?.alive && o !== a && o.z === a.z && !o.health?.down && fair(o) &&
    (perception ? perception(raid, bot, o) : visibilityOf(raid.map, a, o)) === SEEN.SEEN;
  // Scan the whole room occasionally, recheck the current target every tick.
  if ((raid.world.tick + bot.phase) % 5 === 0) {
    f.at = null; let best = FLOOR.REACH;
    for (const o of raid.world.actors.values()) if (gap(a, o) < best && eligible(o)) { best = gap(a, o); f.at = o.id; }
  } else if (f.at !== null) {
    const current = raid.world.actors.get(f.at);
    if (!eligible(current) || gap(a, current) >= FLOOR.REACH) f.at = null;
  }
  const o = f.at !== null && raid.world.actors.get(f.at), look = (want) => { const turn = 2.2 * SIM.DT; cmd.aim = a.aim + Math.max(-turn, Math.min(turn, angleDelta(a.aim, want))); };
  // Nobody in front of them: towards whoever it was, as well as they remember.
  if (!o) { if (bot.seen && bot.seen.z === a.z && t - bot.seen.at < 20) look(Math.atan2(bot.seen.y - a.y, bot.seen.x - a.x)); return cmd; }
  const want = Math.atan2(o.y - a.y, o.x - a.x) + f.off, d = angleDelta(a.aim, want);
  look(want); cmd.mx = cmd.my = 0;
  if (t > f.next && Math.abs(d) < 0.05 && !w.reloading) { cmd.buttons |= BTN.FIRE; f.next = t + raid.rng.range(...FLOOR.WAIT) * Math.sqrt(kind(o)); f.off = raid.rng.range(-1, 1) * FLOOR.ERROR * kind(o); }
  return cmd;
}
