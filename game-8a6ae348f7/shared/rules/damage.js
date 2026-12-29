/**
 * What happens when a round meets a body.
 *
 * This file is the single place where ammunition, armour and health meet. Everything about
 * how a fight resolves is decided in `resolveHit()` and nowhere else - so the balance
 * conversation has one address, and so nothing can quietly apply damage by a different
 * route.
 *
 * THE ARMOUR MODEL
 *
 * A plate is converted into a RESISTANCE in the same units as a round's penetration. Then:
 *
 *   pen well above resistance   -> penetrates, certainly
 *   pen well below resistance   -> blocked, certainly
 *   pen near resistance         -> a roll, inside ARMOUR.UNCERTAINTY_BAND
 *
 * The certain regions exist so deaths stay legible: bring armour-piercing rounds against a
 * class 3 rig and you will get through, every time, and you can learn that. The band in the
 * middle exists so that evenly-matched exchanges are not decided identically every time.
 *
 * Resistance falls with the SQUARE ROOT of durability, so the first half of a plate's life
 * costs little and the last quarter costs a lot. That shape is deliberate: it makes "do I
 * repair this now" a real question rather than an obvious one.
 */

import { ARMOUR, BALLISTICS, HITBOX, BODY_PARTS } from '../tuning.js';
import { ammo } from '../items/ammo.js';
import { armourItem, protectorOf } from '../items/armour.js';
import { PART, PARTS, kindOf } from '../items/body.js';
import { damagePart } from '../sim/health.js';

/** Penetration-equivalent resistance of a worn plate, accounting for wear. */
export function resistanceOf(worn) {
  if (!worn || !(worn.maxDurability>0)) return 0;
  const def = armourItem(worn.id);
  const frac = Math.max(0, Math.min(1, worn.durability / worn.maxDurability));
  return def.class * ARMOUR.RESISTANCE_PER_CLASS
    * Math.pow(frac, ARMOUR.DURABILITY_EXPONENT);
}

/**
 * Does this round get through this plate? Returns { penetrated, certainty }.
 *
 * `certainty` is for the after-action report - it says whether the outcome was a foregone
 * conclusion or a coin flip, which is exactly the thing a player wants to know when they
 * are deciding what to buy next.
 */
export function penetrates(pen, resistance, rng) {
  const margin = pen - resistance;
  if (margin >= ARMOUR.UNCERTAINTY_BAND) return { penetrated: true, certainty: 'certain' };
  if (margin <= -ARMOUR.UNCERTAINTY_BAND) return { penetrated: false, certainty: 'certain' };

  // Linear through the band: dead level is a coin flip.
  const chance = 0.5 + (margin / ARMOUR.UNCERTAINTY_BAND) * 0.5;
  return { penetrated: rng.chance(chance), certainty: 'marginal' };
}

/** The hit-location weights for a stance, in PARTS order. */
export const weightsFor = (stance) => PARTS.map((p) => BODY_PARTS[kindOf(p)].hit[stance]);

/**
 * Which body part a round finds.
 *
 * Rolled from a stance-weighted table rather than derived from where the crosshair was,
 * because a top-down view cannot express aiming at a head. The consequence is deliberate:
 * armour COVERAGE decides how much damage you take, rather than the shooter's twitch. It
 * is what makes a rig that leaves the stomach open genuinely worse than one that does not.
 *
 * A round that has already been through cover is dragged toward the centre of mass - it is
 * no longer a precise shot, and the extra thorax hits are what make shooting through a wall
 * a blunt instrument rather than a better version of shooting round it.
 *
 * `spares` are parts this round may not find: see RAID.WARNING_SPARES.
 */
export function rollHitPart(stance, rng, throughCover = false, spares = null) {
  const base = weightsFor(stance);
  const pairs = [];
  for (let i = 0; i < PARTS.length; i++) {
    if (spares && spares.includes(PARTS[i])) continue;
    let w = base[i];
    if (throughCover) {
      const centre = PARTS[i] === PART.THORAX || PARTS[i] === PART.STOMACH;
      w = centre
        ? w * (1 + HITBOX.THROUGH_COVER_CENTRE_BIAS * 2)
        : w * (1 - HITBOX.THROUGH_COVER_CENTRE_BIAS);
    }
    pairs.push([PARTS[i], Math.max(0.0001, w)]);
  }
  return rng.weighted(pairs);
}

/**
 * Resolve one projectile striking one actor.
 *
 * Returns a full record of what happened - part, armour, penetration, damage, effects - so
 * the server can send the victim a legible account and the shooter useful feedback. Pillar
 * 3 says every death must have a legible cause; that is only possible if the moment of
 * damage records why.
 */
export function resolveHit(target, projectile, rng) {
  const round = ammo(projectile.ammoId);
  const h = target.health;

  // Damage and penetration both fall off with the velocity the round has left.
  const velocityFactor = Math.max(
    BALLISTICS.MIN_VELOCITY_FACTOR,
    projectile.speed / (round.velocity * (projectile.velocityFactor || 1)),
  );

  const part = rollHitPart(target.stance, rng, projectile.throughCover, projectile.spares);
  let cover = protectorOf(target.loadout, part);
  // The existing head health pool stays intact. Only a frontal head hit
  // on a new helmet can land in an exposed face or jaw opening.
  let zone=part;
  if (part===PART.HEAD && cover) {
    const shield=armourItem(cover.id).face, aim=target.aim || 0;
    if(shield && projectile.dx*Math.cos(aim)+projectile.dy*Math.sin(aim)<-.5){
      const location=rng.next();
      if(location<.12) zone='jaw';
      else if(location<.36) zone='face';
      if(zone==='jaw' && shield!=='mask' || zone==='face' && shield==='open') cover=null;
    }
  }
  const worn = cover?.durability>0 && cover.maxDurability>0 ? cover : null;

  let damage = round.damage * velocityFactor;
  const pen = projectile.pen * velocityFactor;

  const record = {
    targetId: target.id,
    shooterId: projectile.ownerId,
    ammoId: projectile.ammoId,
    part,
    zone,
    armourId: worn ? worn.id : null,
    penetrated: true,
    certainty: 'unarmoured',
    blocked: false,
    fragmented: false,
    deflected: false,
    damage: 0,
    killed: false,
    blacked: false,
    bleed: 0,
    fractured: false,
  };

  if (worn) {
    // A helmet is a curved surface: sometimes a round simply skids off it.
    const def = armourItem(worn.id);
    if (def.slot === 'helmet' && rng.chance(ARMOUR.HELMET_RICOCHET_CHANCE * (1 - velocityFactor * 0.5))) {
      record.deflected = true;
      worn.durability = Math.max(0, worn.durability - damage * ARMOUR.WEAR_BLOCKED * 0.5);
      return record;
    }

    const resistance = resistanceOf(worn);
    // Worn or light gear cushions less. A strong round that greatly exceeds
    // the remaining resistance loses little damage even on a covered part.
    const strength = Math.min(1,resistance / (6 * ARMOUR.RESISTANCE_PER_CLASS));
    const match = Math.min(1,resistance / Math.max(1,pen));
    const wear = damage * (1 - .22*strength);
    const verdict = penetrates(pen, resistance, rng);
    record.penetrated = verdict.penetrated;
    record.certainty = verdict.certainty;

    if (verdict.penetrated) {
      const absorbed = .10*Math.sqrt(strength) + .34*match + .10*strength;
      damage *= 1 - Math.min(ARMOUR.PENETRATION_DAMAGE_LOSS, absorbed);
      worn.durability = Math.max(0, worn.durability - wear * ARMOUR.WEAR_PENETRATED);
    } else {
      // Stopped. The energy still arrives, as blunt trauma behind the plate - much less
      // damage, and it cannot open a bleed.
      record.blocked = true;
      worn.durability = Math.max(0, worn.durability - wear * ARMOUR.WEAR_BLOCKED);
      damage *= ARMOUR.BLUNT_FACTOR + .25*(1-strength) + .08*Math.min(1,pen / Math.max(1,resistance));
    }
  }

  // Fragmentation: devastating in flesh, worthless once a plate has already taken the
  // round apart. This is the whole reason expanding and armour-piercing loads are
  // different purchases rather than one being strictly better.
  if (record.penetrated && !record.blocked && !worn && rng.chance(round.frag)) {
    record.fragmented = true;
    damage *= 1 + BALLISTICS.FRAG_DAMAGE_BONUS;
  }

  const applied = damagePart(h, part, damage, rng, { blunt: record.blocked });
  record.damage = applied.dealt + applied.spilled;
  record.killed = applied.killed || !h.alive;
  record.blacked = applied.blacked;
  record.bleed = applied.bleed;
  record.fractured = applied.fractured;

  if (record.killed && !h.killedBy) h.killedBy = projectile.ownerId;

  return record;
}
