/**
 * EVERY tuneable number in KESTREL LINE lives here.
 *
 * No magic numbers anywhere else in the codebase. If a value could ever want changing
 * for feel, balance or performance, it belongs in this file with a comment saying what
 * moving it does. This is the same rule GRIDIRON BLITZ runs on and it is what makes a
 * balance pass possible without archaeology.
 *
 * World units are METRES and SECONDS. One grid tile is one metre.
 */

/** The fixed simulation step. Server truth and client prediction BOTH run at this rate. */
export const SIM = {
  /** Ticks per second. 30 is enough for a top-down shooter and halves bandwidth vs 60. */
  HZ: 30,
  /** Seconds per tick. Derived, but referenced constantly. */
  DT: 1 / 30,
  /** Hard cap on how many ticks one server frame may catch up, so a stalled process
   *  cannot spiral into a thousand-tick freeze when the event loop comes back. */
  MAX_CATCHUP_TICKS: 5,
};

/** Actor bodies - players, scavengers, contractors all use these. */
export const BODY = {
  /** Collision radius in metres. Doorways are authored against this. */
  RADIUS: 0.35,
  /** How far the head is offset toward the aim direction, for the M2 vision origin. */
  EYE_FORWARD: 0.15,
};

/** Ground movement. Acceleration model, not instant velocity - momentum is felt. */
export const MOVE = {
  /** Top speed by stance, metres/second. */
  SPEED_SPRINT: 5.2,
  SPEED_WALK: 2.6,
  SPEED_SLOW: 1.4,
  SPEED_CROUCH: 1.3,
  SPEED_PRONE: 0.6,

  /** Metres/second^2 toward the desired velocity. Higher = twitchier, less weight. */
  ACCEL: 26,
  /** Metres/second^2 bleeding off speed when there is no input. */
  FRICTION: 30,

  /** Moving backward or sideways is slower than forward - this is what makes
   *  committing to a push a real decision rather than free repositioning. */
  BACKPEDAL_FACTOR: 0.62,
  STRAFE_FACTOR: 0.82,

  /** Sprinting is only allowed within this many radians of your movement direction,
   *  which is what stops sprint being a free strafe. */
  SPRINT_AIM_CONE: 0.9,

  /** Seconds to change stance. You are committed while it runs. */
  STANCE_TIME: 0.25,

  /**
   * Seconds a stair is inert after you use one.
   *
   * You arrive on the far floor standing on the matching stair tile, so without a cooldown
   * a held USE key would bounce you between two storeys thirty times a second.
   */
  STAIR_COOLDOWN: 0.55,

  /** Aiming down sights caps your speed: precision costs you mobility. */
  SPEED_ADS: 1.7,

  /** Seconds of sprint in a full breath, unladen, and seconds to get it all back. */
  SPRINT_SECONDS: 16,
  RECOVER_SECONDS: 11,
  /** Running dry leaves you winded: no sprint until you are back to this much breath. */
  WINDED_UNTIL: 0.3,
  /** Kilograms you can carry for free, and what each one past that adds to the drain. */
  FREE_KG: 12,
  DRAIN_PER_KG: 0.045,

  /** Speed below which an actor is treated as stationary (footstep + M2 sound gating). */
  STILL_EPSILON: 0.05,
};

/**
 * Recoil recovery.
 *
 * Recoil settles only after the trigger has been quiet for this long. That delay is not a
 * detail - without it, linear decay cannot be both slow enough to let a burst bloom and
 * fast enough to recover between bursts, and the decay simply outruns the accumulation.
 * The first version of this had a carbine gaining 0.20 rad/s of bloom while shedding
 * 0.50 rad/s, so automatic fire never widened at all and spraying was free.
 *
 * With the delay, a burst accumulates monotonically to the weapon's ceiling and then
 * recovers in a few tenths of a second once you stop - which is the behaviour that makes
 * short controlled bursts better than holding the trigger down.
 */
export const RECOIL = {
  /** Seconds of no firing before the weapon starts to settle. */
  RECOVER_DELAY: 0.14,
};

/** Circle-vs-tile collision resolution. */
export const COLLIDE = {
  /** Extra gap left between body and wall so floating point cannot wedge an actor. */
  SKIN: 0.001,
  /** Resolution passes per tick. Two lets a body settle cleanly into a corner. */
  PASSES: 2,
  /** Below this penetration depth a contact is ignored, to stop jitter on flat walls. */
  EPSILON: 1e-6,
};

/** Grid raycasting - used by vision (M2) and ballistics (M3). */
export const RAY = {
  /** Longest ray anything will trace, metres. Bigger than any map dimension. */
  MAX_DIST: 512,
  /** Guard on the DDA loop so a degenerate ray can never hang the tick. */
  MAX_STEPS: 4096,
};

/**
 * What an actor can perceive.
 *
 * Two channels, deliberately different in kind. The CONE is sight: you see where you are
 * looking. The AWARENESS radius is presence: you know someone is at arm's length behind
 * you, because a pure cone makes being flanked silent and unreconstructable, and a player
 * must always be able to work out what killed them.
 */
export const VISION = {
  /** Half-angle of the sight cone, radians. 0.87 is a ~100 degree total field. */
  CONE_HALF_ANGLE: 0.87,
  /** How far you can see down the cone, metres. Longer than any sight line on the map. */
  CONE_RANGE: 46,
  /** All-round presence radius, metres. Still blocked by walls - it is not a wallhack. */
  AWARENESS_RADIUS: 4.5,

  /**
   * How far you can pick somebody out on another storey, as a fraction of normal range.
   *
   * Much shorter, because you are seeing them through a hole at an angle rather than
   * across an open floor. It also keeps the cost down: a cross-floor query is two
   * raycasts plus a scan for portals, and this rejects most pairs before any of that.
   */
  FLOOR_RANGE_FACTOR: 0.55,

  /** Prone bodies are harder to pick out: their effective range is scaled by this. */
  PRONE_RANGE_FACTOR: 0.55,
  CROUCH_RANGE_FACTOR: 0.82,

  /**
   * Rays used to build the drawn visibility polygon. This is a RENDERING number only -
   * whether you can actually see someone is decided per-body by vision.js on the server,
   * never by this polygon. Raising it costs frame time and buys smoother fog edges.
   */
  CONE_RAYS: 132,
  AWARENESS_RAYS: 48,
};

/**
 * Sound. The other half of "information is the scarce resource".
 *
 * Loudness is expressed as a radius in metres - the distance at which the sound is just
 * audible in the open. Walls attenuate it, so the same footstep carries much further down
 * a corridor than through a building.
 */
export const SOUND = {
  /** Metres of travel between footsteps, by stance. */
  STRIDE_PRONE: 1.1,
  STRIDE_CROUCH: 1.4,
  STRIDE_STAND: 1.75,

  /** Footstep loudness radius, metres. */
  LOUD_PRONE: 4,
  LOUD_CROUCH: 8,
  LOUD_SLOW: 7,
  LOUD_WALK: 15,
  LOUD_SPRINT: 26,

  /**
   * Fraction of loudness that survives each METRE of solid material on the path.
   *
   * Per metre, NOT per tile. Tiles are the wrong unit: a ray crossing one wall at a
   * shallow angle clips several tiles of that same wall, and charging it once per tile
   * silenced people standing a few metres away through a single sheet of metal. See the
   * long note in shared/sim/sound.js.
   *
   * At 0.55, one ordinary one-metre wall roughly halves how far a sound carries: a 26m
   * sprint is heard 14m away through one wall, 8m through two.
   */
  WALL_ATTENUATION: 0.55,

  /**
   * Metres of solid material after which a sound is written off as inaudible, so the
   * traversal can stop early. At 0.55/m this is an attenuation of ~0.008 - a sprint would
   * carry 20cm.
   */
  MAX_SOLID_METRES: 8,

  /**
   * How far a heard sound can be misplaced, metres, at the very edge of audibility.
   *
   * This is a gameplay feature AND an anti-cheat. Hearing gives you a direction and a
   * rough distance, never a map pin - and because the fuzzing happens on the SERVER, a
   * modified client cannot recover the true position it was never sent.
   */
  MAX_FUZZ: 5.5,

  /**
   * How far a gunshot carries in the open, by calibre, in metres.
   *
   * Note the scale against footsteps: a rifle shot is heard six times further than a
   * sprint. Firing is the loudest decision in the game, and the map is small enough that
   * one unsuppressed burst tells most of it where you are.
   */
  GUNSHOT_LOUDNESS: {
    '9mm': 95,
    '5.45': 150,
    '7.62': 175,
    '12g': 160,
    default: 130,
  },

  /** How far the crack of a round striking a wall carries. */
  IMPACT_LOUDNESS: 22,
  /** Reloading, searching and healing are all audible at conversational distance. */
  HANDLING_LOUDNESS: 9,
  VOICE_LOUDNESS: 24,
  /** A round passing this close to your head is heard as a crack, whoever fired it. */
  CRACK_RADIUS: 2.4,
  /** How much louder or quieter footsteps are on each surface. */
  SURFACE: { snow: 1.12, road: 1.0, wood: 1.05, tile: 1.0, metal: 1.3, rock: 1.0 },

  /**
   * What a floor costs a sound, expressed in metres of ordinary material.
   *
   * Deliberately in the SAME unit as horizontal attenuation, so there is one attenuation
   * model rather than two that can disagree. At 0.55/m, two metres-equivalent means a
   * rifle shot one storey up carries about a third as far - loud enough that you know
   * somebody is upstairs, quiet enough that you cannot place them.
   *
   * A hole in the deck costs nothing at all, which is why an open stairwell carries a
   * firefight through a whole building and a sealed ceiling does not.
   */
  FLOOR_METRES: 2.0,

  /** Seconds a sound marker stays on screen, and how many are kept per client. */
  MARKER_LIFETIME: 2.2,
  MARKER_MAX: 24,
};

/** Hands-busy actions: searching, healing. Slow, loud enough to matter, interruptible. */
export const ACTION = {
  /** Movement multiplier while your hands are busy. */
  MOBILITY: 0.5,
  /** Metres you can reach to loot. */
  REACH: 1.9,
  /** Seconds to bring a different weapon up. */
  SWITCH_TIME: 0.55,
  /** Seconds a stoppage takes to clear. */
  JAM_TIME: 1.3,
  /** Health per second everywhere, on a stimulant. */
  STIM_REGEN: 0.6,
  /** Fraction of its original maximum a limb keeps after surgery. */
  SURGERY_MAX: 0.6,
};

/**
 * Ballistics. Projectiles are stepped, never hitscan.
 *
 * A round crosses this map in about a tenth of a second, so at 30Hz it covers 30 metres in
 * one tick - far more than a tile. Every tick therefore ray-marches the whole segment
 * rather than teleporting the bullet, which is what makes shooting through a plywood wall
 * at someone you cannot see work at all.
 */
export const BALLISTICS = {
  /** Metres a round may travel before it is given up on. Longer than any sight line. */
  MAX_RANGE: 220,
  /** Ticks a projectile may live, as a backstop against a round that never resolves. */
  MAX_LIFE_TICKS: 90,

  /**
   * Air drag, as the fraction of velocity kept per metre travelled. Applied as a power, so
   * it is smooth and framerate-independent. 0.9985 costs a rifle round about a quarter of
   * its speed over a hundred metres.
   */
  DRAG_PER_METRE: 0.9985,

  /**
   * Damage and penetration both scale with how much velocity the round has left, relative
   * to the muzzle. Linear rather than energy-squared: squared falloff makes anything past
   * fifty metres feel like throwing gravel.
   */
  MIN_VELOCITY_FACTOR: 0.35,

  /**
   * A round that has lost this fraction of its speed is spent and stops. Without it,
   * near-stationary rounds crawl across the map for their whole life doing nothing.
   */
  SPENT_VELOCITY: 0.18,

  /**
   * Speed kept after passing through material, as a floor. Losing penetration costs
   * velocity proportionally, but a round that just barely makes it through should still be
   * dangerous on the far side - that is the entire point of shooting through cover.
   */
  MIN_SPEED_AFTER_WALL: 0.15,

  /** Ricochet: a hard surface struck at a shallower angle than this can deflect. */
  RICOCHET_MAX_ANGLE: 0.42,
  /** Chance of deflecting rather than stopping, at the shallowest angles. */
  RICOCHET_CHANCE: 0.45,
  /** Velocity kept through a ricochet. */
  RICOCHET_SPEED_KEEP: 0.55,

  /** Fragmentation multiplies damage but only on unarmoured flesh - see rules/damage.js. */
  FRAG_DAMAGE_BONUS: 0.55,

  /**
   * Lag compensation cap, in ticks. The server rewinds other actors to where the shooter
   * saw them; this bounds how far back, so a player on a terrible connection cannot shoot
   * at a world half a second stale. About a third of a second.
   */
  MAX_REWIND_TICKS: 10,
};

/**
 * Health. Seven pools, because "how much health do you have" is the wrong question - the
 * question is which parts of you still work.
 */
export const HEALTH = {
  HEAD: 35,
  THORAX: 85,
  STOMACH: 70,
  ARM: 60,
  LEG: 65,

  /**
   * Damage to a blacked-out limb does not vanish - this fraction of it carries into the
   * thorax. It is why ignoring a blacked leg still kills you, and why a fight you have
   * already half-lost stays lost.
   */
  BLACKOUT_SPILL: 0.45,

  /** Health per second drained by each bleed type, and how long they last untreated. */
  LIGHT_BLEED_DPS: 0.55,
  HEAVY_BLEED_DPS: 2.4,

  /** Chance of a bleed per hit, scaled by damage dealt relative to the part maximum. */
  LIGHT_BLEED_CHANCE: 0.55,
  HEAVY_BLEED_CHANCE: 0.22,
  /** A blocked round does not open you up; blunt trauma cannot cause a bleed. */

  /** Chance a limb fractures when it takes a big hit, and when it blacks out. */
  FRACTURE_CHANCE: 0.25,
  FRACTURE_ON_BLACKOUT: 0.7,

  /** Movement multipliers for the injuries that should change how you move. */
  ONE_LEG_BLACKED: 0.62,
  BOTH_LEGS_BLACKED: 0.3,
  FRACTURED_LEG: 0.75,

  /** Aim penalty in radians added by a blacked or fractured arm. */
  ARM_BLACKED_SWAY: 0.055,
  ARM_FRACTURED_SWAY: 0.03,
};

/**
 * Armour.
 *
 * Class is the headline number, but durability is what actually decides fights: a class 5
 * plate at a third durability stops noticeably less than a fresh class 4.
 */
export const ARMOUR = {
  /** Penetration-equivalent resistance per class point, at full durability. */
  RESISTANCE_PER_CLASS: 10,

  /**
   * How hard durability loss bites. Resistance scales with sqrt(durability), so the first
   * half of a plate's life costs you little and the last quarter costs you a lot - which
   * makes "do I repair this now" a real question rather than an obvious one.
   */
  DURABILITY_EXPONENT: 0.5,

  /**
   * The soft band around the threshold, in penetration points. Outside it the outcome is
   * certain, which keeps deaths legible; inside it, it is a roll. A purely deterministic
   * model makes every exchange with the same kit identical, and a purely random one makes
   * armour feel like it does nothing.
   */
  UNCERTAINTY_BAND: 12,

  /** Fraction of damage that comes through as blunt trauma when a plate stops a round. */
  BLUNT_FACTOR: 0.18,

  /** Durability lost per point of damage, penetrating versus blocked. */
  WEAR_PENETRATED: 0.22,
  WEAR_BLOCKED: 0.5,

  /** Fraction of damage a penetrating round loses getting through the plate. */
  PENETRATION_DAMAGE_LOSS: 0.35,

  /** Helmets: chance a round deflects off a curved surface instead of connecting. */
  HELMET_RICOCHET_CHANCE: 0.16,
};

/**
 * Which body part a shot finds.
 *
 * A top-down game cannot let you aim at a head the way a first-person one can, so hit
 * location is rolled from a weighted table. This is a design decision with real
 * consequences: it means armour coverage, not player twitch, decides how much of the
 * damage you take, and it makes a chest rig that leaves the stomach open genuinely worse.
 *
 * Weights are [head, thorax, stomach, left arm, right arm, left leg, right leg].
 */
export const HITBOX = {
  STAND:  [7, 33, 15, 10, 10, 12, 13],
  CROUCH: [9, 36, 17, 11, 11, 8, 8],
  // Prone presents a much smaller, mostly head-and-shoulders profile from the front.
  PRONE:  [16, 42, 12, 14, 14, 1, 1],

  /**
   * How much a round that passed through cover is dragged toward the centre of mass.
   * A shot that has already been deflected by a wall is not a precise shot.
   */
  THROUGH_COVER_CENTRE_BIAS: 0.5,
};

/** Networking. */
export const NET = {
  /** Port for HTTP and WebSocket alike - one process serves both. */
  PORT: 7787,
  /** Snapshots per second sent to each client. Below SIM.HZ on purpose: the client
   *  interpolates between them, and this is the single biggest bandwidth lever. */
  SNAPSHOT_HZ: 15,
  /** How many input commands a client may have queued server-side before the server
   *  starts dropping the oldest. This is the jitter buffer AND the speedhack ceiling. */
  INPUT_QUEUE_MAX: 12,
  /** Target queue depth the server drains toward - one tick of slack absorbs jitter
   *  without adding steady latency. */
  INPUT_QUEUE_TARGET: 2,
  /**
   * How many already-sent commands each packet repeats.
   *
   * Costs a few bytes per packet and removes the stutter a single dropped packet used to
   * cause. Three covers two consecutive losses at the snapshot rate, which is well past
   * what a connection worth playing on will do.
   */
  COMMAND_REDUNDANCY: 3,
  /** Client-side ring of unacknowledged inputs kept for replay during reconciliation.
   *  At SIM.HZ this covers 4 seconds, far beyond any survivable ping. */
  INPUT_HISTORY: 120,
  /** Reconciliation only rewinds if the server disagrees by more than this, in metres.
   *  Below it, tiny float divergence is left alone rather than snapping the camera. */
  RECONCILE_EPSILON: 0.008,
  /** Seconds of no traffic before a connection is considered dead. */
  TIMEOUT: 20,
  /** Seconds between server heartbeat pings. */
  PING_INTERVAL: 2,
  /** Milliseconds of extra latency and 0..1 loss the server applies to itself for
   *  testing. Both zero in normal play - see server/net.js simulateConditions(). */
  DEV_LATENCY_MS: 0,
  DEV_JITTER_MS: 0,
  DEV_LOSS: 0,
};

/** Client rendering and camera. */
export const VIEW = {
  /** Pixels per metre at default zoom. */
  PIXELS_PER_METRE: 22,
  /** Remote actors are drawn this far in the past so there is always a pair of
   *  snapshots to interpolate between. Expressed in snapshot intervals. */
  INTERP_DELAY_SNAPSHOTS: 1.6,
  /**
   * How long a remote actor keeps being drawn after the snapshots stop mentioning them.
   *
   * With fog of war, going quiet usually means "stepped behind a wall", not "packet lost".
   * This wants to be just long enough to ride out one dropped snapshot and no longer -
   * every extra tick is a ghost painted where somebody is not.
   */
  REMOTE_HOLD_TICKS: 4,
  /** Camera lerp toward its target, per second. 0 would be rigid, 1 sluggish. */
  CAMERA_SMOOTH: 12,
  /** How far the camera leads the aim cursor, as a fraction of the cursor distance. */
  CAMERA_LOOKAHEAD: 0.28,
  /** Cap on that lead in metres, so a far cursor cannot push the camera off the player. */
  CAMERA_LOOKAHEAD_MAX: 4.5,
};

/** Raid rules. Fleshed out at M5; the timer already runs at M1 so the loop is real. */
export const RAID = {
  /** Seconds a raid lasts before it force-ends. */
  DURATION: 25 * 60,
  /** Seconds after the last client disconnects before an empty raid is torn down. */
  EMPTY_LINGER: 30,
  /** Seconds you must stand in an extraction zone. */
  EXTRACT_SECONDS: 7,
  /** Exits nearer your spawn than this share of the furthest one are closed to you. */
  EXIT_MIN_SHARE: 0.5,
  /** Nobody starts within this many metres of a place players arrive. */
  SPAWN_CLEAR: 27,
  /** For this long after arriving you are hard to notice, unless you fire. */
  ARRIVAL_SECONDS: 12,
  ARRIVAL_NOTICE: 0.15,
  /** How much slower and wilder everybody is about YOU, by the danger of the map (1 to 3). */
  MERCY: [1, 4, 3.2, 2.2],
  /** Leaving sooner than this pays proportionally less experience. */
  FULL_XP_SECONDS: 240,
  /** Seconds your body stays in the raid, defenceless, after you disconnect. */
  RECONNECT_SECONDS: 90,
};
