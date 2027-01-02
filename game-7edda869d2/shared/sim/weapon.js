import {REST_GUN} from '../tuning.js';
import { ACTION } from '../tuning.js';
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

import { mastery } from '../data/training.js';
import { AMMO } from '../items/ammo.js';
import { pushRounds, popRound } from '../items/feed.js';
import { FLOOR, MOVE, RECOIL, NEEDS } from '../tuning.js';
import { BTN, held } from './commands.js';
import { STANCE, shoulderOf } from './actor.js';
import { castRay } from './grid.js';
import { weapon, fireInterval, conditionOf, modEffects, FIRE_MODE } from '../items/weapons.js';
import { itemDef, capacityOf } from '../items/registry.js';
import { idlePart } from './beams.js';
import { swayOf, canSprint, kickOf, reloadOf, triggerOf, drawOf } from './health.js';
import { handsOf, hungry } from './strain.js';

// Store remaining work in stationary seconds. Changing gait only changes
// future progress, including during an individual shotgun shell.
export function reloadFactor(actor) {
  if (actor.sprinting) return 1.5;
  return Math.hypot(actor.vx, actor.vy) > MOVE.STILL_EPSILON ? 1.2 : 1;
}

// The selected gun can be in a bag or another slot during an inventory reload.
// Only a fresh dry trigger pull arms this delay. A last live round,
// holding automatic fire, or looking at an empty magazine does not.
export const rackDelay = gun => gun?.needsRack && !gun.mag ? Number(gun.needsRack) : 0;

function proficiency(actor,gun){
  return (actor.training?.reload || 1)*(1-.005*mastery(actor,gun.id));
}

// Loading is measured in stationary work units. Cycling the action is
// trained separately from access and gait. Split the tick at the boundary.
export function reloadSeconds(left,factor,rack=0){
  return Math.max(0,left-rack)*factor+Math.min(left,rack);
}
export function advanceReload(left,dt,factor,rack=0){
  const seconds=reloadSeconds(left,factor,rack)-dt;
  if(seconds<1e-8)return 0;
  return seconds<=rack ? seconds : rack+(seconds-rack)/factor;
}

export function reloadWork(actor,gun,source=actor.magSource){
  return loadWork(actor,gun,source)+rackDelay(gun);
}

function loadWork(actor, gun, source = actor.magSource) {
  const def = weapon(gun.id);
  const access = def.shellTime ? 1 : source === 'rig' ? .8 : source === 'bag' ? 1.3 : 1;
  return (actor.fallen ? FLOOR.RELOAD : 1) * proficiency(actor,gun) * access * (def.shellTime || def.reloadTime) * (actor.health ? reloadOf(actor.health) : 1) * handsOf(actor);
}

// Fitted hardware matters on both guns. Count every part and the seated
// magazine shell, independent of how many rounds happen to be left.
export function hardwareKg(gun) {
  return [...Object.values(gun.mods || {}),gun.magazine]
    .reduce((kg,part)=>kg+(part ? itemDef(part.id).kg : 0),0);
}

export function switchWork(actor, from, to) {
  const current=weapon(from.id), next=weapon(to.id);
  // Compare against a full reload of the weapon being put away. Fixed-feed
  // actions use a complete cylinder/tube, not one shell. Access, injuries
  // and stress use the same multipliers as an ordinary reload.
  const reload=loadWork(actor,from)*(current.shellTime ? current.magSize : 1);
  const kg=hardwareKg(from)+hardwareKg(to);
  const handling=kg+.12*(current.weight+next.weight);
  // A bounded curve leaves an advantage even with every socket filled.
  // A pistol comes out with the right hand alone, however the left one is. A long gun wants both.
  const h=actor.health, draw=h ? drawOf(h) : 1;
  if (next.sidearm) return reload/(h ? reloadOf(h) : 1)*draw*(.83+.14*handling/(handling+1.6));
  // Always allow more time than a bag reload, including the heaviest drum.
  const sling=Math.max(reload, loadWork(actor,from,'bag')*(current.shellTime ? current.magSize : 1),
    loadWork(actor,to,'pockets')*(next.shellTime ? next.magSize : 1));
  return sling*1.12*draw+.18+.16*handling;
}

export function switchAction(actor,slot,to) {
  const time=switchWork(actor,actor.weapon,to);
  const side=weapon(to.id).sidearm;
  return {kind:'switch',motion:side?'draw':'sling',slot,uid:to.uid,time,left:time,
    factor:reloadFactor(actor),label:(side?'Drawing ':'Unslinging ')+itemDef(to.id).name};
}

// Change the visible weapon only once the old one is down. Both halves
// occupy the hands. Movement scales remaining work, never elapsed work.
export function advanceSwitch(actor,act,dt,draw) {
  act.factor=reloadFactor(actor);
  act.left=Math.max(0,act.left-dt/act.factor);
  if (!act.drawn && act.left<=act.time*.5) {
    act.drawn=true;
    draw(act.slot);
  }
  return act.left===0;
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

  w.justFired = false; w.firedAmmo = null; w.dryFire = false;

  if (w.cooldown > 0) w.cooldown = Math.max(0, w.cooldown - dt);
  // A stoppage holds up everything below, so a reload under way would never end.
  if (w.jam > 0) w.reloading = 0;
  if(w.jam>=9){
    w.burstLeft=0;
    if(!actor.busy&&held(cmd,BTN.RELOAD))w.jam=ACTION.JAM_TIME;
    w.triggerHeld=held(cmd,BTN.FIRE);
    return 0;
  }
  if(w.jam>0){
    w.burstLeft=0;
    w.jam=Math.max(0,w.jam-dt);
    w.triggerHeld=held(cmd,BTN.FIRE);
    return 0;
  }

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

  // What is left of a burst goes by itself, but only straight after the round before it, and not out of a gun that is being seen to.
  if (w.burstLeft > 0 && (w.sinceShot > .3 || w.reloading > 0 || actor.busy || actor.sprinting || w.mag <= 0)) w.burstLeft = 0;

  // --- reloading ---------------------------------------------------------------
  // Told to leave it. What was in the gun stays in it, and a shell already in stays in too.
  if (w.reloading > 0 && held(cmd, BTN.STOP)) {
    w.reloading = 0; w.triggerHeld = held(cmd, BTN.FIRE);
    return 0;
  }
  if (w.reloading > 0) {
    w.reloading = advanceReload(w.reloading,dt,reloadFactor(actor),rackDelay(w));
    if (w.reloading === 0) {
      if (w.magazine !== undefined && actor.reserve !== null) {
        // The server exchanges the actual items after the tick. Prediction
        // only needs the next count until the matching kit update arrives.
        if (actor.inv) w.swapPending = true;
        else { w.mag = actor.reserve; delete w.layers; if(w.mag>0)delete w.needsRack; }
        w.triggerHeld = held(cmd, BTN.FIRE);
        return 0;
      }
      const room = capacityOf(w) - w.mag;
      const n = Math.min(def.shellTime ? 1 : room, room, actor.reserve ?? room);
      pushRounds(w,w.ammoId,n);
      // The server takes these out of your pockets. See server/raid.js.
      w.loaded = (w.loaded || 0) + n;
      if (actor.reserve !== null) actor.reserve -= n;
      // Shell-fed guns keep going one at a time until full, empty-handed, told to shoot, or wanted for something else.
      if (def.shellTime && n > 0 && w.mag < capacityOf(w) && actor.reserve !== 0 && !held(cmd, BTN.FIRE) && !actor.handsWanted) {
        w.reloading = reloadWork(actor, w);
      }
    }
    w.triggerHeld = held(cmd, BTN.FIRE);
    return 0;
  }
  if (actor.busy) { w.triggerHeld = held(cmd, BTN.FIRE); return 0; }

  const going = w.burstLeft > 0, wantsReload = held(cmd, BTN.RELOAD) && !actor.handsWanted && !going;
  if (wantsReload && w.mag < capacityOf(w) && actor.reserve !== 0) {
    w.reloading = reloadWork(actor, w);
    w.triggerHeld = held(cmd, BTN.FIRE);
    return 0;
  }

  // --- the trigger --------------------------------------------------------------
  const trigger = held(cmd, BTN.FIRE);
  const wasHeld = w.triggerHeld;
  w.triggerHeld = trigger;

  if (!trigger && !going || !actor.alive) return 0;
  // Semi-automatic needs the trigger released between rounds; holding it must not empty
  // the magazine.
  if (w.mode !== FIRE_MODE.AUTO && wasHeld && !going) return 0;
  if (w.mag <= 0) {
    if (!wasHeld && !actor.sprinting) {
      w.dryFire=true;
      w.needsRack=proficiency(actor,w);
    }
    return 0;
  }
  if (w.cooldown > 0 || w.jam > 0) return 0;

  // You cannot fire mid-sprint - the gun is not up. This is what makes sprinting a real
  // commitment rather than a free movement upgrade.
  if (actor.sprinting) return 0;

  w.firedAmmo = popRound(w);
  // A gun kicks after the bullet leaves. A settled first shot goes where it is
  // pointed; the next one carries the bloom of those before it.
  w.preKick = w.recoil;
  // One pull for one round is the trigger finger's work, and so is a bolt or a pump. Holding it down is not.
  const finger = (w.mode === FIRE_MODE.AUTO || !actor.health ? 1 : triggerOf(actor.health)) * (actor.fallen ? FLOOR.TRIGGER : 1);
  if (w.mode === FIRE_MODE.BURST) w.burstLeft = Math.max(0, going ? w.burstLeft - 1 : (def.burst || 3) - 1);
  // Inside a burst the gun keeps its own time, and the finger only comes into it again after the last one.
  w.cooldown = w.burstLeft > 0 ? fireInterval(def) : w.mode === FIRE_MODE.BURST ? Math.max(fireInterval(def), def.burstRest || .2) * finger : fireInterval(def) * finger;
  w.recoil = Math.min(def.recoilMax, w.recoil + def.recoilPerShot * (1 - .02 * mastery(actor,w.id)) * modEffects(w, itemDef).recoil * (actor.health ? kickOf(actor.health, !!def.sidearm) : 1));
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
  const fx = modEffects(w, itemDef, (d) => idlePart(actor, d, !!held(cmd, BTN.ADS)));
  spread *= fx.spread * (actor.training?.aim || 1);
  if (held(cmd, BTN.ADS)) spread *= fx.ads;
  else spread += def.hipSpread * fx.hip;

  // Movement, scaled by how fast you are actually going rather than by which key is down.
  const speed = Math.hypot(actor.vx, actor.vy);
  // Good glass steadies more than the barrel: without this a scope was worth two rounds in a hundred.
  // SMG glass still tightens the first shot fully. It steadies less of a long burst.
  const steady = !held(cmd, BTN.ADS) ? 1 : 1 - (1 - fx.ads) * (def.sightControl ?? RECOIL.SIGHTS_STEADY);
  spread += def.moveSpread * fx.moving * steady * (speed / MOVE.SPEED_SPRINT);

  // Stance steadies the weapon.
  if (actor.stance === STANCE.CROUCH) spread *= 0.75;
  else if (actor.stance === STANCE.PRONE) spread *= 0.5;

  spread += (w.justFired ? (w.preKick ?? w.recoil) : w.recoil) * RECOIL.FELT * steady;

  // A worn weapon shoots wider.
  spread /= conditionOf(w);

  // And a wounded arm cannot hold it still.
  if (actor.health && !(actor.pain > 0)) spread += swayOf(actor.health, !!def.sidearm);
  // Flat on their back with one arm. Lying down does not help here.
  if (actor.fallen) spread = spread * (actor.stance === STANCE.PRONE ? 2 : 1) * FLOOR.WIDE + FLOOR.SHAKE;
  if (actor.winded) spread += 0.02;
  if (hungry(actor)) spread += NEEDS.WEAK_SWAY;

  return actor.rested && held(cmd,BTN.ADS) ? spread*REST_GUN.SPREAD : spread;
}

/** Where the muzzle is: forward of the body, so a round does not spawn inside the shooter. */
export function muzzleOf(actor,grid) {
  const p = shoulderOf(actor), dx = Math.cos(actor.aim), dy = Math.sin(actor.aim);
  // A half-completed lean must not start a projectile inside the wall.
  const obstruction = grid && castRay(grid,p.x,p.y,dx,dy,.45);
  const d = obstruction?.hit ? Math.max(0,obstruction.dist-.005) : .45;
  return [p.x + dx*d, p.y + dy*d];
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
