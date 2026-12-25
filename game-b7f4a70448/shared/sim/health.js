/**
 * Health: seven pools, not one bar.
 *
 * "How much health have you got" is the wrong question in this game. The question is which
 * parts of you still work, because that is what changes how the next thirty seconds go: a
 * blacked leg means you cannot run away, a blacked arm means you cannot hold the sight
 * still, and a heavy bleed means you have about forty seconds to deal with it or the fight
 * stops mattering.
 *
 * TWO RULES DO MOST OF THE WORK HERE:
 *
 *   1. Head or thorax at zero is death. Everything else BLACKS OUT: it stops taking damage
 *      directly, never heals in-raid, and applies a permanent penalty until you extract.
 *   2. Damage to a blacked limb is not wasted - HEALTH.BLACKOUT_SPILL of it carries into
 *      the thorax. This is what stops "shoot the legs off and then ignore them" being a
 *      dead end, and what makes a fight you have half-lost stay lost.
 *
 * Pure and deterministic. Rolls come from a supplied rng so the server owns the outcome.
 */

import { HEALTH } from '../tuning.js';
import { PART, PARTS } from '../items/armour.js';

export const BLEED = { NONE: 0, LIGHT: 1, HEAVY: 2 };

/** Maximum health of each part. */
export function partMax(part) {
  if (part === PART.HEAD) return HEALTH.HEAD;
  if (part === PART.THORAX) return HEALTH.THORAX;
  if (part === PART.STOMACH) return HEALTH.STOMACH;
  if (part === PART.LEFT_ARM || part === PART.RIGHT_ARM) return HEALTH.ARM;
  return HEALTH.LEG;
}

/** A part that kills you outright when it reaches zero, rather than blacking out. */
export function isVital(part) {
  return part === PART.HEAD || part === PART.THORAX;
}

export function makeHealth() {
  const parts = {};
  for (const p of PARTS) {
    parts[p] = {
      hp: partMax(p),
      max: partMax(p),
      blacked: false,
      bleed: BLEED.NONE,
      fractured: false,
    };
  }
  return {
    parts,
    alive: true,
    /** What killed them, for the after-action report and for the kill feed. */
    causeOfDeath: null,
    killedBy: null,
  };
}

export function totalHp(h) {
  let t = 0;
  for (const p of PARTS) t += Math.max(0, h.parts[p].hp);
  return t;
}

export function maxHp() {
  let t = 0;
  for (const p of PARTS) t += partMax(p);
  return t;
}

/**
 * Apply damage to one part. Returns a record of what actually happened, which the server
 * turns into the events the client draws and the after-action report reads.
 *
 * `opts.blunt` marks damage that came through armour rather than into flesh: it cannot
 * open a bleed, because blunt trauma does not make you bleed out.
 */
export function damagePart(h, part, amount, rng, opts = {}) {
  const result = {
    part, dealt: 0, spilled: 0, blacked: false, killed: false,
    bleed: BLEED.NONE, fractured: false,
  };
  if (!h.alive || amount <= 0) return result;

  const p = h.parts[part];

  // A blacked limb takes no more damage itself - but the hit still costs you, through the
  // thorax. Without this, blacking a limb would make it a free shield.
  if (p.blacked) {
    const spill = amount * HEALTH.BLACKOUT_SPILL;
    result.spilled = spill;
    const through = damagePart(h, PART.THORAX, spill, rng, { ...opts, spilled: true });
    result.killed = through.killed;
    return result;
  }

  const before = p.hp;
  p.hp = Math.max(0, p.hp - amount);
  result.dealt = before - p.hp;

  // Bleeds scale with how big the hit was relative to the part. A graze does not open an
  // artery; losing a third of a limb in one round very well might.
  if (!opts.blunt && result.dealt > 0) {
    const severity = result.dealt / p.max;
    if (p.bleed < BLEED.HEAVY && rng.chance(HEALTH.HEAVY_BLEED_CHANCE * severity * 2)) {
      p.bleed = BLEED.HEAVY;
      result.bleed = BLEED.HEAVY;
    } else if (p.bleed === BLEED.NONE && rng.chance(HEALTH.LIGHT_BLEED_CHANCE * severity * 2)) {
      p.bleed = BLEED.LIGHT;
      result.bleed = BLEED.LIGHT;
    }

    if (!isVital(part) && !p.fractured && rng.chance(HEALTH.FRACTURE_CHANCE * severity * 2)) {
      p.fractured = true;
      result.fractured = true;
    }
  }

  if (p.hp <= 0) {
    if (isVital(part)) {
      h.alive = false;
      h.causeOfDeath = part;
      result.killed = true;
    } else {
      p.blacked = true;
      result.blacked = true;
      // A limb does not usually black out cleanly.
      if (!p.fractured && rng.chance(HEALTH.FRACTURE_ON_BLACKOUT)) {
        p.fractured = true;
        result.fractured = true;
      }
    }
  }

  return result;
}

/**
 * Advance bleeds. Called once per tick per living actor.
 *
 * Bleeds on a blacked limb keep draining, into the thorax - which is the mechanic that
 * turns "I will patch it after this fight" into a decision with a clock on it.
 */
export function tickHealth(h, dt, rng) {
  if (!h.alive) return null;
  let drained = 0;

  for (const part of PARTS) {
    const p = h.parts[part];
    if (p.bleed === BLEED.NONE) continue;

    const dps = p.bleed === BLEED.HEAVY ? HEALTH.HEAVY_BLEED_DPS : HEALTH.LIGHT_BLEED_DPS;
    const amount = dps * dt;
    drained += amount;

    if (p.blacked) {
      damagePart(h, PART.THORAX, amount * HEALTH.BLACKOUT_SPILL, rng, { blunt: true, bleeding: true });
    } else {
      // Bleed damage cannot itself open a new bleed, or bleeds would compound forever.
      const before = p.hp;
      p.hp = Math.max(0, p.hp - amount);
      if (p.hp <= 0 && before > 0) {
        if (isVital(part)) { h.alive = false; h.causeOfDeath = part; }
        else p.blacked = true;
      }
    }
    if (!h.alive) break;
  }

  return drained > 0 ? { drained } : null;
}

/** Slow healing everywhere that still works. Stimulants only. */
export function regenerate(h, amount) {
  if (!h.alive) return;
  for (const part of PARTS) {
    const p = h.parts[part];
    if (!p.blacked) p.hp = Math.min(p.max, p.hp + amount);
  }
}

// ---------------------------------------------------------------------------
// What injuries do to you
// ---------------------------------------------------------------------------

/** Movement speed multiplier from leg injuries. */
export function mobilityOf(h) {
  const l = h.parts[PART.LEFT_LEG];
  const r = h.parts[PART.RIGHT_LEG];

  if (l.blacked && r.blacked) return HEALTH.BOTH_LEGS_BLACKED;
  if (l.blacked || r.blacked) return HEALTH.ONE_LEG_BLACKED;
  if (l.fractured || r.fractured) return HEALTH.FRACTURED_LEG;
  return 1;
}

/** True when this actor should not be able to sprint at all. */
export function canSprint(h) {
  const l = h.parts[PART.LEFT_LEG];
  const r = h.parts[PART.RIGHT_LEG];
  return !(l.blacked || r.blacked || l.fractured || r.fractured);
}

/** Extra aim sway in radians from arm injuries. */
export function swayOf(h) {
  let sway = 0;
  for (const part of [PART.LEFT_ARM, PART.RIGHT_ARM]) {
    const p = h.parts[part];
    if (p.blacked) sway += HEALTH.ARM_BLACKED_SWAY;
    else if (p.fractured) sway += HEALTH.ARM_FRACTURED_SWAY;
  }
  return sway;
}

/** Anything currently wrong that a medical item could fix. For the HUD and for M4 meds. */
export function injuries(h) {
  const out = [];
  for (const part of PARTS) {
    const p = h.parts[part];
    if (p.bleed === BLEED.HEAVY) out.push({ part, kind: 'heavy-bleed' });
    else if (p.bleed === BLEED.LIGHT) out.push({ part, kind: 'light-bleed' });
    if (p.fractured) out.push({ part, kind: 'fracture' });
    if (p.blacked) out.push({ part, kind: 'blacked' });
    else if (p.hp < p.max) out.push({ part, kind: 'wounded' });
  }
  return out;
}
