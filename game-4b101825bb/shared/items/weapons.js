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
 *   burst          rounds to a pull in BURST mode, and burstRest the seconds before the next pull does anything
 *   hush           how loud it is with the silencer that is part of it, 1 being a bare muzzle. The muzzle stays free
 *   pierce         how well its rounds go through plate, against the same round from another gun
 *   shellTime      seconds a round when it loads one at a time. Such a gun has no magazine to carry
 */

export const FIRE_MODE = { SEMI: 'semi', AUTO: 'auto', BURST: 'burst' };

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
  {magSize:8, rpm:90, weight:4.2, shellTime:.57, ergonomics:.46, moveSpread:.092});
variant('rifle-signal','rifle-kestrel','Signal Seven','A heavy receiver with a red stripe for the mountain watch.',
  {magSize:10, rpm:235, weight:4.95, spread:.0038, recoilDecay:.52, hipSpread:.054, reloadTime:2.4});
variant('carbine-switch','carbine-marker','Switchback','The depot model has an oversized magazine and a tendency to wander.',
  {magSize:40, rpm:710, weight:3.95, spread:.014, recoilPerShot:.024, reloadTime:3.05, ergonomics:.58});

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
  {magSize:26,rpm:420,weight:5.28,spread:.009,ergonomics:.41,reloadTime:3.25,recoilPerShot:.025,moveSpread:.099});
variant('shotgun-heath','shotgun-farm','Heath Side-by-side','A short double in a worn red leather sleeve.',
  {rpm:255,weight:2.37,ergonomics:.87,spread:.071,hipSpread:.026,moveSpread:.039,reloadTime:2.48,shellTime:1.24});
variant('shotgun-patrol','shotgun-drover','Freight Marshal','A blued steel repeater marked for the night shift.',
  {magSize:7,rpm:120,weight:3.75,ergonomics:.53,spread:.046,shellTime:.56,hipSpread:.04,moveSpread:.072,recoilPerShot:.091});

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
  {calibre:'.50 AE',magSize:7,rpm:195,weight:1.96,reloadTime:2.22,spread:.012,hipSpread:.052,moveSpread:.086,recoilPerShot:.081,recoilMax:.29,recoilDecay:.32,ergonomics:.52});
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

// Keep new gun sound indices after the sidearms. Family also keys bench compatibility.
variant('carbine-talus','carbine-marker','Talus AR','A folding assault rifle from a tunnel patrol. Fast handling, lively on full auto.',
  {family:'assault rifle',calibre:'5.56',rpm:810,magSize:24,spread:.011,recoilPerShot:.022,velocityFactor:.93,ergonomics:.82,weight:2.95,reloadTime:2.38});
variant('carbine-summit','carbine-marker','Summit AR','A long service rifle with a steady cadence. The stock carries a survey marker.',
  {family:'assault rifle',calibre:'5.56',rpm:620,magSize:32,spread:.007,recoilPerShot:.016,moveSpread:.07,ergonomics:.64,weight:3.77,reloadTime:2.92});
variant('smg-shrew','smg-cutter','Shrew PDW','Lift operators carried this little SMG in a tool bag. Its short magazine empties in a hurry.',
  {family:'SMG',calibre:'5.7',rpm:960,magSize:25,reloadTime:1.89,hipSpread:.024,spread:.022,recoilPerShot:.012,velocityFactor:.9,ergonomics:.94,weight:1.76});
variant('smg-swift','smg-cutter','Swift 40','A long patrol SMG with a blue cheek rest. Plenty of rounds for a running fight.',
  {family:'SMG',calibre:'5.7',rpm:735,magSize:40,reloadTime:2.61,moveSpread:.043,spread:.016,recoilPerShot:.011,ergonomics:.75,weight:2.73});
variant('shotgun-alder','shotgun-drover','Alder Twenty','A bush guide’s light pump. Five shells, a tight pattern and a slow follow-up.',
  {family:'shotgun',calibre:'20g',rpm:78,magSize:5,shellTime:.46,reloadTime:2.75,spread:.041,pellets:7,recoilPerShot:.062,ergonomics:.77,weight:2.65});
variant('shotgun-weir','shotgun-drover','Weir Eight','An eight-shot semi-auto kept by the dam crew. A wide pattern fills a doorway.',
  {family:'shotgun',calibre:'20g',rpm:205,magSize:8,shellTime:.53,reloadTime:4.62,spread:.061,pellets:7,recoilPerShot:.055,velocityFactor:.92,ergonomics:.62,weight:3.39});
variant('rifle-cirque','rifle-kestrel','Cirque .338','A five-round sniper rifle with a glacier-blue barrel. Accurate from a settled position.',
  {family:'sniper rifle',calibre:'.338',rpm:43,magSize:5,reloadTime:3.24,spread:.0022,moveSpread:.093,hipSpread:.054,recoilPerShot:.119,recoilDecay:.28,ergonomics:.43,weight:5.61});
variant('rifle-spire','rifle-kestrel','Spire S8','A semi-auto sniper rifle with a cutaway stock. Faster second shots, heavier kick.',
  {family:'sniper rifle',calibre:'.338',rpm:114,magSize:8,reloadTime:3.25,spread:.0041,moveSpread:.084,hipSpread:.049,recoilPerShot:.135,recoilDecay:.23,velocityFactor:.96,ergonomics:.48,weight:5.32});
variant('rifle-anvil','rifle-drift','Anvil LMG','A heavy support gun with a deep box magazine. Little climb but slow to shoulder.',
  {family:'LMG',calibre:'6.8',modes:[FIRE_MODE.AUTO],rpm:570,magSize:60,reloadTime:4.65,spread:.012,moveSpread:.102,hipSpread:.052,recoilPerShot:.016,recoilMax:.155,ergonomics:.33,weight:7.56});
variant('rifle-sleet','rifle-drift','Sleet LMG','A mobile light machine gun with a shortened jacket. High cyclic rate and a harder pull.',
  {family:'LMG',calibre:'6.8',modes:[FIRE_MODE.AUTO],rpm:750,magSize:44,reloadTime:4.12,spread:.016,moveSpread:.078,hipSpread:.044,recoilPerShot:.021,recoilMax:.19,ergonomics:.47,weight:6.23});

// Keep the first 50 report IDs stable. The suppressed flag starts at HUSHED.
variant('carbine-rook','carbine-marker','Rook 18','The dark blue crossing guard carbine. A short magazine and a quick shoulder.',
  {family:'assault rifle',calibre:'.300',rpm:770,magSize:18,reloadTime:2.12,spread:.0125,moveSpread:.051,hipSpread:.025,recoilPerShot:.034,velocityFactor:.9,ergonomics:.86,weight:2.74});
variant('carbine-basin','carbine-marker','Basin AR','A copper cheek rest and slow, even bursts. Quarry security marked theirs with a punch.',
  {family:'assault rifle',calibre:'.300',rpm:545,magSize:28,reloadTime:3.12,spread:.008,moveSpread:.078,hipSpread:.042,recoilPerShot:.018,ergonomics:.61,weight:3.96});
variant('smg-spur','smg-cutter','Spur .45','Short wire stock. A heavy close-range round at a measured pace.',
  {family:'SMG',calibre:'.45 ACP',rpm:555,magSize:22,reloadTime:2.25,spread:.025,recoilPerShot:.024,moveSpread:.039,hipSpread:.018,ergonomics:.86,weight:2.42});
variant('smg-kite','smg-cutter','Kite 10','A relay courier’s folding ten. The first shots stay close together before it climbs.',
  {family:'SMG',calibre:'10mm',rpm:850,magSize:26,reloadTime:2.48,spread:.015,recoilPerShot:.026,recoilMax:.20,hipSpread:.026,ergonomics:.78,weight:2.64});
variant('shotgun-boar','shotgun-drover','Boar 12','A nine-shell repeater from the pier. Long tubular magazine and a red enamel fore-end.',
  {family:'shotgun',rpm:158,magSize:9,reloadTime:4.77,shellTime:.53,spread:.064,hipSpread:.033,moveSpread:.066,recoilPerShot:.084,ergonomics:.48,weight:4.02});
variant('rifle-rampart','rifle-kestrel','Rampart DMR','A semi-auto marksman rifle. The green stock once belonged to the resort watch.',
  {family:'marksman rifle',calibre:'7.62',rpm:222,magSize:14,reloadTime:3.03,spread:.0055,moveSpread:.068,hipSpread:.051,recoilPerShot:.076,recoilDecay:.32,ergonomics:.6,weight:4.35});
variant('rifle-ash','rifle-kestrel','Ash .338','Three shots in a pale ash stock. A light mountain sniper rifle that kicks hard.',
  {family:'sniper rifle',calibre:'.338',rpm:36,magSize:3,reloadTime:2.64,spread:.0019,recoilPerShot:.158,recoilMax:.26,moveSpread:.098,hipSpread:.059,ergonomics:.63,weight:4.46});
variant('rifle-hail','rifle-drift','Hail 50','A fast support gun with an ice-blue jacket. Burns through its box in one long burst.',
  {family:'LMG',calibre:'5.56',modes:[FIRE_MODE.AUTO],rpm:885,magSize:50,reloadTime:4.25,spread:.014,recoilPerShot:.019,recoilMax:.21,moveSpread:.084,hipSpread:.046,ergonomics:.44,weight:6.62});
variant('revolver-torch','revolver-wren','Torch .357','A short five-shot with a bright orange grip. Quick out of the holster and hard to settle.',
  {calibre:'.357',rpm:210,magSize:5,shellTime:.52,reloadTime:2.6,spread:.021,hipSpread:.023,velocityFactor:.89,recoilPerShot:.068,ergonomics:.9,weight:.84});
variant('revolver-bison','revolver-marshal','Bison Seven','Seven chambers, black antler grips and a long brushed barrel.',
  {calibre:'.357',rpm:168,magSize:7,shellTime:.58,reloadTime:4.06,spread:.008,hipSpread:.039,recoilPerShot:.047,ergonomics:.65,weight:1.39});

// Fed from a box, so they fill up at once like a rifle and carry spare magazines. `boxed` is what tells them from the tube guns.
variant('shotgun-sluice','shotgun-drover','Sluice 12','A semi-auto twelve with a box magazine. The lock keepers cut theirs down to fit a boat.',
  {boxed:true,family:'shotgun',rpm:178,magSize:6,shellTime:undefined,reloadTime:2.95,spread:.057,hipSpread:.034,moveSpread:.061,recoilPerShot:.086,recoilMax:.27,ergonomics:.55,weight:3.94});
variant('shotgun-thresher','shotgun-drover','Thresher Auto','A full-auto twelve with a short drum. Empties itself in two seconds and climbs the whole way.',
  {boxed:true,family:'shotgun',modes:[FIRE_MODE.SEMI,FIRE_MODE.AUTO],rpm:264,magSize:8,shellTime:undefined,reloadTime:3.36,spread:.069,hipSpread:.047,moveSpread:.088,recoilPerShot:.108,recoilMax:.34,recoilDecay:.46,ergonomics:.38,weight:5.16});
variant('shotgun-plover','shotgun-drover','Plover Twenty','A light box-fed twenty for the hill farms. Easy to carry and quick to refill.',
  {boxed:true,family:'shotgun',calibre:'20g',rpm:205,magSize:7,shellTime:undefined,reloadTime:2.46,spread:.052,hipSpread:.027,moveSpread:.046,pellets:7,recoilPerShot:.061,ergonomics:.76,weight:2.86});
variant('pistol-needle','pistol-mk3','Needle 5.7','A thin polymer pistol for the tunnel couriers. Eighteen fast little rounds and hardly any kick.',
  {calibre:'5.7',magSize:18,rpm:405,weight:.74,reloadTime:1.79,spread:.0145,hipSpread:.028,recoilPerShot:.013,velocityFactor:.84,ergonomics:.93});
variant('smg-stoker','smg-cutter','Stoker 25','A boiler-room gun in 7.62×25. Rough to look at, and it goes through more than you expect.',
  {family:'SMG',calibre:'7.62×25',rpm:865,magSize:30,reloadTime:2.52,weight:2.95});
variant('carbine-bearing','carbine-marker','Bearing 6.8','A survey patrol rifle in the heavy gun’s calibre. Hits harder than its size and lets you know it.',
  {family:'assault rifle',calibre:'6.8',rpm:625,magSize:22,reloadTime:2.76,spread:.0085,moveSpread:.066,hipSpread:.036,recoilPerShot:.027,ergonomics:.66,weight:3.72});
variant('rifle-lantern','rifle-kestrel','Lantern DMR','A light marksman rifle in 5.56. Quick second shots for somebody watching a long street.',
  {family:'marksman rifle',calibre:'5.56',rpm:305,magSize:18,reloadTime:2.68,spread:.0046,moveSpread:.071,hipSpread:.047,recoilPerShot:.036,recoilDecay:.48,ergonomics:.62,weight:3.81});

// More to be a sniper with (asked for by the user: there were three). Two that somebody starting out can buy, a quick one, and one that weighs what it looks like.
variant('rifle-curlew','rifle-kestrel','Curlew 7.62','A slim farm rifle. Light to carry, cheap to feed and a bolt you learn to work quickly.',
  {family:'sniper rifle',calibre:'7.62',rpm:52,magSize:5,reloadTime:2.71,spread:.0038,moveSpread:.082,hipSpread:.05,recoilPerShot:.098,recoilDecay:.34,ergonomics:.62,weight:3.35});
variant('rifle-thistle','rifle-kestrel','Thistle .300','A walnut bolt-action from the old hunting lodge, in .300 Win Mag. Five rounds, and patience.',
  {family:'sniper rifle',calibre:'.300 Win Mag',rpm:44,magSize:5,reloadTime:3.02,spread:.0028,moveSpread:.09,hipSpread:.054,recoilPerShot:.111,recoilDecay:.3,ergonomics:.53,weight:4.21});
variant('rifle-skua','rifle-kestrel','Skua S10','A semi-auto sniper rifle in 7.62 on a grey-green chassis. Ten rounds for when the first one misses.',
  {family:'sniper rifle',calibre:'7.62',rpm:148,magSize:10,reloadTime:3.17,spread:.0043,moveSpread:.085,hipSpread:.051,recoilPerShot:.082,recoilDecay:.29,ergonomics:.5,weight:4.92});
variant('rifle-gannet','rifle-kestrel','Gannet .50','The heaviest rifle on the border, in .50 BMG. A brake like a letterbox, and it does not care what they are wearing.',
  {family:'sniper rifle',calibre:'.50 BMG',rpm:27,magSize:5,reloadTime:4.42,spread:.0021,moveSpread:.128,hipSpread:.081,recoilPerShot:.168,recoilMax:.31,recoilDecay:.24,ergonomics:.22,weight:11.6});

// One for each boss, and nobody else has them. Made for how that one fights, so each gives something up for what it does.
variant('carbine-nightmail','carbine-marker','Night Mail','The Switchman\u2019s own. Very fast, quick to shoulder, and only good for one end of a platform.',
  {family:'assault rifle',rpm:820,magSize:34,reloadTime:2.62,spread:.0145,hipSpread:.024,moveSpread:.047,recoilPerShot:.025,recoilMax:.2,ergonomics:.85,weight:3.02});
variant('smg-lowtide','smg-tug','Low Tide','Reed Vale\u2019s half of the pair. The whole barrel is a silencer. Slow and steady, and hard to place.',
  {family:'SMG',rpm:480,magSize:32,reloadTime:2.74,velocityFactor:.94,ergonomics:.68,weight:3.34,hush:.34});
variant('shotgun-highwater','shotgun-bell','High Water','Flint Vale\u2019s half of the pair. Four shells and a pattern that stays together. Count them.',
  {family:'shotgun',rpm:66,magSize:4,shellTime:.6,reloadTime:3.1,spread:.031,hipSpread:.041,moveSpread:.096,recoilPerShot:.112,recoilMax:.28,velocityFactor:1.1,ergonomics:.49,weight:4.44});
variant('rifle-oldgrowth','carbine-larch','Old Growth','The Forester cut the stock from one tree. Semi-automatic, and no louder than the wood it came out of.',
  {family:'marksman rifle',calibre:'.300',rpm:205,magSize:12,reloadTime:2.78,spread:.0046,hipSpread:.051,moveSpread:.083,recoilPerShot:.034,velocityFactor:.9,ergonomics:.55,weight:4.12,hush:.34});
variant('rifle-foolsgold','rifle-pike','Fool\u2019s Gold','The Assayer had a rifle built round a pistol round. It hits like a door. Good plate tells the difference.',
  {family:'marksman rifle',calibre:'.50 AE',rpm:245,magSize:10,reloadTime:2.34,spread:.0082,hipSpread:.041,moveSpread:.064,recoilPerShot:.061,recoilMax:.27,recoilDecay:.4,velocityFactor:1.22,ergonomics:.61,weight:3.92});
variant('carbine-callsign','carbine-marker','Call Sign','Echo sends three and waits. It has no other setting.',
  {family:'assault rifle',calibre:'5.56',modes:[FIRE_MODE.BURST],burst:3,burstRest:.25,rpm:900,magSize:24,reloadTime:2.46,spread:.0072,hipSpread:.035,moveSpread:.061,recoilPerShot:.016,ergonomics:.7,weight:3.52});
variant('smg-roomservice','smg-cutter','Room Service','It fits under a napkin. The Concierge keeps it polished and has never had to reload it twice.',
  {family:'SMG',calibre:'.45 ACP',rpm:690,magSize:18,reloadTime:1.94,ergonomics:.95,weight:1.94,hipSpread:.015});
variant('rifle-lockdown','rifle-drift','Lockdown','The Warden\u2019s rifle. Heavy enough that a long burst stays where it was put.',
  {family:'assault rifle',rpm:500,magSize:22,reloadTime:3.24,spread:.0105,hipSpread:.043,moveSpread:.088,recoilPerShot:.025,recoilMax:.17,ergonomics:.43,weight:5.12});

// Five with a way of working nothing else here has. `burst` rounds to one pull, then `burstRest` before the next. `hush` is a silencer that is part of the gun.
variant('carbine-tern','carbine-marker','Tern Burst','A service rifle that fires three to a pull. Less spent, more of it where you meant.',
  {family:'assault rifle',calibre:'5.56',modes:[FIRE_MODE.SEMI,FIRE_MODE.BURST],burst:3,burstRest:.21,rpm:870,reloadTime:2.68,spread:.0084,hipSpread:.031,recoilPerShot:.017,ergonomics:.72,weight:3.36});
variant('pistol-hornet','pistol-mk3','Hornet Auto','A full-auto nine for the holster. Twenty rounds, gone in a second and a half if you let it.',
  {modes:[FIRE_MODE.SEMI,FIRE_MODE.AUTO],rpm:920,magSize:20,reloadTime:2.06,spread:.021,hipSpread:.028,recoilPerShot:.027,recoilMax:.2,ergonomics:.84,weight:1.14});
variant('carbine-moth','carbine-marker','Moth .300','Silenced from the inside, so the muzzle stays free. The rounds leave slowly, and plate stops them sooner.',
  {family:'assault rifle',calibre:'.300',rpm:600,magSize:20,reloadTime:2.52,spread:.0112,hipSpread:.029,moveSpread:.056,recoilPerShot:.02,velocityFactor:.8,ergonomics:.76,weight:3.46,hush:.33,pierce:.78});
variant('rifle-saddler','rifle-kestrel','Saddler .357','A lever-action ranch rifle that eats revolver rounds. Loads one at a time, so top it up whenever it is quiet.',
  {family:'marksman rifle',calibre:'.357',rpm:92,magSize:8,shellTime:.46,reloadTime:3.9,spread:.0054,hipSpread:.033,moveSpread:.056,recoilPerShot:.05,recoilDecay:.5,velocityFactor:1.24,ergonomics:.75,weight:2.98});
variant('rifle-boulder','rifle-drift','Boulder LMG','Fifty rounds of 7.62 on a slow, heavy beat. Put it down on something and nobody crosses that street.',
  {family:'LMG',modes:[FIRE_MODE.AUTO],rpm:430,magSize:50,reloadTime:5.1,spread:.0112,moveSpread:.116,hipSpread:.061,recoilPerShot:.019,recoilMax:.16,ergonomics:.27,weight:9.3});

export function weapon(id) {
  const w = WEAPONS[id];
  if (!w) throw new Error(`unknown weapon: ${id}`);
  return w;
}

// One template per gun for all actors, inspection, practice and prediction.
// Assign after variants are built so unrelated derived weapons stay intact.
const handling = (id,spread,recoilPerShot,recoilMax,moveSpread) =>
  Object.assign(weapon(id),{spread,recoilPerShot,recoilMax,moveSpread,sightControl:.54});
handling('smg-rattle',.020,  .0145, .150, .049);
handling('smg-pipit', .018,  .0125, .135, .039);
handling('smg-cutter',.016,  .012,  .135, .046);
handling('smg-wasp',  .017,  .015,  .145, .044);
handling('smg-dart',  .019,  .016,  .150, .043);
handling('smg-tug',   .014,  .0105, .130, .055);
handling('smg-shrew', .018,  .0115, .140, .045);
handling('smg-swift', .015,  .0105, .135, .039);
handling('smg-spur',  .018,  .0175, .150, .034);
handling('smg-kite',  .0145, .019,  .160, .046);
handling('smg-stoker',.0165, .015,  .150, .050);
handling('smg-lowtide',.0135,.0095, .125, .052);
handling('smg-roomservice',.019,.018,.150, .030);
// Compatibility export for earlier inspection and range clients.
export const playerWeapon = weapon;

export function weaponIds() { return Object.keys(WEAPONS); }

/** Which gun went off, as a number for the wire. The same list in the same order at both ends; from HUSHED up is with a can on. */
export const HUSHED = 256;
export function gunTag(id, quiet) { return weaponIds().indexOf(id) + (quiet ? HUSHED : 0); }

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
  const dirt=Math.max(0,Math.min(1,((w.fouling||0)-45)/55))*.009;
  return wear + (1-wear)*(dirt+(1-dirt)*(round?.jam || 0));
}

/** Durability spent per trigger pull. A gun is good for roughly fifteen magazines. */
export const WEAR_PER_SHOT = 0.16;

/** Combined effect of fitted attachments, as multipliers. */
export function modEffects(w, lookup, idle = null) {
  const e = { loud: 1, spread: 1, recoil: 1, ads: 1, zoom: 1, hip: 1, moving: 1 };
  if (w && w.mods) {
    for (const m of Object.values(w.mods)) {
      if (!m) continue;
      const d = lookup(m.id);
      if (idle?.(d)) continue;
      for (const k of Object.keys(e)) if (d[k]) e[k] *= d[k];
    }
  }
  // A silencer that is part of the gun. Another one in front of it does not add up: the better of the two counts.
  const hush = w && WEAPONS[w.id]?.hush;
  if (hush) e.loud = Math.min(hush, e.loud) * Math.max(1, e.loud);
  return e;
}
