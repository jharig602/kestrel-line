/**
 * Weapons.
 *
 * DATA. The firing state machine is in shared/sim/weapon.js and does not know which gun it
 * is running - it reads these numbers.
 *
 * Original designs. Real calibres, invented models and manufacturers.
 *
 *   rpm            rounds per minute
 *   spread         base cone half-angle in radians when standing still, aimed
 *   moveSpread     added at full sprint, scaled by actual speed
 *   hipSpread      added when not aiming down sights
 *   recoilPerShot  radians of accumulated bloom per round
 *   recoilMax      ceiling on that bloom
 *   recoilDecay    radians per second it settles once you stop firing
 *   pellets        projectiles per trigger pull (shotguns)
 *   velocityFactor barrel length against the cartridge - a pistol firing rifle ammo is slow
 *   ergonomics     0..1, how fast it comes up and how well it holds still (M12 skills)
 */

export const FIRE_MODE = { SEMI: 'semi', AUTO: 'auto' };

export const WEAPONS = {
  'pistol-mk3': {
    id: 'pistol-mk3', name: 'Vessel Mk3', calibre: '9mm',
    modes: [FIRE_MODE.SEMI], rpm: 380, magSize: 15, reloadTime: 1.9,
    spread: 0.017, hipSpread: 0.030, moveSpread: 0.055,
    recoilPerShot: 0.020, recoilMax: 0.12, recoilDecay: 0.42,
    pellets: 1, velocityFactor: 1.0, ergonomics: 0.9, weight: 0.9,
  },

  'smg-cutter': {
    id: 'smg-cutter', name: 'Cutter SMG', calibre: '9mm',
    modes: [FIRE_MODE.SEMI, FIRE_MODE.AUTO], rpm: 780, magSize: 30, reloadTime: 2.4,
    spread: 0.020, hipSpread: 0.034, moveSpread: 0.062,
    recoilPerShot: 0.014, recoilMax: 0.16, recoilDecay: 0.55,
    pellets: 1, velocityFactor: 1.08, ergonomics: 0.82, weight: 2.6,
  },

  'carbine-marker': {
    id: 'carbine-marker', name: 'Marker Carbine', calibre: '5.45',
    modes: [FIRE_MODE.SEMI, FIRE_MODE.AUTO], rpm: 640, magSize: 30, reloadTime: 2.7,
    spread: 0.009, hipSpread: 0.030, moveSpread: 0.058,
    recoilPerShot: 0.019, recoilMax: 0.19, recoilDecay: 0.50,
    pellets: 1, velocityFactor: 1.0, ergonomics: 0.7, weight: 3.4,
  },

  'rifle-kestrel': {
    id: 'rifle-kestrel', name: 'Kestrel Pattern Rifle', calibre: '7.62',
    modes: [FIRE_MODE.SEMI], rpm: 320, magSize: 20, reloadTime: 3.1,
    spread: 0.005, hipSpread: 0.034, moveSpread: 0.068,
    recoilPerShot: 0.042, recoilMax: 0.26, recoilDecay: 0.44,
    pellets: 1, velocityFactor: 1.06, ergonomics: 0.52, weight: 4.6,
  },

  'smg-rattle': {
    id: 'smg-rattle', name: 'Rattle Gun', calibre: '9mm',
    desc: 'Stamped in a garage. Empties itself very quickly, roughly forwards.',
    modes: [FIRE_MODE.AUTO], rpm: 900, magSize: 24, reloadTime: 2.6,
    spread: 0.034, hipSpread: 0.036, moveSpread: 0.066,
    recoilPerShot: 0.019, recoilMax: 0.22, recoilDecay: 0.50,
    pellets: 1, velocityFactor: 0.95, ergonomics: 0.7, weight: 2.4,
  },

  'carbine-line': {
    id: 'carbine-line', name: 'Line Carbine', calibre: '5.45',
    desc: 'Border-guard issue. One round per pull, and it goes where you point it.',
    modes: [FIRE_MODE.SEMI], rpm: 420, magSize: 20, reloadTime: 2.6,
    spread: 0.011, hipSpread: 0.030, moveSpread: 0.056,
    recoilPerShot: 0.022, recoilMax: 0.17, recoilDecay: 0.50,
    pellets: 1, velocityFactor: 1.0, ergonomics: 0.74, weight: 3.1,
  },

  'rifle-drift': {
    id: 'rifle-drift', name: 'Drift Automatic', calibre: '7.62',
    desc: 'Hits like a door. Climbs like one too.',
    modes: [FIRE_MODE.SEMI, FIRE_MODE.AUTO], rpm: 560, magSize: 30, reloadTime: 3.0,
    spread: 0.013, hipSpread: 0.036, moveSpread: 0.066,
    recoilPerShot: 0.030, recoilMax: 0.26, recoilDecay: 0.46,
    pellets: 1, velocityFactor: 0.92, ergonomics: 0.55, weight: 4.1,
  },

  'rifle-registrar': {
    id: 'rifle-registrar', name: 'The Final Stamp', calibre: '7.62',
    desc: 'The Registrar\'s own rifle. Engraved, balanced, and used to close accounts.',
    modes: [FIRE_MODE.SEMI], rpm: 380, magSize: 15, reloadTime: 2.6,
    spread: 0.003, hipSpread: 0.030, moveSpread: 0.060,
    recoilPerShot: 0.030, recoilMax: 0.20, recoilDecay: 0.55,
    pellets: 1, velocityFactor: 1.15, ergonomics: 0.7, weight: 4.2,
  },

  'shotgun-farm': {
    id: 'shotgun-farm', name: 'Farm Double', calibre: '12g',
    desc: 'Two barrels, two chances.',
    modes: [FIRE_MODE.SEMI], rpm: 260, magSize: 2, reloadTime: 2.3,
    spread: 0.072, hipSpread: 0.024, moveSpread: 0.036,
    recoilPerShot: 0.090, recoilMax: 0.24, recoilDecay: 0.60,
    pellets: 8, velocityFactor: 0.95, ergonomics: 0.7, weight: 2.9,
  },

  'shotgun-drover': {
    id: 'shotgun-drover', name: 'Drover Repeater', calibre: '12g',
    modes: [FIRE_MODE.SEMI], rpm: 110, magSize: 6, reloadTime: 3.8, shellTime: 0.55,
    spread: 0.055, hipSpread: 0.028, moveSpread: 0.040,
    recoilPerShot: 0.075, recoilMax: 0.22, recoilDecay: 0.60,
    pellets: 8, velocityFactor: 1.0, ergonomics: 0.6, weight: 3.2,
  },
};

export function weapon(id) {
  const w = WEAPONS[id];
  if (!w) throw new Error(`unknown weapon: ${id}`);
  return w;
}

export function weaponIds() { return Object.keys(WEAPONS); }

/** Which gun went off, as a number for the wire. The same list in the same order at both ends; 64 up is with a can on. */
export function gunTag(id, quiet) { return weaponIds().indexOf(id) + (quiet ? 64 : 0); }

/** Seconds between rounds. */
export function fireInterval(w) { return 60 / w.rpm; }

/**
 * A weapon instance: the gun somebody is actually carrying, with its own wear and its own
 * loaded magazine. The template above is shared and must never be mutated.
 */
export function carryWeapon(id, ammoId, durabilityFraction = 1) {
  const def = weapon(id);
  return {
    id: def.id,
    ammoId,
    mode: def.modes[def.modes.length - 1],
    /** Rounds in the magazine. */
    mag: def.magSize,
    maxDurability: 100,
    durability: 100 * durabilityFraction,
    /** Seconds until the next round can be fired. */
    cooldown: 0,
    /** Seconds left of a reload, 0 when not reloading. */
    reloading: 0,
    /** Accumulated recoil bloom, radians. */
    recoil: 0,
    /** Seconds since the last round left the barrel. Gates recoil recovery. */
    sinceShot: 999,
    /** Set on the tick a round leaves the barrel, cleared immediately after. */
    justFired: false,
    /** Seconds left clearing a stoppage. The server rolls these; both sides count down. */
    jam: 0,
    /** True while the trigger has been held since the last shot - for semi-auto. */
    triggerHeld: false,
  };
}

/**
 * Condition multiplier from wear. A beaten weapon shoots wider and is more likely to jam.
 *
 * Deliberately gentle until roughly half durability and then steep, so that a gun looted
 * off a body is usable but not something you would choose to keep.
 */
export function conditionOf(w) {
  const frac = Math.max(0, Math.min(1, w.durability / w.maxDurability));
  return 0.45 + 0.55 * Math.pow(frac, 0.6);
}

/** Chance that this shot jams the gun. Nothing above three-quarters condition, then rising. */
export function jamChance(w) {
  const frac = w.durability / 100;
  return frac > 0.75 ? 0 : 0.045 * (1 - frac / 0.75);
}

/** Durability spent per trigger pull. A gun is good for roughly fifteen magazines. */
export const WEAR_PER_SHOT = 0.16;

/** Combined effect of fitted attachments, as multipliers. */
export function modEffects(w, lookup) {
  const e = { loud: 1, spread: 1, recoil: 1, ads: 1, zoom: 1 };
  if (w && w.mods) {
    for (const m of Object.values(w.mods)) {
      if (!m) continue;
      const d = lookup(m.id);
      for (const k of Object.keys(e)) if (d[k]) e[k] *= d[k];
    }
  }
  return e;
}
