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
    id: 'pistol-mk3', name: 'Vessel Mk3', sidearm: true, calibre: '9mm',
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

// Append after the original ten so their numeric sound tags remain stable.
function variant(id, base, name, desc, changes) {
  WEAPONS[id] = { ...WEAPONS[base], id, name, desc, ...changes };
}
variant('smg-pipit','smg-cutter','Pipit Compact','A railway guard’s spare. Light on the sling, short on ammunition.',
  {magSize:18, rpm:690, weight:1.8, reloadTime:1.85, spread:.026, ergonomics:.91, moveSpread:.049});
variant('carbine-rime','carbine-line','Rime Scout','White birch furniture, stamped with the number of a vanished patrol.',
  {magSize:12, rpm:310, weight:2.5, spread:.0075, hipSpread:.043, reloadTime:2.15, recoilPerShot:.029});
variant('shotgun-bell','shotgun-drover','Bell Twelve','A brass bell on the stock tells you it came from the hotel.',
  {magSize:8, rpm:90, weight:4.2, shellTime:.63, ergonomics:.46, moveSpread:.092});
variant('rifle-signal','rifle-kestrel','Signal Seven','A heavy receiver with a red stripe for the mountain watch.',
  {magSize:10, rpm:235, weight:4.95, spread:.0038, recoilDecay:.52, hipSpread:.054, reloadTime:2.4});
variant('carbine-switch','carbine-marker','Switchback','The depot model has an oversized magazine and a tendency to wander.',
  {magSize:40, rpm:710, weight:3.95, spread:.014, recoilPerShot:.024, reloadTime:3.35, ergonomics:.58});

variant('smg-wasp','smg-cutter','Wasp Nine','A folding patrol gun with a very quick burst.',
  {magSize:24,rpm:875,weight:2.2,spread:.023,hipSpread:.032,reloadTime:2.05,recoilPerShot:.019});
variant('shotgun-cairn','shotgun-drover','Cairn Guide','A compact brush gun carried by the rescue team.',
  {magSize:5,rpm:135,weight:2.9,shellTime:.51,ergonomics:.79,moveSpread:.062});
variant('carbine-spruce','carbine-line','Spruce Ranger','A green laminate scout carbine from the ranger station.',
  {magSize:16,rpm:380,weight:2.75,spread:.006,hipSpread:.039,reloadTime:2.13,recoilPerShot:.023});
variant('rifle-heron','rifle-drift','Heron Patrol','A short automatic rifle with a heavy blue receiver.',
  {magSize:22,rpm:485,weight:4.12,spread:.011,recoilPerShot:.031,ergonomics:.61,reloadTime:2.85});

// Keep the order append-only. Raid audio uses the weapon index on the wire.
variant('smg-dart','smg-cutter','Dart Courier','An orange courier stamp survives on the folding frame.',
  {magSize:20,rpm:940,weight:1.94,spread:.026,ergonomics:.95,reloadTime:1.74,recoilPerShot:.021,hipSpread:.026});
variant('smg-tug','smg-cutter','Harbour Tug','A harbour patrol gun with a wide magazine and a slow, even report.',
  {magSize:36,rpm:540,weight:3.05,spread:.015,ergonomics:.62,reloadTime:2.82,recoilPerShot:.011,moveSpread:.075});
variant('carbine-slate','carbine-marker','Slate Patrol','A short blue service model issued to track crews.',
  {magSize:25,rpm:765,weight:2.97,spread:.013,moveSpread:.049,hipSpread:.026,ergonomics:.83,recoilPerShot:.025,reloadTime:2.25});
variant('carbine-larch','carbine-line','Larch Match','A club competition rifle. The initials on the stock have been sanded away.',
  {magSize:15,rpm:270,weight:3.68,spread:.0047,hipSpread:.049,moveSpread:.085,ergonomics:.51,recoilPerShot:.016,reloadTime:2.43});
variant('rifle-pike','rifle-kestrel','Pike Eight','Single shots from a numbered run made for lake wardens.',
  {magSize:8,rpm:180,weight:4.53,spread:.0034,reloadTime:2.19,recoilPerShot:.057,moveSpread:.093,hipSpread:.06,ergonomics:.46});
variant('rifle-breakwater','rifle-drift','Breakwater','The dock watch kept these in sealed cases near the quay.',
  {magSize:26,rpm:420,weight:5.28,spread:.009,ergonomics:.41,reloadTime:3.65,recoilPerShot:.025,moveSpread:.099});
variant('shotgun-heath','shotgun-farm','Heath Side-by-side','A short double in a worn red leather sleeve.',
  {rpm:255,weight:2.37,ergonomics:.87,spread:.071,hipSpread:.026,moveSpread:.039,reloadTime:2.48,shellTime:1.24});
variant('shotgun-patrol','shotgun-drover','Freight Marshal','A blued steel repeater marked for the night shift.',
  {magSize:7,rpm:120,weight:3.75,ergonomics:.53,spread:.046,shellTime:.61,hipSpread:.04,moveSpread:.072,recoilPerShot:.091});

// Keep sidearm eligibility independent of calibre and inventory footprint.
// Revolvers use the interruptible one-round reload path and a fixed cylinder.
variant('revolver-wren','pistol-mk3','Wren 38','Five-shot .38 Special snub with a plum grip. Quick to draw, slow to refill.',
  {calibre:'.38 Special',cylinder:true,magSize:5,shellTime:.48,reloadTime:2.4,weight:.54,rpm:255,spread:.026,hipSpread:.018,recoilPerShot:.038,velocityFactor:.86,ergonomics:.97});
variant('revolver-marshal','revolver-wren','Marshal Six','A long-barrel .38 Special service revolver with a silver cylinder and walnut grip.',
  {magSize:6,shellTime:.54,reloadTime:3.24,weight:1.05,rpm:215,spread:.009,hipSpread:.034,recoilPerShot:.026,velocityFactor:1.08,ergonomics:.78});
variant('pistol-union','pistol-mk3','Union .45','An eight-round .45 ACP with checkered walnut panels. A favorite of the freight crews.',
  {calibre:'.45 ACP',magSize:8,rpm:310,weight:1.08,reloadTime:1.72,spread:.014,recoilPerShot:.032,recoilMax:.16,ergonomics:.84});
variant('pistol-fjord','pistol-mk3','Fjord 10','A 10mm trail pistol. The bright orange frame is easy to find in deep snow.',
  {calibre:'10mm',magSize:12,rpm:330,weight:1.17,reloadTime:2.03,spread:.013,hipSpread:.036,recoilPerShot:.041,recoilMax:.19,ergonomics:.76});
variant('pistol-gilt','pistol-mk3','Gilt .50','A seven-round .50 AE with a heavy brass finish. The sights take a moment to settle.',
  {calibre:'.50 AE',magSize:7,rpm:195,weight:1.96,reloadTime:2.53,spread:.012,hipSpread:.052,moveSpread:.086,recoilPerShot:.081,recoilMax:.29,recoilDecay:.32,ergonomics:.52});
variant('shotgun-stub','shotgun-farm','Stub Twelve','A single-barrel sawed-off 12-gauge. One shell and a very wide pattern.',
  {sidearm:true,magSize:1,shellTime:1.13,reloadTime:1.13,weight:1.05,spread:.128,velocityFactor:.76,ergonomics:.94});
variant('shotgun-twin','shotgun-farm','Twin Jack','A sawed-off 12-gauge double with a red grip. Loads one barrel at a time.',
  {sidearm:true,shellTime:1.21,reloadTime:2.42,weight:1.63,rpm:210,spread:.106,velocityFactor:.81,recoilPerShot:.119,ergonomics:.82});
variant('pistol-zarya','pistol-mk3','Zarya 33','A slim Soviet-style service pistol. Blue steel, star-red grips and eight rounds of 7.62×25.',
  {calibre:'7.62×25',magSize:8,weight:.86,rpm:345,spread:.016,reloadTime:1.68,recoilPerShot:.027});
variant('pistol-volna','pistol-mk3','Volna K','A compact Soviet-style 9mm with a black slide and amber grip. Light enough for a coat pocket.',
  {magSize:9,weight:.71,rpm:395,spread:.023,hipSpread:.021,reloadTime:1.47,velocityFactor:.9,ergonomics:.96});
variant('pistol-jade','pistol-zarya','Jade 54','A Chinese-style 7.62×25 service pistol with green panels and a longer sight line.',
  {magSize:10,weight:.98,rpm:295,spread:.012,reloadTime:1.98,velocityFactor:1.06,ergonomics:.81});
variant('pistol-crane','pistol-mk3','Crane 92','A Chinese-style 9mm duty pistol with a broad sand-colored frame and a quick reset.',
  {magSize:16,weight:.82,rpm:435,spread:.019,reloadTime:1.91,recoilPerShot:.023,moveSpread:.046});
variant('pistol-brno','pistol-mk3','Morava 75','A Czech-style EU service pistol with a steel frame. Steady through long strings of shots.',
  {magSize:17,weight:1.13,rpm:355,spread:.012,reloadTime:2.07,recoilPerShot:.016,ergonomics:.8});
variant('pistol-adler','pistol-union','Adler 45','A German-style EU duty pistol in .45 ACP. The wide grip holds four more rounds than the Union.',
  {magSize:12,weight:1.02,rpm:340,spread:.018,hipSpread:.033,reloadTime:2.14,recoilPerShot:.036,ergonomics:.79});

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

/** Independent ammunition and wear risks, combined into one roll per shot. */
export function jamChance(w, round = null) {
  const frac = w.durability / 100;
  const wear = frac > 0.75 ? 0 : 0.045 * (1 - frac / 0.75);
  return wear + (1-wear)*(round?.jam || 0);
}

/** Durability spent per trigger pull. A gun is good for roughly fifteen magazines. */
export const WEAR_PER_SHOT = 0.16;

/** Combined effect of fitted attachments, as multipliers. */
export function modEffects(w, lookup) {
  const e = { loud: 1, spread: 1, recoil: 1, ads: 1, zoom: 1, hip: 1, moving: 1 };
  if (w && w.mods) {
    for (const m of Object.values(w.mods)) {
      if (!m) continue;
      const d = lookup(m.id);
      for (const k of Object.keys(e)) if (d[k]) e[k] *= d[k];
    }
  }
  return e;
}
