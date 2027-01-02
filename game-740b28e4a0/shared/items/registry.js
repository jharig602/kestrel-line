import {FIRE_BOTTLE} from '../tuning.js';
import { BIG_FINDS } from './bigFinds.js';
import { LOCKERS } from '../tuning.js';
import { supply } from './lineSupply.js';
import { dressLoot } from './foundWear.js';
import { outfit } from '../items/outfit.js';
import { EVIDENCE, BOSS_FILES } from '../data/evidence.js';
import { KEYS } from '../data/fieldwork.js';
import { finds, dispatch } from './finds.js';
/**
 * Every item in the game, in one table.
 *
 * Weapons, armour and ammunition keep their combat numbers in their own files; this adds
 * what an inventory, a trader and a loot table need to know about them (footprint, price,
 * rarity) and defines everything else outright. `itemDef(id)` is the only lookup.
 *
 *   w, h     footprint in inventory cells
 *   price    base value in marks. Traders and the flea market both work from it
 *   rarity   0 common .. 4 unique. Drives loot weighting and the colour in the UI
 *   kg       weight. Total carried weight drains stamina
 *   stack    most that fit in one cell
 */

import { SHELF, STREAMERS } from './streamers.js';
import { WEAPONS, carryWeapon } from './weapons.js';
import { loadOrder } from './feed.js';
import { AMMO } from './ammo.js';
import { ARMOUR_ITEMS, wearArmour } from './armour.js';

export const RARITY = ['Common', 'Uncommon', 'Rare', 'Exotic', 'Unique'];

const W = (w, h, price, rarity) => ({ w, h, price, rarity });
const WEAPON_META = {
  'carbine-nightmail':W(4,2,148000,4), 'smg-lowtide':W(3,2,132000,4), 'shotgun-highwater':W(5,1,126000,4),
  'rifle-oldgrowth':W(5,2,154000,4), 'rifle-foolsgold':W(4,2,162000,4), 'carbine-callsign':W(4,2,151000,4),
  'smg-roomservice':W(3,2,139000,4), 'rifle-lockdown':W(5,2,158000,4),
  'carbine-tern':W(4,2,37200,1), 'pistol-hornet':W(2,1,18400,1), 'carbine-moth':W(4,2,49800,2),
  'rifle-saddler':W(5,1,21600,1), 'rifle-boulder':W(5,2,112000,3),
  'carbine-rook':W(4,2,35400,1), 'carbine-basin':W(5,2,54200,2),
  'smg-spur':W(3,2,21800,1), 'smg-kite':W(3,2,37200,2),
  'shotgun-boar':W(5,2,29400,2), 'rifle-rampart':W(5,2,58400,2),
  'rifle-ash':W(5,2,81000,3), 'rifle-hail':W(5,2,88600,3),
  'revolver-torch':W(2,1,14400,1), 'revolver-bison':W(3,1,28200,2),
  'smg-dart':W(3,2,17200,1),'smg-tug':W(3,2,28600,2),
  'carbine-slate':W(4,2,38300,2),'carbine-larch':W(5,2,42700,2),
  'rifle-pike':W(5,2,65700,3),'rifle-breakwater':W(5,2,73100,3),
  'shotgun-heath':W(3,1,12800,1),'shotgun-patrol':W(5,1,26500,2),
  'smg-wasp':W(3,2,22500,1),'shotgun-cairn':W(4,1,20700,1),
  'carbine-spruce':W(4,2,33700,2),'rifle-heron':W(4,2,54900,2),
  'smg-pipit': W(3,2,14100,1), 'carbine-rime': W(4,2,22800,1), 'shotgun-bell': W(5,1,23800,1),
  'rifle-signal': W(5,2,58500,2), 'carbine-switch': W(4,2,49500,2),
  'revolver-wren':W(2,1,4600,0), 'revolver-marshal':W(2,1,9900,1),
  'pistol-union':W(2,1,8800,0), 'pistol-fjord':W(2,1,15800,1), 'pistol-gilt':W(2,1,32600,2),
  'shotgun-stub':W(2,1,4500,0), 'shotgun-twin':W(2,1,10900,1),
  'pistol-zarya':W(2,1,6900,0), 'pistol-volna':W(2,1,5500,0),
  'pistol-jade':W(2,1,9100,1), 'pistol-crane':W(2,1,10700,1),
  'pistol-brno':W(2,1,12500,1), 'pistol-adler':W(2,1,14900,1),
  'pistol-mk3': W(2, 1, 6200, 0), 'smg-rattle': W(3, 2, 9800, 0), 'smg-cutter': W(3, 2, 19500, 1),
  'carbine-talus': W(4,2,32700,1), 'carbine-summit': W(5,2,48400,2),
  'smg-shrew': W(3,2,19900,1), 'smg-swift': W(4,2,36200,2),
  'shotgun-alder': W(4,2,15400,0), 'shotgun-weir': W(5,2,35600,2),
  'rifle-cirque': W(5,2,68500,2), 'rifle-spire': W(5,2,94600,3),
  'rifle-anvil': W(5,2,98500,3), 'rifle-sleet': W(5,2,72200,2),
  'carbine-line': W(4, 2, 17500, 0), 'carbine-marker': W(4, 2, 34000, 1),
  'rifle-kestrel': W(5, 2, 46000, 2), 'rifle-drift': W(4, 2, 58000, 2),
  'shotgun-farm': W(4, 1, 5200, 0), 'shotgun-drover': W(4, 1, 15500, 1),
  'rifle-registrar': W(5, 2, 165000, 4),
  'shotgun-sluice':W(4,2,37400,2), 'shotgun-thresher':W(5,2,86500,3), 'shotgun-plover':W(4,2,21900,1), 'pistol-needle':W(2,1,16800,1),
  'smg-stoker':W(3,2,18600,1), 'carbine-bearing':W(4,2,57800,2), 'rifle-lantern':W(5,2,49200,2),
  'rifle-curlew':W(5,1,26500,1), 'rifle-thistle':W(5,2,44800,1), 'rifle-skua':W(5,2,71500,2), 'rifle-gannet':W(6,2,148000,3),
};
const AMMO_META = {
  '12g-magnum':[148,1],'12g-flechette':[262,2],'12g-ripper':[236,2],'12g-ap':[395,3],'12g-fire':[284,2],'20g-magnum':[116,1],'20g-ap':[318,3],
  '9mm-ripper':[138,2],'45-ripper':[172,2],'45-core':[206,2],'10mm-hp':[142,1],'57-hp':[98,1],'556-hp':[154,1],'556-trace':[128,1],
  '762-trace':[178,1],'762-fire':[342,3],'300-sub':[186,2],'68-ap':[356,3],
  '762-match':[242,2],'300wm-match':[264,1],'300wm-ap':[465,3],'50bmg-ball':[640,2],'50bmg-ap':[985,3],
  '300-ball':[124,1],'300-core':[249,2],'357-flat':[85,1],'357-jacket':[171,2],
  '38-lead':[34,0],'38-plus':[76,1],'45-ball':[58,0],'45-hp':[108,1],
  '10mm-ball':[94,1],'10mm-core':[220,2],'50-ball':[195,2],'50-hp':[240,2],
  '762x25-ball':[51,0],'762x25-steel':[150,2],
  '556-ball':[106,1],
  '556-tip':[232,2],
  '57-ball':[66,0],
  '57-core':[146,2],
  '20g-buck':[78,0],
  '20g-slug':[128,1],
  '338-match':[318,2],
  '338-ap':[590,3],
  '68-ball':[128,1],
  '68-trace':[211,2],
  '9mm-trace':[72,1],'545-patrol':[195,2],'762-soft':[165,1],'12g-field':[105,1],
  '9mm-ball': [38, 0], '9mm-hollow': [70, 1], '9mm-steel': [165, 2],
  '545-standard': [85, 0], '545-hp': [120, 1], '545-ap': [390, 3], '545-tracer': [95, 1],
  '762-standard': [140, 1], '762-ap': [560, 3],
  '12g-buck': [95, 0], '12g-slug': [150, 1],
};
const ARMOUR_META = {
  'rig-quay':W(3,3,35600,2),'helm-patrol':W(2,2,11900,1),
  'rig-canvas': W(3, 3, 5500, 0), 'rig-scout': W(3, 3, 24000, 1), 'rig-linesman': W(3, 3, 46000, 2),
  'rig-quartermaster': W(3, 4, 92000, 3), 'rig-revetment': W(4, 4, 168000, 3),
  'helm-liner': W(2, 2, 2400, 0), 'helm-signals': W(2, 2, 17500, 1), 'helm-breaker': W(2, 2, 39000, 2),
};

const D = {};
const put = (id, o) => { if (D[id]) throw new Error(`Two items are called ${id}`); D[id] = { id, w: 1, h: 1, rarity: 0, kg: 0.2, stack: 1, ...o }; };

for (const [id, d] of Object.entries(WEAPONS)) {
  const magId = d.shellTime || d.pellets > 1 && !d.boxed || d.cylinder ? null : 'mag-' + id;
  if (magId) put(magId, { type: 'magazine', name: d.name + ' · ' + d.magSize + ' rd', gunId: id,
    capacity: d.magSize, price: 300 + d.magSize * 20, kg: .07 + .004 * d.magSize,
    desc: 'Detachable magazine for the ' + d.name + '. Load matching ' + d.calibre + ' rounds.' });
  const extendedId = magId && 'long-' + id;
  if (extendedId) {
    const capacity = Math.ceil(d.magSize * 1.5);
    put(extendedId, { type: 'magazine', gunId: id, capacity, extended: true, rarity: 1,
      name: d.name + ' XL · ' + capacity + ' rd', price: 2700 + capacity * 60,
      kg: .14 + capacity * .005, desc: 'Extended magazine. Carries more ammunition at a weight penalty.' });
  }
  const reserveId = magId && 'reserve-' + id;
  if (reserveId) {
    const capacity = d.magSize * 2, drum = /^(smg|carbine|shotgun)-/.test(id);
    put(reserveId, { type:'magazine', gunId:id, capacity, extended:true, reserve:true, drum,
      name:d.name + (drum ? ' Drum' : ' Reserve') + ' · ' + capacity + ' rd',
      kg:.34 + capacity*.009, price:6900 + capacity*90, rarity:2,
      desc:'Double capacity for the ' + d.name + '. Heavy even when empty. Takes ' + d.calibre + ' rounds.' });
  }
  put(id, { type: 'weapon', sidearm: !!d.sidearm, reserveId, extendedId, magId, name: d.name, kg: d.weight, desc: d.desc, ...WEAPON_META[id] });
}
for (const [id, d] of Object.entries(AMMO)) {
  const [price, rarity] = AMMO_META[id];
  put(id, {
    type: 'ammo', name: d.name, price, rarity, kg: ['12g','20g'].includes(d.calibre) ? 0.045 : 0.012,
    stack: ['12g','20g'].includes(d.calibre) ? 20 : 60,
  });
}
const rigSizes = {
  'rig-quay':[3,2],
  'rig-canvas': [2, 1], 'rig-scout': [3, 1], 'rig-linesman': [4, 1],
  'rig-quartermaster': [3, 2], 'rig-revetment': [4, 2],
};
for (const {id,name,kg,family,size:[w,h],grid,bulk,tier,price,protection} of outfit) {
  const meta=W(w,h,price,tier-1);
  if (!protection) put(id,{type:'backpack',name,kg,grid,bulk,...meta,
    ...(id==='bag-aid'?{desc:'Treatment takes 12% less time with medicine from this pack.'}:{})});
  else {
    ARMOUR_META[id]={...meta,family};
    if (grid) rigSizes[id]=grid;
  }
}
for (const [id, d] of Object.entries(ARMOUR_ITEMS)) {
  put(id, { type: d.slot, name: d.name, kg: d.weight, ...ARMOUR_META[id] });
  if (rigSizes[id]) {
    const [w, h] = rigSizes[id];
    const utility=['rig-sorter','rig-pathfinder','rig-redoubt'].includes(id);
    Object.assign(D[id], { grid: [w, h], takes: ['magazine', 'ammo', 'grenade',...(utility?['med']:[])],
      desc: w * h + ' pockets for magazines, ammo, grenades'+(utility?' and medicine':'')+'. Reload 20% faster from here. Contents are uninsured.' });
  }
}

// --- bags: their size is the size of the decision -------------------------------------
put('bag-sling', { type: 'backpack', name: 'Post Sling', w: 3, h: 2, price: 4200, kg: 0.5, grid: [4, 3], bulk: 0 });
put('bag-day', { type: 'backpack', name: 'Day Pack', w: 3, h: 3, price: 12500, rarity: 1, kg: 0.9, grid: [5, 4], bulk: 0.01 });
put('bag-line', { type: 'backpack', name: 'Line Pack', w: 4, h: 4, price: 31000, rarity: 2, kg: 1.8, grid: [6, 5], bulk: 0.03 });
// Boxes that stay at home. Each takes less room in the stash than it gives, and most only take one sort of thing: a type or a tag.
put('case-rounds', { type: 'case', name: 'Cartridge Tin', w: 2, h: 2, price: 26000, rarity: 1, kg: 2, grid: [5, 5], takes: ['ammo', 'magazine'], desc: 'For ammunition and magazines. Stays in the stash.' });
put('case-med', { type: 'case', name: 'Dispensary Box', w: 2, h: 2, price: 30000, rarity: 1, kg: 2, grid: [5, 5], takes: ['med', 'food'], desc: 'For medicine you can use, food and drink. Stays in the stash.' });
put('case-value', { type: 'case', name: 'Claims Strongbox', w: 2, h: 2, price: 60000, rarity: 2, kg: 6, grid: [6, 5], takes: ['value', 'streamer', 'key', 'keyring', 'wallet', 'cash', 'money', 'doc', 'tags'], desc: 'For money, keys, papers and valuables. Stays in the stash.' });
put('case-junk', { type: 'case', name: 'Salvage Crate', w: 3, h: 2, price: 45000, rarity: 1, kg: 5, grid: [8, 7], takes: ['tool', 'electronics', 'house', 'military', 'medical', 'food', 'tags'], desc: 'For tools, electronics, household goods, army surplus and other ordinary finds. Stays in the stash.' });
put('case-guest', { type: 'case', name: 'Guest Cabinet', w: 2, h: 2, price: 40000, rarity: 2, kg: 5, grid: [10, 8], takes: ['streamer'], desc: 'Two shelves for keepsakes from guests, with room for one of each. Stays in the stash.' });
put('case-guns', { type: 'case', name: 'Rifle Crate', w: 5, h: 2, price: 85000, rarity: 2, kg: 9, grid: [6, 8], takes: ['weapon', 'mod', 'magazine'], desc: 'For guns, what goes on them and magazines. Stays in the stash.' });
put('case-tags', { type: 'case', name: 'Dog Tag Case', w: 1, h: 1, price: 24000, rarity: 1, kg: 1, grid: [10, 10], takes: ['tags'], desc: 'For Viper and Weasel tags, with room for 100. Stays in the stash.' });
put('case-trunk', { type: 'case', name: 'Billet Trunk', w: 4, h: 3, price: 160000, rarity: 3, kg: 12, grid: [9, 7], desc: 'For anything but another box or a packed bag. Stays in the stash.' });
// What a station gives: one for each level, and the one takes the place of the other when the station is raised (server/lockers.js). Never sold, sent or carried out.
for (const [id, k] of Object.entries(LOCKERS)) k.ROWS.forEach((rows, n) => n && put(`safe-${id}-${n}`, { type: 'case', name: `${k.name} ${'I II III IV V'.split(' ')[n - 1]}`, w: 2, h: 3, price: 0, rarity: 2, kg: 60, built: k.station, grid: [10, rows],
  takes: id === 'arms' ? ['weapon', 'mod', 'magazine'] : ['body', 'helmet', 'backpack', 'wearable'], desc: `${id === 'arms' ? 'For guns, what goes on them and magazines' : 'For armor, helmets, packs and what you wear'}. Bolted to the floor: it comes with the ${id === 'arms' ? 'Gun Workshop' : 'Coat Rack'} and grows with it.` }));
put('bag-freight', { type: 'backpack', name: 'Freight Frame', w: 4, h: 5, price: 74000, rarity: 3, kg: 3.4, grid: [7, 6], bulk: 0.06 });

// --- attachments ----------------------------------------------------------------------
put('bag-courier',{type:'backpack',name:'Courier Rolltop',w:3,h:3,price:21800,rarity:1,kg:1.34,grid:[4,7],bulk:.02});
// Field accessories. Light and laser are separate rails. Beam [cosine of
// half angle, falloff distance] affects the visible picture only.
const fitting = (key, slot, name, price, kg, desc, props) => put('mod-'+key, {
  type:'mod', slot, name, price, kg, desc, rarity:1, atVessel:true, modeled:true, ...props
});
fitting('mantle','muzzle','Mantle .300',24600,.45,'Rook and Basin. Quieter report and less flash at a cost to moving accuracy.',{guns:['carbine-rook','carbine-basin'],family:'assault rifle',loud:.39,flare:.22,moving:1.12,w:2,rarity:2});
fitting('finch','grip','Finch Palm Rest',11000,.21,'Spur and Kite. Better hip accuracy and less climb, slower to settle on the move.',{guns:['smg-spur','smg-kite'],family:'SMG',recoil:.86,hip:.74,moving:1.12});
fitting('talon','muzzle','Talon 5.56 Comp',13900,.24,'Talus and Summit assault rifles. Less climb, louder shots.',{guns:['carbine-talus', 'carbine-summit'],family:'assault rifle',recoil:.76,loud:1.17,flare:.8});
fitting('skate','grip','Skate Handstop',9200,.12,'Shrew and Swift SMGs. Steadier on the move, more kick.',{guns:['smg-shrew', 'smg-swift'],family:'SMG',moving:.64,hip:.83,recoil:1.08});
fitting('willow','muzzle','Willow 20 Choke',8100,.15,'Alder and Weir shotguns. Tighter spread, more climb.',{guns:['shotgun-alder', 'shotgun-weir'],family:'shotgun',spread:.72,recoil:1.1,flare:1});
fitting('watch','optic','Watchtower Glass',37600,.72,'Sniper rifles. Long view with a movement penalty.',{guns:['rifle-cirque', 'rifle-spire', 'rifle-ash', 'rifle-curlew', 'rifle-thistle', 'rifle-skua', 'rifle-gannet'],family:'sniper rifle',zoom:1.78,ads:.49,moving:1.29,w:2,rarity:2});
fitting('trestle','grip','Trestle Support',18200,.68,'Anvil and Sleet LMGs. Controls climb at the cost of hip and moving accuracy.',{guns:['rifle-sleet', 'rifle-anvil'],family:'LMG',recoil:.71,hip:1.21,moving:1.28,w:2,rarity:2});
fitting('port','optic','Port Window',10800,.13,'Open sight with a wide view.',{zoom:1.12,ads:.87,hip:.93});
fitting('alpine','optic','Alpine Glass',31900,.58,'Long sight with a tight picture. Best standing still.',{zoom:1.66,ads:.51,moving:1.16,w:2,rarity:2});
fitting('ember','muzzle','Ember Vent',12900,.23,'Low flash and less climb, with a sharp report.',{flare:.34,recoil:.84,loud:1.08});
fitting('hollow','muzzle','Hollow Silencer',28200,.41,'Quiet and steady, but heavier on the move.',{loud:.32,flare:.16,recoil:.94,moving:1.1,w:2,rarity:2});
fitting('hook','grip','Dock Hook',7100,.14,'Keeps the muzzle steady on the move.',{moving:.67,hip:.96,recoil:1.08});
fitting('ridge','grip','Ridge Palm Grip',11400,.26,'Firmer hold for aimed bursts at the cost of hip accuracy.',{recoil:.85,ads:.9,hip:1.13});
fitting('ash','stock','Ashwood Stock',15100,.53,'Heavy furniture for a steady aim.',{ads:.88,recoil:.87,moving:1.14,rarity:2});
fitting('fold','stock','Tern Folding Stock',10400,.21,'Lighter on the move. More climb in bursts.',{moving:.82,hip:.89,recoil:1.12});
fitting('rose','laser','Rose Pointer',9800,.09,'Rose dot for quick hip shots.',{hip:.61,ads:1.05,dot:'#ff7a9b'});
fitting('lime','laser','Lime Tracker',14800,.14,'Lime dot for firing on the move.',{moving:.74,hip:.8,dot:'#cbf567',rarity:2});
fitting('fan','light','Platform Flood',7900,.13,'Wide pool of light for tight rooms.',{beam:[.69,5.5]});
fitting('tower','light','Tower Lamp',16000,.35,'A narrow searchlight for the long platforms.',{beam:[.969,13],moving:1.05,rarity:2});
fitting('bark','grip','Bark Palm Rest',9200,.16,'A steady aim while walking.',{moving:.73,ads:.94,hip:1.06});
fitting('dawn','light','Dawn Lamp',9900,.21,'Medium-width amber search beam.',{beam:[.885,9]});
fitting('baffle','muzzle','Baffle Shroud',14600,.31,'Cuts flash and noise with extra recoil.',{flare:.22,loud:.64,recoil:1.09});
fitting('cinder','laser','Cinder Laser',10500,.11,'Amber dot for close shots.',{hip:.67,moving:.94,dot:'#ffac49'});
fitting('fern','laser','Fern Laser',12600,.12,'Green dot. Tighter hip fire while moving.',{hip:.74,moving:.82,dot:'#69fa8d'});
fitting('glacier','laser','Glacier Laser',15400,.16,'Ice-blue dot. Tight hip fire, less steady on the move.',{hip:.52,moving:1.09,dot:'#63dbff',rarity:2});
fitting('flood','light','Lantern Floodlight',6300,.18,'Aim to light a wide area nearby.',{beam:[.77,6]});
fitting('spot','light','Spire Spotlight',11300,.26,'Aim for a narrow beam with longer reach.',{beam:[.953,12]});
fitting('fins','muzzle','Fin Compensator',11900,.24,'Steadier bursts and tighter spread. Louder report.',{recoil:.79,spread:.91,loud:1.17});
fitting('veil','muzzle','Dusk Flash Hider',9500,.15,'Reduces your muzzle flare and slightly softens the report.',{flare:.19,loud:.92});
fitting('reed','muzzle','Reed Silencer',19700,.29,'Short and light. Cuts report distance by 58%.',{loud:.42,spread:1.05});
fitting('midnight','muzzle','Midnight Silencer',36800,.68,'Quietest report. Heavier and less steady in motion.',{loud:.21,moving:1.15,w:2,rarity:3});
fitting('wedge','grip','Wedge Grip',6700,.18,'More control when moving and firing from the hip.',{moving:.82,hip:.87});
fitting('brace','grip','Hauler Grip',13500,.32,'Strong recoil control at the cost of mobility while firing.',{recoil:.7,moving:1.17,rarity:2});
fitting('cheek','stock','Summit Cheek Rest',12600,.42,'Less spread when aiming. Slightly wider hip spread.',{ads:.83,hip:1.06});
fitting('halo','optic','Halo Sight',14300,.22,'Amber lens with modest zoom and steadier aimed fire.',{ads:.75,zoom:1.3});
put('mod-handstop', { type:'mod', atVessel:true, slot:'grip', name:'Trail Handstop', price:4600, kg:.11, moving:.74, recoil:.95, desc:'Reduces movement spread.' });
put('mod-grip', { type:'mod', atVessel:true, slot:'grip', name:'Anchor Grip', price:8100, kg:.23, rarity:1, recoil:.81, moving:1.08, desc:'Steady in bursts, less accurate on the move.' });
put('mod-stock', { type:'mod', atVessel:true, slot:'stock', name:'Ridge Stock', price:9300, kg:.37, recoil:.85, moving:1.08, desc:'Settles recoil at the expense of movement accuracy.' });
put('mod-wire', { type:'mod', atVessel:true, slot:'stock', name:'Wire Stock', price:5200, kg:.12, moving:.78, recoil:1.06, desc:'Agile but with slightly more kick.' });
put('mod-laser', { type:'mod', atVessel:true, slot:'laser', name:'Ember Laser', price:8300, kg:.08, rarity:1, hip:.67, desc:'Red aiming point and tighter hip fire.' });
put('mod-prism', { type:'mod', atVessel:true, slot:'optic', name:'Frost Prism', price:18000, kg:.31, rarity:2, ads:.68, zoom:1.45, desc:'A midrange optic with a fine aiming mark.' });
put('mod-hush', { type:'mod', atVessel:true, slot:'muzzle', name:'Short Hush', price:16500, kg:.22, rarity:1, loud:.49, recoil:1.06, desc:'A lighter suppressor with a little more kick.' });
put('mod-can', { type: 'mod', slot: 'muzzle', name: 'Baffle Can', w: 2, h: 1, price: 27000, rarity: 2, kg: 0.5, loud: 0.28, spread: 0.96, desc: 'Cuts how far a shot carries by about 70%.' });
put('mod-brake', { type: 'mod', slot: 'muzzle', name: 'Slotted Brake', price: 8800, rarity: 1, kg: 0.2, loud: 1.12, recoil: 0.72, desc: 'Much less climb. Slightly louder.' });
put('mod-reflex', { type: 'mod', slot: 'optic', name: 'Reflex Sight', price: 11500, rarity: 1, ads: 0.8, zoom: 1.2, desc: 'Tighter aimed fire and a little more reach.' });
put('mod-scope', { type: 'mod', slot: 'optic', name: 'Survey Scope', w: 2, h: 1, price: 26500, rarity: 2, kg: 0.5, ads: 0.55, zoom: 1.75, desc: 'Precise, and lets you look a long way ahead.' });

// --- medical ------------------------------------------------------------------------
// Single-use remote cameras. All four are available from Vessel.
for (const [model,name,speed,seconds,kg,price] of [
  ['moth','Moth',6,100,.48,6900], ['badger','Badger',3.8,180,.83,5200]
]) for (const strike of [false,true]) {
  const battery = strike ? Math.floor(seconds*.6) : seconds;
  put('d-'+model+(strike?'-strike':''), {
    type:'drone',modeled:true,tag:'military',atVessel:true,model,speed,battery,strike,
    name:name+' · '+(model==='moth'?'Flyer':'Rover')+(strike?' HE':' Scout'),
    w:2,price:price+(strike?6700:0),kg:kg+(strike ? .32 : 0),rarity:strike?2:1,
    desc:'Launch from your raid bag. Move to steer, park to watch on the move. Land it and pick it up again · '+battery+' s a raid · 55 m link.'+
      (strike?' Remote blast hits everyone within 5 m, including you.':'')
  });
}

put('g-bottle', {modelled:true,type:'grenade',tag:'military',name:'Fire bottle',price:FIRE_BOTTLE.PRICE,kg:.68,rarity:3,
  desc:'Burns a three metre patch for twelve seconds. Lasts longer inside. Rain and snow put it out sooner.'});
put('g-frag', { type:'grenade', tag:'military', atVessel:true, name:'Grouse · Frag', price:4400, kg:.42, rarity:1, desc:'Damages exposed targets within 5 m. Keep clear of the landing point.' });
put('g-smoke', { type:'grenade', tag:'military', atVessel:true, name:'Drift · Smoke', price:2400, kg:.34, desc:'Screens movement for 12 seconds. Bullets can pass through the cloud.' });
put('g-flash', { type:'grenade', tag:'military', atVessel:true, name:'Flare · Flashbang', price:3100, kg:.27, rarity:1, desc:'Dazzles nearby targets. Turn away or get behind cover to reduce the effect.' });

put('med-bandage', { type: 'med', name: 'Field Dressing', price: 900, uses: 2, time: 2.2, fixes: ['light-bleed'], desc: 'Stops one light bleed.' });
put('med-dressings', { type: 'med', name: 'Pressure Dressings', price: 3000, rarity: 1, uses: 5, time: 1.4, fixes: ['light-bleed'], desc: 'Five dressings that go on quickly. Each stops one light bleed.' });
put('med-tourniquet', { type: 'med', wide: true, name: 'Tourniquet', price: 2100, uses: 1, time: 2.8, fixes: ['heavy-bleed', 'light-bleed'], desc: 'Stops every bleed in one arm, one leg, the trunk or the neck.' });
put('med-splint', { type: 'med', name: 'Alu Splint', price: 2600, uses: 2, time: 4.5, fixes: ['fracture'], desc: 'Sets one broken bone.' });
put('med-tin', { type: 'med', wide: true, name: 'Glovebox Tin', price: 4200, pool: 110, each: 55, level: 1, time: 2.6, fixes: ['light-bleed'], desc: 'Restores health to a whole limb.' });
put('med-pouch', { type: 'med', wide: true, name: 'Walker Pouch', w: 2, h: 1, price: 8200, rarity: 1, kg: 0.4, pool: 210, each: 70, level: 2, time: 2.3, fixes: ['light-bleed'], desc: 'Restores a whole limb and stops light bleeds in it.' });
put('med-field', { type: 'med', wide: true, name: 'Field Kit', w: 1, h: 2, price: 13500, rarity: 1, kg: 0.7, pool: 320, each: 90, level: 3, time: 2.1, fixes: ['light-bleed', 'heavy-bleed'], desc: 'Restores a whole limb and stops any bleed in it.' });
put('med-case', { type: 'med', wide: true, name: 'Aid Post Case', w: 2, h: 2, price: 31000, rarity: 2, kg: 1.6, pool: 700, each: 120, level: 4, time: 1.9, fixes: ['light-bleed', 'heavy-bleed'], desc: 'Restores a whole limb quickly and stops any bleed in it. Lasts several raids.' });
put('med-satchel', { type: 'med', wide: true, name: 'Ward Satchel', w: 3, h: 2, price: 72000, rarity: 3, kg: 2.8, pool: 1500, each: 170, level: 5, time: 1.6, fixes: ['light-bleed', 'heavy-bleed', 'fracture'], desc: 'Everything a ward sister could carry. Restores a limb, stops any bleed and sets breaks.' });
put('med-mend', { type: 'med', wide: true, name: 'Bothy Kit', w: 1, h: 2, price: 9500, rarity: 1, kg: 0.5, uses: 2, keep: 0.45, level: 1, time: 12, fixes: ['blacked'], desc: 'Rough repairs for a destroyed limb. It works again, with under half its health. You cannot move while you do it.' });
put('med-surgery', { type: 'med', wide: true, name: 'Ridgeway Surgical Roll', w: 2, h: 1, price: 24000, rarity: 2, kg: 0.5, uses: 3, keep: 0.6, level: 2, time: 9, fixes: ['blacked'], desc: 'Repairs a destroyed limb and leaves it a little over half its health. You cannot move while you do it.' });
put('med-survival', { type: 'med', wide: true, name: 'Hard Weather Kit', w: 3, h: 1, price: 58000, rarity: 3, kg: 1.4, uses: 8, keep: 0.8, level: 3, time: 6.5, fixes: ['blacked', 'fracture'], desc: 'Repairs a destroyed limb almost as good as new, and sets breaks. You cannot move while you repair a limb.' });
put('med-pills', { type: 'med', name: 'Painkillers', price: 3800, uses: 4, time: 1.6, buff: 'pain', dur: 120, desc: 'Walk, run and aim as if nothing were broken, for two minutes.' });
put('med-stim', { type: 'med', name: 'Cold Start', price: 19500, rarity: 2, uses: 1, time: 1.0, buff: 'stim', dur: 60, desc: 'A minute of never getting tired, and slow healing.' });

// For somebody else. `revive` is how much of what matters it gives them back. See server/mates.js.
put('med-kick', { type: 'med', name: 'Kick Start', price: 6500, rarity: 1, uses: 1, time: 6, revive: 0.25, desc: 'One hard shot for the heart. Gets a friend who is down back on their feet, just about.' });
put('med-defib', { type: 'med', name: 'Field Defibrillator', w: 2, h: 2, price: 34000, rarity: 2, kg: 1.8, uses: 5, time: 4, revive: 0.45, desc: 'Gets a friend who is down back up, faster and in better shape than a shot does. Five charges.' });

// --- keys -----------------------------------------------------------------------------
// Money you can pick up. All of it is banked the moment you are home, so there is never any in the stash.
put('cash', { type: 'cash', name: 'Banknotes', price: 1, stack: 5000, kg: 0.00002, desc: 'Added to your money when you get home.' });
export const CURRENCIES = ['usd', 'eur', 'l-doge', 'l-btc', 'l-eth'];
// Other people's money. It stays what it is until you change it: shared/data/money.js.
put('usd', { type: 'money', name: 'US Dollars', price: 10, stack: 1000, kg: 0.00002, desc: 'Good anywhere. Change it for marks from your money at the top of the screen.' });
put('eur', { type: 'money', name: 'Euros', price: 11, stack: 1000, kg: 0.00002, desc: 'Crisp, and from somewhere with working lights. Change it for marks from your money at the top of the screen.' });
put('l-doge', { type: 'money', name: 'Dogecoin', price: 2, stack: 5000, kg: 0.00002, desc: 'Much coin. Very mountain. Change it for marks from your money at the top of the screen.' });
// Things that hold other things. `holds` is the type of what goes in, `room` how much of it.
put('wallet', { type: 'wallet', tag: 'house', name: 'Hide Wallet', price: 2400, kg: 0.12, holds: 'cash', room: 50000, desc: 'Holds marks, dollars, euros and all three coins. Pickups go straight in. Tap to withdraw by currency.' });
put('keyring', { type: 'keyring', tag: 'house', name: 'Key Ring', price: 3800, rarity: 1, kg: 0.06, holds: 'key', room: 8, desc: 'Keys you pick up go straight onto it, and open doors from there.' });
put('key-registry', { type: 'key', name: 'Registry Safe Key', price: 42000, rarity: 3, kg: 0.05, desc: 'Kestrel Crossing. Opens the strongbox upstairs in the customs hall.' });
put('key-suite', { type: 'key', name: 'Suite 9 Key', price: 48000, rarity: 3, kg: 0.05, desc: 'Ski Resort. Opens the strongbox in the top-floor suite.' });
put('key-pump', { type: 'key', name: 'Pump Room Key', price: 45000, rarity: 3, kg: 0.05, desc: 'Tunnel Complex. Opens the strongbox behind the pumps.' });

// --- things worth carrying out ----------------------------------------------------------
const loot = (id, name, w, h, price, rarity, kg, tag, desc) => put(id, { type: 'loot', name, w, h, price, rarity, kg, tag, desc });
loot('l-tape', 'Insulating Tape', 1, 1, 650, 0, 0.1, 'tool');
loot('l-screws', 'Box of Screws', 1, 1, 900, 0, 0.3, 'tool');
loot('l-pliers', 'Lineman Pliers', 1, 1, 1500, 0, 0.4, 'tool');
loot('l-hose', 'Fuel Hose', 2, 1, 1900, 0, 0.6, 'tool');
loot('l-drill', 'Hand Drill', 2, 2, 7800, 1, 2.2, 'tool');
loot('l-motor', 'Lift Motor', 2, 2, 16500, 2, 5.5, 'tool');
// `points`: worn down a little at a time, and shown as a bar on the item. The same way for both.
put('l-clean',{type:'loot',name:'Cleaning Kit',w:1,h:1,price:1200,rarity:0,kg:.18,tag:'tool',uses:200,points:'Cleaning points',
  desc:'Clears fouling from any gun, one point for each percent, at home or in a raid: right-click the kit or the gun and stand still for 6 seconds. Workbench service also removes fouling at home. Crafting and trades consume the whole kit.'});
put('l-repairkit', {type:'loot',name:'Armourer Roll',w:2,h:1,price:21000,rarity:2,kg:1.4,tag:'tool',uses:150,points:'Repair points',
  desc:'Repair armor, helmets and weapons at base. One point treats one point of damage with reduced permanent wear. Crafting and upgrades consume the whole roll.'});
loot('l-battery', 'Lantern Battery', 1, 1, 1800, 0, 0.5, 'electronics');
loot('l-wires', 'Coil of Wire', 1, 1, 1300, 0, 0.3, 'electronics');
loot('l-valve', 'Transmitter Valve', 1, 1, 6200, 1, 0.1, 'electronics');
loot('l-radio', 'Field Radio', 2, 2, 14500, 1, 2.6, 'electronics');
loot('l-circuit', 'Range Computer Board', 1, 1, 23500, 2, 0.2, 'electronics');
loot('l-crypto', 'Cipher Module', 1, 2, 68000, 3, 0.8, 'electronics', 'Somebody will pay a great deal for this and not say why.');
loot('l-soap', 'Bar of Soap', 1, 1, 400, 0, 0.1, 'house');
loot('l-matches', 'Storm Matches', 1, 1, 550, 0, 0.05, 'house');
loot('l-tin', 'Tinned Stew', 1, 1, 1100, 0, 0.5, 'food');
loot('l-coffee', 'Real Coffee', 1, 1, 4800, 1, 0.3, 'food');
loot('l-brandy', 'Depot Brandy', 1, 2, 9200, 1, 1.0, 'food');
loot('l-watch', 'Officer Watch', 1, 1, 12500, 1, 0.1, 'value');
loot('l-chain', 'Gold Chain', 1, 1, 18500, 2, 0.1, 'value');
loot('l-icon', 'Painted Icon', 2, 2, 39000, 2, 1.2, 'value');
loot('l-goldbar', 'Border Reserve Bar', 1, 1, 86000, 3, 2.0, 'value', 'Stamped by a treasury that no longer exists.');
loot('l-kestrel', 'Bronze Kestrel', 2, 2, 215000, 4, 3.1, 'value', 'The mascot off the top of the barrier post. Everyone thought it was melted down.');
loot('l-saline', 'Saline Bag', 1, 1, 2600, 0, 0.5, 'medical');
loot('l-antibiotic', 'Antibiotics', 1, 1, 8900, 1, 0.1, 'medical');
loot('l-micro', 'Field Microscope', 2, 2, 33000, 2, 2.8, 'medical');
loot('l-powder', 'Powder Tin', 1, 1, 3600, 0, 0.6, 'military');
loot('l-plate', 'Loose Ceramic Plate', 2, 2, 17500, 2, 3.0, 'military');
loot('l-optics', 'Rangefinder', 1, 2, 27500, 2, 0.8, 'military');
loot('l-warhead', 'Guidance Section', 2, 3, 124000, 3, 7.5, 'military', 'Heavy, valuable, and a very bad thing to be found with.');
loot('l-scav-tags', 'Weasel Tag', 1, 1, 1600, 1, 0.02, 'tags', 'Recovered from a player Weasel.');
loot('l-tags', 'Viper Tag', 1, 1, 3200, 1, 0.02, 'tags', 'Cut from somebody who did not make it out.');

// --- the paper trail: found as loot, readable, and wanted by handlers -----------------
const doc = (id, name, desc) => put(id, { type: 'doc', name, price: 7500, rarity: 2, kg: 0.05, tag: 'doc', desc });
doc('doc-manifest', 'Withdrawal Manifest', 'SCHEDULE B, day four. Forty-one lorries, all empty. Someone has written in the margin: "Then what are they guarding?"');
doc('doc-order', 'Order 9, Carbon Copy', 'All posts to stand down at 0400 on the ninth day. Do not signal the other side. The carbon underneath is the same order, same typewriter, in the other language.');
doc('doc-ledger', 'Registry Ledger Page', 'Two columns of transit stamps. The same signature approves both. One hand was running both sides of the crossing.');
doc('doc-tape', 'Ridge Station Tape', 'Forty seconds of static, then a man, calmly: "They are staying. Repeat, the other side is staying." It was transmitted on both frequencies.');
doc('doc-photo', 'Hotel Photograph', 'Six people at a long table, two uniforms, one birthday cake. The date on the back is three weeks before the withdrawal.');
doc('doc-roll', 'Pump Shift Roll', 'Nineteen names signed into the lower tunnel on the ninth day. Nobody signed out.');

put('key-bond', {type:'key', name:'Bonded Store Key',price:32500,rarity:2,kg:.05,desc:'Opens the strongbox at Freight Yard.'});
put('key-relay', {type:'key', name:'Broadcast Key',price:47500,rarity:3,kg:.05,desc:'Opens the strongbox in the Broadcast Hall at Summit Relay.'});
loot('l-fuse','Ceramic Fuse',1,1,1950,0,.08,'electronics','A relay part wrapped in the sports pages.');
loot('l-meter','Analogue Meter',2,1,8100,1,.8,'electronics','Somebody marked the dial with a single red line.');
loot('l-crystal','Quartz Resonator',1,1,13800,2,.12,'electronics','One half of a matched pair.');
loot('l-seal','Lead Freight Seal',1,1,2800,0,.13,'tool','The serial number is still legible.');
loot('l-wrench','Switch Wrench',1,2,4700,1,.8,'tool','Painted orange so the snow would give it back.');
loot('l-eth', 'Ethereum', 1, 1, 92000, 3, 0.02, 'value', 'A whole coin on a steel key card. The Bivouac can mine these, slowly.');
loot('l-btc', 'Bitcoin', 1, 1, 480000, 4, 0.02, 'value', 'One whole coin. Somebody searched a landfill for this.');
// The things people tell stories about. Nothing rolls these by tag: see WINDFALL in server/loot.js.
loot('l-bonds', 'Bearer Bonds', 2, 1, 165000, 4, 0.3, 'value', 'Whoever holds them owns them. That has been several people.');
loot('l-crest', 'Seal of the Old Border', 1, 1, 260000, 4, 0.6, 'value', 'It made any piece of paper true.');
loot('l-egg', 'Glass Winter Egg', 1, 2, 340000, 4, 0.5, 'value', 'A frozen village inside, down to the lamps. One was made each year, for eleven years.');
for (const [id, whose, what, price, w, h, says] of STREAMERS) loot(id, `${whose}’s ${what}`, w, h, price, 4, 0.4, 'streamer', says);
loot('l-goldmic', 'The Golden Microphone', 1, 2, 750000, 4, 1.4, 'value', 'The whole canteen signed the base. There is only one.');
loot('l-violin', 'The Halloran Violin', 4, 2, 520000, 4, 0.9, 'value', 'Last heard in the hotel ballroom the night the line closed.');
for (const [id, name, w, h, price, kg, tag, , story, desc] of BIG_FINDS) { loot(id, name, w, h, price, story ? 4 : 3, kg, tag, desc); D[id].big = true; }
loot('l-whistle','Silver Whistle',1,1,17600,2,.07,'value','Awarded for twenty winters on the railway.');
loot('l-mittens','Wool Mittens',1,1,1350,0,.15,'house','Darned with two colours of thread.');
loot('l-cocoa','Cocoa Ration',1,1,2100,0,.24,'food','Four squares. The instructions say eight.');
loot('l-flask','Vacuum Flask',1,2,4250,1,.6,'house','A dent on the cap, a name on the bottom.');
loot('l-spool','Field Cable',2,1,10200,1,1.4,'military','Forty metres on a wooden reel.');

// --- food and drink ---------------------------------------------------------------------
put('l-water', { type: 'loot', tag: 'food', name: 'Water Canteen', price: 700, kg: 0.7, desc: 'Boiled twice. Tastes of the canteen.' });
put('l-rusks', { type: 'loot', tag: 'food', name: 'Rye Rusks', price: 500, kg: 0.2, desc: 'They do not go off. They were never on.' });
put('l-peaches', { type: 'loot', tag: 'food', name: 'Tinned Peaches', price: 1900, rarity: 1, kg: 0.5, desc: 'Half fruit, half syrup. People have been shot over less.' });
/**
 * What can be eaten: food and water back, out of 100, and what it does for a racing heart. `time` in seconds,
 * `uses` if it is more than one go. The heal key never opens anything with a `calm`: those are worth money.
 */
for (const [id, time, eat, uses] of [
  ['l-water', 2.2, { food: 0, water: 40 }, 2], ['l-rusks', 3, { food: 30, water: -6 }], ['l-peaches', 3.5, { food: 28, water: 28 }],
  ['l-tin', 4.5, { food: 55, water: 12 }], ['l-cocoa', 2, { food: 25, water: -4 }],
  ['l-coffee', 3.5, { food: 0, water: 30, calm: -0.15 }], ['l-brandy', 2, { food: 0, water: -8, calm: 0.45 }, 3],
]) Object.assign(D[id], { eat, time }, uses ? { uses } : {});

for(const {id,name,desc,serial} of [...EVIDENCE,...BOSS_FILES])
  put(id,{type:'loot',tag:'value',name,desc,serial,price:2400,kg:.12,rarity:2,evidence:true});
// Worth nothing to anybody else, or there would be a trade in them: there is always another where it hangs.
for(const {id,name,desc} of KEYS)put(id,{type:'key',name,desc,price:60,kg:.05,rarity:1,evidence:true});
for(const [key,name,time,food,water,price,label] of [
  ['trailmix','Orchard Trail Mix',2.2,45,15,2100,'TRAIL'],
  ['pinetea','Ranger Tea',2.8,15,62,3400,'PINE'],
  ['chowder','Dockside Chowder',3.6,78,24,4800,'QUAY'],
  ['feast','Winter Supper',4.1,95,52,6500,'FEAST'],
  ['broth','Mushroom Broth',2.2,21,35,2400,'BROTH'],
  ['jerky','Juniper Jerky',2.5,48,-6,1900,'CURE'],
  ['juice','Cloudberry Juice',2,12,37,2200,'BERRY'],
  ['oats','Honey Oats',2.4,35,6,1700,'OATS']
]) put('l-'+key,{type:'loot',tag:'food',name,time,eat:{food,water},price,kg:.35,rarity:1,label,
  desc:name+' · '+food+' food, '+water+' water.'});

// Extras are rolled separately so the existing tag pools keep their odds.
const sourceNames = {toolbox:'toolboxes',crate:'crates',locker:'lockers',cabinet:'cabinets',safe:'safes',ammobox:'ammo boxes',medbox:'medical boxes'};
for (const [key,name,price,rarity,kg,tag,text,region,sources] of dispatch) {
  const desc = text + ' Look in ' + sources.map(s=>sourceNames[s]).join(' or ') + ' at ' + region[0].toUpperCase() + region.slice(1) + '.';
  put('l-'+key,{type:'loot',name,price,rarity,kg,tag,desc,region,sources,extraFind:true});
}
for (const [suffix,name,price,rarity,kg,tag,desc,w=1,h=1,region] of finds) {
  put('l-'+suffix,{type:'loot',name,price,rarity,kg,tag,desc,w,h,extraFind:true,region});
}
for (const [id,time,food,water] of [
  ['l-honey',3,34,-5],['l-sardines',3.5,39,-10],['l-apples',2,22,2],
  ['l-lemon',2,7,39],['l-chocolate',2,29,-4],
]) Object.assign(D[id],{time,eat:{food,water}});

// The field stock has a separate container roll. Keep it out of the
// original weighted pools, including reserve magazines.
put('med-cadet',{type:'med',wide:true,name:'Cadet Pouch',price:6400,rarity:1,kg:.34,pool:125,each:55,level:2,time:2.5,fixes:['light-bleed'],desc:'A small two-pocket kit for wounds and light bleeds.'});
put('med-dawn',{type:'med',name:'Daybreak Ampoule',price:11300,rarity:2,uses:1,time:1.2,buff:'stim',dur:33,desc:'Short stimulant. Restores stamina and slowly heals for 33 seconds.'});
for(const [id,name,time,food,water,price,label] of [
  ['plum','Plum Preserve',2.7,31,6,1300,'PLUM'],['mint','Mint Spring Water',2,0,51,1200,'MINT'],
  ['stew','Hunter’s Stew',4,64,14,3400,'STEW'],['rye','Seeded Crispbread',2.3,38,-9,870,'RYE'],
])put('l-'+id,{type:'loot',tag:'food',name,time,eat:{food,water},kg:.34,price,label,rarity:1,desc:name+' · '+food+' food, '+water+' water.'});
for(const [id,name,tag,price,kg,label,desc] of [
  ['pliers2','Crimping Pliers','tool',2500,.32,'CRMP','Red handles worn through to the steel.'],
  ['axle','Axle Collar','tool',3400,.48,'AXLE','A spare from the freight elevator.'],
  ['distress','Rescue Beacon','electronics',8100,.27,'SOS','The indicator is still blinking.'],
  ['dial','Tuning Meter','electronics',4200,.37,'FM','Pencil marks show where the last broadcast came in.'],
  ['signal','Signal Flare','military',2400,.23,'BLUE','A spent casing from the south gate.'],
  ['orders','Sealed Orders','military',6700,.14,'HQ','The wax still bears a crest.'],
  ['culture','Sample Tubes','medical',5300,.23,'LAB','Numbered glass tubes in a foam insert.'],
  ['salts','Mineral Salts','medical',2100,.12,'NaCl','The clinic used to order these by the case.'],
  ['beeswax','Beeswax Candle','house',1230,.14,'WAX','The wick smells of pine smoke.'],
  ['china','Hotel China','house',3500,.26,'INN','The old hotel crest is stamped beneath the glaze.'],
  ['pendant','Garnet Pendant','value',18300,.08,'925','One red stone from the missing collection.'],
  ['archive','Survey Negative','doc',9200,.06,'1938','An aerial view of the valley before the tracks went in.']
])put('l-'+id,{type:'loot',tag,name,price,kg,label,desc,rarity:price>7000?2:1});

const shipment=[
  'smg-dart','smg-tug','carbine-slate','carbine-larch','rifle-pike','rifle-breakwater','shotgun-heath','shotgun-patrol',
  '9mm-trace','545-patrol','762-soft','12g-field','rig-quay','helm-patrol','bag-courier','med-cadet','med-dawn',
  ...'port alpine ember hollow hook ridge ash fold rose lime fan tower'.split(' ').map(k=>'mod-'+k),
  ...'plum mint stew rye pliers2 axle distress dial signal orders culture salts beeswax china pendant archive'.split(' ').map(k=>'l-'+k)
];
for(const id of shipment){
  const d=D[id];d.fieldStock=true;
  if(d.magId)for(const key of [d.magId,d.extendedId,d.reserveId])D[key].fieldStock=true;
}

for(const d of supply) put(d.id,d);
dressLoot(D);
export const ITEMS = D;

export function itemDef(id) {
  const d = D[id];
  if (!d) throw new Error(`unknown item: ${id}`);
  return d;
}
export function hasItem(id) { return Object.hasOwn(D, id); }
export function itemsWhere(fn) { return Object.values(D).filter(fn); }

// ---------------------------------------------------------------------------
// Instances
// ---------------------------------------------------------------------------

let uidPrefix = 'i';
let uidNext = 1;

/** The server sets this once at boot so ids stay unique across restarts. */
export function setUidPrefix(p) { uidPrefix = p; uidNext = 1; }
export function newUid() { return `${uidPrefix}${(uidNext++).toString(36)}`; }

/**
 * Make one item. `fir` (found in raid) is stamped here, at birth, and only ever cleared -
 * quests and the flea market depend on it, and it cannot be inferred afterwards.
 */
export function makeItem(id, opts = {}) {
  const def = itemDef(id);
  let it = { id };
  if (def.type === 'weapon') {
    it = carryWeapon(id, opts.ammoId || defaultAmmo(id), opts.condition ?? 1);
    if (opts.mag !== undefined) it.mag = Math.min(WEAPONS[id].magSize, opts.mag);
    if (def.magId) it.magazine = { id: def.magId, uid: newUid(), fir: !!opts.fir };
    it.mods = opts.mods ? { ...opts.mods } : {};
  } else if (def.type === 'magazine') {
    it.mag = Math.min(def.capacity, opts.mag || 0);
    it.ammoId = opts.ammoId || defaultAmmo(def.gunId);
  } else if (def.type === 'helmet' || def.type === 'body') {
    it = wearArmour(id, opts.condition ?? 1);
  }
  it.uid = newUid();
  it.n = Math.max(1, Math.min(def.stack, opts.n || 1));
  if (def.pool) it.left = opts.left ?? def.pool;
  else if (def.uses) it.left = opts.left ?? def.uses;
  it.fir = !!opts.fir;
  if (def.type === 'wallet') it.cash = Math.min(def.room, opts.cash || 0);
  if (def.type === 'keyring') it.keys = [];
  return it;
}

export function capacityOf(item) {
  const d = itemDef(item.id);
  return d.capacity ?? (item.magazine ? itemDef(item.magazine.id).capacity : WEAPONS[item.id].magSize);
}
// The silhouette can be shared without exposing the round count or item uid.
export function magShape(gun) {
  const mag=gun?.magazine && itemDef(gun.magazine.id);
  if(gun?.magazine===null && D[gun.id]?.magId)return 'out';
  if(mag?.reserve)return mag.drum?'drum':'reserve';
  return mag?.extended?'extended':null;
}
export function fitsMag(gun, mag) {
  return !!mag && itemDef(mag.id).gunId === gun.id;
}
export function fitsPart(gun, part) {
  const d = itemDef(part.id);
  return d.type === 'mod' && (!d.guns || d.guns.includes(gun.id)) && !(WEAPONS[gun.id]?.sidearm && ['stock','grip'].includes(d.slot));
}
export function defaultAmmo(weaponId) {
  const cal = WEAPONS[weaponId].calibre;
  return { '.300':'300-ball', '.357':'357-flat', '5.56':'556-ball', '5.7':'57-ball', '20g':'20g-buck', '.338':'338-match', '.300 Win Mag':'300wm-match', '.50 BMG':'50bmg-ball', '6.8':'68-ball',
    '.38 Special':'38-lead', '.45 ACP':'45-ball', '10mm':'10mm-ball', '.50 AE':'50-ball',
    '7.62×25':'762x25-ball', '9mm': '9mm-ball', '5.45': '545-standard', '7.62': '762-standard', '12g': '12g-buck' }[cal];
}

/** What an instance is worth, condition included. Attachments and loaded rounds count. */
export function valueOf(it) {
  const d = itemDef(it.id);
  let v = d.price * (it.n || 1);
  if (d.tag==='tags' && Number.isSafeInteger(it.dogtag?.level)) {
    const extra=Math.max(0,Math.min(99,it.dogtag.level-1));
    v+=extra*(it.id==='l-tags'?300:150);
  }
  if (it.maxDurability) {
    const spec = d.type === 'weapon' ? 100 : ARMOUR_ITEMS[it.id].maxDurability;
    // Lost MAXIMUM durability hurts value most: it is the part nobody can put back.
    v *= 0.25 + 0.75 * (it.durability / it.maxDurability) * (it.maxDurability / spec);
  } else if (it.left !== undefined) {
    v *= it.left / (d.pool || d.uses);
  }
  if (d.type === 'weapon') {
    if (d.magId) v += (it.magazine ? itemDef(it.magazine.id).price : 0) - itemDef(d.magId).price;
    for (const m of Object.values(it.mods || {})) if (m) v += itemDef(m.id).price;
  }
  if (it.mag) for (const [id,n] of loadOrder(it)) v += itemDef(id).price * n;
  v += it.cash || 0;
  for (const entry of it.funds || []) v += valueOf(entry.item);
  for (const k of it.keys || []) v += valueOf(k);
  return Math.max(1, Math.round(v));
}

export function weightOf(it) {
  const d = itemDef(it.id);
  let kg = d.kg * (it.n || 1);
  for (const entry of it.funds || []) kg += weightOf(entry.item);
  if (it.mag) for (const [id,n] of loadOrder(it)) kg += n * itemDef(id).kg;
  if (d.magId) kg += (it.magazine ? itemDef(it.magazine.id).kg : 0) - itemDef(d.magId).kg;
  if (it.mods) for (const m of Object.values(it.mods)) if (m) kg += itemDef(m.id).kg;
  for (const k of it.keys || []) kg += itemDef(k.id).kg;
  return kg;
}

// The second shelf has 3D models only; the first eighteen are painted.
for (const [id] of STREAMERS.slice(SHELF)) ITEMS[id].modelled = true;
