/**
 * Ammunition.
 *
 * DATA, not code. Every cartridge is a row in a table and nothing here branches on which
 * one it is - shared/sim/ballistics.js reads these numbers and does not know the names.
 * That is what will let the flea market price ammo sensibly at M11: the stats are the
 * whole item.
 *
 * Calibres are real-world generic (5.45, 7.62, 9mm and so on) because those are units of
 * measurement, not brands. Load names are invented.
 *
 *   velocity   muzzle speed, metres/second
 *   damage     to unarmoured flesh, at the muzzle
 *   pen        penetration points - compared against armour resistance, and spent passing
 *              through material at that material's cost per metre
 *   frag       chance of fragmenting inside flesh, which is devastating without armour and
 *              worthless against a plate
 *   ricochet   how readily it skips off a hard surface at a shallow angle
 *   tracer     drawn brightly; a tracer round tells everyone where you are
 *
 * THE BALANCE RULE: high damage and high penetration are opposites. A hollow load wrecks
 * an unarmoured scavenger and bounces off a class 4 plate; an armour-piercing load punches
 * the plate and does much less once it is through. Anything that is good at both is a
 * mistake, because it removes the only interesting decision you make before a raid.
 */

export const AMMO = {
  // --- 9mm pistol ---------------------------------------------------------------
  '9mm-ball': {
    id: '9mm-ball', name: '9mm Ball', calibre: '9mm',
    velocity: 360, damage: 52, pen: 9, frag: 0.10, ricochet: 0.35, tracer: false,
  },
  '9mm-hollow': {
    id: '9mm-hollow', name: '9mm Hollowpoint', calibre: '9mm',
    velocity: 340, damage: 68, pen: 4, frag: 0.30, ricochet: 0.20, tracer: false,
  },
  '9mm-steel': {
    id: '9mm-steel', name: '9mm Steel Core', calibre: '9mm',
    velocity: 420, damage: 42, pen: 24, frag: 0.04, ricochet: 0.45, tracer: false,
  },

  // --- 5.45 intermediate rifle --------------------------------------------------
  '545-standard': {
    id: '545-standard', name: '5.45 Standard', calibre: '5.45',
    velocity: 880, damage: 46, pen: 28, frag: 0.22, ricochet: 0.30, tracer: false,
  },
  '545-hp': {
    id: '545-hp', name: '5.45 Expanding', calibre: '5.45',
    velocity: 860, damage: 64, pen: 12, frag: 0.42, ricochet: 0.18, tracer: false,
  },
  '545-ap': {
    id: '545-ap', name: '5.45 Armour Piercing', calibre: '5.45',
    velocity: 900, damage: 38, pen: 48, frag: 0.06, ricochet: 0.42, tracer: false,
  },
  '545-tracer': {
    id: '545-tracer', name: '5.45 Tracer', calibre: '5.45',
    velocity: 870, damage: 44, pen: 25, frag: 0.18, ricochet: 0.32, tracer: true,
  },

  // --- 7.62 full-power rifle ----------------------------------------------------
  '762-standard': {
    id: '762-standard', name: '7.62 Standard', calibre: '7.62',
    velocity: 800, damage: 62, pen: 34, frag: 0.26, ricochet: 0.28, tracer: false,
  },
  '762-ap': {
    id: '762-ap', name: '7.62 Armour Piercing', calibre: '7.62',
    velocity: 830, damage: 52, pen: 58, frag: 0.05, ricochet: 0.40, tracer: false,
  },

  // --- 12 gauge -----------------------------------------------------------------
  // Buckshot is modelled as several separate projectiles - see weapons.js pellets.
  '12g-buck': {
    id: '12g-buck', name: '12ga Buckshot', calibre: '12g',
    velocity: 400, damage: 32, pen: 6, frag: 0.15, ricochet: 0.25, tracer: false,
  },
  '12g-slug': {
    id: '12g-slug', name: '12ga Slug', calibre: '12g',
    velocity: 450, damage: 118, pen: 20, frag: 0.10, ricochet: 0.15, tracer: false,
  },
  '9mm-trace': {id:'9mm-trace',name:'9mm Tracer',calibre:'9mm',velocity:375,damage:48,pen:12,frag:.1,ricochet:.33,tracer:true},
  '545-patrol': {id:'545-patrol',name:'5.45 Patrol',calibre:'5.45',velocity:845,damage:42,pen:35,frag:.09,ricochet:.3,tracer:false},
  '762-soft': {id:'762-soft',name:'7.62 Softpoint',calibre:'7.62',velocity:750,damage:76,pen:18,frag:.28,ricochet:.18,tracer:false},
  '12g-field': {id:'12g-field',name:'12ga Field Shot',calibre:'12g',velocity:365,damage:27,pen:8,frag:.1,ricochet:.22,tracer:false},
};

export function ammo(id) {
  const a = AMMO[id];
  if (!a) throw new Error(`unknown ammo: ${id}`);
  return a;
}

export function ammoIds() { return Object.keys(AMMO); }

/** Every load that fits a given calibre. Used by the trader stock and the flea at M9/M11. */
export function loadsFor(calibre) {
  return Object.values(AMMO).filter((a) => a.calibre === calibre);
}
