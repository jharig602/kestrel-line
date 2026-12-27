/**
 * The firing state machine: trigger, cooldown, magazine, reload, recoil.
 *
 * Shared, and stepped identically on both sides - but with a deliberate split in what each
 * side does with the answer:
 *
 *   The CLIENT predicts the TIMING. It runs this to know that a round left the barrel this
 *   tick, so the muzzle flash, the recoil kick and the ammo counter are instant. Waiting a
 *   round trip to find out whether your own trigger pull worked is the single most
 *   noticeable thing a shooter can get wrong.
 *
 *   The SERVER decides the BULLET. Spread is a random roll, so the client cannot predict
 *   where the round actually went and must not try - a predicted tracer would diverge from
 *   the authoritative one and the player would watch their shots teleport. The client draws
 *   a flash; the tracer comes back from the server.
 *
 * That is why `stepWeapon` returns whether a shot happened but never produces a projectile.
 */

import { AMMO } from '../items/ammo.js';
import { pushRounds, popRound } from '../items/feed.js';
import { MOVE, RECOIL, NEEDS } from '../tuning.js';
import { BTN, held } from './commands.js';
import { STANCE } from './actor.js';
import { weapon, fireInterval, conditionOf, modEffects, FIRE_MODE } from '../items/weapons.js';
import { itemDef, capacityOf } from '../items/registry.js';
import { swayOf, canSprint, kickOf, reloadOf } from './health.js';
import { handsOf, hungry } from './strain.js';

// Store remaining work in stationary seconds. Changing gait only changes
// future progress, including during an individual shotgun shell.
export function reloadFactor(actor) {
  if (actor.sprinting) return 1.5;
  return Math.hypot(actor.vx, actor.vy) > MOVE.STILL_EPSILON ? 1.2 : 1;
}

// The selected gun can be in a bag or another slot during an inventory reload.
export function reloadWork(actor, gun, source = actor.magSource) {
  const def = weapon(gun.id);
  const access = def.shellTime ? 1 : source === 'rig' ? .8 : source === 'bag' ? 1.3 : 1;
  return access * (def.shellTime || def.reloadTime) * (actor.health ? reloadOf(actor.health) : 1) * handsOf(actor);
}

/**
 * Advance a carried weapon one tick. Returns the number of rounds that left the barrel -
 * normally 0 or 1, and never more, because a weapon that fires twice in one tick would
 * outrun its own cooldown at low frame rates.
 */
export function stepWeapon(actor, cmd, dt) {
  const w = actor.weapon;
  if (!w) return 0;
  const def = weapon(w.id);

  w.justFired = false; w.firedAmmo = null;

  if (w.cooldown > 0) w.cooldown = Math.max(0, w.cooldown - dt);
  if (w.jam > 0) w.jam = Math.max(0, w.jam - dt);

  // Recoil settles only once the trigger has been quiet for a moment.
  //
  // The delay is load-bearing. Without it, decay competes with accumulation tick by tick,
  // and for any weapon whose rate of fire is high the decay simply wins - a carbine gained
  // 0.20 rad/s of bloom while shedding 0.50 rad/s, so holding the trigger never widened the
  // cone and spraying cost nothing. With it, a burst accumulates monotonically toward the
  // weapon's ceiling and then recovers quickly, which is what makes short controlled bursts
  // worth learning.
  w.sinceShot = (w.sinceShot || 0) + dt;
  if (w.recoil > 0 && w.sinceShot >= RECOIL.RECOVER_DELAY) {
    w.recoil = Math.max(0, w.recoil - def.recoilDecay * dt);
  }

  // --- reloading ---------------------------------------------------------------
  if (w.reloading > 0) {
    w.reloading = Math.max(0, w.reloading - dt / reloadFactor(actor));
    if (w.reloading === 0) {
      if (w.magazine !== undefined && actor.reserve !== null) {
        // The server exchanges the actual items after the tick. Prediction
        // only needs the next count until the matching kit update arrives.
        if (actor.inv) w.swapPending = true;
        else { w.mag = actor.reserve; delete w.layers; }
        w.triggerHeld = held(cmd, BTN.FIRE);
        return 0;
      }
      const room = capacityOf(w) - w.mag;
      const n = Math.min(def.shellTime ? 1 : room, room, actor.reserve ?? room);
      pushRounds(w,w.ammoId,n);
      // The server takes these out of your pockets. See server/raid.js.
      w.loaded = (w.loaded || 0) + n;
      if (actor.reserve !== null) actor.reserve -= n;
      // Shell-fed guns keep going one at a time until full, empty-handed, or told to shoot.
      if (def.shellTime && n > 0 && w.mag < capacityOf(w) && actor.reserve !== 0 && !held(cmd, BTN.FIRE)) {
        w.reloading = reloadWork(actor, w);
      }
    }
    w.triggerHeld = held(cmd, BTN.FIRE);
    return 0;
  }
  if (actor.busy) { w.triggerHeld = held(cmd, BTN.FIRE); return 0; }

  const wantsReload = held(cmd, BTN.RELOAD);
  if (wantsReload && w.mag < capacityOf(w) && actor.reserve !== 0) {
    w.reloading = reloadWork(actor, w);
    w.triggerHeld = held(cmd, BTN.FIRE);
    return 0;
  }

  // --- the trigger --------------------------------------------------------------
  const trigger = held(cmd, BTN.FIRE);
  const wasHeld = w.triggerHeld;
  w.triggerHeld = trigger;

  if (!trigger || !actor.alive) return 0;
  // Semi-automatic needs the trigger released between rounds; holding it must not empty
  // the magazine.
  if (w.mode === FIRE_MODE.SEMI && wasHeld) return 0;
  if (w.cooldown > 0 || w.jam > 0) return 0;
  if (w.mag <= 0) return 0;

  // You cannot fire mid-sprint - the gun is not up. This is what makes sprinting a real
  // commitment rather than a free movement upgrade.
  if (actor.sprinting) return 0;

  w.firedAmmo = popRound(w);
  w.cooldown = fireInterval(def);
  w.recoil = Math.min(def.recoilMax, w.recoil + def.recoilPerShot * modEffects(w, itemDef).recoil * (actor.health ? kickOf(actor.health) : 1));
  w.sinceShot = 0;
  w.justFired = true;
  return 1;
}

/**
 * The half-angle of the cone this shot could go into, in radians.
 *
 * Everything that should make you less accurate lives here and nowhere else: movement,
 * stance, hip-firing, accumulated recoil, a wrecked gun, and a wounded arm. Keeping them in
 * one function is what makes it possible to answer "why did that miss".
 */
export function spreadOf(actor, cmd, ammoId = actor.weapon?.ammoId) {
  const w = actor.weapon;
  if (!w) return 0;
  const def = weapon(w.id);

  let spread = def.spread * 100 / (AMMO[ammoId]?.accuracy || 100);

  // Hip fire. Aiming down sights is slower but much tighter.
  const fx = modEffects(w, itemDef);
  spread *= fx.spread;
  if (held(cmd, BTN.ADS)) spread *= fx.ads;
  else spread += def.hipSpread * fx.hip;

  // Movement, scaled by how fast you are actually going rather than by which key is down.
  const speed = Math.hypot(actor.vx, actor.vy);
  spread += def.moveSpread * fx.moving * (speed / MOVE.SPEED_SPRINT);

  // Stance steadies the weapon.
  if (actor.stance === STANCE.CROUCH) spread *= 0.75;
  else if (actor.stance === STANCE.PRONE) spread *= 0.5;

  spread += w.recoil;

  // A worn weapon shoots wider.
  spread /= conditionOf(w);

  // And a wounded arm cannot hold it still.
  if (actor.health && !(actor.pain > 0)) spread += swayOf(actor.health);
  if (actor.winded) spread += 0.02;
  if (hungry(actor)) spread += NEEDS.WEAK_SWAY;

  return spread;
}

/** Where the muzzle is: forward of the body, so a round does not spawn inside the shooter. */
export function muzzleOf(actor) {
  const d = 0.45;
  return [actor.x + Math.cos(actor.aim) * d, actor.y + Math.sin(actor.aim) * d];
}

/**
 * Whether an actor is currently allowed to sprint, given its injuries.
 *
 * Lives here rather than in movement.js because movement.js must stay knowing nothing about
 * health - it is the one function the client predicts bit-for-bit, and threading an
 * optional health object through it invites a divergence.
 */
export function sprintAllowed(actor) {
  return !actor.health || canSprint(actor.health);
}
