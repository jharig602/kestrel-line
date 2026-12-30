// Additional worn components outside the original 1,660 world and pickup IDs.
// Keep stable IDs and links to the inspected views separate from ground art.
export const wornRebuilds=new Map();
for(const [id,note] of [
  ['head','Contoured skull, cheeks, nose, lower jaw and neck with blended skin weights'],
  ['balaclava','Shaped knit shell with raised seams, reinforced mouth panel, vents and curved chin seam'],
  ['goggles','Curved amber lens, temple pins, seals, rubber frame and strap'],
  ['headset','Padded band with keepers, cushioned ear cups, pivots and foam-tipped boom']
])wornRebuilds.set('player/default/'+id,{
  note,file:'operatorHead.js',reference:'5a69047',comparison:'Kestrel-Line-Operator-Head.jpg',
  camera:'Local operator, Resort 90.5 125.7, 1x and 0.25, day 201 at 13:00. Kit inspection at 4.1x, yaw -0.87 and -1.55'
});

for(const part of ['','mag-','long-','reserve-']){
  const id=part+'carbine-line';
  wornRebuilds.set('equipped/'+id,{
    pickup:'pickup/'+id+'/weaponmesh',file:'lineCarbine.js',reference:'5a69047',
    note:part?'Detachable magazine on the reload joint with a fitted feed end':'Stock substitution, muzzle and hand anchors for the held Line Carbine',
    camera:'Kit inspection and equipped weapon in Resort 88.5 125.7, day 201 at 13:00 clear, 1x and 0.19',
    comparison:'Kestrel-Line-Line-Carbine.jpg'
  });
}

for(const [id,note,focus] of [
  ['coat-issue','Fitted jacket, shoulder yoke, raised elbow folds and sewn cargo pockets that clear the rig','-0.75, 2.12, 1.23'],
  ['legs-issue','Contoured trouser panels, gathered ankles, flapped thigh pockets, padded ribs and gaiters','-1.21, 2.08, 0.56'],
  ['feet-issue','Contoured pairs with toe scuffs, collars, tongues, crossed laces, welts and tread lugs','-1.07, 3.36, 0.211']
])wornRebuilds.set('player/default/'+id,{
  note,file:'operatorClothing.js',reference:'dc2175d',comparison:'Kestrel-Line-Operator-Clothing.jpg',
  camera:'Resort 90.5 125.7, aim 1.07, clear day 201 at 13:00, 1x and 0.25. Kit yaw, zoom, height '+focus
});

for(const id of ['carbine-marker','smg-cutter','shotgun-drover','pistol-mk3','smg-rattle']){
  wornRebuilds.set('equipped/'+id,{
    pickup:'pickup/'+id+'/weaponmesh',file:'fieldArms.js',reference:'dc2175d',
    note:'Dedicated held model on the weapon and reload joints. See matching pickup record for individual changes.',
    camera:'Kit inspection and armory turntable at yaw 0.38 pitch 0.32. Resort at 1x and 0.19, day 201 at 13:00 clear',
    comparison:'Kestrel-Line-Field-Weapons.jpg'
  });
}

for(const [id,note] of [
 ['helm-signals','Fitted brow rail, aerial, ear clearances and chin straps bound to the head'],
 ['bag-day','Worn shoulder harness and expanded canvas body mounted on the back'],
 ['rig-scout','Harness around the torso, plate edges, magazine pockets and radio with cable']
])wornRebuilds.set('equipped/'+id,{
  pickup:'pickup/'+id+'/drops',note,file:'patrolKit.js',reference:'22292a6',
  camera:'Kit viewer and Resort 87.66 125.52, aim 0.18, day 201 at 13:00 clear, 1x and 0.21',
  comparison:'Kestrel-Line-Patrol-Kit.jpg'
});

for(const id of ['mag-carbine-marker','mag-smg-cutter','mod-reflex','mag-rifle-drift','mag-rifle-kestrel']){
  wornRebuilds.set('equipped/'+id,{
    pickup:'pickup/'+id+'/weaponmesh',file:'issueFittings.js',reference:'0c27ce3',
    note:id==='mod-reflex'?'Reflex on the optical mount with two glass faces and a coated aperture':'Distinct fitted magazine on its reload joint with its matching pickup construction',
    camera:'Resort 87.66 125.52 at 1x and 0.19, and installed armory model yaw 0.38 pitch 0.32',
    comparison:'Kestrel-Line-Weapon-Fittings.jpg'
  });
}

for(const [id,note,x,detail] of [
  ["rig-linesman", "Heavy layered vest with extended abdominal plate, four utility pouches, buckles and a fitted shoulder harness", 89.27, "-1.17, 2.13, 1.211"],
  ["bag-sling", "Cross-body postal satchel with folded flap, piped seams, closure straps and a distinct shoulder sling", 90.52, "1.224, 2.37, 1.235"],
  ["helm-breaker", "Heavy domed helmet with curved visor, pivot details, fitted cheek pieces and vented chin guard", 91.8, "-0.94, 3.53, 1.684"]
])wornRebuilds.set('equipped/'+id,{
  pickup:'pickup/'+id+'/drops',
  note,reference:'8438e3d',file:'serviceEquipment.js',
  comparison:'Kestrel-Line-Service-Kit.jpg',
  camera:'Resort 87.66 125.52, day 201 at 13:00 clear, 1x, 0.16 and 0.21. Drop '+x+' 124.5. Studio yaw, zoom, height '+detail
});

for(const [id,note] of [
  ["mod-can", "Ribbed coupling, muted warm metal and dark matte body with a recessed end cap"],
  ["mag-pistol-mk3", "Sloping nickel sides, folded lips, follower, witness holes and stepped rubber base"],
  ["mag-smg-rattle", "Seam-welded box, worn reinforcement, raised catch, spine and folded heel"],
  ["mod-scope", "Flared objective bell, eyepiece, paired saddles, adjustment drums, tick marks and coated lenses"],
  ["mod-brake", "Open side windows, split collars, curved webs and a recessed face"]
])wornRebuilds.set('equipped/'+id,{
  pickup:'pickup/'+id+'/weaponmesh',
  note,reference:'8438e3d',file:id.startsWith('mag-')?'issueFittings.js':'surveyFittings.js',
  comparison:'Kestrel-Line-Survey-Fittings.jpg',
  camera:'Resort 87.66 125.52, day 201 at 13:00 clear, 1x and 0.19. Armory loose and mounted yaw 0.38 pitch 0.32'
});

wornRebuilds.set('equipped/bag-line', {
  "pickup": "pickup/bag-line/drops",
  "note": "Contoured rucksack with twin zipper pulls, bulging flask sleeve, rolled canvas lid and compression straps fitted to the back",
  "reference": "c87229e",
  "file": "lineEquipment.js",
  "comparison": "Kestrel-Line-Line-Pack.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x and 0.21. Drop 90.52 124.33 at 0.16. Kit yaw 1.167 zoom 1.99 height 1.244."
});

wornRebuilds.set('equipped/rig-canvas', {
  "pickup": "pickup/rig-canvas/drops",
  "note": "Scooped canvas bib with bellows pockets, shoulder fasteners, fitted belt, tool loops and a curved sewn label",
  "reference": "c87229e",
  "file": "lineEquipment.js",
  "comparison": "Kestrel-Line-Line-Pack.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x and 0.21. Drop 89.22 124.33 at 0.16. Kit yaw -1.17 zoom 2.13 height 1.211."
});

wornRebuilds.set('equipped/helm-liner', {
  "pickup": "pickup/helm-liner/drops",
  "note": "Six soft cotton panels, stitched crown darts and bound brow above goggles. Ground model has rolled ear cuffs and a nonmetal cloth finish",
  "reference": "c87229e",
  "file": "lineEquipment.js",
  "comparison": "Kestrel-Line-Line-Pack.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x and 0.21. Drop 91.8 124.33 at 0.16. Kit yaw -0.865 zoom 3.6 height 1.665."
});

wornRebuilds.set('equipped/mag-carbine-talus', {
  "pickup": "pickup/mag-carbine-talus/weaponmesh",
  "note": "Tapered earth polymer shell with stepped grips, witness strip, narrow neck and reinforced base",
  "reference": "262f7c6",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Drift-and-Kestrel.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x, 89.82 125.10 at 0.19. Armory yaw 0.38 pitch 0.32, operator angle 0.12. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/mag-carbine-switch', {
  "pickup": "pickup/mag-carbine-switch/weaponmesh",
  "note": "Curved steel wall with worn ochre rack stripe, bent stamped ribs and witness holes",
  "reference": "262f7c6",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Drift-and-Kestrel.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x, 89.82 125.10 at 0.19. Armory yaw 0.38 pitch 0.32, operator angle 0.12. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/rifle-drift', {
  "pickup": "pickup/rifle-drift/weaponmesh",
  "note": "Shaped timber stock, offset controls, pressed cover, ventilated upper shield, wood handguard and protected front sight",
  "reference": "262f7c6",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Drift-and-Kestrel.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x, 89.82 125.10 at 0.19. Armory yaw 0.38 pitch 0.32, operator angle 0.12."
});

wornRebuilds.set('equipped/rifle-kestrel', {
  "pickup": "pickup/rifle-kestrel/weaponmesh",
  "note": "Walnut wrist, raised cheekpiece, tapered fore-end, sight wheel, swept lever and milled action",
  "reference": "262f7c6",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Drift-and-Kestrel.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x, 89.82 125.10 at 0.19. Armory yaw 0.38 pitch 0.32, operator angle 0.12."
});

wornRebuilds.set('equipped/mag-rifle-signal', {
  "pickup": "pickup/mag-rifle-signal/weaponmesh",
  "note": "Blue steel box with recessed stamping, two witness holes and a ribbed floor plate",
  "reference": "262f7c6",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Drift-and-Kestrel.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x, 89.82 125.10 at 0.19. Armory yaw 0.38 pitch 0.32, operator angle 0.12. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/rig-quartermaster', {
  "pickup": "pickup/rig-quartermaster/drops",
  "note": "Contoured breastplate with bevelled shoulders, overlapping lower plates, rear yoke, rolled perimeter and individual pocket catches",
  "reference": "4396c3e",
  "file": "quarterEquipment.js",
  "comparison": "Kestrel-Line-Quartermaster-Kit.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear, 1x, 0.17 and 0.21. Drop 89.22 124.33. Inspection yaw -1.08 zoom 1.97 height 1.183."
});

wornRebuilds.set('equipped/bag-climber', {
  "pickup": "pickup/bag-climber/weaponmesh",
  "note": "Alpine pack with a gathered lid, compression straps, diagonal pocket zipper, coiled climbing rope and curved axe head",
  "reference": "4396c3e",
  "file": "quarterEquipment.js",
  "comparison": "Kestrel-Line-Quartermaster-Kit.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear, 1x, 0.17 and 0.21. Drop 90.52 124.33. Inspection yaw 1.15 zoom 2.05 height 1.234."
});

wornRebuilds.set('equipped/rig-ferry', {
  "pickup": "pickup/rig-ferry/weaponmesh",
  "note": "Two separate banks of sewn flotation panels, centre zipper, locking webbing buckles, woven tab and tethered whistle",
  "reference": "4396c3e",
  "file": "quarterEquipment.js",
  "comparison": "Kestrel-Line-Quartermaster-Kit.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear, 1x, 0.17 and 0.21. Drop 91.8 124.33. Inspection yaw -1.07 zoom 2.06 height 1.177."
});

wornRebuilds.set('equipped/mag-carbine-summit', {
  "pickup": "pickup/mag-carbine-summit/weaponmesh",
  "note": "Curved olive polymer body with reinforcing ribs, an inset witness window and a rubber heel",
  "reference": "4396c3e",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Farm-Double.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/mag-smg-swift', {
  "pickup": "pickup/mag-smg-swift/weaponmesh",
  "note": "Tall fluted steel case with a row of witness holes, folded feed lips and a narrow lacquer stripe",
  "reference": "4396c3e",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Farm-Double.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/shotgun-farm', {
  "pickup": "pickup/shotgun-farm/weaponmesh",
  "note": "Sculpted walnut stock and fore-end, checkering, twin triggers, engraved lock plate, raised rib, brass bead and two distinct bore openings",
  "reference": "4396c3e",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Farm-Double.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12."
});

wornRebuilds.set('equipped/mag-smg-pipit', {
  "pickup": "pickup/mag-smg-pipit/weaponmesh",
  "note": "Short folded case with transverse pressings, a textured olive base and finger ledge",
  "reference": "4396c3e",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Farm-Double.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/mag-rifle-cirque', {
  "pickup": "pickup/mag-rifle-cirque/weaponmesh",
  "note": "Broad cold gray box with twin recesses, a contrasting heel band and latch",
  "reference": "4396c3e",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Farm-Double.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

// Regular NPC packets use their real inventory. The separate boss
// silhouettes and player wardrobes have their own review records.
for(const [id,sheet,note] of [
  ['contractor','Uniforms','Articulated khaki field jacket, elbow and kneepad panels, duty belt and hiking boots. Fitted radio headset and amber goggles under the Signals helmet or a curved cap over a sculpted face.'],
  ['guard','Uniforms','Red patrol jacket, charcoal shoulders, reinforced elbows, leather duty boots and ribbed knee pads. Cool helmet optics or a peaked cap and a high neck tube.'],
  ['scav','Coats','Seeded jaw and cheek profiles, ears, lids, brows and stubble, layered cuffs, work trousers and shaped boots. Individual coats and head coverings reviewed separately.'],
  ['scav/cut/parka','Coats','Long insulated shell, lined hood, lower face wrap, deep pockets, sleeve cuffs and offset storm flap.'],
  ['scav/cut/puffer','Coats','Six quilted baffles, padded elbow channels, raised collar, dark centre zip and folded knit cap.'],
  ['scav/cut/anorak','Coats','Half zip pullover with a contrasting chest yoke, pleated pouch, cuff stripes and ribbed wool hat.'],
  ['scav/cut/jumper','Workwear','Ribbed hem, twin arm bands, knit chest stripe, tall folded collar and swept hair.'],
  ['scav/cut/overalls','Workwear','Denim bib, through straps with metal adjusters, front pocket, reinforced knees and work cap.'],
  ['scav/cut/long','Workwear','Split hem, crossing front panel, shaped lapels, twin rows of buttons and wool ear flaps.']
])wornRebuilds.set('actor/'+id,{
  note,reference:'d8f06ff',file:id==='scav'?'fieldFaces.js':'fieldClothing.js',
  comparison:'Kestrel-Line-Field-Cast-'+sheet+'.jpg',
  camera:'Resort 89.38 124.72 at 1x, clear day 201 at 13:00. Detail at 89.38 124.13, distance '+(sheet==='Uniforms'?'0.229':'0.209')+'. NPC studio yaw -1.14 or -1.03, zoom 0.999, target height 1.009.'
});

wornRebuilds.set('equipped/mag-carbine-rook', {
  "pickup": "pickup/mag-carbine-rook/weaponmesh",
  "note": "Short blued case with folded shoulders, pressed chevron, recessed three-hole inspection strip and stepped heel",
  "reference": "d8f06ff",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Glade-Magazines.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/mag-smg-kite', {
  "pickup": "pickup/mag-smg-kite/weaponmesh",
  "note": "Bowed steel case with rolled rails, six openings along a curved channel and an emerald band over the rubber shoe",
  "reference": "d8f06ff",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Glade-Magazines.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/mag-rifle-rampart', {
  "pickup": "pickup/mag-rifle-rampart/weaponmesh",
  "note": "Parkerized box with twin formed recesses, a low inspection port and textured olive bumper",
  "reference": "d8f06ff",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Glade-Magazines.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/mag-pistol-union', {
  "pickup": "pickup/mag-pistol-union/weaponmesh",
  "note": "Raked nickel case with a rectangular catch, rolled seam, seven witness holes and steel base",
  "reference": "d8f06ff",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Glade-Magazines.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/mag-pistol-zarya', {
  "pickup": "pickup/mag-pistol-zarya/weaponmesh",
  "note": "Narrow blued pressing with a recessed guide, follower stud, offset witness row and red release tab",
  "reference": "d8f06ff",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Glade-Magazines.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/rig-gantry', {
  "pickup": "pickup/rig-gantry/weaponmesh",
  "note": "Steel shoulder caps and contoured front plate on the chest joint. Shoulder tapes, ladder loops, radio, three retained magazines and adjustable flank straps.",
  "reference": "3610a1d",
  "file": "gantryEquipment.js",
  "comparison": "Kestrel-Line-Gantry-Kit.jpg",
  "camera": "Resort 89.05 124.78 at 1x, clear day 201 at 13:00. Drop 87.66 123.91 at 0.17. Crew at 0.21. Squad inspection yaw / zoom / height -1.10 / 2.04 / 1.193."
});

wornRebuilds.set('equipped/bag-ticket', {
  "pickup": "pickup/bag-ticket/weaponmesh",
  "note": "Low-profile leather ticket bag on a single diagonal sling. Curved flap, stitched tongue, brass clasps and a continuous strap routed over worn armour.",
  "reference": "3610a1d",
  "file": "gantryEquipment.js",
  "comparison": "Kestrel-Line-Gantry-Kit.jpg",
  "camera": "Resort 89.05 124.78 at 1x, clear day 201 at 13:00. Drop 89.05 123.91 at 0.17. Crew at 0.21. Squad inspection yaw / zoom / height 1.17 / 2.19 / 1.252."
});

wornRebuilds.set('equipped/bag-toolbox', {
  "pickup": "pickup/bag-toolbox/weaponmesh",
  "note": "Olive patrol pack with a map case, zip-around top, tool shell, grab handle and two padded adjustable shoulder straps fitted around the equipped plate.",
  "reference": "3610a1d",
  "file": "gantryEquipment.js",
  "comparison": "Kestrel-Line-Gantry-Kit.jpg",
  "camera": "Resort 89.05 124.78 at 1x, clear day 201 at 13:00. Drop 90.44 123.91 at 0.17. Crew at 0.21. Squad inspection yaw / zoom / height 1.14 / 2.17 / 1.217."
});

wornRebuilds.set('equipped/mag-pistol-volna', {
  "pickup": "pickup/mag-pistol-volna/weaponmesh",
  "note": "Angled compact shell with folded lips, recessed spring channel, brass follower stud and stepped heel",
  "reference": "3610a1d",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Wren-Sidearms.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/mag-smg-spur', {
  "pickup": "pickup/mag-smg-spur/weaponmesh",
  "note": "Bowed steel box with raised spine, stepped flutes, three witness openings and a brass heel band",
  "reference": "3610a1d",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Wren-Sidearms.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/revolver-wren', {
  "pickup": "pickup/revolver-wren/weaponmesh",
  "note": "Five-flute cylinder, shaped frame and hammer, short shrouded barrel, sight ramp and plum grip with inset medallion",
  "reference": "3610a1d",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Wren-Sidearms.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading."
});

wornRebuilds.set('equipped/pistol-union', {
  "pickup": "pickup/pistol-union/weaponmesh",
  "note": "Broad satin slide, serrations, walnut scales with diamond screw surrounds, open guard and pierced trigger",
  "reference": "3610a1d",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Wren-Sidearms.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading."
});

wornRebuilds.set('equipped/pistol-zarya', {
  "pickup": "pickup/pistol-zarya/weaponmesh",
  "note": "Narrow blued slide, rounded hammer spur, milled grooves and fluted red grip with a faceted star",
  "reference": "3610a1d",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Wren-Sidearms.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading."
});

wornRebuilds.set('equipped/bag-quiver', {
  "pickup": "pickup/bag-quiver/weaponmesh",
  "note": "Narrow salvager harness with dark hide straps. Open tubes, side tool and lashed front pocket keep their real silhouette on the back.",
  "reference": "986a9f6",
  "file": "quiverEquipment.js",
  "comparison": "Kestrel-Line-Quiver-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 87.66 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height 1.17 / 2.12 / 1.232."
});

wornRebuilds.set('equipped/bag-aid', {
  "pickup": "pickup/bag-aid/weaponmesh",
  "note": "Broad padded medical pack straps with orange quick-release tabs. Back-mounted zipped compartments, rolled grab handle and protective heel.",
  "reference": "986a9f6",
  "file": "quiverEquipment.js",
  "comparison": "Kestrel-Line-Quiver-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 89.05 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height 1.22 / 2.02 / 1.249."
});

wornRebuilds.set('equipped/bag-wader', {
  "pickup": "pickup/bag-wader/weaponmesh",
  "note": "Waterproof trail pack with padded webbing and reinforced shoulder bridge. The cinched roll, front buckle, side flask and rubber base fit around the plate.",
  "reference": "986a9f6",
  "file": "quiverEquipment.js",
  "comparison": "Kestrel-Line-Quiver-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 90.44 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height 1.15 / 2.07 / 1.230."
});

wornRebuilds.set('equipped/pistol-volna', {
  "pickup": "pickup/pistol-volna/weaponmesh",
  "note": "Blued radiused slide with inset barrel hood, raked serrations, checkered amber scales and recessed V medallion",
  "reference": "986a9f6",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Stub-and-Switchback.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading."
});

wornRebuilds.set('equipped/shotgun-stub', {
  "pickup": "pickup/shotgun-stub/weaponmesh",
  "note": "Single-barrel profile, exposed hammer, hinge pin and contoured walnut grip and forearm",
  "reference": "986a9f6",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Stub-and-Switchback.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading. Thigh holster at 0.25 rad."
});

wornRebuilds.set('equipped/carbine-switch', {
  "pickup": "pickup/carbine-switch/weaponmesh",
  "note": "Open shoulder stock, ochre split handguard with diagonal vents, carry handle and hooded front sight",
  "reference": "986a9f6",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Stub-and-Switchback.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading."
});

wornRebuilds.set('equipped/mag-carbine-rime', {
  "pickup": "pickup/mag-carbine-rime/weaponmesh",
  "note": "Pressed silver shell, folded feed lips, recessed inspection holes and ash-toned heel",
  "reference": "986a9f6",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Stub-and-Switchback.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/mag-rifle-sleet', {
  "pickup": "pickup/mag-rifle-sleet/weaponmesh",
  "note": "Slate box with folded lid, raised seams, webbing catches and a recessed ID plate",
  "reference": "986a9f6",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Stub-and-Switchback.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading. Loose at 0.48 pitch 0.21."
});

wornRebuilds.set('equipped/bag-freight', {
  "pickup": "pickup/bag-freight/drops",
  "note": "Padded load frame with shoulder lifters and leather harness. The sagging bedroll, work pockets and capped side tube ride level above the hip.",
  "reference": "4fa04a1",
  "file": "skyEquipment.js",
  "comparison": "Kestrel-Line-Skylark-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 87.66 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height 1.17 / 1.74 / 1.147."
});

wornRebuilds.set('equipped/helm-skylark', {
  "pickup": "pickup/helm-skylark/weaponmesh",
  "note": "High-cut laminate shell above the ear cups with vent grilles, goggle keepers and a jaw harness. The goggles and hearing gear follow the selected loadout.",
  "reference": "4fa04a1",
  "file": "skyEquipment.js",
  "comparison": "Kestrel-Line-Skylark-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 89.05 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height -1.04 / 3.12 / 1.652."
});

wornRebuilds.set('equipped/bag-parcel', {
  "pickup": "pickup/bag-parcel/weaponmesh",
  "note": "Compact high-backed carrier with padded blue shoulder straps. Its short gusset, grab handle and crimped document sleeve clear the belt.",
  "reference": "4fa04a1",
  "file": "skyEquipment.js",
  "comparison": "Kestrel-Line-Skylark-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 90.44 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height 1.25 / 2.37 / 1.195."
});

wornRebuilds.set('equipped/helm-tarn', {
  "pickup": "pickup/helm-tarn/weaponmesh",
  "note": "Loose green fabric cover and unilateral radio above the comms mount. A webbing yoke supports the chin and avoids the goggle seal.",
  "reference": "4fa04a1",
  "file": "patrolShells.js",
  "comparison": "Kestrel-Line-Skylark-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 87.66 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height -1.09 / 2.94 / 1.657."
});

wornRebuilds.set('equipped/helm-lock', {
  "pickup": "pickup/helm-lock/weaponmesh",
  "note": "A long blue visor on twin hinges covers the face. The articulated nape overlaps the neck and the visor replaces the default goggles.",
  "reference": "4fa04a1",
  "file": "patrolShells.js",
  "comparison": "Kestrel-Line-Skylark-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 89.05 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height -1.01 / 3.06 / 1.64."
});

wornRebuilds.set('equipped/helm-flint', {
  "pickup": "pickup/helm-flint/weaponmesh",
  "note": "Faceted stone-coloured crown with low-profile hardware, brass keepers, and a fitted chin cup suspended from two narrow webbing straps.",
  "reference": "4fa04a1",
  "file": "patrolShells.js",
  "comparison": "Kestrel-Line-Skylark-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 90.44 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height -1.03 / 3.14 / 1.651."
});

wornRebuilds.set('equipped/carbine-talus', {
  "pickup": "pickup/carbine-talus/weaponmesh",
  "note": "Folding pivot, bronze skeletal stock, low folding sights and slotted heat shield on a stepped upper",
  "reference": "4fa04a1",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Resort Talus set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mag-smg-shrew', {
  "pickup": "pickup/mag-smg-shrew/weaponmesh",
  "note": "Slim rearward bend, copper band, raised steel flutes and four witness openings",
  "reference": "4fa04a1",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose at 0.48 pitch 0.21. Kit yaw 0.12. Resort Talus set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mag-carbine-larch', {
  "pickup": "pickup/mag-carbine-larch/weaponmesh",
  "note": "Folded silver lips and a recessed stamped wall over a brass-edged heel",
  "reference": "4fa04a1",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose at 0.48 pitch 0.21. Kit yaw 0.12. Resort Talus set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mod-handstop', {
  "pickup": "pickup/mod-handstop/weaponmesh",
  "note": "Open triangular brace, grooved stop and two through-fasteners on a beveled rail shoe",
  "reference": "4fa04a1",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose at 0.48 pitch 0.21. Kit yaw 0.12. Resort Talus set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mod-stock', {
  "pickup": "pickup/mod-stock/weaponmesh",
  "note": "Grooved recoil pad, checkered olive cheekpiece, sling eye, rocker and telescoping sleeve",
  "reference": "4fa04a1",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose at 0.48 pitch 0.21. Kit yaw 0.12. Resort Talus set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mag-pistol-gilt', {
  "pickup": "pickup/mag-pistol-gilt/weaponmesh",
  "note": "Wide satin box with seven witness openings and a brass rim over the rubber shoe",
  "reference": "4fa04a1",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose at 0.48 pitch 0.21. Kit yaw 0.12. Resort Bell set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mod-wire', {
  "pickup": "pickup/mod-wire/weaponmesh",
  "note": "Wrapped cheek bar, bent lower rod, round hinge and grooved rubber shoulder pad",
  "reference": "4fa04a1",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose at 0.48 pitch 0.21. Kit yaw 0.12. Resort Bell set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mag-smg-tug', {
  "pickup": "pickup/mag-smg-tug/weaponmesh",
  "note": "Curved steel box, raised teal ribs and scalloped channel with five witness openings",
  "reference": "4fa04a1",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose at 0.48 pitch 0.21. Kit yaw 0.12. Resort Bell set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/shotgun-bell', {
  "pickup": "pickup/shotgun-bell/weaponmesh",
  "note": "Brass hotel bell inlay on walnut, vented rib, scalloped forearm and bronze receiver",
  "reference": "4fa04a1",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Resort Bell set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/rifle-signal', {
  "pickup": "pickup/rifle-signal/weaponmesh",
  "note": "Heavy blued receiver with a red mountain-watch stripe, raised comb, bolt and checkered fore-end",
  "reference": "4fa04a1",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Resort Bell set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/rig-porcelain', {
  "pickup": "pickup/rig-porcelain/weaponmesh",
  "note": "The inserts curve around the ribcage. Broad shoulder straps and small turquoise fasteners secure the carrier.",
  "reference": "game-7a4fa26527",
  "file": "porcelainEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height -1.23 / 1.94 / 1.205 and -2.05 / 1.21 / 1.045."
});

wornRebuilds.set('equipped/helm-switchyard', {
  "pickup": "pickup/helm-switchyard/weaponmesh",
  "note": "Paired pivots support the visor and a segmented neck curtain meets the collar. The sealed mask replaces the default goggles.",
  "reference": "game-7a4fa26527",
  "file": "industrialHeadwear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -1.02 / 2.97 / 1.647 and 1.06 / 2.86 / 1.646."
});

wornRebuilds.set('equipped/rig-pathfinder', {
  "pickup": "pickup/rig-pathfinder/weaponmesh",
  "note": "Layered diagonal straps pass across the breast. The compass case and gusseted side pockets leave room for the forearm.",
  "reference": "game-7a4fa26527",
  "file": "porcelainEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -1.42 / 1.94 / 1.205 and -2.05 / 1.21 / 1.045."
});

wornRebuilds.set('equipped/rig-stoker', {
  "pickup": "pickup/rig-stoker/weaponmesh",
  "note": "The long bib tapers around the hips, with separate shoulder guards and a broad suspension strap.",
  "reference": "game-7a4fa26527",
  "file": "porcelainEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height -1.23 / 1.65 / 1.154 and -2.05 / 1.21 / 1.045."
});

wornRebuilds.set('equipped/rig-sorter', {
  "pickup": "pickup/rig-sorter/weaponmesh",
  "note": "A crossed back supports narrow chest straps. The outer pouches step around the ribs to clear the gun grip.",
  "reference": "game-7a4fa26527",
  "file": "porcelainEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -1.325 / 1.94 / 1.205 and -2.05 / 1.21 / 1.045."
});

wornRebuilds.set('equipped/rig-underpass', {
  "pickup": "pickup/rig-underpass/weaponmesh",
  "note": "A fitted liner tapers into the shoulder seams. Low slanted stretch pockets have a raised edge.",
  "reference": "game-7a4fa26527",
  "file": "porcelainEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -1.42 / 1.94 / 1.205 and -2.05 / 1.21 / 1.045."
});

wornRebuilds.set('equipped/helm-foundry', {
  "pickup": "pickup/helm-foundry/weaponmesh",
  "note": "The cheek opening leaves the eyes clear. Ribbed side flaps and binding turn down over the ear guards.",
  "reference": "game-7a4fa26527",
  "file": "industrialHeadwear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height -1.02 / 2.97 / 1.647 and 1.06 / 2.86 / 1.646."
});

wornRebuilds.set('equipped/helm-brakeman', {
  "pickup": "pickup/helm-brakeman/weaponmesh",
  "note": "A fitted sweatband seats the soft crown over the brow. The underbill turns back to the forehead.",
  "reference": "game-7a4fa26527",
  "file": "industrialHeadwear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -1.02 / 2.97 / 1.647 and 1.06 / 2.86 / 1.646."
});

wornRebuilds.set('equipped/helm-rivet', {
  "pickup": "pickup/helm-rivet/weaponmesh",
  "note": "The enamelled skirt shades the temples. A leather neck guard sits beneath the rear rim.",
  "reference": "game-7a4fa26527",
  "file": "industrialHeadwear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -1.02 / 2.97 / 1.647 and 1.06 / 2.86 / 1.646."
});

wornRebuilds.set('equipped/helm-patrol', {
  "pickup": "pickup/helm-patrol/drops",
  "note": "Twin stripes turn down at the nape. The shaped liner and retention strap sit inside the lower rim.",
  "reference": "game-7a4fa26527",
  "file": "industrialHeadwear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height -1.02 / 2.97 / 1.647 and 1.06 / 2.86 / 1.646."
});

wornRebuilds.set('equipped/rig-revetment', {
  "pickup": "pickup/rig-revetment/drops",
  "note": "A split throat collar meets overlapping shoulder plates. A separate groin guard hangs below the waist.",
  "reference": "game-7a4fa26527",
  "file": "porcelainEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -1.325 / 1.65 / 1.154 and -2.05 / 1.21 / 1.045."
});

wornRebuilds.set('equipped/wear-needle-soles', {
  "pickup": "pickup/wear-needle-soles/weaponmesh",
  "note": "Each foot has a padded tongue, a stitched mudguard and a flexible ankle weighted between the corresponding shin and foot joints.",
  "reference": "game-7a4fa26527",
  "file": "needleSoles.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -0.59 / 2.31 / 0.154 and 2.18 / 2.35 / 0.156."
});

wornRebuilds.set('equipped/bag-courier', {
  "pickup": "pickup/bag-courier/drops",
  "note": "The rectangular sack settles between two shoulder straps. Twin retention tapes compress the roll above the side pockets.",
  "reference": "game-7a4fa26527",
  "file": "driftEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height 1.08 / 1.94 / 1.189 and -1.12 / 1.48 / 1.177."
});

wornRebuilds.set('equipped/wear-drift-hood', {
  "pickup": "pickup/wear-drift-hood/weaponmesh",
  "note": "The face opening follows the cheeks. The upper crown tucks away under a helmet while retaining the hood around the neck.",
  "reference": "game-7a4fa26527",
  "file": "weatherWraps.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -1.19 / 2.81 / 1.524 and -0.49 / 2.51 / 1.534."
});

wornRebuilds.set('equipped/wear-coal-scarf', {
  "pickup": "pickup/wear-coal-scarf/weaponmesh",
  "note": "The upper turn crosses the throat and the free end passes diagonally over one side of the chest.",
  "reference": "game-7a4fa26527",
  "file": "weatherWraps.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -1.19 / 2.81 / 1.524 and -0.49 / 2.51 / 1.534."
});

wornRebuilds.set('equipped/wear-whistle-earhooks', {
  "pickup": "pickup/wear-whistle-earhooks/weaponmesh",
  "note": "The slim receivers sit inside soft ear hooks connected by a cable that curves around the back of the skull.",
  "reference": "game-7a4fa26527",
  "file": "earAndEyeGear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height -0.36 / 3.11 / 1.613 and -2.63 / 2.99 / 1.59."
});

wornRebuilds.set('equipped/wear-canvas-walkers', {
  "pickup": "pickup/wear-canvas-walkers/weaponmesh",
  "note": "Laces pass over the tongue. The low opening follows the ankle with separate shin and foot weights.",
  "reference": "game-7a4fa26527",
  "file": "courierWear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -0.59 / 2.31 / 0.154 and 2.18 / 2.35 / 0.156."
});

wornRebuilds.set('equipped/wear-parcel-gloves', {
  "pickup": "pickup/wear-parcel-gloves/weaponmesh",
  "note": "The trigger hand and mirrored support palm follow the existing wrist anchors. Shorter curled fingers accommodate the compact fore-end.",
  "reference": "game-7a4fa26527",
  "file": "courierWear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -1.46 / 1.99 / 1.04 and -2.16 / 2.18 / 1.116."
});

wornRebuilds.set('equipped/wear-cut-glasses', {
  "pickup": "pickup/wear-cut-glasses/weaponmesh",
  "note": "Curved temple arms wrap back from the narrow oval lenses along the sides of the head.",
  "reference": "game-7a4fa26527",
  "file": "earAndEyeGear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height -1.14 / 3.41 / 1.597 and -0.53 / 2.96 / 1.579."
});

wornRebuilds.set('equipped/rig-quay', {
  "pickup": "pickup/rig-quay/drops",
  "note": "A flotation yoke curves over the shoulders. The pouch rows rise at the sides of the fitted vest.",
  "reference": "game-7a4fa26527",
  "file": "driftEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -1.29 / 1.91 / 1.196 and -2.05 / 1.21 / 1.045."
});

wornRebuilds.set('equipped/wear-blast-visor', {
  "pickup": "pickup/wear-blast-visor/weaponmesh",
  "note": "The shield follows the brow and wraps toward both temples with separate hardware and elastic strapping.",
  "reference": "game-7a4fa26527",
  "file": "earAndEyeGear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -1.14 / 3.41 / 1.597 and -0.53 / 2.96 / 1.579."
});

wornRebuilds.set('equipped/wear-horizon-muffs', {
  "pickup": "pickup/wear-horizon-muffs/weaponmesh",
  "note": "A padded band connects the cups above the head. The band tucks beneath helmets, leaving the supports and boom exposed.",
  "reference": "game-7a4fa26527",
  "file": "earAndEyeGear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height -0.36 / 3.11 / 1.613 and -2.63 / 2.99 / 1.59."
});

wornRebuilds.set('equipped/wear-slate-shades', {
  "pickup": "pickup/wear-slate-shades/weaponmesh",
  "note": "The short bridge and independent angled temple arms hold the denser square lenses at the brow.",
  "reference": "game-7a4fa26527",
  "file": "earAndEyeGear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -1.14 / 3.41 / 1.597 and -0.53 / 2.96 / 1.579."
});

wornRebuilds.set('equipped/wear-frost-wrap', {
  "pickup": "pickup/wear-frost-wrap/weaponmesh",
  "note": "A diagonal face panel rises over the nose and tucks under the goggles. A tightening cord and lock sit at the nape.",
  "reference": "game-7a4fa26527",
  "file": "weatherWraps.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -1.19 / 2.81 / 1.524 and -0.49 / 2.51 / 1.534."
});

wornRebuilds.set('equipped/mod-midnight', {
  "pickup": "pickup/mod-midnight/weaponmesh",
  "note": "Heat-darkened recessed crown, indigo shroud and milled rear collar",
  "reference": "7a4fa26",
  "file": "surveyFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Summit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/shotgun-alder', {
  "pickup": "pickup/shotgun-alder/weaponmesh",
  "note": "Amber wood stock with a rounded wrist, slim steel action and separate lower tube",
  "reference": "7a4fa26",
  "file": "midnightArms.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort Summit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mag-pistol-fjord', {
  "pickup": "pickup/mag-pistol-fjord/weaponmesh",
  "note": "Rolled steel body with raised witness panel and an orange cold-weather bumper",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Summit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mag-smg-dart', {
  "pickup": "pickup/mag-smg-dart/weaponmesh",
  "note": "Folded steel sides, paired beads, stepped heel and orange corner marker",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Summit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/carbine-summit', {
  "pickup": "pickup/carbine-summit/weaponmesh",
  "note": "Olive cheekpiece, triangulated brace, target medallion and long slotted heat shield",
  "reference": "7a4fa26",
  "file": "midnightArms.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort Summit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mag-pistol-brno', {
  "pickup": "pickup/mag-pistol-brno/weaponmesh",
  "note": "Tapered polished pressing with alternating witness holes and a slim blue heel",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Pipit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mag-pistol-adler', {
  "pickup": "pickup/mag-pistol-adler/weaponmesh",
  "note": "Broad phosphate walls and twin witness rows above a notched olive bumper",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Pipit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mod-port', {
  "pickup": "pickup/mod-port/weaponmesh",
  "note": "Rounded open hood with coated window, clamp screws and separate side controls",
  "reference": "7a4fa26",
  "file": "surveyFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Pipit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/smg-pipit', {
  "pickup": "pickup/smg-pipit/weaponmesh",
  "note": "Stamped upper, scalloped khaki shoulder and short vented fore-end under the support hand",
  "reference": "7a4fa26",
  "file": "midnightArms.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort Pipit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mag-pistol-jade', {
  "pickup": "pickup/mag-pistol-jade/weaponmesh",
  "note": "Blued single stack with rolled spine, witness line and a green enamel heel",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Pipit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/pistol-gilt', {
  "pickup": "pickup/pistol-gilt/weaponmesh",
  "note": "Burnished brass slide, extractor, sight ears and checked oxblood grip with an inlaid badge",
  "reference": "7a4fa26",
  "file": "midnightArms.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort Heath set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/smg-swift', {
  "pickup": "pickup/smg-swift/weaponmesh",
  "note": "Blue cheek rest, swept carrying bridge and bright upper over a ribbed fore-end",
  "reference": "7a4fa26",
  "file": "midnightArms.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort Heath set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/shotgun-heath', {
  "pickup": "pickup/shotgun-heath/weaponmesh",
  "note": "Paired blacked barrels, two triggers and russet leather stitched around the butt",
  "reference": "7a4fa26",
  "file": "midnightArms.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort Heath set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mag-carbine-basin', {
  "pickup": "pickup/mag-carbine-basin/weaponmesh",
  "note": "Curved copper-brown pressing with rolled ribs following the case and two inspection marks",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Heath set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

wornRebuilds.set('equipped/mag-pistol-crane', {
  "pickup": "pickup/mag-pistol-crane/weaponmesh",
  "note": "Narrow tapered steel box, staggered witness marks and a stepped, sand-coloured heel",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Cirque supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

wornRebuilds.set('equipped/mod-fold', {
  "pickup": "pickup/mod-fold/weaponmesh",
  "note": "Hinged green Tern rail, angled steel support, cheek sleeve and grooved rubber shoe",
  "reference": "7a4fa26",
  "file": "emberFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Cirque supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

wornRebuilds.set('equipped/mod-fan', {
  "pickup": "pickup/mod-fan/weaponmesh",
  "note": "Amber lens, recessed reflector, stepped bronze cone and rounded scalloped hood",
  "reference": "7a4fa26",
  "file": "emberFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Cirque supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

wornRebuilds.set('equipped/rifle-cirque', {
  "pickup": "pickup/rifle-cirque/weaponmesh",
  "note": "Glacier-blue barrel over a cutaway chassis, elevated cheek pad and asymmetric bolt knob",
  "reference": "7a4fa26",
  "file": "emberArms.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Cirque supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

wornRebuilds.set('equipped/mod-ridge', {
  "pickup": "pickup/mod-ridge/weaponmesh",
  "note": "Sculpted blue palm, textured rubber insert and stepped pinch rail with two slotted screws",
  "reference": "7a4fa26",
  "file": "emberFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Cirque supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

wornRebuilds.set('equipped/mod-hook', {
  "pickup": "pickup/mod-hook/weaponmesh",
  "note": "Open angled bronze hook with steel contact face, bolted pivot and black rail",
  "reference": "7a4fa26",
  "file": "emberFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Cirque supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

wornRebuilds.set('equipped/mod-rose', {
  "pickup": "pickup/mod-rose/weaponmesh",
  "note": "Low burgundy housing with ribbed control, shutter ring and recessed rose lens",
  "reference": "7a4fa26",
  "file": "emberFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Kite supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

wornRebuilds.set('equipped/mod-ember', {
  "pickup": "pickup/mod-ember/weaponmesh",
  "note": "Three twisted copper vanes with open lateral passages, separate tapered collars and a dark recess",
  "reference": "7a4fa26",
  "file": "emberFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Kite supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

wornRebuilds.set('equipped/carbine-rook', {
  "pickup": "pickup/carbine-rook/weaponmesh",
  "note": "Navy stamped receiver under a raised carry loop, silver vent jacket and tapered sliding butt",
  "reference": "7a4fa26",
  "file": "emberArms.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Cirque supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

wornRebuilds.set('equipped/mag-rifle-pike', {
  "pickup": "pickup/mag-rifle-pike/weaponmesh",
  "note": "Short phosphate box with broad recessed wall, two punch marks and copper heel line",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Kite supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

wornRebuilds.set('equipped/smg-kite', {
  "pickup": "pickup/smg-kite/weaponmesh",
  "note": "Swept turquoise shell over an angled rear spar, deep ribbed fore-end and a separate magazine well",
  "reference": "7a4fa26",
  "file": "emberArms.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Kite supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

wornRebuilds.set('equipped/smg-dart', {
  "pickup": "pickup/smg-dart/weaponmesh",
  "note": "Wire brace with a twin hinge, orange sleeve, dark raked grip and compact slotted nose",
  "reference": "7a4fa26",
  "file": "emberArms.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Kite supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

wornRebuilds.set('equipped/pistol-fjord', {
  "pickup": "pickup/pistol-fjord/weaponmesh",
  "note": "Orange winter frame and slide over a blued grip, rear spur and snow-peak inlay on the grip",
  "reference": "7a4fa26",
  "file": "emberArms.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Kite supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

wornRebuilds.set('equipped/pistol-adler', {
  "pickup": "pickup/pistol-adler/weaponmesh",
  "note": "Dark parkerised slide, separate sights, olive duty frame and broad checked rear grip",
  "reference": "7a4fa26",
  "file": "emberArms.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Kite supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

wornRebuilds.set('equipped/wear-yard-monitor', {
  "pickup": "pickup/wear-yard-monitor/weaponmesh",
  "note": "Spring wire yokes suspend individually padded cups from a split band. The band tucks beneath an equipped helmet.",
  "reference": "1d0cba5",
  "file": "yardHeadwear.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 86.000 125.99 aim 2.28. Ground 86.000 124.03. Inspection yaw / zoom / height -0.36 / 3.11 / 1.613 and -2.63 / 2.99 / 1.59."
});

wornRebuilds.set('equipped/wear-cable-mitts', {
  "pickup": "pickup/wear-cable-mitts/weaponmesh",
  "note": "An insulated finger hood follows the grip and leaves the trigger finger independent. The compact grip has a shorter curl.",
  "reference": "1d0cba5",
  "file": "yardWorkwear.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 87.220 125.99 aim 1.95. Ground 87.220 124.03. Inspection yaw / zoom / height -1.46 / 1.99 / 1.04 and -2.16 / 2.18 / 1.116."
});

wornRebuilds.set('equipped/wear-felt-patrol-boots', {
  "pickup": "pickup/wear-felt-patrol-boots/weaponmesh",
  "note": "Laces climb the padded shaft. A teal retaining strap crosses the ankle and the trouser hem tucks into the wool cuff.",
  "reference": "1d0cba5",
  "file": "yardWorkwear.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 88.440 125.99 aim 2.45. Ground 88.440 124.03. Inspection yaw / zoom / height -0.59 / 2.31 / 0.154 and 2.18 / 2.35 / 0.156."
});

wornRebuilds.set('equipped/rig-redoubt', {
  "pickup": "pickup/rig-redoubt/weaponmesh",
  "note": "Three overlapping shoulder caps on each side protect the upper arm. Front and side pouches step back from the forearm.",
  "reference": "1d0cba5",
  "file": "yardCarriers.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 89.660 125.99 aim 1.44. Ground 89.660 124.03. Inspection yaw / zoom / height -1.29 / 1.91 / 1.196 and -2.05 / 1.21 / 1.045."
});

wornRebuilds.set('equipped/wear-fitter-goggles', {
  "pickup": "pickup/wear-fitter-goggles/weaponmesh",
  "note": "Each lens seat thickens toward the cheek and joins a small vented temple fitting.",
  "reference": "1d0cba5",
  "file": "yardHeadwear.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 90.880 125.99 aim 1.27. Ground 90.880 124.03. Inspection yaw / zoom / height -1.18 / 3.22 / 1.608 and -0.53 / 2.82 / 1.579."
});

wornRebuilds.set('equipped/wear-sluice-mask', {
  "pickup": "pickup/wear-sluice-mask/weaponmesh",
  "note": "Side ribs run from the fleece collar to the cheeks. Two layers gather below the goggles.",
  "reference": "1d0cba5",
  "file": "yardHeadwear.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 92.100 125.99 aim 1.35. Ground 92.100 124.03. Inspection yaw / zoom / height -1.19 / 2.81 / 1.524 and -0.49 / 2.51 / 1.534."
});

wornRebuilds.set('equipped/wear-mechanic-wraps', {
  "pickup": "pickup/wear-mechanic-wraps/weaponmesh",
  "note": "A continuous wrap winds up the cuff. Each digit has a short sleeve and an independent grip pad.",
  "reference": "1d0cba5",
  "file": "yardWorkwear.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 87.536 129.86 aim 1.95. Ground 87.536 127.90. Inspection yaw / zoom / height -1.46 / 1.99 / 1.04 and -2.16 / 2.18 / 1.116."
});

wornRebuilds.set('equipped/bag-rapid', {
  "pickup": "pickup/bag-rapid/weaponmesh",
  "note": "Curved compression tapes hold the load to the body. A padded harness and waist returns seat it against the spine.",
  "reference": "1d0cba5",
  "file": "yardCarriers.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 88.558 129.86 aim -1.83. Ground 88.558 127.90. Inspection yaw / zoom / height 1.05 / 1.64 / 1.158 and -1.12 / 1.48 / 1.177."
});

wornRebuilds.set('equipped/wear-hollow-reed-set', {
  "pickup": "pickup/wear-hollow-reed-set/weaponmesh",
  "note": "Flexible hooks follow the ear and join behind the skull. A short lead seats the throat pickup.",
  "reference": "1d0cba5",
  "file": "yardHeadwear.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 89.580 129.86 aim 2.28. Ground 89.580 127.90. Inspection yaw / zoom / height -0.36 / 3.11 / 1.613 and -2.63 / 2.99 / 1.59."
});

wornRebuilds.set('equipped/bag-frost', {
  "pickup": "pickup/bag-frost/weaponmesh",
  "note": "The frame rests behind the shoulders. Dark vertical tapes cross the top flap and flanking pockets sit under compression bands.",
  "reference": "1d0cba5",
  "file": "yardCarriers.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 90.602 129.86 aim -1.83. Ground 90.602 127.90. Inspection yaw / zoom / height 1.05 / 1.64 / 1.158 and -1.12 / 1.48 / 1.177."
});

wornRebuilds.set('equipped/rig-keystone', {
  "pickup": "pickup/rig-keystone/weaponmesh",
  "note": "A shoulder cradle holds the tapered plate above three compact hinged pouches.",
  "reference": "1d0cba5",
  "file": "yardCarriers.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 91.624 129.86 aim 1.44. Ground 91.624 127.90. Inspection yaw / zoom / height -1.29 / 1.91 / 1.196 and -2.05 / 1.21 / 1.045."
});

wornRebuilds.set('equipped/helm-bastion', {
  "pickup": "pickup/helm-bastion/weaponmesh",
  "note": "A ribbed crown, two pivot discs and a fitted chin strap replace the separate default goggles and headset.",
  "reference": "1d0cba5",
  "file": "bastionMasks.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 86.000 125.99 aim 1.62. Ground 86.000 124.03. Inspection yaw / zoom / height -0.96 / 2.73 / 1.628 and 0.91 / 2.64 / 1.6."
});

wornRebuilds.set('equipped/wear-night-clerk-set', {
  "pickup": "pickup/wear-night-clerk-set/weaponmesh",
  "note": "A narrow band spans the two drivers. A dark boom brings the microphone around the cheek.",
  "reference": "1d0cba5",
  "file": "bastionOptics.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 87.220 125.99 aim 2.28. Ground 87.220 124.03. Inspection yaw / zoom / height -0.36 / 3.11 / 1.613 and -2.63 / 2.99 / 1.59."
});

wornRebuilds.set('equipped/wear-survey-phones', {
  "pickup": "pickup/wear-survey-phones/weaponmesh",
  "note": "A suspended pad sits beneath the broad overhead band. The microphone attaches to the left cup.",
  "reference": "1d0cba5",
  "file": "bastionOptics.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 88.440 125.99 aim 2.28. Ground 88.440 124.03. Inspection yaw / zoom / height -0.36 / 3.11 / 1.613 and -2.63 / 2.99 / 1.59."
});

wornRebuilds.set('equipped/wear-courier-gloves', {
  "pickup": "pickup/wear-courier-gloves/weaponmesh",
  "note": "Mirrored hand anchors carry the wraparound palm, flexible fingers and elastic wrist cuff.",
  "reference": "1d0cba5",
  "file": "bastionKit.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 89.660 125.99 aim 1.95. Ground 89.660 124.03. Inspection yaw / zoom / height -1.46 / 1.99 / 1.04 and -2.16 / 2.18 / 1.116."
});

wornRebuilds.set('equipped/wear-ash-filter', {
  "pickup": "pickup/wear-ash-filter/weaponmesh",
  "note": "The moulded nose cup and soft seal clear the eye slot. A gathered navy hood closes around the neck.",
  "reference": "1d0cba5",
  "file": "bastionMasks.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 90.880 125.99 aim 1.35. Ground 90.880 124.03. Inspection yaw / zoom / height -1.19 / 2.81 / 1.524 and -0.49 / 2.51 / 1.534."
});

wornRebuilds.set('equipped/wear-lampwick-mono', {
  "pickup": "pickup/wear-lampwick-mono/weaponmesh",
  "note": "A dogleg bracket offsets the optic to one eye, leaving the opposite eye uncovered.",
  "reference": "1d0cba5",
  "file": "bastionOptics.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 92.100 125.99 aim 1.27. Ground 92.100 124.03. Inspection yaw / zoom / height -1.18 / 2.68 / 1.608 and -0.53 / 2.33 / 1.579."
});

wornRebuilds.set('equipped/rig-bulwark', {
  "pickup": "pickup/rig-bulwark/weaponmesh",
  "note": "Overlapping arm guards move with the sleeve. Three rounded thigh panels sit over a pair of retaining straps on each leg.",
  "reference": "1d0cba5",
  "file": "bastionKit.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 87.025 129.86 aim 1.44. Ground 87.025 127.90. Inspection yaw / zoom / height -1.29 / 1.91 / 1.196 and -2.05 / 1.21 / 1.045."
});

wornRebuilds.set('equipped/helm-warden', {
  "pickup": "pickup/helm-warden/weaponmesh",
  "note": "Faceted ear flanges, a reinforced jaw and a padded lower edge cover the face without the default headset.",
  "reference": "1d0cba5",
  "file": "bastionMasks.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 88.047 129.86 aim 1.62. Ground 88.047 127.90. Inspection yaw / zoom / height -0.96 / 2.73 / 1.628 and 0.91 / 2.64 / 1.6."
});

wornRebuilds.set('equipped/bag-portage', {
  "pickup": "pickup/bag-portage/weaponmesh",
  "note": "Padded shoulder returns support the lower shelf and four side cases. The Tunnel Warden packet also tests the fit over the Revetment Harness.",
  "reference": "1d0cba5",
  "file": "bastionKit.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 89.069 129.86 aim -1.83. Ground 89.069 127.90. Inspection yaw / zoom / height 1.05 / 1.64 / 1.158 and -1.12 / 1.48 / 1.177."
});

wornRebuilds.set('equipped/wear-snowblind-twin', {
  "pickup": "pickup/wear-snowblind-twin/weaponmesh",
  "note": "A hinged central bridge positions both eyecups, supported by a padded strap across the brow.",
  "reference": "1d0cba5",
  "file": "bastionOptics.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 90.091 129.86 aim 1.27. Ground 90.091 127.90. Inspection yaw / zoom / height -1.18 / 2.68 / 1.608 and -0.53 / 2.33 / 1.579."
});

wornRebuilds.set('equipped/wear-starling-array', {
  "pickup": "pickup/wear-starling-array/weaponmesh",
  "note": "A navy three-way cradle and independent side brackets hold the splayed optical channels around the forehead.",
  "reference": "1d0cba5",
  "file": "bastionOptics.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 91.113 129.86 aim 1.27. Ground 91.113 127.90. Inspection yaw / zoom / height -1.18 / 2.68 / 1.608 and -0.53 / 2.33 / 1.579."
});

wornRebuilds.set('equipped/pistol-brno', {
  "pickup": "pickup/pistol-brno/weaponmesh",
  "note": "Bright machined slide set low in a blue frame, exposed ring hammer and a checked dark grip",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Twin detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

wornRebuilds.set('equipped/shotgun-twin', {
  "pickup": "pickup/shotgun-twin/weaponmesh",
  "note": "Side-by-side twin barrels with matching front mouths, a ventilated rib and a red wooden grip",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Twin detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

wornRebuilds.set('equipped/revolver-torch', {
  "pickup": "pickup/revolver-torch/weaponmesh",
  "note": "Five-flute cylinder, copper recoil shield, short barrel shroud and flared orange grip",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Twin detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

wornRebuilds.set('equipped/pistol-jade', {
  "pickup": "pickup/pistol-jade/weaponmesh",
  "note": "Slim dark slide over straight jade panels with vertical ribs and an inset brass flower",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Twin detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

wornRebuilds.set('equipped/revolver-marshal', {
  "pickup": "pickup/revolver-marshal/weaponmesh",
  "note": "Six-flute silver cylinder, walnut grip scales with brass medallions and a separate lanyard stud",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Twin detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

wornRebuilds.set('equipped/mag-rifle-anvil', {
  "pickup": "pickup/mag-rifle-anvil/weaponmesh",
  "note": "Deep olive box, reinforced corner straps, raised lid and a separate square bridge catch",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Spur detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

wornRebuilds.set('equipped/mag-rifle-hail', {
  "pickup": "pickup/mag-rifle-hail/weaponmesh",
  "note": "Blue folded-steel box with diagonal pressings, twin top catches and a recessed spine",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Spur detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

wornRebuilds.set('equipped/rifle-rampart', {
  "pickup": "pickup/rifle-rampart/weaponmesh",
  "note": "Green competition stock with twin cheek supports, exposed bolt track and extended perforated jacket",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Spur detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

wornRebuilds.set('equipped/pistol-crane', {
  "pickup": "pickup/pistol-crane/weaponmesh",
  "note": "Sand-finished frame with a stepped dark slide, ring hammer and an inset grip crest",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Twin detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

wornRebuilds.set('equipped/shotgun-weir', {
  "pickup": "pickup/shotgun-weir/weaponmesh",
  "note": "Tapered brown stock, fluted fore-end, bronze retaining clips and a long return tube",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Spur detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

wornRebuilds.set('equipped/smg-spur', {
  "pickup": "pickup/smg-spur/weaponmesh",
  "note": "Two-bar wire heel, copper receiver, ribbed black fore-end and tapered muzzle sleeve",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Spur detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

wornRebuilds.set('equipped/mag-rifle-spire', {
  "pickup": "pickup/mag-rifle-spire/weaponmesh",
  "note": "Short dark box with two bright raised rails, three circular witnesses and a brass heel stripe",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Spur detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

wornRebuilds.set('equipped/carbine-rime', {
  "pickup": "pickup/carbine-rime/weaponmesh",
  "note": "Pale birch stock, stamped patrol number, blue action with a projecting bolt handle and a loop guard",
  "reference": "7a4fa26",
  "file": "rimeArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

wornRebuilds.set('equipped/smg-tug', {
  "pickup": "pickup/smg-tug/weaponmesh",
  "note": "Open steel stock, green carry handle, vented wraparound fore-end and shorter support-hand reach",
  "reference": "7a4fa26",
  "file": "rimeArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

wornRebuilds.set('equipped/mag-carbine-slate', {
  "pickup": "pickup/mag-carbine-slate/weaponmesh",
  "note": "Blue steel pressing with twin tall channels, recessed witnesses and a stepped rubber foot",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

wornRebuilds.set('equipped/carbine-larch', {
  "pickup": "pickup/carbine-larch/weaponmesh",
  "note": "Twin cheek supports, sanded beech stock, long stop rail and a hooded aperture",
  "reference": "7a4fa26",
  "file": "rimeArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

wornRebuilds.set('equipped/mag-rifle-ash', {
  "pickup": "pickup/mag-rifle-ash/weaponmesh",
  "note": "Shallow steel magazine, stepped feed lips, three stamped holes and a pale toe plate",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

wornRebuilds.set('equipped/mod-ash', {
  "pickup": "pickup/mod-ash/weaponmesh",
  "note": "Solid ash stock with stitched brown cheek roll, brass rivets, open-grain panels and a grooved heel",
  "reference": "7a4fa26",
  "file": "rimeFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

wornRebuilds.set('equipped/smg-shrew', {
  "pickup": "pickup/smg-shrew/weaponmesh",
  "note": "Bent wire stock, copper shroud, ribbed nose and forward stop with the hand drawn back under the fore-end",
  "reference": "7a4fa26",
  "file": "rimeArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

wornRebuilds.set('equipped/mag-rifle-registrar', {
  "pickup": "pickup/mag-rifle-registrar/weaponmesh",
  "note": "Russet faces with a raised seal between two gold stripes and a layered dark foot",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

wornRebuilds.set('equipped/mod-alpine', {
  "pickup": "pickup/mod-alpine/weaponmesh",
  "note": "Broad olive bell with a recessed blue lens, focus collar, two mounting saddles and elevation markings",
  "reference": "7a4fa26",
  "file": "rimeFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

wornRebuilds.set('equipped/revolver-bison', {
  "pickup": "pickup/revolver-bison/weaponmesh",
  "note": "Seven-flute drum, raised vented rib over a brushed barrel and individual antler scales",
  "reference": "7a4fa26",
  "file": "rimeArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

wornRebuilds.set('equipped/rifle-sleet', {
  "pickup": "pickup/rifle-sleet/weaponmesh",
  "note": "Short vented jacket with separate folded feet and a wide stamped feed cover",
  "reference": "7a4fa26",
  "file": "rimeArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

wornRebuilds.set('equipped/mod-tower', {
  "pickup": "pickup/mod-tower/weaponmesh",
  "note": "Ribbed silver lamp, raised pressure pad and a stepped reflector around a cold blue lens",
  "reference": "7a4fa26",
  "file": "rimeFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

wornRebuilds.set('equipped/mod-lime', {
  "pickup": "pickup/mod-lime/weaponmesh",
  "note": "Low green case with a raised pad, a separate thumb dial and a recessed lime aperture",
  "reference": "7a4fa26",
  "file": "rimeFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

wornRebuilds.set("actor/boss/forester",{
  "file": "fieldCommand.js",
  "reference": "ab4c3ea",
  "comparison": "Kestrel-Line-District-Bosses.jpg",
  "note": "Dented crown, curved brim with bound edge and leather hat band, deep jaw and projecting beard, waxed storm cape and leather gauntlets.",
  "camera": "Bastion inspection build over v2.17 with Ember and Yard. Relay 1401181143 loadout in Resort, 89.38 124.13, clear day 201 at 13:00. Playing at 1x and 0.206. NPC inspection yaw -1.22 portrait and -0.37 side."
});
wornRebuilds.set("actor/boss/warden",{
  "file": "fieldCommand.js",
  "reference": "ab4c3ea",
  "comparison": "Kestrel-Line-District-Bosses.jpg",
  "note": "Guarded inspection lamp attached to the Breaker helmet, dark gold collar, bound arm sections, belt flask and the existing Portage Frame.",
  "camera": "Bastion inspection build over v2.17 with Ember and Yard. Tunnels 3816266512 loadout in Resort, 89.38 124.13, clear day 201 at 13:00. Playing at 1x and 0.206. NPC inspection yaw -1.22 portrait and -0.37 side. Rear yaw 1.141."
});
wornRebuilds.set("actor/boss/switcher",{
  "file": "fieldCommand.js",
  "reference": "ab4c3ea",
  "comparison": "Kestrel-Line-District-Bosses.jpg",
  "note": "Twin reflective tapes sewn through a split walking coat, double sleeve bands, shoulder tabs, watch in a leather keeper and a curved chain.",
  "camera": "Bastion inspection build over v2.17 with Ember and Yard. Quarry 2802362286 loadout in Resort, 89.38 124.13, clear day 201 at 13:00. Playing at 1x and 0.206. NPC inspection yaw -1.22 portrait and -0.37 side."
});
wornRebuilds.set("actor/boss/concierge",{
  "file": "districtCommand.js",
  "reference": "ab4c3ea",
  "comparison": "Kestrel-Line-District-Bosses.jpg",
  "note": "Tilted pillbox cap, swept hairline and narrow jaw, wine-coloured service coat, bound skirt and a three-key ring.",
  "camera": "Bastion inspection build over v2.17 with Ember and Yard. Resort 4203543429 loadout in Resort, 89.38 124.13, clear day 201 at 13:00. Playing at 1x and 0.206. NPC inspection yaw -1.22 portrait and -0.37 side."
});
wornRebuilds.set("actor/boss/reed",{
  "file": "districtCommand.js",
  "reference": "ab4c3ea",
  "comparison": "Kestrel-Line-District-Bosses.jpg",
  "note": "Short bill on a canvas dock cap, slim chin and stubble, oiled rain collar, drawcords and three capped canisters in a folded belt case.",
  "camera": "Bastion inspection build over v2.17 with Ember and Yard. Blackpine 1788458060 loadout in Resort, 89.38 124.13, clear day 201 at 13:00. Playing at 1x and 0.206. NPC inspection yaw -1.22 portrait and -0.37 side."
});
wornRebuilds.set("actor/boss/flint",{
  "file": "districtCommand.js",
  "reference": "ab4c3ea",
  "comparison": "Kestrel-Line-District-Bosses.jpg",
  "note": "Red watch cap with ribbed fold, full cheeks and copper beard, canted collar, quilted jacket and a leather carrier with five cartridges.",
  "camera": "Bastion inspection build over v2.17 with Ember and Yard. Blackpine 1788458060 loadout in Resort, 89.38 124.13, clear day 201 at 13:00. Playing at 1x and 0.206. NPC inspection yaw -1.22 portrait and -0.37 side."
});
wornRebuilds.set("actor/boss/echo",{
  "file": "districtCommand.js",
  "reference": "ab4c3ea",
  "comparison": "Kestrel-Line-District-Bosses.jpg",
  "note": "Single-sided ear receiver with small pivots, one microphone and wire coil, shoulder radio with a recessed display, speaker grille and flexible aerial.",
  "camera": "Bastion inspection build over v2.17 with Ember and Yard. Freight 1013904226 loadout in Resort, 89.38 124.13, clear day 201 at 13:00. Playing at 1x and 0.206. NPC inspection yaw -1.22 portrait and -0.37 side."
});
wornRebuilds.set("actor/boss/assay",{
  "file": "districtCommand.js",
  "reference": "ab4c3ea",
  "comparison": "Kestrel-Line-District-Bosses.jpg",
  "note": "Hinged amber heat shield with edge binding and pivot stops, apron with edge tabs, metal rivets and three sample tubes in leather loops.",
  "camera": "Bastion inspection build over v2.17 with Ember and Yard. Mill 3428989595 loadout in Resort, 89.38 124.13, clear day 201 at 13:00. Playing at 1x and 0.206. NPC inspection yaw -1.22 portrait and -0.37 side."
});
wornRebuilds.set("actor/boss/registrar",{
  "file": "districtCommand.js",
  "reference": "ab4c3ea",
  "comparison": "Kestrel-Line-District-Bosses.jpg",
  "note": "Tilted peaked cap with piping, broader chin and dark hair, formal stand collar, brass fasteners and leather stamp case.",
  "camera": "Bastion inspection build over v2.17 with Ember and Yard. Checkpoint 2654435761 loadout in Resort, 89.38 124.13, clear day 201 at 13:00. Playing at 1x and 0.206. NPC inspection yaw -1.22 portrait and -0.37 side."
});

wornRebuilds.set('equipped/mod-hollow', {
  "pickup": "pickup/mod-hollow/weaponmesh",
  "note": "Green enamel jacket with a stepped steel collet, a recessed crown and a bronze heat ring",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

wornRebuilds.set('equipped/shotgun-boar', {
  "pickup": "pickup/shotgun-boar/weaponmesh",
  "note": "Red grooved pump, two linked tubes, raised ventilated rib and dark grip with separate steel pins. The loading gate moves clear of the body during the shell animation.",
  "reference": "game-7a4fa26527",
  "file": "boar.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory. Boar pose follow-up on the integrated copy at yaw 0.12, left and right at t=0.27, 0.29, 0.71 and 0.78."
});

wornRebuilds.set('equipped/fit-cabin-pad', {
  "pickup": "pickup/fit-cabin-pad/weaponmesh",
  "note": "Ribbed heel and blue padded stock with a rolled cheek cushion over an open cut",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

wornRebuilds.set('equipped/fit-forge-handguard', {
  "pickup": "pickup/fit-forge-handguard/weaponmesh",
  "note": "Perforated blue heat shield, rubber valley and two separately fastened clamps",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

wornRebuilds.set('equipped/fit-stove-can', {
  "pickup": "pickup/fit-stove-can/weaponmesh",
  "note": "Short blue sleeve, stepped rear coupling and rolled steel mouth with a recessed bore",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

wornRebuilds.set('equipped/fit-spool-suppressor', {
  "pickup": "pickup/fit-spool-suppressor/weaponmesh",
  "note": "Twin broad copper shoulders, a narrower sleeve and a separate collar around the dark crown",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

wornRebuilds.set('equipped/fit-pylon-stock', {
  "pickup": "pickup/fit-pylon-stock/weaponmesh",
  "note": "Open triangular frame with twin pivot pins, split heel and a separate mounting tube",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

wornRebuilds.set('equipped/fit-pinecone-hush', {
  "pickup": "pickup/fit-pinecone-hush/weaponmesh",
  "note": "Graduated stepped rings leading to a narrow shoulder and a recessed front lip",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

wornRebuilds.set('equipped/fit-ledger-dot', {
  "pickup": "pickup/fit-ledger-dot/weaponmesh",
  "note": "Compact two-bolt shoe under a short olive optic with separate amber and blue panes",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

wornRebuilds.set('equipped/mag-rifle-breakwater', {
  "pickup": "pickup/mag-rifle-breakwater/weaponmesh",
  "note": "Curved blue-grey pressing with an enclosed spine, folded brass trim and a black heel",
  "reference": "game-7a4fa26527",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

wornRebuilds.set('equipped/fit-parade-reflex', {
  "pickup": "pickup/fit-parade-reflex/weaponmesh",
  "note": "Red open frame with two narrow uprights, a separate blue window and an inset side switch",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

wornRebuilds.set('equipped/fit-tailboard-stock', {
  "pickup": "pickup/fit-tailboard-stock/weaponmesh",
  "note": "Stitched green cheek pad above an angled lower brace with a ribbed heel and pinned toe",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

wornRebuilds.set('equipped/fit-bluebell-pointer', {
  "pickup": "pickup/fit-bluebell-pointer/weaponmesh",
  "note": "Copper saddle against a blued diode housing, a side switch and recessed blue lens",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

wornRebuilds.set('equipped/fit-busker-ring', {
  "pickup": "pickup/fit-busker-ring/weaponmesh",
  "note": "Blue hoop on a chamfered rail shoe, a separate side dial and recessed amber front pane",
  "reference": "game-7a4fa26527",
  "file": "buskerFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

wornRebuilds.set('equipped/fit-porthole-flood', {
  "pickup": "pickup/fit-porthole-flood/weaponmesh",
  "note": "Wide bronze head with stacked cooling fins, a green saddle and a dished reflector",
  "reference": "game-7a4fa26527",
  "file": "buskerFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

wornRebuilds.set('equipped/fit-pivot-grip', {
  "pickup": "pickup/fit-pivot-grip/weaponmesh",
  "note": "Raked handgrip with a cross hinge, sloped rubber folds and a metal base plug",
  "reference": "game-7a4fa26527",
  "file": "buskerFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

wornRebuilds.set('equipped/fit-barge-lamp', {
  "pickup": "pickup/fit-barge-lamp/weaponmesh",
  "note": "Short rubber sleeve, orange rail lock and a dark bell over the warm reflector",
  "reference": "game-7a4fa26527",
  "file": "buskerFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

wornRebuilds.set('equipped/fit-fuchsia-line', {
  "pickup": "pickup/fit-fuchsia-line/weaponmesh",
  "note": "Compact pressure pad and a pink side window echoing the recessed pink diode",
  "reference": "game-7a4fa26527",
  "file": "buskerFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

wornRebuilds.set('equipped/shotgun-patrol', {
  "pickup": "pickup/shotgun-patrol/weaponmesh",
  "note": "Blued repeater with a night-shift stamp, keeper bands and a grooved sliding fore-end",
  "reference": "game-7a4fa26527",
  "file": "buskerArms.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

wornRebuilds.set('equipped/fit-skiff-palm-rest', {
  "pickup": "pickup/fit-skiff-palm-rest/weaponmesh",
  "note": "Tapered saddle on an angled shoe with contrasting steel ridges and a yellow lock",
  "reference": "game-7a4fa26527",
  "file": "buskerFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

wornRebuilds.set('equipped/carbine-basin', {
  "pickup": "pickup/carbine-basin/weaponmesh",
  "note": "Copper cheek rest, walnut stock, three punched ownership marks and a ventilated fore-end",
  "reference": "game-7a4fa26527",
  "file": "buskerArms.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

wornRebuilds.set('equipped/fit-pinpoint-glass', {
  "pickup": "pickup/fit-pinpoint-glass/weaponmesh",
  "note": "Blued tube with copper collars, two recessed lenses and separate elevation and side controls",
  "reference": "game-7a4fa26527",
  "file": "buskerFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

wornRebuilds.set('equipped/carbine-slate', {
  "pickup": "pickup/carbine-slate/weaponmesh",
  "note": "Compact blue service receiver, open stock, short segmented rail and vented composite shroud",
  "reference": "game-7a4fa26527",
  "file": "buskerArms.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

wornRebuilds.set('equipped/rifle-pike', {
  "pickup": "pickup/rifle-pike/weaponmesh",
  "note": "Numbered warden receiver above a green wooden stock with a silver bolt and long slim barrel",
  "reference": "game-7a4fa26527",
  "file": "buskerArms.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

wornRebuilds.set('equipped/long-carbine-larch', {
  "pickup": "pickup/long-carbine-larch/weaponmesh",
  "note": "Extended club magazine with twin embossed channels, five witness apertures and a brass bumper",
  "reference": "game-7a4fa26527",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

wornRebuilds.set('equipped/long-rifle-breakwater', {
  "pickup": "pickup/long-rifle-breakwater/weaponmesh",
  "note": "Curved marine finish with twin rolled spines, six stamped apertures and a brass heel ring",
  "reference": "game-57e9844a58",
  "file": "canterMagazines.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory rifle-breakwater yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/fit-signal-red-dot', {
  "pickup": "pickup/fit-signal-red-dot/weaponmesh",
  "note": "Recessed red emitter, copper saddle, teal pressure key and sliding indicator",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-carbine-slate', {
  "pickup": "pickup/long-carbine-slate/weaponmesh",
  "note": "Cold-blue stepped sleeve with four broad openings and a separate rubber bumper",
  "reference": "game-57e9844a58",
  "file": "canterMagazines.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-slate yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/fit-canter-rail', {
  "pickup": "pickup/fit-canter-rail/weaponmesh",
  "note": "Olive open brace with ivory clamp, relieved rear lip and four grip steps",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/fit-night-ferry-can', {
  "pickup": "pickup/fit-night-ferry-can/weaponmesh",
  "note": "Marine blue heat sleeve with rear lock, silver ring, index plate and a recessed crown",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/fit-contour-rest', {
  "pickup": "pickup/fit-contour-rest/weaponmesh",
  "note": "Burgundy shell, stitched dark comb, rubber heel and recessed lever",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/fit-tackle-fold', {
  "pickup": "pickup/fit-tackle-fold/weaponmesh",
  "note": "Rust-colored folding brace, steel hinge barrel, compact cheek strip and split heel",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/fit-slope-magnifier', {
  "pickup": "pickup/fit-slope-magnifier/weaponmesh",
  "note": "Bell-shaped amber housing, two blue lenses, eyecup and indexed turret",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/fit-spindle-prism', {
  "pickup": "pickup/fit-spindle-prism/weaponmesh",
  "note": "Faceted navy case, blue collar, two coated panes and brass index",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/fit-vesper-tube', {
  "pickup": "pickup/fit-vesper-tube/weaponmesh",
  "note": "Three longitudinal flutes, bronze collar and a castellated rim",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-rifle-sleet', {
  "pickup": "pickup/long-rifle-sleet/weaponmesh",
  "note": "Wrapped case with two straps, draw latches, inventory tag and removable top insert",
  "reference": "game-57e9844a58",
  "file": "canterMagazines.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory rifle-sleet yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-smg-dart', {
  "pickup": "pickup/long-smg-dart/weaponmesh",
  "note": "Slim rearward sweep with an orange identification tab and six round witness holes",
  "reference": "game-57e9844a58",
  "file": "canterMagazines.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory smg-dart yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-smg-shrew', {
  "pickup": "pickup/long-smg-shrew/weaponmesh",
  "note": "Slender dogleg pressing with a red rack band, rolled rail, six paired ports and a separate heel",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory smg-shrew yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/fit-carriage-torch', {
  "pickup": "pickup/fit-carriage-torch/weaponmesh",
  "note": "Stepped reflector, copper heat ring, toggle pad, recessed lens, adjustment lever and a narrow tail switch",
  "reference": "game-57e9844a58",
  "file": "carriageFittings.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-smg-tug', {
  "pickup": "pickup/long-smg-tug/weaponmesh",
  "note": "Curved navy shell with raised teal steps, salt-grey seam, six witness openings and a broad rubber shoe",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory smg-tug yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-rifle-pike', {
  "pickup": "pickup/long-rifle-pike/weaponmesh",
  "note": "Zinc pressing with a recessed patinated centre, vertical flutes, three large openings and brass base inset",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory rifle-pike yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/fit-sidecar-handstop', {
  "pickup": "pickup/fit-sidecar-handstop/weaponmesh",
  "note": "Hooked burgundy grip with three angled steps, an inset side pad, relief at the back and a stainless clamp",
  "reference": "game-57e9844a58",
  "file": "carriageFittings.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-pistol-crane', {
  "pickup": "pickup/long-pistol-crane/weaponmesh",
  "note": "Brushed tin with ten staggered openings and an extended sand-coloured collar with four grip flutes",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory pistol-crane yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-pistol-volna', {
  "pickup": "pickup/long-pistol-volna/weaponmesh",
  "note": "Narrow blue steel wall with a long silver guide, resin extension and a recessed heel catch",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory pistol-volna yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-rifle-spire', {
  "pickup": "pickup/long-rifle-spire/weaponmesh",
  "note": "Indigo body with a rearward sweep, brass inspection strip, five raised pads and a flared shoe",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory rifle-spire yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-rifle-anvil', {
  "pickup": "pickup/long-rifle-anvil/weaponmesh",
  "note": "Welded box with raised corner strips, folded handle, paired catches, crossed stampings and feed insert",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory rifle-anvil yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-carbine-summit', {
  "pickup": "pickup/long-carbine-summit/weaponmesh",
  "note": "Forward-curved olive shell with split panel grips, raised tread, dark inspection strip and broad foot",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory carbine-summit yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-pistol-adler', {
  "pickup": "pickup/long-pistol-adler/weaponmesh",
  "note": "Dark steel case and olive grip extension with two textured bands and a checkered toe",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory pistol-adler yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-pistol-gilt', {
  "pickup": "pickup/long-pistol-gilt/weaponmesh",
  "note": "Wide nickel sleeve, polished rails, seven openings, twin gold bands and a polished catch",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory pistol-gilt yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-smg-kite', {
  "pickup": "pickup/long-smg-kite/weaponmesh",
  "note": "Curved jade body with a silver guide, offset seven-hole strip, locking collar and stepped black bumper",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory smg-kite yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-rifle-cirque', {
  "pickup": "pickup/long-rifle-cirque/weaponmesh",
  "note": "Twin pressed wells, cold-grey shoulders, a central rail and recessed bright heel catch",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory rifle-cirque yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-rifle-rampart', {
  "pickup": "pickup/long-rifle-rampart/weaponmesh",
  "note": "Olive sleeve with four raised grip pads and a brass-edged inspection slot",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory rifle-rampart yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-carbine-talus', {
  "pickup": "pickup/long-carbine-talus/weaponmesh",
  "note": "Curved sandy jacket with three grip flutes and staggered openings",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory carbine-talus yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-rifle-ash', {
  "pickup": "pickup/long-rifle-ash/weaponmesh",
  "note": "Shallow charcoal shell with horizontal witness row and a tan stamped base",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory rifle-ash yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-rifle-hail', {
  "pickup": "pickup/long-rifle-hail/weaponmesh",
  "note": "Navy canvas case, webbing, steel buckles, pocket flap, fold-down handle and a separate loose feed insert",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory rifle-hail yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-carbine-rook', {
  "pickup": "pickup/long-carbine-rook/weaponmesh",
  "note": "Blue enamel wall with two pressings, paired apertures and an angled copper marking",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory carbine-rook yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/rifle-hail', {
  "pickup": "pickup/rifle-hail/weaponmesh",
  "note": "Ice-blue open jacket with separate ribs, skeleton stock, cheek pad, feed cover, curved grip and folded bipod",
  "reference": "game-57e9844a58",
  "file": "longspurArmory.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory rifle-hail with Meadow, Spindle, Sidecar, Contour, Vesper and XL yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/fit-meadow-beam', {
  "pickup": "pickup/fit-meadow-beam/weaponmesh",
  "note": "Copper housing, recessed green emitter, low tail switch, three control ribs and an indexed side dial",
  "reference": "game-57e9844a58",
  "file": "longspurArmory.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-carbine-basin', {
  "pickup": "pickup/long-carbine-basin/weaponmesh",
  "note": "Copper-brown sweep with two recessed channels, bright spines, dark foot and five heel grips",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory carbine-basin yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-pistol-brno', {
  "pickup": "pickup/long-pistol-brno/weaponmesh",
  "note": "Bright steel double column, blued extension with two grip cuts and captive release",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory pistol-brno yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-pistol-union', {
  "pickup": "pickup/long-pistol-union/weaponmesh",
  "note": "Nickel sleeve with eight single-file apertures and a brown extension with brass catch",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory pistol-union yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

wornRebuilds.set('equipped/long-pistol-zarya', {
  "note": "Cobalt tube, recessed counting channel and raised russet lip under the wooden grip",
  "reference": "game-87ba48e646",
  "file": "stampMagazines.js",
  "camera": "Armory pistol-zarya yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg",
  "pickup": "pickup/long-pistol-zarya/weaponmesh"
});

wornRebuilds.set('equipped/long-pistol-mk3', {
  "note": "Silver double column with staggered ports, a ribbed graphite heel and locking plate",
  "reference": "game-87ba48e646",
  "file": "stampMagazines.js",
  "camera": "Armory pistol-mk3 yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg",
  "pickup": "pickup/long-pistol-mk3/weaponmesh"
});

wornRebuilds.set('equipped/fit-foundry-barrel-kit', {
  "note": "Eight beveled steel splines, contrasting collar, heat tint and a recessed front opening",
  "reference": "game-87ba48e646",
  "file": "stampFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg",
  "pickup": "pickup/fit-foundry-barrel-kit/weaponmesh"
});

wornRebuilds.set('equipped/long-pistol-fjord', {
  "note": "Dark case with parallel silver edge rails and a bright orange extension with four grip cuts",
  "reference": "game-87ba48e646",
  "file": "stampMagazines.js",
  "camera": "Armory pistol-fjord yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg",
  "pickup": "pickup/long-pistol-fjord/weaponmesh"
});

wornRebuilds.set('equipped/rifle-registrar', {
  "note": "Curved walnut comb, checkered wrist, exposed bolt face, engraved receiver, gold inlays and matching seal",
  "reference": "game-87ba48e646",
  "file": "finalStamp.js",
  "camera": "Armory rifle-registrar with Ember, Spindle, Crossbar, Contour, Crown and XL yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg",
  "pickup": "pickup/rifle-registrar/weaponmesh"
});

wornRebuilds.set('equipped/long-smg-swift', {
  "note": "Long coated stick with angled collar, twin steel rails and a three-port centre channel",
  "reference": "game-87ba48e646",
  "file": "stampMagazines.js",
  "camera": "Armory smg-swift yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg",
  "pickup": "pickup/long-smg-swift/weaponmesh"
});

wornRebuilds.set('equipped/fit-crown-brake', {
  "note": "Green collar with open vents, slanted ribs, recessed central tube and a stepped rim",
  "reference": "game-87ba48e646",
  "file": "stampFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg",
  "pickup": "pickup/fit-crown-brake/weaponmesh"
});

wornRebuilds.set('equipped/fit-crossbar-grip', {
  "note": "Five transverse rubber ribs, two fasteners and a darker foot with a pale blue edge",
  "reference": "game-87ba48e646",
  "file": "stampFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg",
  "pickup": "pickup/fit-crossbar-grip/weaponmesh"
});

wornRebuilds.set('equipped/long-smg-spur', {
  "note": "Swept metal body, polished spine, brass index marks, heel lock and a brown lower collar",
  "reference": "game-87ba48e646",
  "file": "stampMagazines.js",
  "camera": "Armory smg-spur yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg",
  "pickup": "pickup/long-smg-spur/weaponmesh"
});

wornRebuilds.set('equipped/mod-laser', {
  "note": "Red glass emitter behind a rolled lip with a shortened rubber tail, side dial and red control strip",
  "reference": "game-87ba48e646",
  "file": "stampFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg",
  "pickup": "pickup/mod-laser/weaponmesh"
});

wornRebuilds.set('equipped/long-pistol-jade', {
  "note": "Green enamel, polished side channel and jade heel insert above a brass trim band",
  "reference": "game-87ba48e646",
  "file": "stampMagazines.js",
  "camera": "Armory pistol-jade yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg",
  "pickup": "pickup/long-pistol-jade/weaponmesh"
});

wornRebuilds.set('equipped/fit-herringbone-wrap', {
  "note": "Two rows of russet cloth tape crossing in chevrons below a beveled rail and two slotted fasteners",
  "reference": "game-87ba48e646",
  "file": "stampFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg",
  "pickup": "pickup/fit-herringbone-wrap/weaponmesh"
});

wornRebuilds.set('equipped/rifle-anvil', {
  "note": "Box-fed body, hinged feed cover, split heat jacket and a carrying bar that folds when an optic is present",
  "reference": "game-87ba48e646",
  "file": "anvilArms.js",
  "camera": "Armory rifle-anvil with Narrow Cut, Twin Gate, Crossbar, Reed, Wye and XL yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg",
  "pickup": "pickup/rifle-anvil/weaponmesh"
});

wornRebuilds.set('equipped/fit-twin-gate-scope', {
  "note": "Twin tubes, relief flats between the bells, blue and amber glass, a stepped rail clamp and a side dial",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg",
  "pickup": "pickup/fit-twin-gate-scope/weaponmesh"
});

wornRebuilds.set('equipped/mod-baffle', {
  "note": "Four separate cooling collars, stepped front lip and a warm bronze heat band",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg",
  "pickup": "pickup/mod-baffle/weaponmesh"
});

wornRebuilds.set('equipped/fit-sidetrack-canted-sight', {
  "note": "Offset amber glass, diagonal shoe, open bracket and an asymmetric objective housing",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg",
  "pickup": "pickup/fit-sidetrack-canted-sight/weaponmesh"
});

wornRebuilds.set('equipped/fit-narrow-cut-light', {
  "note": "Recessed reflector, knurled switch and a narrow rubber tail with clearance over all heavy boxes",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw -2.76 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg",
  "pickup": "pickup/fit-narrow-cut-light/weaponmesh"
});

wornRebuilds.set('equipped/fit-vantage-variable', {
  "note": "Tapered front bell, magnification collar, indexed turret and two recessed optical surfaces",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg",
  "pickup": "pickup/fit-vantage-variable/weaponmesh"
});

wornRebuilds.set('equipped/mod-hush', {
  "note": "Smooth blue steel sleeve, flush silver line, locking collar and short knurl bands",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg",
  "pickup": "pickup/mod-hush/weaponmesh"
});

wornRebuilds.set('equipped/rifle-spire', {
  "note": "Low composite receiver, padded open butt, asymmetric bolt lever and a tapered handguard with open vents",
  "reference": "game-87ba48e646",
  "file": "anvilArms.js",
  "camera": "Armory rifle-spire with Narrow Cut, Twin Gate, Crossbar, Reed, Wye and XL yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg",
  "pickup": "pickup/rifle-spire/weaponmesh"
});

wornRebuilds.set('equipped/mod-halo', {
  "note": "Deep orange lens in a stepped bronze ring with a low clamp and side adjustment screw",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg",
  "pickup": "pickup/mod-halo/weaponmesh"
});

wornRebuilds.set('equipped/mod-willow', {
  "note": "Tapered bronze insert with a spiralled ribbed body, polished step and recessed bore",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory shotgun-alder yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg",
  "pickup": "pickup/mod-willow/weaponmesh"
});

wornRebuilds.set('equipped/fit-reed-adjustable', {
  "note": "Braced telescoping stock with a slanted heel, exposed tube and seven ribs at each length",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg",
  "pickup": "pickup/fit-reed-adjustable/weaponmesh"
});

wornRebuilds.set('equipped/fit-wye-compensator', {
  "note": "Y-shaped swept side braces, open windows, copper inset and contrasting bevels",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg",
  "pickup": "pickup/fit-wye-compensator/weaponmesh"
});

wornRebuilds.set('equipped/mod-skate', {
  "note": "A blue swept toe, split shoe, screw heads and a narrow rubber tread distinguish the compact stop.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory smg-shrew standard with mod-skate yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg",
  "pickup": "pickup/mod-skate/weaponmesh"
});

wornRebuilds.set('equipped/mod-reed', {
  "note": "The short olive sleeve has a knurled rear collar, two raised bands and a recessed lip with an oxidized finish.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory carbine-line standard with mod-reed yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg",
  "pickup": "pickup/mod-reed/weaponmesh"
});

wornRebuilds.set('equipped/mod-talon', {
  "note": "Paired swept bronze vanes and open side windows interrupt the front and rear steel rings.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory carbine-talus standard with mod-talon yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg",
  "pickup": "pickup/mod-talon/weaponmesh"
});

wornRebuilds.set('equipped/reserve-smg-dart', {
  "note": "Eight swept ribs frame a brass winding nut on a shallow blue pressed cover.",
  "reference": "game-c9df58c309",
  "file": "ashMagazines.js",
  "camera": "Armory smg-dart reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg",
  "pickup": "pickup/reserve-smg-dart/weaponmesh"
});

wornRebuilds.set('equipped/mod-bark', {
  "note": "Faceted walnut cheeks, a bronze ferrule and rubber palm swell sit below a clamp with relieved ears.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory carbine-line standard with mod-bark yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg",
  "pickup": "pickup/mod-bark/weaponmesh"
});

wornRebuilds.set('equipped/rifle-ash', {
  "note": "A pale wood comb, checkered wrist, sloped forearm, asymmetric bolt handle and horn tip replace the older panel stock.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory rifle-ash extended with mod-fern, fit-vantage-variable, mod-bark, fit-reed-adjustable, mod-reed yaw 2.53 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg",
  "pickup": "pickup/rifle-ash/weaponmesh"
});

wornRebuilds.set('equipped/mod-fern', {
  "note": "A cut-back olive housing has a raised pressure pad, steel fasteners and a recessed green lens.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory carbine-line standard with mod-fern yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg",
  "pickup": "pickup/mod-fern/weaponmesh"
});

wornRebuilds.set('equipped/reserve-smg-tug', {
  "note": "An extended neck, broad webbed cover, olive raised ribs and central folding latch identify the larger drum.",
  "reference": "game-c9df58c309",
  "file": "ashMagazines.js",
  "camera": "Armory smg-tug reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg",
  "pickup": "pickup/reserve-smg-tug/weaponmesh"
});

wornRebuilds.set('equipped/mod-cinder', {
  "note": "A stepped silver lid, copper index, side wheel and shallow amber emitter distinguish this compact pointer.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory carbine-line standard with mod-cinder yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg",
  "pickup": "pickup/mod-cinder/weaponmesh"
});

wornRebuilds.set('equipped/reserve-rifle-breakwater', {
  "note": "A bowed sea-green body with long rolled channels, inset apertures and a ribbed rubber heel.",
  "reference": "game-c9df58c309",
  "file": "ashMagazines.js",
  "camera": "Armory rifle-breakwater reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg",
  "pickup": "pickup/reserve-rifle-breakwater/weaponmesh"
});

wornRebuilds.set('equipped/mod-fins', {
  "note": "Five stepped cooling discs span a narrow dark core. Steel and bronze shoulders pick up the inspection light.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory carbine-line standard with mod-fins yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg",
  "pickup": "pickup/mod-fins/weaponmesh"
});

wornRebuilds.set('equipped/reserve-rifle-pike', {
  "note": "A straight blued body carries paired witness columns and a chestnut base with brushed retaining plate.",
  "reference": "game-c9df58c309",
  "file": "ashMagazines.js",
  "camera": "Armory rifle-pike reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg",
  "pickup": "pickup/reserve-rifle-pike/weaponmesh"
});

wornRebuilds.set('equipped/fit-railway-adjustable', {
  "note": "Buckskin cheek pad above an open twin-brace truss with a ribbed rubber heel, stepped extension and recessed lock stud.",
  "reference": "game-c9df58c309",
  "file": "cairnFittings.js",
  "camera": "Armory carbine-line standard with fit-railway-adjustable yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg",
  "pickup": "pickup/fit-railway-adjustable/weaponmesh"
});

wornRebuilds.set('equipped/mod-dawn', {
  "note": "Blue enamel cell, warm brass bell, copper shoulder, recessed amber glass and a raised orange pressure switch.",
  "reference": "game-c9df58c309",
  "file": "cairnFittings.js",
  "camera": "Armory carbine-line standard with mod-dawn yaw 2.53 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg",
  "pickup": "pickup/mod-dawn/weaponmesh"
});

wornRebuilds.set('equipped/mod-spot', {
  "note": "Narrow blue objective under a projecting silver rim, ridged long neck and paired bronze clamp fasteners.",
  "reference": "game-c9df58c309",
  "file": "cairnFittings.js",
  "camera": "Armory carbine-line standard with mod-spot yaw 2.53 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg",
  "pickup": "pickup/mod-spot/weaponmesh"
});

wornRebuilds.set('equipped/reserve-carbine-slate', {
  "note": "Blue pressed shell with rolled shoulder rings, eight shallow reinforcing ribs, amber hub and separate follower.",
  "reference": "game-c9df58c309",
  "file": "cairnMagazines.js",
  "camera": "Armory carbine-slate reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg",
  "pickup": "pickup/reserve-carbine-slate/weaponmesh"
});

wornRebuilds.set('equipped/reserve-pistol-adler', {
  "note": "Slate pressing with central witness channel, steel side ribs, olive stepped heel and a dark elastomer stop.",
  "reference": "game-c9df58c309",
  "file": "cairnMagazines.js",
  "camera": "Armory pistol-adler reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg",
  "pickup": "pickup/reserve-pistol-adler/weaponmesh"
});

wornRebuilds.set('equipped/mod-veil', {
  "note": "Relieved oxide collar and deep mouth, with rolled outer rails and three inclined vanes spanning each side.",
  "reference": "game-c9df58c309",
  "file": "cairnFittings.js",
  "camera": "Armory carbine-line standard with mod-veil yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg",
  "pickup": "pickup/mod-veil/weaponmesh"
});

wornRebuilds.set('equipped/reserve-carbine-larch', {
  "note": "Bronze segmented drum with a central dark band, four pairs of asymmetrical ribs and a small raised gold hub.",
  "reference": "game-c9df58c309",
  "file": "cairnMagazines.js",
  "camera": "Armory carbine-larch reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg",
  "pickup": "pickup/reserve-carbine-larch/weaponmesh"
});

wornRebuilds.set('equipped/reserve-pistol-gilt', {
  "note": "Curved satin case with alternating witness apertures, a wine-coloured boot, rectangular brass inlay and flared heel.",
  "reference": "game-c9df58c309",
  "file": "cairnMagazines.js",
  "camera": "Armory pistol-gilt reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg",
  "pickup": "pickup/reserve-pistol-gilt/weaponmesh"
});

wornRebuilds.set('equipped/reserve-pistol-union', {
  "note": "Blued case with three deep pressed flutes, walnut extension, paired fasteners and thin brass trim.",
  "reference": "game-c9df58c309",
  "file": "cairnMagazines.js",
  "camera": "Armory pistol-union reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg",
  "pickup": "pickup/reserve-pistol-union/weaponmesh"
});

wornRebuilds.set('equipped/mod-flood', {
  "note": "Short copper cell, arched collar, brass bezel, wide warm lens and low shoe with a slotted fastener.",
  "reference": "game-c9df58c309",
  "file": "cairnFittings.js",
  "camera": "Armory carbine-line standard with mod-flood yaw 2.53 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg",
  "pickup": "pickup/mod-flood/weaponmesh"
});

wornRebuilds.set('equipped/shotgun-cairn', {
  "note": "Open sage loop, rubber comb, inset nameplate, inclined stippled grip, twin tubes, vented sight rib and orange rescue accents.",
  "reference": "game-c9df58c309",
  "file": "cairnArms.js",
  "camera": "Armory shotgun-cairn standard with fit-railway-adjustable, mod-spot, mod-veil, mod-grip, fit-twin-gate-scope yaw 2.53 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg",
  "pickup": "pickup/shotgun-cairn/weaponmesh"
});

wornRebuilds.set('equipped/mod-grip', {
  "note": "Waisted polymer casting with rounded knuckles, textured inset pads, ridged face, slotted cross-pin and flared heel.",
  "reference": "game-c9df58c309",
  "file": "cairnFittings.js",
  "camera": "Armory carbine-line standard with mod-grip yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg",
  "pickup": "pickup/mod-grip/weaponmesh"
});

wornRebuilds.set('equipped/reserve-pistol-zarya', {
  "note": "Cold blue stepped sleeve with a deep witness channel, multiple embossed ribs and a lacquer-red bumper over the Zarya extension.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory pistol-zarya reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg",
  "pickup": "pickup/reserve-pistol-zarya/weaponmesh"
});

wornRebuilds.set('equipped/mag-smg-wasp', {
  "note": "Raked Wasp issue box with visibly separate feed edges, longitudinal folds, round witness ports and a gold keeper over a rubber toe.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory smg-wasp standard yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg",
  "pickup": "pickup/mag-smg-wasp/weaponmesh"
});

wornRebuilds.set('equipped/mod-wedge', {
  "note": "Open angular Wedge grip with a slotted steel shoe, twin countersunk bolts, a bronze frame and a skid-resistant ribbed lower edge.",
  "reference": "game-2408aba2f1",
  "file": "waspArmory.js",
  "camera": "Armory carbine-line standard with mod-wedge yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg",
  "pickup": "pickup/mod-wedge/weaponmesh"
});

wornRebuilds.set('equipped/reserve-rifle-anvil', {
  "note": "Anvil field box with folded canvas cheeks, webbing bands, hardware loops, a buckled lid pocket and a woven identification label.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory rifle-anvil reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg",
  "pickup": "pickup/reserve-rifle-anvil/weaponmesh"
});

wornRebuilds.set('equipped/smg-wasp', {
  "note": "Wasp Nine with a hinged folding heel, two open rails, a textured grip, a stamped upper shell, open bridge, vented honey-gold shroud and fitted support wrist.",
  "reference": "game-2408aba2f1",
  "file": "waspArmory.js",
  "camera": "Armory smg-wasp standard with fit-sulfur-laser, mod-reflex, mod-wedge, mod-cheek, mod-reed yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg",
  "pickup": "pickup/smg-wasp/weaponmesh"
});

wornRebuilds.set('equipped/fit-sulfur-laser', {
  "note": "Sulfur pointer with asymmetric cell housing, stepped steel collar, raised pressure pad, yellow control and a recessed amber glass emitter.",
  "reference": "game-2408aba2f1",
  "file": "waspArmory.js",
  "camera": "Armory carbine-line standard with fit-sulfur-laser yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg",
  "pickup": "pickup/fit-sulfur-laser/weaponmesh"
});

wornRebuilds.set('equipped/mod-cheek', {
  "note": "Summit stock with a stitched saddle, floating cushion, two support posts, dark truss, fluted butt pad and scalloped length sleeve.",
  "reference": "game-2408aba2f1",
  "file": "waspArmory.js",
  "camera": "Armory carbine-summit standard with mod-cheek yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg",
  "pickup": "pickup/mod-cheek/weaponmesh"
});

wornRebuilds.set('equipped/reserve-pistol-crane', {
  "note": "Crane nickel shell with paired offset apertures, a bronze ribbed extension and a rubber-capped base skirt.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory pistol-crane reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg",
  "pickup": "pickup/reserve-pistol-crane/weaponmesh"
});

wornRebuilds.set('equipped/reserve-smg-shrew', {
  "note": "Shrew drum with a lobed four-panel winding cover, layered slate skins, four recessed fasteners and a bright crossbar.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory smg-shrew reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg",
  "pickup": "pickup/reserve-smg-shrew/weaponmesh"
});

wornRebuilds.set('equipped/reserve-carbine-talus', {
  "note": "Talus drum with five circular depressions around a slotted key, segmented radial ribs and a sand enamel rim.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory carbine-talus reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg",
  "pickup": "pickup/reserve-carbine-talus/weaponmesh"
});

wornRebuilds.set('equipped/reserve-rifle-spire', {
  "note": "Spire narrow magazine with a contrasting steel throat, four pressed flutes, central perforated strip and brass tab on the retaining collar.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory rifle-spire reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg",
  "pickup": "pickup/reserve-rifle-spire/weaponmesh"
});

wornRebuilds.set('equipped/reserve-carbine-summit', {
  "note": "Summit olive drum with a three-spoke pressure face, twelve rolled index lugs, metal centre boss and twin brass locking ears.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory carbine-summit reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg",
  "pickup": "pickup/reserve-carbine-summit/weaponmesh"
});

wornRebuilds.set('equipped/reserve-pistol-fjord', {
  "note": "Fjord reserve with a folded steel tube, contrasting inner spine, five recessed ports, an orange crest and a two-tone bumper.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory pistol-fjord reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg",
  "pickup": "pickup/reserve-pistol-fjord/weaponmesh"
});

wornRebuilds.set('equipped/reserve-rifle-hail', {
  "note": "Hail field box with a marine-blue fabric wrap, recessed throat, folded lip, side pockets, clasp and woven equipment tag.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory rifle-hail reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg",
  "pickup": "pickup/reserve-rifle-hail/weaponmesh"
});

wornRebuilds.set('equipped/reserve-pistol-volna', {
  "note": "Volna reserve with a bowed iron back, offset stamped ports and a walnut boot with a circular brass latch.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory pistol-volna reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg",
  "pickup": "pickup/reserve-pistol-volna/weaponmesh"
});

wornRebuilds.set('equipped/reserve-rifle-ash', {
  "note": "Ash six-round reserve with a deep pressed silver cheek plate, three witness ports and a walnut and brass retaining band.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory rifle-ash reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg",
  "pickup": "pickup/reserve-rifle-ash/weaponmesh"
});

wornRebuilds.set('equipped/mod-finch', {
  "note": "Finch palm rest with a sculpted green cup, fluted inset, rubber toe, contrasting lock bolts and a low rear skirt.",
  "reference": "game-2408aba2f1",
  "file": "finchArmory.js",
  "camera": "Armory smg-spur standard with mod-finch yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg",
  "pickup": "pickup/mod-finch/weaponmesh"
});

wornRebuilds.set('equipped/reserve-carbine-basin', {
  "note": "Basin drum with a six-web green winding plate, bright folded locking bar, dark nested rim and six sets of reinforcement ribs.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory carbine-basin reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg",
  "pickup": "pickup/reserve-carbine-basin/weaponmesh"
});

wornRebuilds.set('equipped/reserve-pistol-brno', {
  "note": "Morava extension with staggered paired witness holes, a bright steel collar and a dark shoe with diagonal ribs.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory pistol-brno reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg",
  "pickup": "pickup/reserve-pistol-brno/weaponmesh"
});

wornRebuilds.set('equipped/rifle-breakwater', {
  "note": "Breakwater with a marine-finish truss stock, dark cheek pad, cast bronze upper, open vent shroud, split rail and turned brass collars.",
  "reference": "game-2408aba2f1",
  "file": "finchArmory.js",
  "camera": "Armory rifle-breakwater standard with fit-sulfur-laser, mod-reflex, mod-wedge, fit-atlas-brace, mod-reed yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg",
  "pickup": "pickup/rifle-breakwater/weaponmesh"
});

wornRebuilds.set('equipped/reserve-pistol-jade', {
  "note": "Jade reserve with a dark blue upper, recessed witness strip, fluted green wrap and brass retaining stud.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory pistol-jade reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg",
  "pickup": "pickup/reserve-pistol-jade/weaponmesh"
});

wornRebuilds.set('equipped/reserve-pistol-mk3', {
  "note": "Vessel reserve with charcoal steel, a burnished spine, three-window brass heel insert and a russet extension.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory pistol-mk3 reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg",
  "pickup": "pickup/reserve-pistol-mk3/weaponmesh"
});

wornRebuilds.set('equipped/fit-atlas-brace', {
  "note": "Atlas brace with a floating cheek pad, alloy sleeve, slotted truss, ribbed heel and cushioned lower foot.",
  "reference": "game-2408aba2f1",
  "file": "finchArmory.js",
  "camera": "Armory rifle-breakwater standard with fit-atlas-brace yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg",
  "pickup": "pickup/fit-atlas-brace/weaponmesh"
});

wornRebuilds.set('equipped/reserve-smg-spur', {
  "note": "Spur drum with a blue-steel face, copper locking ring, crescent winding plates, warm rivets and a stepped hub.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory smg-spur reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg",
  "pickup": "pickup/reserve-smg-spur/weaponmesh"
});
