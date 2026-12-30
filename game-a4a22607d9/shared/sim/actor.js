/**
 * An actor is a body in a raid: a player, a scavenger, a contractor. One shape for all
 * three, because the sim must not care which one it is stepping - a contractor bot that
 * moves by different rules to a player is a bot that feels wrong to fight.
 *
 * The AI difference lives entirely in who writes the command (M6/M7): a player's comes
 * off the wire, a bot's comes out of a behaviour tree, and shared/sim/movement.js cannot
 * tell them apart.
 */

import { MOVE, BODY } from '../tuning.js';

/** Stance is an ordered ladder - lower is lower to the ground. */
export const STANCE = { PRONE: 0, CROUCH: 1, STAND: 2 };

export const STANCE_SPEED = [MOVE.SPEED_PRONE, MOVE.SPEED_CROUCH, MOVE.SPEED_WALK];

/** Who an actor answers to. Determines who shoots whom, and who loots whom. */
export const TEAM = {
  /** Human players and the contractor bots that behave like them. Free-for-all. */
  CONTRACTOR: 0,
  /** Locals and deserters. Hostile to contractors, indifferent to each other. */
  SCAVENGER: 1,
};

let nextLocalId = 1;

export function makeActor(opts = {}) {
  return {
    id: opts.id !== undefined ? opts.id : nextLocalId++,
    kind: opts.kind || 'player',        // player | scav | contractor
    team: opts.team !== undefined ? opts.team : TEAM.CONTRACTOR,
    name: opts.name || 'unknown',

    x: opts.x || 0,
    y: opts.y || 0,
    /**
     * Which storey. An integer, never a fraction - floors are discrete, so there is no
     * such thing as being halfway between two of them. See shared/sim/deck.js.
     */
    z: opts.z || 0,
    vx: 0,
    vy: 0,

    /** Facing, radians, absolute world angle. This is where the eyes and muzzle point. */
    aim: opts.aim || 0,
    peek: 0, // signed metres to the right of the feet

    stance: STANCE.STAND,
    /** Stance being moved toward, and 0..1 progress. Movement is penalised mid-change. */
    stanceTo: STANCE.STAND,
    stanceT: 1,

    /** True while sprinting, recomputed every tick. Read by M2 sound and M3 sway. */
    sprinting: false,
    /** The same for a jog: sprint held, facing some other way than you go. */
    jogging: false,

    /**
     * Metres travelled since the last footstep. Owned by stepWorld, not stepActor:
     * footsteps are a world event, and the client's prediction replays stepActor without
     * ever emitting one, so this must not live in the captured prediction state.
     */
    stepDist: 0,

    alive: true,

    /**
     * Health pools, armour, and the gun in their hands. Null on a bare actor so the
     * movement tests can build one without dragging the whole item system in.
     */
    health: opts.health || null,
    loadout: opts.loadout || null,
    weapon: opts.weapon || null,

    /**
     * INJURY EFFECTS, FLATTENED ONTO THE ACTOR.
     *
     * mobility is a speed multiplier and noSprint a hard gate, both derived from the leg
     * pools by shared/sim/health.js. They live here as plain numbers, and ride on the wire,
     * for one reason: movement.js is the function the client predicts bit-for-bit, and it
     * must not import health. Threading an optional health object through the one piece of
     * code that has to agree exactly between two machines is how a desync starts.
     */
    mobility: 1,
    noSprint: false,

    /**
     * Breath. Spent and recovered inside stepActor, so both sides agree on the tick you run
     * out. `burden` scales the drain (weight carried; 0 on a stimulant) and is set by the
     * server, which is the side that knows what is in your bag.
     */
    stamina: 1,
    winded: false,
    burden: 1,

    /** Rounds carried that fit the gun in hand. null means unlimited: bots and tests. */
    reserve: null, // Next packed mag in rounds, or loose shells for fixed magazines.
    /** Seconds left on each drug. */
    pain: 0,
    stim: 0,
    /** How fast your heart is going, 0 to 1, and the seconds before it starts to settle. Food and water, 0 to 100. */
    pulse: 0,
    calmIn: 0,
    /** How dulled your hearing is, 0 to 1, and the seconds before they start to clear. */
    ears: 0,
    ringIn: 0,
    food: 100,
    water: 100,
    /** True while searching or healing: slow, no sprint, no shooting. */
    busy: false,
    /** True while putting a ruined limb back together: you cannot move at all. The page only sees `mobility` 0. */
    pinned: false,
    /** Weight of the bag on your back, as a speed penalty. */
    bagBulk: 0,

    /** Seconds until a stair will work again. See MOVE.STAIR_COOLDOWN. */
    stairCooldown: 0,
    // Signed height above the current collision deck, in metres.
    stairHeight: 0,

    /** Highest command sequence this actor has consumed. Echoed back for reconciliation. */
    lastSeq: 0,
  };
}

/** Copy the fields the sim owns. Used by prediction to snapshot and rewind. */
export function captureActor(a) {
  return {
    x: a.x, y: a.y, z: a.z, vx: a.vx, vy: a.vy, aim: a.aim,
    stance: a.stance, stanceTo: a.stanceTo, stanceT: a.stanceT,
    peek: a.peek, sprinting: a.sprinting, lastSeq: a.lastSeq,
    mobility: a.mobility, noSprint: a.noSprint,
    stairCooldown: a.stairCooldown, stairHeight: a.stairHeight,
    stamina: a.stamina, winded: a.winded, burden: a.burden,
  };
}

export function restoreActor(a, s) {
  a.x = s.x; a.y = s.y; a.vx = s.vx; a.vy = s.vy; a.aim = s.aim;
  if (s.z !== undefined) a.z = s.z;
  if (s.stairHeight !== undefined) a.stairHeight = s.stairHeight;
  if (s.stairCooldown !== undefined) a.stairCooldown = s.stairCooldown;
  a.stance = s.stance; a.stanceTo = s.stanceTo; a.stanceT = s.stanceT;
  a.peek = s.peek || 0;
  a.sprinting = s.sprinting; a.lastSeq = s.lastSeq;
  if (s.mobility !== undefined) a.mobility = s.mobility;
  if (s.noSprint !== undefined) a.noSprint = s.noSprint;
  if (s.stamina !== undefined) { a.stamina = s.stamina; a.winded = s.winded; a.burden = s.burden; }
  return a;
}

// The head and firing shoulder move together. The feet stay on the
// movement grid. Keep the common, upright case allocation-free.
export function shoulderOf(a) {
  if (!a.peek) return a;
  return {x:a.x-Math.sin(a.aim)*a.peek, y:a.y+Math.cos(a.aim)*a.peek, z:a.z};
}

export function aimFromShoulder(a,x,y) {
  const p=shoulderOf(a);
  return Math.hypot(x-p.x,y-p.y)>.15 ? Math.atan2(y-p.y,x-p.x) : a.aim;
}

/** Where the eyes are: slightly forward of centre, so you cannot see through your own body. */
export function eyeOf(a) {
  const p = shoulderOf(a);
  return [
    p.x + Math.cos(a.aim) * BODY.EYE_FORWARD,
    p.y + Math.sin(a.aim) * BODY.EYE_FORWARD,
  ];
}
