/**
 * Health: eighteen pools, not one bar.
 *
 * "How much health have you got" is the wrong question in this game. The question is which
 * parts of you still work, because that is what changes how the next thirty seconds go. A
 * broken thigh means you cannot run away, a broken hand means the reload you needed takes half
 * as long again, a broken foot means they hear you coming, and an open neck means you have
 * seconds and not minutes.
 *
 * TWO RULES DO MOST OF THE WORK HERE:
 *
 *   1. Head, neck or chest at zero is death. Everything else BLACKS OUT: it stops taking
 *      damage itself, does not heal without surgery, and costs you until you extract.
 *   2. Damage past zero is not wasted. The part's `spill` share of it carries into the chest,
 *      which is what stops "shoot the legs off and then ignore them" being a dead end.
 *
 * Every number is in BODY_PARTS. Pure and deterministic: rolls come from a supplied rng.
 */

import { HEALTH, BODY_PARTS, BODY_SIDES } from '../tuning.js';
import { PART, PARTS, kindOf } from '../items/body.js';

const RULE = Object.fromEntries(PARTS.map((p) => [p, { ...BODY_PARTS[kindOf(p)], ...BODY_SIDES[p] }]));

export const BLEED = { NONE: 0, LIGHT: 1, HEAVY: 2 };

/** Maximum health of each part. */
export function partMax(part) { return RULE[part].hp; }

/** A part that kills you outright when it reaches zero, rather than blacking out. */
export function isVital(part) {
  return part === PART.HEAD || part === PART.NECK || part === PART.THORAX;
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
    /** On the ground with somebody still able to come for you. `mercy` says that this is what happens next time. See server/mates.js. */
    down: false, mercy: false, grace: 0,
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

/** A part you cannot live without has gone. True if that is the end. A head always is. */
function end(h, part) {
  h.causeOfDeath = part;
  if (!h.mercy || h.down || part === PART.HEAD) { h.alive = h.down = false; return true; }
  h.down = true; h.mercy = false; h.grace = HEALTH.GRACE;
  h.parts[part].hp = h.parts[part].max * HEALTH.FALLEN;
  for (const p of PARTS) h.parts[p].bleed = BLEED.NONE;
  return false;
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
  if (!h.alive || amount <= 0 || h.down && h.grace > 0) return result;

  const p = h.parts[part], rule = RULE[part];

  // A blacked limb takes no more damage itself - but the hit still costs you, through the
  // thorax. Without this, blacking a limb would make it a free shield.
  if (p.blacked) {
    const spill = amount * rule.spill;
    result.spilled = spill;
    const through = damagePart(h, PART.THORAX, spill, rng, { ...opts, spilled: true });
    result.killed = through.killed;
    return result;
  }

  const before = p.hp;
  p.hp = Math.max(0, p.hp - amount);
  result.dealt = before - p.hp;

  // Bleeds scale with how big the hit was relative to the part. A graze does not open an
  // artery; losing half a thigh in one round very well might.
  if (!opts.blunt && result.dealt > 0) {
    const wound = Math.min(1, result.dealt / p.max / HEALTH.FULL_WOUND);
    if (p.bleed < BLEED.HEAVY && rng.chance(rule.heavy * wound)) {
      p.bleed = BLEED.HEAVY;
      result.bleed = BLEED.HEAVY;
    } else if (p.bleed === BLEED.NONE && rng.chance(rule.light * wound)) {
      p.bleed = BLEED.LIGHT;
      result.bleed = BLEED.LIGHT;
    }

    if (!p.fractured && rng.chance(rule.fracture * wound)) {
      p.fractured = true;
      result.fractured = true;
    }
  }

  if (p.hp <= 0) {
    if (isVital(part)) {
      result.killed = end(h, part);
    } else {
      p.blacked = true;
      result.blacked = true;
      // A limb does not usually black out cleanly.
      if (rule.fracture && !p.fractured && rng.chance(HEALTH.FRACTURE_ON_BLACKOUT)) {
        p.fractured = true;
        result.fractured = true;
      }
      // What the part could not hold goes on into you.
      const over = (amount - result.dealt) * rule.spill;
      if (over > 0) { result.spilled = over; result.killed = damagePart(h, PART.THORAX, over, rng, { ...opts, blunt: true }).killed; }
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
  if (h.grace > 0) h.grace = Math.max(0, h.grace - dt);
  let drained = 0;

  for (const part of PARTS) {
    const p = h.parts[part];
    if (p.bleed === BLEED.NONE) continue;

    const dps = p.bleed === BLEED.HEAVY ? HEALTH.HEAVY_BLEED_DPS : HEALTH.LIGHT_BLEED_DPS;
    const amount = dps * RULE[part].flow * dt;
    drained += amount;

    if (p.blacked) {
      damagePart(h, PART.THORAX, amount * RULE[part].spill, rng, { blunt: true, bleeding: true });
    } else {
      // Bleed damage cannot itself open a new bleed, or bleeds would compound forever.
      const before = p.hp;
      p.hp = Math.max(0, p.hp - amount);
      if (p.hp <= 0 && before > 0) {
        if (isVital(part)) end(h, part);
        else p.blacked = true;
      }
    }
    if (!h.alive || h.down && h.grace > 0) break;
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

/** What this part is costing its owner of one thing, or `none`. */
function cost(h, part, what, none) {
  const c = RULE[part][what], p = h.parts[part];
  return !c || !p ? none : p.blacked ? c[1] : p.fractured ? c[0] : none;
}
const product = (h, what, oneHand) => { let k = 1; for (const part of PARTS) if (!oneHand || !part.startsWith('left')) k *= cost(h, part, what, 1); return k; };

/** Movement speed multiplier from leg injuries. */
export function mobilityOf(h) { return Math.max(HEALTH.MOBILITY_FLOOR, product(h, 'move')); }

/** False when this actor should not be able to sprint at all. */
export function canSprint(h) {
  return !PARTS.some((part) => RULE[part].run && (h.parts[part].blacked || h.parts[part].fractured));
}

/** Extra aim sway in radians. A second bad arm is worse, but not twice as bad. With a pistol (`oneHand`) the left one does not come into it. */
export function swayOf(h, oneHand = false) {
  const all = [];
  for (const part of PARTS) { const s = oneHand && part.startsWith('left') ? 0 : cost(h, part, 'sway', 0); if (s) all.push(s); }
  if (!all.length) return 0;
  return all.sort((a, b) => b - a).reduce((sum, s, i) => sum + s * HEALTH.STACK ** i, 0);
}

/** Recoil from bad shoulders; reload time from bad hands; time for fiddly work, likewise. */
export const kickOf = (h, oneHand = false) => product(h, 'kick', oneHand);
/** How much longer between single shots, and to get another gun out: both are the right hand's work. */
export const triggerOf = (h) => product(h, 'trigger');
export const drawOf = (h) => product(h, 'draw');
export const reloadOf = (h) => product(h, 'reload');
export const workOf = (h) => product(h, 'work');
/** How much faster you tire with broken ribs or a hole in the gut. */
export const breathOf = (h) => product(h, 'breath');
/** How much further your footsteps carry when you are limping. */
export const limpOf = (h) => product(h, 'loud');

/** What your injuries are doing to you, in words, worst first. For the HUD. */
export function troubles(h, oneHand = false) {
  const out = [];
  if (!canSprint(h)) out.push('Cannot run'); else if (mobilityOf(h) < 1) out.push('Limping');
  if (limpOf(h) > 1) out.push('Loud steps');
  if (swayOf(h, oneHand) > 0.012) out.push('Unsteady aim');
  if (triggerOf(h) > 1) out.push('Slow trigger');
  if (kickOf(h, oneHand) > 1) out.push('Hard recoil');
  if (reloadOf(h) > 1) out.push('Slow reload');
  if (breathOf(h) > 1) out.push('Short of breath');
  return out;
}

/** What one broken or ruined part is costing, in a few words. For the list of injuries: a trigger hand and a bracing hand are not the same thing. */
const FELT = [['run', 'cannot run'], ['move', 'slow'], ['loud', 'loud steps'], ['trigger', 'slow trigger'], ['reload', 'slow reload'], ['sway', 'shaky aim'], ['kick', 'hard recoil'], ['draw', 'slow to draw'], ['breath', 'short of breath']];
export function feltAs(part, q) {
  if (!q.blacked && !q.fractured) return '';
  const r = RULE[part], at = q.blacked ? 1 : 0, says = FELT.filter(([k]) => k === 'run' ? r.run : k === 'sway' ? r.sway?.[at] > 0.01 : r[k] && Math.abs(r[k][at] - 1) >= 0.1).map(([, say]) => say);
  if (says[0] === 'cannot run') says.splice(1, 1);
  return says.slice(0, 3).join(', ') + (part.startsWith('left') && kindOf(part) !== 'hand' && r.sway ? ' (long guns)' : '');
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
