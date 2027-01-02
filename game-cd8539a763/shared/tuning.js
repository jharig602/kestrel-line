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
  /** Lateral travel stays inside the footprint. Both sight and hit tests use the same head radius. */
  PEEK: 0.32, HEAD_RADIUS: 0.14,
  /** Probe distance in metres and lateral speed in metres per second. */
  CORNER_RANGE: 1.35, LEAN_SPEED: 2.4,
  /** How far the head is offset toward the aim direction, for the M2 vision origin. */
  EYE_FORWARD: 0.15,
};

/** Ground movement. Acceleration model, not instant velocity - momentum is felt. */
export const MOVE = {
  /** Top speed by stance, metres/second. */
  SPEED_SPRINT: 5.2,
  /** Holding sprint while you face some other way than you go: a jog, sideways or backwards, gun up. */
  SPEED_JOG: 3.9,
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
  BACKPEDAL_FACTOR: 0.75,
  STRAFE_FACTOR: 0.9,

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
  /** Metres from the middle of a stair that you can still take it from. */
  STAIR_REACH: 1.15,

  /** Aiming down sights caps your speed: precision costs you mobility. */
  SPEED_ADS: 2.1,

  /** Seconds of sprint in a full breath, unladen, and seconds to get it all back. */
  SPRINT_SECONDS: 16,
  /** What a jog takes out of you, as a share of a sprint. */
  JOG_BREATH: 0.4,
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
  /** Share of the built-up kick that reaches the next round. The same for you and for them. */
  FELT: 0.75,
  /** How much of what a sight does for the gun's own scatter it also does for kick and for walking, 0 to 1. */
  SIGHTS_STEADY: 0.7,
};

/** Circle-vs-tile collision resolution. */
/**
 * Walls of buildings are drawn, walked into and seen past at their real width, a third of a metre or so. The numbers in materials.js and
 * SOUND were made for walls a metre thick, so each metre of a thin one counts for this many: an outer wall is worth about what it
 * always was to a round and to an ear, and a partition about half.
 */
export const THIN_WALL = 2.2;

/** Places that draw a crowd (shared/world/busy.js): metres round a building that count as it, how far from a start, a way out and a boss, how many to choose from and how far apart. */
/** Pulling people to places (shared/world/draws.js): how often a box at the star place has a prize on top, how often the supply report names a quiet place, and how many times likelier an event is at the star. */
export const DRAW = { PRIZE: 0.3, REPORT: 0.8, EVENT: 3 };
/** Going through furniture (server/furnishings.js): how often there is nothing, how often a second thing, how likely each rarity is, and how many metres further off a bot thinks it is than a box. */
export const FURNITURE = { FULL: { any: 80, resort: 131 }, EMPTY: 0.42, SECOND: 0.3, RARITY: [100, 26, 5], BOT_FAR: 16 };
/** Where people walked, for the raid log (shared/data/trail.js): a place every so many seconds. Fighting within APART metres and LULL seconds is one spot. Older raids keep every fifth place. */
export const TRAIL = { EVERY: 3, LONGEST: 1600, SPOTS: 40, APART: 8, LULL: 20, PEOPLE: 11, THIN: 5 };
export const MEET = { ROUND: 12, START: 45, EXIT: 30, BOSS: 32, PLACES: 5, APART: 24 };
/** The ambush: the marked area, how close to the pack they wait, how many teams come, how long it lasts, and how near a player it may not and how near one it ought to be. */
export const AMBUSH = { AREA: 28, NEAR: 9, TEAMS: 3, LASTS: 240, CLEAR: 35, WITHIN: 130 };

/**
 * Hunted (server/hunters.js): from which level on, how often there are two for one player alone (a squad always gets two), how far off they
 * start, how much better their kit is than the map's guards', seconds between word of you and how many metres out it is, how long they
 * keep at it, the ring on your map, how far off they stop running, and what it is worth.
 */
export const BOUNTY = { LEVEL: 4, PAIR: 0.35, FROM: [75, 120], GRADE: 1, WORD: 30, OUT: 9, LASTS: 300, AREA: 22, RUN: 40, XP: 450, XP_OUTLASTED: 200 };

/**
 * Rivals (server/rivals.js): the level from which somebody who kills you is remembered, how often they get out, raids before they can be back,
 * how often one of them then is, how far off they start at least, levels they gain by it and how far above you that may take them, how much
 * better their kit is than another Viper's, how many you can have, and the bounty: so much, and so much a level, with AGAIN more for each time after the first.
 */
export const RIVAL = { LEVEL: 3, ESCAPES: 0.75, WAIT: 1, COMES: 0.4, FAR: 60, LEARNS: 1, ABOVE: 3, GRADE: 1, MOST: 3, BOUNTY: [2000, 400], AGAIN: 0.5, TOLD: 12 }; // TOLD: seconds into the raid that you hear of it

/** Boss music: metres outside their building at which it starts and at which it has gone again (guards go 4 m out), and how big a camp without walls is. */
export const LAIR = { IN: 24, OUT: 34, CAMP: 14, EVENT: 34, HUNT: [10, 100], STEPS: 8 }; // EVENT: how near a live event its music starts. HUNT: metres to the nearest hunter at which theirs is loudest and faintest, in STEPS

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

  /**
   * How far along the way from the LOWER person to the upper one their line of sight passes the
   * height of the floor between them: from eyes to a head at the near end, to a chest at the far
   * one, for eyes at 1.6 m and storeys 2.8 m apart. The hole they see through has to be there.
   */
  DECK_CROSSING: [0.42, 0.62],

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
 * Hiding in the green (asked for by the user). Somebody quiet and nearly still, tucked in behind the low boughs of a pine, is not seen
 * from the other side of it; in a clump of brush only somebody crouched or flat. The same for players and everybody else. Raising a gun
 * does not give them away (the user's decision), a laser that is on does, and so does a lamp they are aiming with.
 */
export const BOUGHS = {
  /** How far from the trunk of a middling pine its boughs still cover somebody, and from the middle of a clump of brush. Metres. */
  FIR: 1.2,
  BRUSH: 1.25,
  /** How much of that breadth hides a whole body. Past it an arm or a shoulder shows. */
  COVERS: 0.5,
  /** Moving faster than this shakes them (a walk is 2.6 m/s), and for this long after a shot everybody knows. */
  MOVING: 1.4,
  SHOT: 3,
  /** Nearer than this you see in between them. */
  NEAR: 6,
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
  LOUD_JOG: 20,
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
    '9mm': 95, '.38 Special': 83, '.45 ACP': 102, '10mm': 119, '.50 AE': 150, '7.62×25': 108,
    '5.45': 150,
    '7.62': 175,
    '.300': 145, '.357': 124, '12g': 160, '5.56': 154, '5.7': 110, '20g': 141, '.338': 208, '.300 Win Mag': 192, '.50 BMG': 246, '6.8': 182,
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
  /** The same for somebody who is down and crawling. Lying down is slow already. */
  DOWN_MOBILITY: 0.55,
  /** Seconds a hand goes on reaching for something that is not quite in reach yet: the page is ahead of the server while you walk. */
  CATCH_UP: 0.4,
  /** In-raid seconds per loose round. Home inventory changes are atomic. */
  ROUND: 0.30,
  /** Metres you can reach to loot. */
  REACH: 1.9,
  /** Seconds to bring a different weapon up. */
  SWITCH_TIME: 0.55,
  /** Seconds a stoppage takes to clear. */
  JAM_TIME: 1.3,
  /** Health per second everywhere, on a stimulant. */
  STIM_REGEN: 0.6,
  /** What stopping one bleed, or setting one break, takes out of a kit. */
  BLEED_COST: 15,
  SPLINT_COST: 40,
};

/**
 * Between raids. Minutes from nothing at all to whole, for each level of the Sick Bay and the Stove.
 * See shared/data/recovery.js.
 */
export const RECOVERY = {
  MEND: [25, 13, 8, 6, 5, 4],
  KNIT: [15, 8, 5, 4, 3.5, 3],
  FEED: [32, 15, 8, 6, 5, 4],
  /** You come home exactly as you were, dead or alive, except that nothing is ever below this. */
  LEAST: 1,
  /** Below this share of its health, the head, neck, chest or stomach is worth a warning before you go. */
  POOR: 0.4,
  /** Ridgeway's prices: for each point of health and each break. */
  FEE: 8,
  FEE_BREAK: 500,
};

/**
 * Adrenaline. `pulse` runs from 0, at rest, to 1, as fast as it goes. See shared/sim/strain.js.
 */
export const STRAIN = {
  /** What it reads as on screen. */
  REST_BPM: 68,
  PEAK_BPM: 178,
  /** What sets it off: each shot you fire, each round that hits you, each that passes within NEAR metres. */
  SHOT: 0.035,
  HIT: 0.24,
  NEAR_MISS: 0.08,
  NEAR: 1.8,
  /** Running gets it this high and no higher, at this much a second. Below STEADY, so running costs nothing. */
  RUNNING: 0.3,
  RUNNING_RISE: 0.05,
  /** Up to here your hands are fine. Above it they get worse all the way to 1. */
  STEADY: 0.35,
  /** At the very top, reloading, healing and changing guns take this much longer. */
  SLOW: 0.45,
  /** And this is the chance of fumbling one of them altogether, and the seconds that costs. */
  FUMBLE: 0.35,
  FUMBLE_SECONDS: 0.7,
  /** Enemies get it too: slower to reload, and at the top they shoot this much wider at you. */
  WILD: 0.5,
  /** Seconds after the last fright before it starts to drop, and how much a second it drops then. */
  HOLD: 3,
  CALM: 0.032,
  /** Crouched or lying down, and slower than STILL metres a second, it drops this many times as fast. */
  CALM_LOW: 1.8,
  STILL: 0.4,
};

/** Dulled hearing. `ears` runs from 0, clear, to 1. Gunfire does it, your own most of all; a suppressor spares them. */
export const EARS = {
  /** One rifle shot in your own hands. Quieter guns do less, and somebody else's less the further off it is, out to NEAR metres. */
  RING: 0.045,
  NEAR: 12,
  /** Seconds after the last loud shot before they start to clear, and how much a second they clear then. */
  HOLD: 2,
  CLEAR: 0.022,
  /** At the worst, a sound can be this many metres from where you place it. The circle on screen grows by as much. */
  FUZZ: 6,
  /** And anything fainter than this is not heard at all. Gunshots always are. */
  DEAF: 0.25,
  /** From here on the screen says so. */
  NOTICED: 0.2,
  /** What you hear at the worst: nothing above VEIL hertz, and this much softer. No ringing tone: the user does not want one. */
  VEIL: 1100,
  SOFTER: 0.5,
};

/** Food and water, each 0 to 100. Contractors carry their condition between raids. */
export const NEEDS = {
  /** From full at walking pace, thirst starts near 9 minutes and hunger near 11. */
  WATER: 0.13,
  FOOD: 0.105,
  RUNNING: 1.5,
  /** Below this you feel it. */
  LOW: 30,
  /** Thirsty: you tire this much faster, and your heart settles this much of the usual speed. */
  DRY_BREATH: 1.4,
  DRY_CALM: 0.6,
  /** Hungry: this much sway in radians, and medicine puts back this share of what it should each go. */
  WEAK_SWAY: 0.009,
  WEAK_MEND: 0.7,
  /** Empty: health a second off the stomach for each of the two, down to this much and no further. */
  WEARS: 0.25,
  WORN_TO: 5,
  /** Above this there is no point. Below SNACK the heal key eats or drinks, once nothing needs treating. */
  FULL: 95,
  SNACK: 65,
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
 * Health. Many pools, because "how much health do you have" is the wrong question - the
 * question is which parts of you still work.
 */
export const HEALTH = {
  /** Down and not dead: what is left in the part that did it, and how long nothing more can happen to you. */
  FALLEN: 0.12, GRACE: 1,
  /** Health per second drained by each bleed type, before the part's own `flow`. */
  LIGHT_BLEED_DPS: 0.55,
  HEAVY_BLEED_DPS: 2.4,

  /** A hit taking this share of a part has the part's full chance to bleed or break. */
  FULL_WOUND: 0.5,
  FRACTURE_ON_BLACKOUT: 0.7,

  /** However many things are wrong with your legs, you can still drag yourself. */
  MOBILITY_FLOOR: 0.28,
  /** Sway is worst-first and each further injury counts for this much of the last. */
  STACK: 0.6,
};

/**
 * Every part of a body, by kind. Left and right share a row, but for what an arm is used for: BODY_SIDES.
 *
 *   hp        its own pool
 *   hit       chance of being the part that is hit: [prone, crouched, standing], weights
 *   light, heavy, fracture    chance of each from a solid open wound
 *   flow      how fast it bleeds. A neck is a minute's work; a foot is a nuisance
 *   spill     share of damage past zero that carries into the chest. Never all of it, or a
 *             ruined limb would be no protection; never none, or it would be a free shield
 *
 * What an injury there costs you, as [fractured, destroyed]:
 *   move      speed                     sway     radians added to every shot
 *   kick      recoil per shot           reload   time to reload
 *   work      time to search and heal   breath   how fast running tires you
 *   loud      how far your steps carry  run      true: a break here stops you sprinting
 */
export const BODY_PARTS = {
  head:     { hp: 35, hit: [15, 8, 6], light: 0.5, heavy: 0.25, fracture: 0, flow: 0.8, spill: 0 },
  neck:     { hp: 30, hit: [2.4, 1.4, 1], light: 0.35, heavy: 0.6, fracture: 0, flow: 1.7, spill: 0 },
  thorax:   { hp: 85, hit: [33, 30, 26.5], light: 0.5, heavy: 0.2, fracture: 0.12, flow: 1, spill: 0, breath: [1.45, 1] },
  stomach:  { hp: 70, hit: [10, 16, 15], light: 0.5, heavy: 0.3, fracture: 0, flow: 1.1, spill: 0.45, breath: [1, 1.8] },
  shoulder: { hp: 42, hit: [9, 5, 4.5], light: 0.5, heavy: 0.16, fracture: 0.3, flow: 0.9, spill: 0.5, kick: [1.2, 1.4], sway: [0.01, 0.018] },
  upperArm: { hp: 38, hit: [4, 3.2, 3], light: 0.55, heavy: 0.26, fracture: 0.28, flow: 1, spill: 0.45, sway: [0.026, 0.045] },
  forearm:  { hp: 32, hit: [4, 3, 3], light: 0.6, heavy: 0.14, fracture: 0.34, flow: 0.7, spill: 0.35, sway: [0.018, 0.03], reload: [1.12, 1.2] },
  hand:     { hp: 22, hit: [2.5, 1.8, 1.5], light: 0.7, heavy: 0.05, fracture: 0.45, flow: 0.45, spill: 0.15, sway: [0.006, 0.012], reload: [1.3, 1.55], work: [1.2, 1.4] },
  thigh:    { hp: 55, hit: [0.6, 4.5, 6], light: 0.45, heavy: 0.36, fracture: 0.2, flow: 1.35, spill: 0.5, move: [0.75, 0.62], run: true },
  calf:     { hp: 40, hit: [0.5, 2.3, 4], light: 0.6, heavy: 0.15, fracture: 0.34, flow: 0.75, spill: 0.35, move: [0.84, 0.74], run: true },
  foot:     { hp: 26, hit: [0.4, 1.2, 1.5], light: 0.65, heavy: 0.05, fracture: 0.45, flow: 0.45, spill: 0.15, move: [0.92, 0.85], loud: [1.35, 1.6] },
};

/**
 * Everybody shoots right-handed, so the two arms are not worth the same (the user's idea). The right one has the trigger and the stock: a bad hand
 * is a shaky aim, slow single shots and bolts, and a slow draw; a bad shoulder is all the recoil. The left one holds the front of the gun
 * and changes magazines: without it a long gun wanders and climbs and a reload takes for ever, but a pistol does not need it at all.
 * The two sides together cost about what they did when they were the same. Legs and feet are the same on both sides.
 *   trigger   time between single shots     draw     time to get another gun out
 */
export const BODY_SIDES = {
  rightShoulder: { kick: [1.3, 1.6], sway: [0.006, 0.01] },
  leftShoulder: { kick: [1.1, 1.2], sway: [0.014, 0.026] },
  rightUpperArm: { sway: [0.02, 0.034], draw: [1.12, 1.25] },
  leftUpperArm: { sway: [0.032, 0.056] },
  rightForearm: { sway: [0.022, 0.036], reload: [1.04, 1.06], trigger: [1.1, 1.2] },
  leftForearm: { sway: [0.014, 0.024], reload: [1.2, 1.35], kick: [1.08, 1.15] },
  rightHand: { sway: [0.012, 0.024], reload: [1.15, 1.3], trigger: [1.25, 1.6], draw: [1.2, 1.4] },
  leftHand: { sway: [0, 0], reload: [1.45, 1.8], kick: [1.08, 1.15] },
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

  /** Minimum blunt damage fraction on a stopped shot. */
  BLUNT_FACTOR: 0.07,

  /** Durability lost per point of damage, penetrating versus blocked. */
  WEAR_PENETRATED: 0.105,
  WEAR_BLOCKED: 0.13,

  /** Maximum damage reduction on a penetrating hit. */
  PENETRATION_DAMAGE_LOSS: 0.54,

  /** Helmets: chance a round deflects off a curved surface instead of connecting. */
  HELMET_RICOCHET_CHANCE: 0.16,
};

/**
 * Which body part a shot finds is rolled from `hit` in BODY_PARTS. A top-down game cannot let
 * you aim at a head the way a first-person one can, and rolling it means armour coverage, not
 * player twitch, decides how much of the damage you take.
 */
export const HITBOX = {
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
  /**
   * Bytes still waiting to leave for somebody before news of the raid is held back from them, and few enough to start again.
   * A line that is too slow for all of it has to get less of it. Left to pile up, it would show them an older raid every second.
   */
  BEHIND: 2400,
  CAUGHT_UP: 600,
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
/**
 * What there is to stay for (asked for by the user): server/stay.js and server/incidents.js. Seconds unless it says otherwise.
 * EVENTS: when each live event starts. BOX: the strongbox with a time lock, told of at TELL, opening at OPEN (or OPEN_LATE for a raid joined late),
 * worth about WORTH by the danger of the map; TEAMS that hear of it come CALL before. LEAD: how often finishing an event, stopping whoever leads a
 * team, a boss, opening the strongbox or another stash says where something is hidden, FROM so many metres away, MOST a raid, worth about WORTH.
 * JOB: what a Weasel is paid for the one thing they were asked to do, by the danger of the map.
 */
/**
 * Trying other guns: server/strange.js. The gun of the day is one of the OUT_OF they use least among those they could have today: in the stash, or for sale at no more
 * than SHARE of their money (CHEAP always will do). It pays PAY [least, most], growing with BACK of its price, and LEARN points of skill with it. FIRST: money and XP
 * for the first person ever stopped with each gun. KNOWN: skill points with a gun from which an old save counts as having done that.
 */
export const STRANGE = { OUT_OF: 8, SHARE: 0.35, CHEAP: 9000, KILLS: 2, PAY: [16000, 34000], BACK: 0.25, XP: 600, LEARN: 500, WEEKLY: 5, WEEKLY_PAY: 45000, WEEKLY_XP: 1500, FIRST: [5000, 200], KNOWN: 160 };

/**
 * Down, with a pistol on the hip (Ty's idea): it can still be used. The same for players, hires and enemies: server/ai/floor.js, stepWeapon.
 * DRAW seconds to get it out. Shots go WIDE times as wide and SHAKE radians more, however flat they lie; reloads take RELOAD times as long, single shots TRIGGER.
 * Nobody shoots at somebody who is out of it, but whoever fires from the floor is in it again for MARKED seconds.
 * For enemies: how often one has the NERVE, within REACH metres, START seconds after getting it out, WAIT between shots, and ERROR radians off on top.
 */
export const FLOOR = { DRAW: 2.5, WIDE: 1.7, SHAKE: 0.05, RELOAD: 2.2, TRIGGER: 1.7, MARKED: 8, NERVE: { contractor: 0.65, guard: 0.75, scav: 0.35 }, REACH: 14, START: [0.5, 2.5], WAIT: [0.8, 2], ERROR: 0.08 };

/**
 * Weather and eyes (asked for by the user). `thickness` in server/ai/murk.js makes one number of the sky: fog above FREE, rain and snow, weighted as the
 * picture weights them. In the worst there is, MOST of the distance somebody outside can be made out from is gone, for every enemy and every hire alike.
 */
export const MURK = { FREE: 0.1, FOG: 0.8, RAIN: 0.2, SNOW: 0.37, MOST: 0.36 };

/**
 * One more stop (server/oneMore.js). CHANCE that a side is asked, once a raid, by somebody NEAR metres from an open way out who has been in for FROM seconds, with LEFT
 * seconds to go. They HOLD on near it; nobody there for AWAY seconds and it is off. Then the lorry WAITS. It pays what they found once more, LEAST and MOST by danger. TEAMS come.
 */
export const STOP = { CHANCE: 0.3, NEAR: 15, FROM: 60, LEFT: 200, HOLD: 90, AWAY: 15, WAITS: 60, LEAST: [8000, 14000, 22000], MOST: [45000, 75000, 110000], XP: 250, TEAMS: 2 };

export const STAY = {
  /** In this share of raids the first event comes at EARLY instead. */
  EARLY: [32, 60], EARLY_IN: 0.35,
  EVENTS: [[115, 175], [340, 400], [570, 640], [800, 880]],
  /** None begins with less than this left. */
  LAST_EVENT: 180,
  BOX: { TELL: 75, OPEN: [570, 660], OPEN_LATE: [420, 480], CALL: 40, TEAMS: 2, WORTH: [115000, 165000, 225000], TIME: 5, XP: 300 },
  LEAD: { EVENT: 0.45, CHIEF: 0.3, BOSS: 1, BOX: 0.5, AGAIN: 0.3, FROM: [45, 140], MOST: 3, WORTH: [38000, 52000, 70000], TIME: 3, XP: 120 },
  JOB: { TELL: 12, MONEY: [12000, 18000, 25000], XP: 260, REP: 1, BOXES: 4, VIPERS: 2, FINDS: 3, PLACES: 3 },
};

export const RAID = {
  /** Seconds a raid lasts before it force-ends. */
  DURATION: 25 * 60,
  /** A Weasel comes in when it is already going: this many seconds of it are over. LATE_GONE of the Vipers have left or are dead by then. */
  LATE: [270, 420],
  LATE_GONE: 0.22,
  /** Seconds after the last client disconnects before an empty raid is torn down. */
  EMPTY_LINGER: 30,
  /** Seconds you must stand in an extraction zone. */
  EXTRACT_SECONDS: 7,
  /** Exits nearer your spawn than this share of the furthest one are closed to you. */
  EXIT_MIN_SHARE: 0.5,
  /** Nobody starts within this many metres of a place players arrive. */
  SPAWN_CLEAR: 27,
  /** And you come in where no Viper, guard or boss is within this many metres, if there is such a way in. Otherwise the one furthest from them. */
  SPAWN_FAR: 45,
  /** Somebody has been here before you: the chance that a box is empty, and that it holds one thing fewer. Never a safe. */
  PICKED_CLEAN: 0.1,
  PICKED_OVER: 0.3,
  /** How much of the money found out there is somebody else's: dollars, euros and Dogecoin, worth the same as the banknotes would have been. */
  FOREIGN: 0.3,
  /** Banknotes on a body: how often, and how many, for each kind of person. Some locals keep theirs in a wallet. */
  POCKET_MONEY: { scav: [0.4, 60, 700], contractor: [0.45, 250, 1800], guard: [0.5, 300, 1600], boss: [1, 2500, 5000] },
  WALLETS: 0.25,
  /** How often somebody has a kit for a destroyed limb on them, and painkillers. They use them, so some of it is gone by the time you meet. */
  LIMB_KIT: { scav: 0.1, contractor: 0.3, guard: 0.45, boss: 1 },
  PAINKILLERS: { scav: 0.2, contractor: 0.35, guard: 0.45, boss: 1 },
  /** Jackpot chances for ordinary boxes and safes by district danger, then for standard enemies and bosses. */
  WINDFALL: { box: [.003, .0095, .016], safe: [.025, .06, .095], body: 0.004, boss: 0.14 },
  /** Keepsakes roll independently. Multiply ordinary chance by danger. Missing ones have priority. */
  KEEPSAKE: { box: 0.008, safe: 0.35, body: 0.012, boss: 0.35 },
  /** A safe is worth a key: how many bundles of notes, with separate valuables by district danger. */
  SAFE_NOTES: [2, 4],
  /** Target headcounts before the reduction for player kills. The last wave
   * target is reached four fifths of the way through a raid. */
  LOCALS_START: 6,
  LOCALS_END: 18,
  /** A small place has room for fewer: [at the start, near the end]. */
  LOCALS_ON: { tram: [3, 7] },
  LOCALS_FULL: 0.8,
  LOCALS_WAVE: 2,
  /**
   * How often a local comes with somebody, and how often that makes it three. No more people for it: some are together
   * and some are alone. Those who are walk, fight, run and get each other up as a few friends would, not as a squad.
   */
  LOCALS_TOGETHER: 0.5,
  LOCALS_THREE: 0.15,
  /** Beyond the longest sight line, quiet patrols can plan less often. */
  PATROL_FAR: 64,
  PATROL_STRIDE: 3,
  /** Locals are not a gang. They come in, and choose where to go next, at least this far from the others if they can. */
  LOCALS_APART: 16,
  /**
   * What makes one map harder than another: how many contractors there are (from, to: rolled for each raid; the user's own numbers), and how often the boss and
   * the guards are in. The menu shows both. Contractors all arrive when you do, in ones and twos, and nobody
   * replaces them. They thin out as they die or leave. Each has a time in mind to go, as a share of the raid.
   * Every map is harder than the one before it, in order of level, and late ones are grim in a starting kit. Head
   * counts alone do not do that: the ground matters as much. The last number (times MERCY) sets it right, higher is
   * kinder. Measured with tools/playtest.mjs; measure again after changing a map or anything enemies do.
   */
  /** How many guards are with a boss, in all. A pair of bosses has two fewer. The map says where some of them stand; the rest are found room beside the boss. */
  GUARDS: { mall: 4, checkpoint: 4, tram: 2, freight: 5, mill: 5, blackpine: 5, resort: 5, quarry: 5, garrison: 6, relay: 6, tunnels: 6 },
  /** Whoever is paid to hold a place makes less of the map's allowance for you: this power of it. Their guns and hands are everybody's. */
  UNFORGIVING: { boss: 0.5, guard: 0.75 },
  /** A boss has the run of a building. Guards keep RING metres round them, up to OUT past the walls; every ROUND seconds they all move on, STAIRS of the time to another floor. FLOOR: how often it is the one their post is on. None of them within EXIT metres of a way out. */
  HAUNT: { RING: [3.5, 9], OUT: 4, ROUND: [25, 60], STAIRS: 0.35, FLOOR: 0.65, EXIT: 9 },
  THREAT: { mall: [[10,13], .90, 2.9], checkpoint: [[6, 8], 0.45, 3.4], tram: [[2, 4], 0.45, 3.4], freight: [[8, 11], .46, 4.6], mill: [[8, 12], .46, 5], blackpine: [[9, 13], .5, 5], resort: [[9, 12], 0.55, 2.9], quarry: [[8, 10], .75, 2.6], garrison: [[8, 10], .8, 2.4], relay: [[10, 12], 0.9, 2.1], tunnels: [[10, 13], 0.9, 1.8], else: [[4, 4], 0.5, 1] },
  /** How many of the contractor teams are Hawks, by map. All of them in their own town. */
  HAWKS: { mall: .45, checkpoint: 0.2, tram: 0.35, freight: 0.25, mill: 0.25, blackpine: 0.3, resort: 0.35, quarry: 0.4, garrison: 1, relay: 0.45, tunnels: 0.4, else: 0.3 },
  /** Seconds that a scavenger's first stray burst into another one counts as one accident. */
  STRAY: 1.2,
  /** Contractors come in teams this size, as far as the head count goes round. The same people as ever: just not one at a time. */
  TEAM: [3, 5],
  /** m behind at which the leader waits for them, m at which they are together again, and s they wait at most. */
  STRAGGLING: 13, CLOSED_UP: 7, WAITS_FOR: 12,
  LEAVE_AT: [0.35, 0.95],
  /** A full bag or a bad wound sends them home sooner, but not before this share of the time they had in mind. */
  LEAVE_EARLY: 0.65,
  /** Squads start at least this far from each other and from anybody guarding something. */
  SQUAD_APART: 24,
  /** Seconds a contractor or a guard watches somebody they have put down, for whoever comes. Only squads ever go down. */
  BAIT: [8, 16],
  /** Seconds a bot keeps in mind somebody who has just gone out of sight, before deciding what to do about it. */
  HOLD_ON: 0.6,
  /**
   * People who are here for the loot do not fight each other to the death over it. After this many
   * seconds, or once they are hurt, both sides back off and leave each other alone for a while.
   * Never true of a fight with a player.
   */
  BREAK_OFF: [2.5, 6],
  LEFT_ALONE: [40, 90],
  /** Except while a player is within this many metres of it: that stays a fight between three. 0 turns it off. */
  THREE_WAY: 30,
  /** How wild bots are against each other. It is meant to be a long, loud, wasteful affair. */
  BOT_WILD: 5.4,
  /** How often somebody with nothing on goes for loot instead of walking on, and how far a local will go for it. */
  LOOTS: { contractor: 0.3, scav: 0.2 },
  LOCAL_REACH: 22,
  /** For this long after arriving you are hard to notice, unless you fire. */
  /**
   * For this many seconds after somebody arrives, contractors on their rounds find something to do further
   * than this from where they came in. It is about the place, not the person: they are not told who or when.
   */
  ARRIVAL_ROOM: 32,
  ARRIVAL_ROOM_SECONDS: 90,
  /**
   * Nearer than this many metres to a player, a bot shoots wider the closer it is, by up to this much, and
   * takes its time between bursts. MERCY widens an angle, and at three metres any angle still hits.
   */
  CLOSE: 9,
  CLOSE_WILD: 2.4,
  ARRIVAL_SECONDS: 12,
  ARRIVAL_NOTICE: 0.08,
  /** How much slower and wilder everybody is about YOU, by the danger of the map (1 to 3). */
  MERCY: [1, 3, 3, 3],
  /**
   * A player's round going past somebody within this many metres rattles them: they shoot wider for a
   * few seconds, and may get their head down. Shooting to keep people down is a thing you can do.
   */
  NEAR_MISS: 1.1,
  RATTLED: 0.3,
  RATTLED_FADE: 2.5,
  RATTLED_WILD: 1.1,

  /**
   * How far each kind can make YOU out, in metres up and down the picture. A monitor shows a player 17 m
   * up, 14 m down and 23 m sideways, 22 / 19 / 30 when aiming, so further than this is being shot from off
   * the screen. PICTURE makes it the shape of the picture: sideways counts for less. What is on the gun
   * reaches further, as yours does, and so does having been shot at from there.
   */
  SPOTS: { scav: 14, guard: 16, contractor: 16.5, boss: 19 },
  SPOTS_WITH: {
    'fit-busker-ring':1.05,
    'fit-ledger-dot':1.1,
    'fit-parade-reflex':1.16,
    'fit-pinpoint-glass':1.22,
    'fit-spindle-prism':1.28,
    'fit-slope-magnifier':1.33,
    'fit-sidetrack-canted-sight':1.39,
    'fit-twin-gate-scope':1.45,
    'fit-vantage-variable':1.5,
    'fit-timberline-variable':1.56,
    'fit-skylight-surveyor':1.62,
    'fit-lookout-long-glass':1.67,
    'mod-watch':1.65, 'mod-port':1.07, 'mod-alpine':1.53, 'mod-halo': 1.24, 'mod-reflex': 1.15, 'mod-prism': 1.36, 'mod-scope': 1.6 },

  SPOTS_LIGHT: { dark: 0.85, night: 0.85 },
  PICTURE: 0.74,
  PICTURE_REACH: 17,
  /** They keep hold of you a little further out than that, and further still for a while after being hit. */
  SPOTS_HOLD: 1.06,
  SPOTS_STUNG: 1.35,
  /**
   * The first rounds of a fight go past you. For WARNING seconds after somebody opens up they miss by up to
   * WARNING_MISS metres, closing in, and half that when returning incoming fire. A new fight is one after
   * WARNING_QUIET seconds of nobody shooting at you. Being killed before you knew is not a fight.
   */
  WARNING: 1.2,
  WARNING_MISS: 1.5,
  WARNING_QUIET: 12,
  /** One firefight, however many rounds: shots closer together than this are the same news. */
  SAME_FIGHT_SECONDS: 14,
  /**
   * Who goes to look at a firefight. Contractors do, as a squad: they are paid to. Locals each make up
   * their own mind: go and see, get out of sight, or find a corner that watches the way out and wait.
   * Past HEARSAY metres it is somebody else's trouble as often as not.
   */
  CONTRACTORS_GO: 0.9,
  LOCALS: { look: 0.3, hide: 0.35, camp: 0.35 },
  HEARSAY: 45,
  /** Coming across somebody dead: from how near it is noticed, and for how many seconds they stop and look about. */
  BODY_SEEN: 7,
  /** Going through somebody's things, one place after another, in seconds. Nothing there takes no time to see. */
  FRISK: [['helmet', 0.6], ['guns', 0.7], ['body', 0.7], ['pockets', 1.2], ['backpack', 1.6]],
  FRISK_NOTHING: 0.25,
  BODY_STOP: [2.5, 5],
  /** At most this many locals, and this many contractor squads, for one fight in LAST_ONES seconds, by map danger. */
  CURIOUS: [1, 1, 2, 2],
  SQUADS: [1, 1, 1, 1],
  /** Seconds a dead bot stays in the world as a person. Their body, and what is on it, stays for good. */
  FORGET_DEAD: 30,
  /** Seconds a place keeps its bad name. Once CURIOUS and SQUADS have gone to look, nobody else does. */
  LAST_ONES: 80,
  /** Seconds somebody thinks about it before going to look. */
  THINK_TWICE: [2, 7],
  /** New arrivals mind their own business for this long, and start at least this far from you. */
  SETTLE_IN: 25,
  WAVE_CLEAR: 34,
  /** Leaving sooner than this pays proportionally less experience. */
  FULL_XP_SECONDS: 240,
  /** Seconds your body stays in the raid, defenceless, after you disconnect. */
  RECONNECT_SECONDS: 90,
};

/**
 * Being a scavenger. A better level finds you a better coat, and a better name with the others gets you the next one sooner.
 */
export const SCAVENGER = {
  /** Minutes between borrowed coats for a stranger, what each point of reputation takes off, and the least it gets to. */
  WAIT: 10,
  SOONER: 0.5,
  LEAST: 3,
  /** Getting out is worth this much reputation, including a quick extraction. Killing one of your own costs. */
  OUT: 1,
  BETRAYED: 2,
  /**
   * What a borrowed coat has for a broken body, by its grade (their Weasel level, and the coat rack): how often a kit for a destroyed limb and how
   * many limbs it will do, how often painkillers and how many. From SURGERY up it can be the better kit, that often. With neither, one bad leg was
   * the end of the raid (the user: "you're hurt and you can't heal, so then you just leave").
   */
  MEND: [[0.35, 1], [0.5, 1], [0.7, 1], [0.85, 2], [1, 2], [1, 2]],
  PILLS: [[0.5, 1], [0.65, 2], [0.8, 2], [0.95, 2], [1, 3], [1, 4]],
  SURGERY: [4, 0.35],
  /** What Maren at the canteen gives for whatever you did not want to keep, as a share of its worth. A handler who likes it gives up to 0.66, one who does not 0.3. */
  CANTEEN: 0.4,
  /** Each grade of kit: how much rarer things weigh, how much less often there is nothing at all, and how much less worn it is. */
  RARER: 0.28,
  NOTHING: 0.72,
  SOUNDER: 0.05,
  /** The coat rack in the Bivouac, by level: how much of the wait is left, grades of kit added, and good finds already in the pockets. */
  RACK: { WAIT: [1, 0.8, 0.65, 0.5, 0.42, 0.35], GRADE: [0, 1, 1, 2, 2, 3], FINDS: [0, 0, 1, 2, 2, 3] },
  /** The Weasels' corner of the Bivouac, by level, in their raids only: how long a search takes, what running costs, how long common medicine
      takes, what Maren adds to CANTEEN, and the pockets of the borrowed coat. Each one is kept small: it makes those raids easier. */
  CORNER: {
    SEARCH: [1, 0.93, 0.86, 0.8, 0.78, 0.75], STAMINA: [1, 0.93, 0.87, 0.8, 0.78, 0.75], PATCH: [1, 0.9, 0.8, 0.7, 0.66, 0.62], FACE: [0, 0.03, 0.06, 0.1, 0.12, 0.15],
    POCKETS: [null, [5, 2], [4, 3], [5, 3], [6, 3], [5, 4]],
  },
};

/** For searching every restocked box in one of the two places the supply report names. The same as for getting the lights back on. */
export const SUPPLY_REPORT = { XP: 150 };

/**
 * Things worth going to look for, by how hard the map is. HEAVY: how many big heavy things lie about in a raid (shared/items/bigFinds.js), STORY: how often one of the
 * very rare ones is there. QUIET and STAR: how much likelier in those places (shared/world/draws.js). GUN_SAFES and PISTOL_CASES a map has; GUN, PISTOL: how often there is one
 * inside; SECOND: another one in a gun safe. DRESSED: a gun as good as new with everything on it.
 * SHELF: how common a keepsake of the second shelf is beside one of the first (asked for by the user: rarer).
 */
export const FINDS = { /* A small place holds fewer of them. */ ON: { tram: { HEAVY: 0.6, GUN_SAFES: 1, PISTOL_CASES: 2 } }, HEAVY: [1.2, 1.5, 1.8], STORY: [0.06, 0.1, 0.15], QUIET: 3, STAR: 2, GUN_SAFES: [3, 3, 4], PISTOL_CASES: [6, 5, 6], GUN: 0.75, PISTOL: 0.6, SECOND: 0.25, DRESSED: [0.03, 0.06, 0.1], SHELF: 1 / 3 };
/**
 * Making things in the Bivouac. MINUTES: up to this much worth, this long; the user wanted five minutes for small things, half an hour for a raid's
 * worth of waiting and hours for the rare ones. PART: hideout parts are worth little and hard to come by, so they take longer than their price says.
 * FASTER: by the station's level. LINE: how many one station takes on at a time.
 * The Crafting skill (asked for by the user): a point for every minute a thing takes, PER x level x level for each level, SKILL off the time for each, and OPENS: what takes this many minutes needs this level.
 */
export const CRAFT = { MINUTES: [[4500, 5], [12000, 12], [30000, 30], [60000, 60], [120000, 120], [Infinity, 240]], PART: 2, LEAST: 3, MOST: 240, FASTER: [1, 1, 0.95, 0.9, 0.82, 0.72], LINE: 4, PER: 30, SKILL: 0.04, OPENS: [[240, 6], [120, 4], [60, 2]] };
/**
 * The other stations of the Bivouac, at each level from none to five. The words for them are in shared/data/traders.js and
 * stationLevels.js. HEAL and SEARCH are what reaches into a raid, and their last levels are kept small for that reason.
 */
export const TRACE = {
  /** By level of the Intelligence Office: how many things can be looked for in one raid, and the rarest it takes an order for. */
  SEATS: [0, 1, 1, 1, 2, 2], RARITY: [-1, 1, 3, 4, 4, 4],
  /** From these levels on it names the building, the box itself, and the map where a thing turns up most. */
  PLACE_LEVEL: 2, BOX_LEVEL: 3, MAP_LEVEL: 5,
  /** What it costs: so much, by how rare it is, and this share of what the thing is worth. BACK of that returns when it is not out there. */
  FEE: [1500, 2500, 5000, 9000, 15000], SHARE: 0.08, BACK: 0.75,
  /** Metres between the mark and the thing, for an area and for a place that has no name. Seconds into the raid when they hear. */
  NEAR: [8, 30], CLOSE: [4, 15], TELL: 4,
};
/** What a paper found in a raid tells you: server/papers.js. */
export const PAPERS = {
  /** Seconds a sighting stays on the map. Metres at least to what it is about, so that it is never what you are looking at already. */
  LASTS: 240, FAR: 22,
  /** A box worth writing down has something in it from this price up. And so many boxes are looked at for one. */
  WORTH: 9000, LOOKS: 40,
  /** The share of bosses' absence told as news, when there is none. */
  ABSENT: 0.5,
};
export const BIVOUAC = {
  STASH_ROWS: [18, 26, 36, 48, 60, 74],
  HEAL: [1, 0.85, 0.7, 0.67, 0.64, 0.6],
  SEARCH: [1, 0.75, 0.75, 0.75, 0.7, 0.7],
  RETURNS: [1, 1, 0.5, 0.33, 0.33, 0.2],
  REPAIR: [1, 0.8, 0.8, 0.7, 0.7, 0.55],
  WEAR: [1, 1, 0.6, 0.6, 0.5, 0.4],
  CLEANING: [450, 350, 250, 250, 170, 90],
  GYM: [0, 900, 1200, 1500, 1800, 2100],
  REST: [20, 12, 6, 5, 4, 3],
  COACH: [1, 1.25, 1.5, 1.65, 1.8, 2],
  FORECAST: [1000, 1000, 500, 250, 0, 0],
  /** How many of each thing comes out, for what is made at these two. */
  YIELD: { water: [1, 1, 1, 1, 1, 2], pantry: [1, 1, 1, 1, 1, 2] },
};
/**
 * The Gun Safe and the Armor Locker in the stash (asked for by the user: "maybe the bivouac gives you the special gun safe inside your stash"): which station gives which,
 * and how many rows of ten each has inside by its level. They take six squares of the stash whatever is in them.
 */
export const LOCKERS = { arms: { station: 'armory', name: 'Gun Safe', ROWS: [0, 8, 12, 18, 26, 36] }, armour: { station: 'rack', name: 'Armor Locker', ROWS: [0, 8, 12, 18, 26, 36] } };
/** A level as a place in one of those lists, whatever a save says. */
export const rung = (list, level) => list[Math.min(list.length - 1, Math.max(0, level | 0))];

/** The miner in the Bivouac, by level: hours for each coin, and how many it holds before it stops and waits for you. */
export const MINER = { HOURS: [0, 24, 16, 10, 9, 8], HOLDS: [0, 2, 3, 4, 5, 6] };

/** Changing other money into marks: what share of its price a whole Bitcoin or Ethereum fetches. See shared/data/money.js. */
export const MONEY = { BIG_COINS: 0.66 };

/** A controller in your hands. Nothing here is part of the simulation: it only decides what a stick asks for. */
export const PAD = {
  DEAD: 0.2,               // a stick closer to the middle than this is at rest
  AIM_IN: 0.38,            // how far the right stick goes before it turns you,
  AIM_OUT: 0.26,           // and how far back before it lets go. A stick springing home must not turn you round
  QUIET: 0.5,              // pushed less than this is a quiet walk
  FACE_AFTER: 0.45,        // s with the right stick at rest before you look where you are walking
  FACE_RATE: 9,            // rad/s, for that
  HOLD: 0.42,              // s holding crouch to lie down
  THROW_LEAST: 0.16,       // s holding a grenade before letting go throws it
  POINTER: 1150,           // px/s for the pointer on a menu, with the stick all the way over
  POINTER_OVER: 0.55,      // and this much of it while there is something under it
  SCROLL: 1100,            // px/s
  REPEAT: [0.28, 0.09, 0.045, 8], // s before the D-pad repeats, between repeats, and between them after that many
  NUDGE: 40,               // px the mouse moves in about a second before it aims for you. Less is somebody knocking the desk
  MOUSE_KEEP: 6,           // s after it last moved that it goes on aiming while you walk with the stick
  ECHO_MS: 120,            // a key this soon after a Steam Controller button is Steam typing it too
};

/** Going in together. See server/squads.js. */
/** How the other people out there fight, lose their nerve, and live off what they carry. See server/ai/. */
export const BOT = {
  /**
   * On catching sight of somebody nearer than this they shoot it out where they stand. Further off they make for
   * something to stand behind, shooting on the way, if there is any within COVER_NEAR metres, or failing that
   * COVER_FAR. Anything over DASH metres is run flat out with the gun down, DASHES of the time. Somebody who has
   * not been noticed takes the FIRST_SHOT where they are instead, that often, and moves when it is answered.
   */
  POINT_BLANK: 4,
  /** A local on their rounds: how far it has to be to run it, how often they do, and the breath at which they stop and start again. */
  BRISK: { OVER: 18, CHANCE: 0.6, BREATH: [0.4, 0.75] },
  /** In a hurry and further than this many metres from where they are going, they run. */
  RUN_OVER: 2,
  BACK_OFF: 0.4,
  /** Shot at within this many seconds, from within this many radians of there: they look for you at full speed on every map. */
  STUNG: 4,
  /** Nor does it take anybody long to notice a gun going off in plain view, nearer than this. */
  PLAIN: 18,
  /** They keep this much breath back for a real run. */
  JOG_WITH: 0.35,
  /** Firing at a noise, they hold it if a friend is anywhere near that line: this many metres to the side for each metre out. */
  WIDE: 0.16,
  /** However forgiving the map, it never makes them slower to see you than this. The rest of it is in their aim. */
  SLOW_EYES: 2.3,
  STUNG_CONE: 0.6,
  COVER_NEAR: 9,
  COVER_FAR: 16,
  DASH: 3.5,
  DASHES: 0.75,
  FIRST_SHOT: 0.75,
  /** Shot at by somebody they cannot see, they send this many rounds back that way. It is noise more than aim. */
  BLIND: [2, 6],
  /** Seconds they remember who they were fighting, and from where: leaning out again they are half ready for it. Be somewhere else. */
  READY: 9,
  READY_ROOM: 4,
  /** Seconds out of cover to shoot, seconds behind it, and how many times from one corner before trying another. */
  LEAN: [2, 4],
  DUCK: [0.5, 1.5],
  SAME_CORNER: 2,
  /**
   * How contractors, guards and bosses fight a player: from behind something, for as long as it takes. Seconds out for
   * a look and a burst, seconds behind it in between, and how many looks before they turn up somewhere else within
   * SHIFT metres, no nearer and no further from you than KEEP. After PRESS seconds of nothing they work
   * their way nearer, from cover to cover, and they do not let it go for HOLD.
   * Hearing you more than MOVED metres from where they thought, they and those within WAVE of them go by that instead.
   * One asks to be covered no more than every ASK seconds.
   * With no view from where they are, they go no more than OUT steps for one.
   * Asked to cover within the last COVER_FOR seconds, they stay out COVERS longer and put a VOLLEY into where you were. They keep
   * APART metres from each other where they can, and off the same line.
   * The last of a team breaks off after LAST seconds of quiet, and goes home. SPRAY is how often a look with nobody in it still gets a burst. Locals have their own, below.
   */
  STAND: { LEAN: [0.5, 1.1], DUCK: [6, 13], ANCHOR: [0.5, 1], STUNG: [8, 15], LOOKS: 2, SHIFT: 14, KEEP: [8, 18], PRESS: 10, HOLD: 150, SPRAY: 0.6, ROUND: 0.1, STAY: 0.05, FIRST_SHOT: 0.3, LAST: 15, TOLD: 60, WAVE: 25, ASK: 3, OUT: 12, COVER_FOR: 6, COVERS: [1.2, 2.4], VOLLEY: [6, 12], APART: 8, MOVED: 4, NEWS: 40, SPREAD: 9 },
  /**
   * The same for locals. Out for longer, back for less, not as clever about where from, and they lose interest sooner.
   * They have the nerve for it. What they do not have is the gun, the armour or three friends.
   */
  LOCAL: { LEAN: [0.8, 1.8], DUCK: [3, 8], ANCHOR: [1, 2.5], STUNG: [4, 9], LOOKS: 3, SHIFT: 11, KEEP: [6, 20], PRESS: 16, HOLD: 70, SPRAY: 0.35, ROUND: 0.04, STAY: 0.25, FIRST_SHOT: 0.4 },
  /** When one of them has had enough, how often that means running. The rest of the time they dig in. */
  RUNS: 0.3,
  /** Seconds without a round coming back after which they stay up and go on shooting. */
  UNANSWERED: 2.5,
  /**
   * What a level is worth to anybody you meet: LEARNED levels in every skill you can train yourself, each making
   * them STEADIER (this share quicker to notice, quicker to settle and closer to the mark). To a contractor it is
   * also worth GEAR grades of kit.
   */
  LEARNED: 0.5,
  STEADIER: 0.05,
  /** A door that would not open is left alone for this many seconds, and gone round if that is no more than this many tiles. */
  BARRED: 30,
  ROUND_BY: 70,
  GEAR: 0.1,
  GEAR_MOST: 1.6,
  /** MERCY makes them wait longer between bursts too: this share of it. */
  PAUSE: 0.35,
  /** Somebody working with you is moving or reloading: stay out this much longer to cover them. */
  COVERING: 1.4,
  /** Hurt this badly (0 to 1) they pull right back, see to it, and come round another way. */
  PULL_BACK: 0.36,
  PULLS: 0.6,
  /** Hit in the open, this much of their love of cover decides whether they get out of it at once. */
  EXPOSED: 1,
  /** Seconds a contractor looks for rounds before going home without any, and how near the last trouble nobody without looks. */
  SPENT: 45,
  SPENT_ROOM: 18,
  /** No two are alike: how far each one's nerve, craft and love of cover differ from their kind's, either way. */
  VARIES: 0.18,

  /**
   * A local's nerve. PLUCK is what they start with, different for each. A hit, a round going past, a friend
   * dropping and an empty gun each take some, it comes back at MENDS a second, and in company half as much is
   * lost. When it runs out they bolt: out of sight, RUN metres off. Some run to somebody they know is about
   * (within EARSHOT) and FETCH them. After HUDDLE seconds the two come back together. Never more than two,
   * and never more than one such pair at a time.
   */
  PLUCK: [0.45, 1.7],
  HIT: 0.27,
  MISS: 0.04,
  FRIEND_DOWN: 0.4,
  EMPTY: 1,
  /** With somebody they came with beside them, they lose this share of it. */
  COMPANY: 0.6,
  MENDS: 0.02,
  RUN: [14, 32],
  EARSHOT: 48,
  FETCH: 0.6,
  HUDDLE: [1.6, 3],
  /** Seconds they stay hidden, and how often they come back on their own afterwards. */
  COWER: [10, 24],
  BACK: 0.6,
  /** With more courage left than this they shoot back. They will back into cover as far off as this many metres, firing, but no further. */
  BRAVE: 0.2,
  BACKWARDS: 7,
  /** They do not run if more than this many metres of the first fourteen can be shot down. */
  BARE: 4,

  /** Food and water they set out with, chance of a dressing and of a drink, and rounds besides what makeKit() gives them. */
  FED: { scav: [60, 100], contractor: [80, 100], guard: [70, 100], boss: [80, 100] },
  /** They live out here, and make it last: this share of what it costs you. Your own gear can do the same for you. */
  THRIFT: 0.65,
  BANDAGE: { scav: 0.6, contractor: 1, guard: 1, boss: 1 },
  DRINK: { scav: 0.35, contractor: 0.6, guard: 0.6, boss: 1 },
  ROUNDS: { scav: [6, 24], contractor: [30, 70], guard: [30, 60], boss: [40, 70] },
  /** A contractor packs for the day, as you would: something for a wound, a bleed and a break. A local has a dressing, if that. */
  MEDICAL: { contractor: ['med-tin', 'med-tourniquet', 'med-splint'], guard: ['med-tin', 'med-tourniquet'], boss: ['med-field', 'med-tourniquet', 'med-splint'] },
  /** Ticks between looking after hunger, thirst and breath. */
  UPKEEP: 15,
  /** Magazines' worth of rounds below which they save them, and go looking for more. */
  LOW_ROUNDS: 1.2,
  /**
   * Behind something and out of sight, is this the moment to see to it? A scratch often is not, nor is half a magazine: the
   * other one may be coming. SCRATCH is how often a light bleed is seen to on its own, more the worse they are hurt. With the
   * gun and the spare both below TOP_UP of a magazine they may load first, more often the less there is. With somebody nearer than
   * PRESSED metres they do either this much less often. Less with rounds still coming in, more once it is quiet or while one of
   * theirs keeps heads down. Those who know their work judge it better. Once for each time behind cover.
   */
  SCRATCH: 0.3,
  TOP_UP: 0.4,
  /** Plenty in the gun, nothing behind it: how often they fill another while they are there. */
  NO_SPARE: 0.25,
  PRESSED: 12,
  PRESSED_LESS: 0.3,
  /** Wounds worth a dressing: a part below this share of what it should be. */
  TREAT_BELOW: 0.75,
  /**
   * Putting a destroyed limb back together takes both hands and many seconds of not moving a foot, so they pick their moment: QUIET seconds since they were
   * in a fight or hit, HUSH since shots nearby, nobody of theirs fighting within NEAR metres. Interrupted, not again for AGAIN. Painkillers are for
   * when that will not do: something hurts enough to matter, they have been LULL seconds out of it, and there was trouble within STILL_ON seconds.
   */
  LIMB: { QUIET: 25, HUSH: 12, NEAR: 30, AGAIN: 20, LULL: 4, STILL_ON: 90, SWAY: 0.012 },
  /** Rounds pressed into a magazine before looking up again. */
  PACK_AT_ONCE: 12,
  /** With their hands full, a noise nearer than this many metres still makes them drop it. */
  HANDS_FULL: 9,
  /** Seconds before they try again. */
  STARTLED: 7,
  /** Seconds to get down behind something before a glimpse of somebody counts. */
  SETTLE: 0.7,
  /** They eat and drink below this. A little later than you would. */
  PECKISH: 50,
  /** Things taken out of one box or body, how often they go looking when they need something, and how far a local will go for it. */
  HAUL: 3,
  IN_NEED: 0.5,
  /** How often they go through the pockets of a body they come across. */
  PICKINGS: 0.7,
  /** A fight in earshot, quiet for between this many seconds: how often a local within reach (metres) goes to see what is left. */
  QUIET: [25, 150],
  VULTURE: 0.4,
  VULTURE_REACH: 70,
  /** Seconds before they go looking for that again. They are short of things, not stripping the place. */
  NEED_AGAIN: 75,
  NEED_REACH: 45,
  /** Chance of going through the pockets of somebody they have just put down. */
  SPOILS: 0.8,

  /**
   * How many of each have a grenade on them. LOBS is how likely they are to use it, each time they think about somebody who
   * went round a corner between LOB_WITHIN seconds ago; LOB_OFF metres it lands from where they meant; WINDUP seconds
   * standing still first. After one, nobody on the map throws at anybody for LOB_AGAIN seconds.
   */
  GRENADES: { scav: 0.04, contractor: 0.5, guard: 0.4, boss: 1 },
  LOBS: 0.3,
  LOB_WITHIN: [1.2, 9],
  /** Or who has been in one place this long, in sight or out of it. Holding a corner is fine. Living in it is not. */
  LOB_HELD: 7,
  LOB_AGAIN: 25,
  LOB_REACH: 15,
  LOB_OFF: 1.3,
  WINDUP: 0.8,
  /** Seconds after letting go of a flash that they go in. */
  RUSH: 1.5,
  /** How often one who knows their work leans round a corner instead of stepping out of it. */
  LEANS: 0.75,
};
/** Getting each other up, for everybody who is not a player. See server/ai/aid.js. For players it is SQUAD.DOWN. */
export const AID = {
  DOWN: [45],                // s to be got to. One time, and the next is the end of them
  NEAR: 30,                  // m: somebody of theirs this near, or they simply die
  REACH: 1.7,
  CALM: 2.5,                 // s without a round coming near, before anybody goes out to them
  /** How many set out with something to do it with. It is on them when you find them, if they have not used it. */
  KITS: { scav: 0.06, contractor: 0.7, guard: 0.5 },
  /** And how many would go. */
  COMES: { scav: 0.4, contractor: 0.95, guard: 0.7 },
};

/** The Bunk Room. See shared/data/crew.js. */
export const CREW = {
  SEATS: [0, 1, 2, 3, 3, 3], // people, at each level of the room
  WITH: { 1: 3, 2: 2, 3: 1 }, // how many may come, by how many players there are: they make it four of you (the owner's wish), and nobody comes with four players or more
  BETTER: [0, 0, 0, 0.6, 0.8, 1], // grades of kit on top of what their level gives them, at each level of the room
  AWAY: [3, 2, 1],           // raids somebody misses, at each level of the Sick Bay
  COUNTS: 180,               // s out there for it to count as one of those raids
  HURRY: 9000,               // mk a raid, to have them back now
  NAMES: ['Ansel', 'Bryn', 'Corrigan', 'Dace', 'Edmar', 'Fenn', 'Gant', 'Hale', 'Imre', 'Jarrow', 'Kestner', 'Lorne', 'Maddox', 'Neve', 'Osric', 'Pryor', 'Quarles'],
};
/**
 * A team of contractors at a stop, server/ai/halts.js: how far round it they look for things to open, how many of those they
 * bother with, how long they give it, seconds before the next one, and how far apart the ones on watch kneel.
 */
export const SWEEP = { REACH: 16, BOXES: [2, 3], MOST: 45, EVERY: [40, 110], RING: 5 };

/**
 * What enemies point at: server/ai/marks.js. MIDDLE is between the belt (0) and the breastbone (1), LOW the same for a fight's
 * first LOOK seconds, and they KEEP to a spot for that long. The head on purpose: HEAD of the time, up to twice that with their
 * level and half of it for a local, HEAD_BOSS for a boss, and only at somebody slower than STILL within NEAR metres. With
 * nobody in sight it is WAIST metres off the ground, GUESS metres away if they do not know better.
 * Further off than POINT_BLANK they hold their fire while the gun swings more than WIDE metres off its best, LOCAL times that
 * for a local, PRESSED times that under fire, and slow to PLANT of their pace to shoot.
 * UNDER is how much of that swing they allow for by aiming low.
 */
export const AIMING = { MIDDLE: [0.1, 0.6], LOW: [0.05, 0.4], LOOK: 3, KEEP: [0.5, 1.4], HEAD: 0.04, HEAD_BOSS: 0.1, STILL: 1, NEAR: 20, SHAKEN: 0.5, WAIST: 0.95, GUESS: 15, POINT_BLANK: 3, WIDE: 0.3, LOCAL: 1.8, PRESSED: 3, PLANT: 0.25, UNDER: 0.9 };

/**
 * A team of contractors after somebody they were fighting and cannot see any more: server/ai/pursuit.js. AFTER seconds of
 * nothing they think about it. SEARCH seconds without anything new to go by and they give it up, and after MOST seconds
 * whatever there is. Blood: a drop every DRIPS metres, for a light bleed and a heavy one, the last KEEP of them on the whole map,
 * and they have to be within SPOT metres of it with nothing in between. They keep APART from each other on the way, and
 * WATCH for as long as that while the others move. SOUND is the shape a team is in below which it may not be worth it: more
 * so the worse, times CAUTION. 1 is nothing wrong with anybody, and TOGETHER is how near each other they count as one team.
 * What they go by is WARM for that many seconds: they run to it, up to CAREFUL metres from the place.
 */
/** Somebody set alight by a round. Lying down counts double. */
/** Being seen by your own light. Chances a second that somebody looking that way makes something of it, by day and in the dark. */
export const GLINT = {
  DAY: 0.1, DARK: 1.1,
  ON_THEM: 3,          // times as likely when the dot is on them
  AGAIN: 3.5,          // s before the same one tells them anything new
  OFF: 2.2,            // m they may be out about where it comes from
  PLAIN: 0.6,          // and how much sooner they make you out behind it in the dark, as a share
  LAMP: 14,            // m a lamp is noticed across
};
/**
 * Tracks in the snow (server/tracks.js). A print EVERY metres where more than COVER of the ground is white, the last KEEP of them, gone after LASTS seconds in dry weather and
 * after BURIED in the heaviest snowfall. Enemies read one from SPOT metres, if it is at least READ deep by then. Players see them up to SIGHT metres off, SEND at a time.
 */
export const TRACKS = { EVERY: 1.5, COVER: 0.12, KEEP: 1600, LASTS: 300, BURIED: 55, DRIFT: 40, WIND_START: 4, WIND_FULL: 12, SPOT: 4, READ: 0.3, SIGHT: 24, SEND: 40 };
export const BURN = { SECONDS: 3, EVERY: 0.5, DAMAGE: 4 };
export const HUNT = { AFTER: 9, SEARCH: 30, MOST: 150, DRIPS: [4, 1.6], KEEP: 600, SPOT: 9, APART: 7, WATCH: [1.5, 3.5], SOUND: 0.7, CAUTION: 1.5, TOGETHER: 60, WARM: 25, CAREFUL: 9 };

/**
 * How good the contractors on a map are: contractorLevel in server/raid.js. Round the level of whoever is coming in, or the
 * map's own level times MAP plus MAP_MORE if that is more. A team is within TEAM of it, and each of them within NEAR of their
 * team, but for the ODD one who is FAR off it, either way.
 */
export const LEVELS = { MAP: 1.4, MAP_MORE: 1, TEAM: 2, NEAR: 2, ODD: 0.25, FAR: [3, 6] };

/**
 * What enemies came for: server/ai/orders.js. The chance that a TEAM of contractors, or a LOCAL on their own, has a job
 * from shared/data/quests.js that takes them somewhere on this map. Never one above their level, and FADE levels below it
 * one is a third as likely. TRIES at a stop before they leave it. A bag is as good as full at LADEN of its room, and then
 * HOME is the chance that they call it a day there and then. The rest stay until the time they had
 * in mind, or DONE of it once there is nothing left on their list.
 */
export const ORDERS = { TEAM: 0.85, LOCAL: 0.4, FADE: 3, TRIES: 5, LADEN: 0.85, HOME: { contractor: 0.65, scav: 0.7 }, DONE: 0.9, HOLD: [6, 12] };

/** Errands in the field, server/errands.js: seconds to hide something, and metres within which watching somebody counts. */
export const FIELD = { PLANT: 4, SPY: 40,
  /** A false call: seconds in the room first, seconds until it can be tried again, and how far outside the room still counts. */
  CALL: 10, AGAIN: 75, NEAR: 12,
  /** Seconds between two words on where a marked man was last heard. */
  HEARD: 45 };

/**
 * Going through a door: server/ai/rooms.js. How often contractors (PRO) and locals (LOCAL, LOCAL_WARY when they are looking
 * for somebody) mind it. They see it NEAR metres off, STOP there for that many seconds if they are looking for somebody,
 * and then LOOK that long to each side, ANGLE off the way they are going, if there is ROOM metres of room there.
 */
export const DOORS = { PRO: 0.9, LOCAL: 0.3, LOCAL_WARY: 0.6, NEAR: 1.7, STOP: [0.25, 0.8], LOOK: 0.42, ANGLE: 1.35, ROOM: 2, FORGET: 6 };

/** Contractors who work for you. See server/ai/hires.js. */
export const HIRE = {
  KEEP: 4,                   // m: this near you they stand still
  RUN: 6,                    // m behind at which they run, though you are walking; and then until they are within KEEP
  HEEL: 2.5,                 // m behind at which they run when you are running
  FILE: 2.8,                 // m behind the one in front of them, when it is one of yours and not you
  PRESS: 2,                  // m: the same, when you are running
  TOUCH: 1.7,                // m: this near the one in front they ease off while that one is moving
  WIDE: 1.3,                 // m to one side of the one in front that they make for, or two run inside each other
  AHEAD: 0.6,                // s of your run ahead of you that they make for
  TETHER: 13,                // m: as far from you as they will go to fight
  GONE: 0.7,                 // s of you running flat out after which they leave whoever they are shooting at and come too
  DROPPED: 6,                // m behind at which they do that. Beyond TETHER they do it whatever you are doing
  UPON: 5,                   // m: but not with somebody this near them
  CATCH: 4,                  // m behind from which they run faster than you, by
  QUICKER: 1.18,             // this much, until they are back with you
  ROOM: 6,                   // m: the same, from a spot they were told to hold
  LINE: 12,                  // m in front of your gun they keep out of the way
  WATCHFUL: 7,               // s after the last of it that they come out of cover and back to you
  FREED: 8,                  // s they may shoot, on hold fire, once somebody has begun it
  /** How wild their own shooting is. RAID.BOT_WILD is for two strangers. Whoever shoots at them does it as they would at you: RAID.MERCY. */
  WILD: 2,
  /**
   * Better things to wear and shoot, off bodies and out of boxes. REACH m from you, after CALM quiet seconds. What you have looked at is theirs to go through AFTER seconds later,
   * what nobody has looked at LEFT seconds after it got there. It takes TIME. A gun must be worth BETTER times theirs and come with ROUNDS.
   */
  GEAR: { REACH: 7, CALM: 8, AFTER: 4, LEFT: 30, TIME: 3.5, BETTER: 1.25, ROUNDS: 40 },
};

/** The page after a death: how far back it goes in seconds, how many people and lines it names, and how many hits are remembered meanwhile. */
/** REEL_EVERY ticks a picture of what was on their screen is kept, the last REEL of them (30 s). FLANK: hits this close together count as from two sides. */
export const STORY = { WINDOW: 60, FOES: 5, EVENTS: 40, KEEP: 80, REEL_EVERY: 6, REEL: 150, FLANK: 12 };
export const SQUAD = {
  MOST: 6,
  MORE: 1,                 // contractors on top of what the map has, for each person after the first
  /**
   * What else a squad meets, for each person after the first, settled when the raid opens. Nobody more than MORE:
   * better kit on the contractors, the boss at home more often, and less of the allowance a map makes for somebody alone.
   */
  GEAR: 0.35,
  BOSS: 0.12,
  ALLOWANCE: 0.75,
  SHARE: 45,               // m: a squadmate this near counts your kill for their own jobs
  LATE: 180,               // s into a raid that a squadmate can still walk into it
  GO: 120,                 // s somebody loading a squad raid may be silent before they are taken for gone
  GO_MOST: 300,            // s everybody has to load after the leader says go, while they still answer
  AWAY: 120,               // s a place is kept for somebody who has lost the connection
  REST: [0, 0, 0, 10, 30, 60, 120, 300],   // seconds before another go, after so many wrong codes running
  FORGET: 3600,            // and how long until they are forgotten
  COLOURS: ['#5ec8ff', '#ffd24a', '#7be08a', '#ff8fd0', '#c3a2ff', '#ff9a5c'],
  DOWN: [60, 40, 20],      // s to be got up again: the first time, the second, the third. After that it is simply over
  MARK_REACH: 90,          // m away you can point at
  MARKS: 4,                // in four seconds
  MARK_TIME: 7,            // s one is shown
};

/** How long a raid on this map is next to an ordinary one. Times told in seconds for an ordinary raid (STAY.BOX, RAID.LATE) are multiplied by it. */
export const pace = (map) => Math.min(1, map.durationTicks / (RAID.DURATION * SIM.HZ));

export const REST_GUN = { REACH:.82, MAX_SPEED:.08, TURN:2.4, SPREAD:.78 };
export const DARK_PATROL = { REGROUP:3.5, CHECK:1.2 };
// Seconds from raid start, except ENTRY/STAND/LEAVE (durations in seconds).
export const TRAIN = {
  CHANCE: 1/8, WINDOW: [6*60,16*60], ENTRY: 40, STAND: 90, LEAVE: 20,
  NOTICE: 15, SEARCH: 2.5, ROUNDS: 30, OPEN_HALF_LENGTH: 5.8, OPEN_HALF_WIDTH: 1.28,
  TRAM_ARRIVAL: 6*60, TRAM_STAND: 90
};
// A stop is an extra raid played without returning to the Bivouac.
export const RIDE = { XP: .20, PREMIUM: .15, MAX_BONUS_LEGS: 3, PLATFORM: 6, CLEAR: 27 };
export const FIRE_BOTTLE = { RADIUS:3, FUSE:.85, DRY:12, INDOORS:15, RAIN:5, SNOW:6, PRICE:14800 };
