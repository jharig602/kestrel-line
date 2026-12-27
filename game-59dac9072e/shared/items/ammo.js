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
 *   accuracy   precision index, 100 is the standard spread for this weapon
 *   jam        per-shot stoppage probability, before weapon wear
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
    accuracy: 100, jam: 0.0015, velocity: 360, damage: 52, pen: 9, frag: 0.10, ricochet: 0.35, tracer: false,
  },
  '9mm-hollow': {
    id: '9mm-hollow', name: '9mm Hollowpoint', calibre: '9mm',
    accuracy: 95, jam: 0.0020, velocity: 340, damage: 68, pen: 4, frag: 0.30, ricochet: 0.20, tracer: false,
  },
  '9mm-steel': {
    id: '9mm-steel', name: '9mm Steel Core', calibre: '9mm',
    accuracy: 96, jam: 0.0028, velocity: 420, damage: 42, pen: 24, frag: 0.04, ricochet: 0.45, tracer: false,
  },

  // --- 5.45 intermediate rifle --------------------------------------------------
  '545-standard': {
    id: '545-standard', name: '5.45 Standard', calibre: '5.45',
    accuracy: 100, jam: 0.0012, velocity: 880, damage: 46, pen: 28, frag: 0.22, ricochet: 0.30, tracer: false,
  },
  '545-hp': {
    id: '545-hp', name: '5.45 Expanding', calibre: '5.45',
    accuracy: 97, jam: 0.0017, velocity: 860, damage: 64, pen: 12, frag: 0.42, ricochet: 0.18, tracer: false,
  },
  '545-ap': {
    id: '545-ap', name: '5.45 Armour Piercing', calibre: '5.45',
    accuracy: 106, jam: 0.0019, velocity: 900, damage: 38, pen: 48, frag: 0.06, ricochet: 0.42, tracer: false,
  },
  '545-tracer': {
    id: '545-tracer', name: '5.45 Tracer', calibre: '5.45',
    accuracy: 94, jam: 0.0024, velocity: 870, damage: 44, pen: 25, frag: 0.18, ricochet: 0.32, tracer: true,
  },

  // --- 7.62 full-power rifle ----------------------------------------------------
  '762-standard': {
    id: '762-standard', name: '7.62 Standard', calibre: '7.62',
    accuracy: 100, jam: 0.0013, velocity: 800, damage: 62, pen: 34, frag: 0.26, ricochet: 0.28, tracer: false,
  },
  '762-ap': {
    id: '762-ap', name: '7.62 Armour Piercing', calibre: '7.62',
    accuracy: 109, jam: 0.0018, velocity: 830, damage: 52, pen: 58, frag: 0.05, ricochet: 0.40, tracer: false,
  },

  // --- 12 gauge -----------------------------------------------------------------
  // Buckshot is modelled as several separate projectiles - see weapons.js pellets.
  '12g-buck': {
    id: '12g-buck', name: '12ga Buckshot', calibre: '12g',
    accuracy: 92, jam: 0.0018, velocity: 400, damage: 32, pen: 6, frag: 0.15, ricochet: 0.25, tracer: false,
  },
  '12g-slug': {
    id: '12g-slug', name: '12ga Slug', calibre: '12g',
    single: true, accuracy: 165, jam: 0.0012, velocity: 450, damage: 118, pen: 20, frag: 0.10, ricochet: 0.15, tracer: false,
  },
  '556-ball': {id:'556-ball',name:'5.56 Ball',calibre:'5.56',accuracy:103,jam:0.0009,velocity:904,damage:51,pen:23,frag:0.12,ricochet:0.34,tracer:false},
  '556-tip': {id:'556-tip',name:'5.56 Green Tip',calibre:'5.56',accuracy:98,jam:0.0013,velocity:875,damage:44,pen:36,frag:0.07,ricochet:0.41,tracer:false},
  '57-ball': {id:'57-ball',name:'5.7 Ball',calibre:'5.7',accuracy:100,jam:0.0008,velocity:612,damage:39,pen:18,frag:0.12,ricochet:0.27,tracer:false},
  '57-core': {id:'57-core',name:'5.7 Core',calibre:'5.7',accuracy:96,jam:0.0014,velocity:655,damage:33,pen:29,frag:0.06,ricochet:0.33,tracer:false},
  '20g-buck': {id:'20g-buck',name:'20ga Buckshot',calibre:'20g',accuracy:94,jam:0.0015,velocity:378,damage:28,pen:5,frag:0.14,ricochet:0.23,tracer:false},
  '20g-slug': {id:'20g-slug',name:'20ga Slug',calibre:'20g',single:true,accuracy:171,jam:0.0011,velocity:437,damage:98,pen:19,frag:0.11,ricochet:0.16,tracer:false},
  '338-match': {id:'338-match',name:'.338 Match',calibre:'.338',accuracy:118,jam:0.0007,velocity:908,damage:94,pen:32,frag:0.11,ricochet:0.35,tracer:false},
  '338-ap': {id:'338-ap',name:'.338 AP',calibre:'.338',accuracy:104,jam:0.0012,velocity:864,damage:79,pen:51,frag:0.04,ricochet:0.48,tracer:false},
  '68-ball': {id:'68-ball',name:'6.8 Ball',calibre:'6.8',accuracy:98,jam:0.0012,velocity:803,damage:56,pen:25,frag:0.11,ricochet:0.32,tracer:false},
  '68-trace': {id:'68-trace',name:'6.8 Tracer',calibre:'6.8',accuracy:94,jam:0.0016,velocity:827,damage:49,pen:34,frag:0.08,ricochet:0.39,tracer:true},
  '300-ball': {id:'300-ball',name:'.300 Ball',calibre:'.300',accuracy:99,jam:.0011,velocity:667,damage:61,pen:24,frag:.15,ricochet:.3,tracer:false},
  '300-core': {id:'300-core',name:'.300 Core',calibre:'.300',accuracy:102,jam:.0018,velocity:716,damage:52,pen:35,frag:.06,ricochet:.4,tracer:false},
  '357-flat': {id:'357-flat',name:'.357 Flat Point',calibre:'.357',accuracy:98,jam:.0007,velocity:408,damage:72,pen:17,frag:.16,ricochet:.21,tracer:false},
  '357-jacket': {id:'357-jacket',name:'.357 Jacketed',calibre:'.357',accuracy:103,jam:.0009,velocity:462,damage:58,pen:28,frag:.08,ricochet:.35,tracer:false},
  // Sidearm cartridges. Keep 7.62×25 separate from the rifle loads.
  '38-lead': {id:'38-lead',name:'.38 Special Lead',calibre:'.38 Special',accuracy:101,jam:.0006,velocity:285,damage:57,pen:8,frag:.14,ricochet:.23,tracer:false},
  '38-plus': {id:'38-plus',name:'.38 Special +P',calibre:'.38 Special',accuracy:97,jam:.0012,velocity:340,damage:61,pen:15,frag:.11,ricochet:.32,tracer:false},
  '45-ball': {id:'45-ball',name:'.45 ACP Ball',calibre:'.45 ACP',accuracy:100,jam:.0014,velocity:265,damage:65,pen:12,frag:.15,ricochet:.28,tracer:false},
  '45-hp': {id:'45-hp',name:'.45 ACP Hollowpoint',calibre:'.45 ACP',accuracy:96,jam:.0022,velocity:285,damage:79,pen:6,frag:.26,ricochet:.16,tracer:false},
  '10mm-ball': {id:'10mm-ball',name:'10mm Ball',calibre:'10mm',accuracy:102,jam:.0016,velocity:385,damage:62,pen:19,frag:.12,ricochet:.32,tracer:false},
  '10mm-core': {id:'10mm-core',name:'10mm Hard Core',calibre:'10mm',accuracy:97,jam:.0027,velocity:425,damage:51,pen:29,frag:.06,ricochet:.42,tracer:false},
  '50-ball': {id:'50-ball',name:'.50 AE Ball',calibre:'.50 AE',accuracy:99,jam:.0021,velocity:400,damage:84,pen:23,frag:.12,ricochet:.26,tracer:false},
  '50-hp': {id:'50-hp',name:'.50 AE Hollowpoint',calibre:'.50 AE',accuracy:94,jam:.0031,velocity:375,damage:98,pen:12,frag:.23,ricochet:.17,tracer:false},
  '762x25-ball': {id:'762x25-ball',name:'7.62×25 Ball',calibre:'7.62×25',accuracy:101,jam:.0018,velocity:430,damage:47,pen:17,frag:.09,ricochet:.35,tracer:false},
  '762x25-steel': {id:'762x25-steel',name:'7.62×25 Steel',calibre:'7.62×25',accuracy:98,jam:.0024,velocity:455,damage:41,pen:26,frag:.05,ricochet:.44,tracer:false},
  '9mm-trace': {id:'9mm-trace',name:'9mm Tracer',calibre:'9mm',accuracy: 93, jam: 0.0026, velocity:375,damage:48,pen:12,frag:.1,ricochet:.33,tracer:true},
  '545-patrol': {id:'545-patrol',name:'5.45 Patrol',calibre:'5.45',accuracy: 103, jam: 0.0010, velocity:845,damage:42,pen:35,frag:.09,ricochet:.3,tracer:false},
  '762-soft': {id:'762-soft',name:'7.62 Softpoint',calibre:'7.62',accuracy: 96, jam: 0.0016, velocity:750,damage:76,pen:18,frag:.28,ricochet:.18,tracer:false},
  '12g-field': {id:'12g-field',name:'12ga Field Shot',calibre:'12g',accuracy: 87, jam: 0.0020, velocity:365,damage:27,pen:8,frag:.1,ricochet:.22,tracer:false},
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

/** Show the ammo component alone. Gun condition adds its own risk. */
export function ammoStats(a) {
  return 'Accuracy '+a.accuracy+' · '+a.velocity+' m/s · Damage '+a.damage+
    (['12g','20g'].includes(a.calibre) && !a.single?' per pellet':'')+' · Pen '+a.pen+' · Jam '+(a.jam*100).toFixed(2)+'%';
}
