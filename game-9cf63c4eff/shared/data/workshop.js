// The client selects a recipe by output ID. Quantities and station requirements
// are always resolved again on the host. Only stash contents can be used.
export const RECIPES=[
  ['Meals','stove',0,'l-trailmix',1,{'l-rusks':1,'l-peaches':1}],
  ['Meals','stove',1,'l-pinetea',1,{'l-coffee':1,'l-honey':1}],
  ['Meals','stove',1,'l-chowder',1,{'l-tin':1,'l-sardines':1}],
  ['Meals','stove',2,'l-feast',1,{'l-tin':1,'l-peaches':1,'l-cocoa':1}],
  ['Medical','infirmary',1,'med-dressings',1,{'l-soap':1,'l-tape':1}],
  ['Medical','infirmary',2,'med-field',1,{'l-antibiotic':1,'l-saline':1,'l-tape':1}],
  ['Ammo','bench',1,'9mm-steel',30,{'l-powder':1,'l-screws':1}],
  ['Ammo','bench',1,'12g-slug',12,{'l-powder':1,'l-tape':1}],
  ['Ammo','bench',1,'545-hp',30,{'l-powder':1,'l-wires':1}],
  ['Ammo','bench',2,'545-ap',30,{'l-powder':2,'l-fuse':1}],
  ['Ammo','bench',2,'762-ap',20,{'l-powder':2,'l-pliers':1}],
  ['Bags','rack',1,'bag-day',1,{'l-mittens':1,'l-tape':2}],
  ['Bags','rack',2,'bag-line',1,{'l-thread':1,'l-mittens':2,'l-tape':2}],
  ['Bags','rack',3,'bag-freight',1,{'l-thread':2,'l-pliers':1,'l-repairkit':1,'l-tape':3}],
  ['Armor','rack',1,'rig-scout',1,{'l-plate':1,'l-tape':1}],
  ['Armor','rack',2,'rig-linesman',1,{'l-plate':2,'l-mittens':1,'l-tape':2}],
  ['Armor','rack',3,'rig-quartermaster',1,{'l-plate':3,'l-thread':2,'l-repairkit':1}],
  ['Guns','bench',1,'smg-wasp',1,{'l-pliers':1,'l-screws':3,'l-wires':2}],
  ['Guns','bench',1,'shotgun-cairn',1,{'l-saw':1,'l-hose':1,'l-screws':3}],
  ['Guns','bench',2,'carbine-spruce',1,{'l-repairkit':1,'l-drill':1,'l-screws':3}],
  ['Guns','bench',2,'rifle-heron',1,{'l-optics':1,'l-repairkit':1,'l-drill':1,'l-screws':3}],
  ['Parts','bench',1,'mod-bark',1,{'l-screws':1,'l-tape':1}],
  ['Parts','bench',1,'mod-cinder',1,{'l-battery':1,'l-wires':2}],
  ['Parts','bench',2,'mod-baffle',1,{'l-hose':2,'l-pliers':1,'l-screws':2}],
  ['Parts','bench',2,'mod-dawn',1,{'l-optics':1,'l-battery':1,'l-wires':1}]
].map(([group,station,level,id,n,needs])=>({group,station,level,id,n,needs}));
