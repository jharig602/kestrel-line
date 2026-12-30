// Work IDs stay stable across reordering. Record inspections by hand.
// A sample from an older pass cannot populate this list.
const cars=[
  ['estate','Crowned cargo roof with twin glass panels and rails, squared liftgate, wraparound lamps and split spokes',204,56],
  ['fastback','Low raked cabin, raised haunches, rear lip, continuous tail strip and ventilated bonnet',204,79],
  ['hatchback','Shortened wheelbase, contrasting curved cap, rear spoiler, projector rings and four-spoke wheels',133,86],
  ['minivan','Forward cab, pressed roof ribs, sliding-door tracks, partitioned quarter windows and rear corner lenses',193,63],
  ['open-bed','Single cab, compact wheelbase, ribbed box liner, tie-downs, inner tubs and tailgate',183,71],
  ['patrol-wagon','Fleet shell, push bumper, segmented light bar, spotlight, separate radio equipment and side markings',146,71],
  ['suv','Raised belt, broad shoulders, high arches, rack crossbars, running boards and slotted grille',127,63]
];
export const rebuilds=new Map(cars.map(([name,note,x,y],i)=>[
  'fixture/sedan/coachwork/'+name,{
    note,reference:'bf3729b',file:'compactBodies.js',
    camera:'Checkpoint '+x+' '+y+' at 1x. Day 201, 13:00 clear. Detail '+(i<3?'0.38':'0.35')+' view scale',
    comparison:'Kestrel-Line-Road-'+(i<3?'Cars':'Utility')+'.jpg'
  }
]));

const district=[
  ['estate','Checkpoint',224,100,.49,'Long load roof with rounded clamshell box on transverse bars, inset backlight and wraparound rear lenses'],
  ['fastback','Checkpoint',88,70,.38,'Low two-door coupe body with inset glass canopy, raised rear quarters, split alloys, spoiler and connected rear lamps'],
  ['hatchback','Resort',97,88,.38,'Short wheels-to-bumper distances, folding fabric roof and tracks, upswept liftgate lamps and high rear spoiler'],
  ['minivan','Freight Yard',167,141.92,.49,'High passenger compartment, sliding-door rails, tinted quarter glass, locked ladder with twin restraints and stepped grille'],
  ['open-bed','Resort',120,65,.38,'Extended-cab pickup with recessed corrugated bed, shaped wheel tubs, cab guard, bumper step and cast work lights'],
  ['patrol-wagon','Checkpoint',66,70,.38,'Lower police wagon with split light clusters, roof aerials, spotlight, reinforced nose and side insignia'],
  ['suv','Checkpoint',134,36,.38,'High-clearance body, steel roof basket with driving lights, running boards, dual projector housings and flared arches']
];
for(const [i,[name,map,x,y,scale,note]] of district.entries()){
  rebuilds.set('fixture/saloon/coachwork/'+name,{
    note,reference:'8f1b876',file:'districtCars.js',
    camera:map+' '+x+' '+y+' at 1x. Day 201, 13:00 clear. Detail '+scale+' view scale',
    comparison:'Kestrel-Line-District-'+(i<3?'Cars':'Utility')+'.jpg'
  });
}

const longBay=[
  ['estate',134.5,65,'Long crowned load roof, twin glass panes with recessed cant rails, slim liftgate spoiler, curved rear lamps and split-spoke wheels'],
  ['fastback',101.5,52,'Two-door glassback with flowing buttresses, wide shoulders, paired hood vents, integrated lip, continuous tail strip and quad outlets'],
  ['hatchback',54.5,109,'Shorter overhangs, steep liftgate, contrasting cap, framed sunroof, aft aerial and upright combination lamps'],
  ['minivan',118.5,106,'Three-row cab, sliding door tracks, high ribbed roof with front glass, rounded nose and tall tail lights'],
  ['open-bed',61.5,104,'Full-size cab, lowered bed with wheel tubs, ribbed liner, stack of timber with two tie-downs, stepped tailgate and fitted corner lamps'],
  ['suv',203.5,73,'High-clearance chassis, roof runners and crossbars, rear spare with separate hub, driving lamps, wide arches and running boards']
];
for(const [i,[name,x,y,note]] of longBay.entries()){
  rebuilds.set('fixture/pickup/coachwork/'+name,{
    note,reference:'588a335',file:'longBodies.js',
    camera:'Blackpine '+x+' '+y+' at 1x. Day 201, 13:00 clear. Detail 0.414 view scale',
    comparison:'Kestrel-Line-Blackpine-'+(i<3?'Cars':'Utility')+'.jpg'
  });
}

const services=[
  ['tow/coachwork/recovery',58.5,70,.424,'Wrecker cab, steel service bed, twin hydraulic rams, drum, cable, suspended hook and wheel lift'],
  ['wreck/coachwork/estate',230,80,.493,'Roof crushed into the wagon, distorted rails, accordion bonnet, broken glazing and collapsed front tyre'],
  ['wreck/coachwork/fastback',79,69,.38,'Burned two-door shell with raised double-skin bonnet, exposed engine block, scorched fenders and cracked front glass'],
  ['wreck/coachwork/hatchback',48,66,.493,'Caved rear quarter, warped liftgate, hanging bumper, fractured rear pane and flattened rear tyre'],
  ['van/crossingkit',168.5,23,.656,'Six- and seven-metre high-roof panel van, sliding door track, ribbed crown, deep windscreen and twin rear doors'],
  ['semi/crossingkit',59,111,.733,'Cab-over tractor and refrigerated trailer with sculpted air fairing, separate frame, tanks, flexible lines, landing gear and roof fans']
];
for(const [i,[name,x,y,scale,note]] of services.entries()){
  rebuilds.set('fixture/'+name,{
    note,reference:'4abae1a',file:i<4?'salvage.js':'freightBody.js',
    camera:(i!==4?'Checkpoint ':'Freight Yard ')+x+' '+y+' at 1x. Day 201, 13:00 clear. Detail '+scale+' view scale',
    comparison:'Kestrel-Line-'+(i<4?'Recovery-Wrecks':'Freight-Vehicles')+'.jpg'
  });
}

const motorPool=[
  ['car','Resort',34.5,93.7,.41,'Long-roof tourer with rolled arches, strapped spare, roof basket, field case and shielded lamps'],
  ['truck','Relay',172.5,69.7,.456,'Cab-over supply truck with curved glazing, sagging canvas over five hoops, laced sides, stowed cases and dual rear tyres'],
  ['bus','Resort',90.5,122.7,.456,'Short resort shuttle with curbside folding doors, framed side windows, swept header, escape hatch and cooling unit'],
  ['wagon','Tunnel Complex',108.5,42.66,.47,'Covered mine wagon with two discharge gates, rail-aligned wheelsets, three hinged hatch covers, walkways and brake wheel'],
  ['snowcat','Relay',82.5,91.7,.456,'Tracked groomer with return arcs, cleats, hydraulic blade, cooling grilles, sloped cab, roof lights and beacons']
];
for(const [id,map,x,y,scale,note] of motorPool){
  rebuilds.set('landscape/'+id+'/motorpool',{
    note,reference:'5a69047',file:'motorPool.js',
    camera:map+' '+x+' '+y+' at 1x. Day 201, 13:00 clear. Detail '+scale+' view scale'+(id==='wagon'?' with Platform Flood in both views':''),
    comparison:'Kestrel-Line-'+(['car','truck','bus'].includes(id)?'Field-Transport':'Rail-and-Snow')+'.jpg'
  });
}

for(const [part,note] of [
  ['','Shaped walnut butt, narrow wrist, checkered grip, open guard, asymmetric blued receiver, split fore-end, stepped muzzle and sights'],
  ['mag-','Short curved steel shell with pressed ribs, witness holes and an angled heel'],
  ['long-','Longer polymer case with a curved spine, horizontal ribs and contrasting heel line'],
  ['reserve-','Olive drum with feed tower, raised concentric lips, radial stiffeners and slotted centre']
])rebuilds.set('pickup/'+part+'carbine-line/weaponmesh',{
  note,reference:'5a69047',file:'lineCarbine.js',
  camera:'Resort 88.5 125.7, ground at 90.5 125. Day 201, 13:00 clear, 1x and 0.19. Armory yaw 0.38, pitch 0.32',
  comparison:'Kestrel-Line-Line-Carbine.jpg'
});

for(const [id,note,camera] of [
 ['street-elevation/blackpine/bunk/architecture','Cedar lap siding follows openings on both floor grids, raised canopies, sill caps, divided panes, gable vents and mounted plaque','East entry 210.96 97.05, height 3.13, distance 11.25, tilt 0.288, azimuth 1.78'],
 ['roof/blackpine-7/roofs','Pitched slate courses with physical lips, ridge caps, rain goods, four zinc dormers with flashing and two-pot brick stack','South slope 203.77 101.4, height 6.1, distance 13.2, tilt 0.764, azimuth -0.39']
])rebuilds.set(id,{
 note,reference:'5a69047',file:'blackpineBunk.js',comparison:'Kestrel-Line-Blackpine-Bunk.jpg',
 camera:'Blackpine 205.5 105.45 at 1x, north. Interior 202.5 101.5. '+camera
});

for(const [id,note,position] of [
  ['carbine-marker','Adjustable olive stock, cutaway brace, arched carry handle, ventilated handguard and formed magazine','89.263 124.15'],
  ['smg-cutter','Sliding twin rails, turned receiver, charging lever, hooded sight and ribbed foregrip','90.713 124.15'],
  ['shotgun-drover','Walnut comb, sculpted wrist, barrel, tubular magazine, ribbed fore-end and raised sight rib','89.2886 125'],
  ['pistol-mk3','Rounded stainless slide with rear serrations, open guard, checkered walnut grip and brass medallion','90.7386 125'],
  ['smg-rattle','Open wire stock with wood pad, aged stamped body, contoured hardwood grip and ventilated barrel cage','89.3142 125.85']
])rebuilds.set('pickup/'+id+'/weaponmesh',{
  note,reference:'dc2175d',file:'fieldArms.js',comparison:'Kestrel-Line-Field-Weapons.jpg',
  camera:'Resort day 201 at 13:00 clear, 1x and 0.19. Operator at 87.66 125.52, pickup at '+position+'. Armory yaw 0.38 pitch 0.32 and equipped kit'
});

for(const [id,note,camera,cabin] of [
  ['street-elevation/blackpine/hides/architecture','Interlocked log courses with cut ends, loft glazing and trim, strapped shutters, steel entrance hoods and knee braces','East entrance 37.5 108.6 height 2.45, distance 13.2, tilt 0.34, azimuth 1.332',true],
  ['roof/blackpine-9/roofs','Steep gable, rafter tails, rake caps, snow stops, gutters, tapered fieldstone stack with a capped spark screen','Roof 29.5 109.3 height 3.5, distance 16.25, tilt 0.923, azimuth -0.255',true],
  ['street-elevation/blackpine/lodge/architecture','Upright battens, painted trim, stone plinth, deep casings, rain outlets and cantilevered entrance trusses','East entrance 60.45 130.35 height 2.43, distance 12.4, tilt 0.326, azimuth 1.581',false],
  ['roof/blackpine-12/roofs','Hipped slate courses, lapped corners, folded caps, raised glazed clerestory, twin exhausts and copper trim','Roof 53 131.6 height 3.28, distance 16, tilt 0.915, azimuth 0.284',false]
])rebuilds.set(id,{
  note,reference:'dc2175d',file:cabin?'trappersCabin.js':'blackpineLodge.js',
  comparison:'Kestrel-Line-Blackpine-'+(cabin?'Cabin':'Lodge')+'.jpg',
  camera:'Blackpine day 201 at 13:00, 1x north, '+(cabin?'32.25 114.5, interior 30.5 110.5. ':'56.35 136.5, interior 54.5 132.5. ')+camera
});

for(const [id,note,x,detail] of [
 ['helm-signals','Composite shell with ear cuts, rolled rim, cover straps, rail slots, crown strip and spring-foot radio aerial',89.27,'-0.89, 3.32, 1.717'],
 ['bag-day','Tapered canvas bag, sewn gusset, bellows side pockets, compression belts, zipper pulls and grab loop',90.52,'1.036, 2.13, 1.267'],
 ['rig-scout','Arched plates, padded harness, side closures, woven rows, three elasticated pouches, radio and shoulder cable',91.8,'-1.037, 2.08, 1.235']
])rebuilds.set('pickup/'+id+'/drops',{
  note,reference:'22292a6',file:'patrolKit.js',comparison:'Kestrel-Line-Patrol-Kit.jpg',
  camera:'Resort clear day 201 at 13:00, 1x and 0.16. Operator at 87.66 125.52. Drop '+x+' 124.5. Kit yaw, zoom, height '+detail
});

for(const [id,note] of [
 ['mag-carbine-marker','Moulded olive shell, stepped ribs and stepped base, follower and collar'],
 ['mag-smg-cutter','Curved steel with two drawn channels, formed lips and six witness holes'],
 ['mod-reflex','Sloped frame, inner gasket, coated glass, red dot, controls and clamp'],
 ['mag-rifle-drift','Red composite, swept reinforcing ribs, rolled steel collar and raked base'],
 ['mag-rifle-kestrel','Tapered steel short box, pressed side panels and folded floorplate']
])rebuilds.set('pickup/'+id+'/weaponmesh',{
  note,reference:'0c27ce3',file:'issueFittings.js',comparison:'Kestrel-Line-Weapon-Fittings.jpg',
  camera:'Resort 87.66 125.52, 1x and 0.19, day 201 at 13:00 clear. Loose parts along y 125.85. Armory yaw 0.38 pitch 0.32. See separate follow-up on loose attachment scale.'
});

for(const [id,note,detail,mill] of [
  ['street-elevation/blackpine/mill/architecture','Red oxide timber ribs, concrete base, industrial transoms, steel hooded service portals, brackets clear original sign','North entrance 178.2 22.25 height 3.05, distance 14.5, tilt 0.306, azimuth 2.99',true],
  ['roof/blackpine-1/roofs','Three sawtooth bays with vertical north windows and slate courses. Galvanized dust collector, duct elbows, hopper and flashed roof penetrations','Roof 181.65 32.05 height 4.95, distance 18.9, tilt 0.754, azimuth 2.67',true],
  ['street-elevation/blackpine/nursery/architecture','Green wood siding, cream sashes, copper trim, clerestory, gable vents, entry hoods, downpipes and a separate nursery plaque','East entrance 165.58 98.61 height 2.728, distance 12.68, tilt 0.358, azimuth 1.63',false],
  ['roof/blackpine-8/roofs','Six raised glazing banks on a pitched slate roof, zinc and enamel frames, vented ridge, rails and local snow bands','Roof 154.1 99.9 height 3.39, distance 16.9, tilt 0.915, azimuth 0.273',false]
])rebuilds.set(id,{
  note,reference:'9d3a295', file:mill?'blackpineSawHall.js':'blackpineNursery.js',
  comparison:'Kestrel-Line-Blackpine-'+(mill?'Saw-Hall':'Tree-Nursery')+'.jpg',
  camera:'Blackpine day 201 at 13:00 clear, 1x near '+(mill?'181.5 39.49 and inside at 178.5 35.5. ':'151.8 104.4 and inside at 155.5 100.5. ')+detail
});

for(const [id,note,x,detail] of [
  ["rig-linesman", "Heavy layered vest with extended abdominal plate, four utility pouches, buckles and a fitted shoulder harness", 89.27, "-1.17, 2.13, 1.211"],
  ["bag-sling", "Cross-body postal satchel with folded flap, piped seams, closure straps and a distinct shoulder sling", 90.52, "1.224, 2.37, 1.235"],
  ["helm-breaker", "Heavy domed helmet with curved visor, pivot details, fitted cheek pieces and vented chin guard", 91.8, "-0.94, 3.53, 1.684"]
])rebuilds.set('pickup/'+id+'/drops',{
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
])rebuilds.set('pickup/'+id+'/weaponmesh',{
  note,reference:'8438e3d',file:id.startsWith('mag-')?'issueFittings.js':'surveyFittings.js',
  comparison:'Kestrel-Line-Survey-Fittings.jpg',
  camera:'Resort 87.66 125.52, day 201 at 13:00 clear, 1x and 0.19. Armory loose and mounted yaw 0.38 pitch 0.32'
});

rebuilds.set('pickup/bag-line/drops', {
  "note": "Contoured rucksack with twin zipper pulls, bulging flask sleeve, rolled canvas lid and compression straps fitted to the back",
  "reference": "c87229e",
  "file": "lineEquipment.js",
  "comparison": "Kestrel-Line-Line-Pack.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x and 0.21. Drop 90.52 124.33 at 0.16. Kit yaw 1.167 zoom 1.99 height 1.244."
});

rebuilds.set('pickup/rig-canvas/drops', {
  "note": "Scooped canvas bib with bellows pockets, shoulder fasteners, fitted belt, tool loops and a curved sewn label",
  "reference": "c87229e",
  "file": "lineEquipment.js",
  "comparison": "Kestrel-Line-Line-Pack.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x and 0.21. Drop 89.22 124.33 at 0.16. Kit yaw -1.17 zoom 2.13 height 1.211."
});

rebuilds.set('pickup/helm-liner/drops', {
  "note": "Six soft cotton panels, stitched crown darts and bound brow above goggles. Ground model has rolled ear cuffs and a nonmetal cloth finish",
  "reference": "c87229e",
  "file": "lineEquipment.js",
  "comparison": "Kestrel-Line-Line-Pack.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x and 0.21. Drop 91.8 124.33 at 0.16. Kit yaw -0.865 zoom 3.6 height 1.665."
});

rebuilds.set('pickup/mag-carbine-talus/weaponmesh', {
  "note": "Tapered earth polymer shell with stepped grips, witness strip, narrow neck and reinforced base",
  "reference": "262f7c6",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Drift-and-Kestrel.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x, 89.82 125.10 at 0.19. Armory yaw 0.38 pitch 0.32, operator angle 0.12. Loose at 0.48 pitch 0.21."
});

rebuilds.set('pickup/mag-carbine-switch/weaponmesh', {
  "note": "Curved steel wall with worn ochre rack stripe, bent stamped ribs and witness holes",
  "reference": "262f7c6",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Drift-and-Kestrel.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x, 89.82 125.10 at 0.19. Armory yaw 0.38 pitch 0.32, operator angle 0.12. Loose at 0.48 pitch 0.21."
});

rebuilds.set('pickup/rifle-drift/weaponmesh', {
  "note": "Shaped timber stock, offset controls, pressed cover, ventilated upper shield, wood handguard and protected front sight",
  "reference": "262f7c6",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Drift-and-Kestrel.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x, 89.82 125.10 at 0.19. Armory yaw 0.38 pitch 0.32, operator angle 0.12."
});

rebuilds.set('pickup/rifle-kestrel/weaponmesh', {
  "note": "Walnut wrist, raised cheekpiece, tapered fore-end, sight wheel, swept lever and milled action",
  "reference": "262f7c6",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Drift-and-Kestrel.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x, 89.82 125.10 at 0.19. Armory yaw 0.38 pitch 0.32, operator angle 0.12."
});

rebuilds.set('pickup/mag-rifle-signal/weaponmesh', {
  "note": "Blue steel box with recessed stamping, two witness holes and a ribbed floor plate",
  "reference": "262f7c6",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Drift-and-Kestrel.jpg",
  "camera": "Resort day 201 at 13:00 clear, 87.66 125.52 at 1x, 89.82 125.10 at 0.19. Armory yaw 0.38 pitch 0.32, operator angle 0.12. Loose at 0.48 pitch 0.21."
});

rebuilds.set('street-elevation/blackpine/outfit/architecture', {
  "note": "Green timber cladding, wraparound corner glazing, cream reveals, hood braces, loft panes and crossed paddles",
  "reference": "262f7c6",
  "file": "blackpineOutfit.js",
  "comparison": "Kestrel-Line-Blackpine-Canoe-Hire.jpg",
  "camera": "Blackpine day 201 at 13:00 clear. Player 73.45 120.4 at 1x. Entrance 77.48 115.1 height 2.68 distance 12.32 tilt 0.333 azimuth 1.783."
});

rebuilds.set('roof/blackpine-11/roofs', {
  "note": "Gambrel roof with a raised rack for two curved hulls fitted with contrasting keel strips, gunwales, webbing and buckles",
  "reference": "262f7c6",
  "file": "blackpineOutfit.js",
  "comparison": "Kestrel-Line-Blackpine-Canoe-Hire.jpg",
  "camera": "Blackpine day 201 at 13:00 clear. Player 73.45 120.4 at 1x. Roof 69.5 116.3 height 3.7 distance 16.8 tilt 0.923 azimuth -0.263."
});

rebuilds.set('street-elevation/blackpine/payroll/architecture', {
  "note": "Staggered masonry, stone courses, fluted piers, arch keystone, bronze trim, high transoms and individual office sign",
  "reference": "262f7c6",
  "file": "blackpinePayroll.js",
  "comparison": "Kestrel-Line-Blackpine-Mill-Payroll.jpg",
  "camera": "Blackpine day 201 at 13:00 clear. Player 185.5 58.43 at 1x. Entrance 182.85 57.75 height 2.917 distance 13.7 tilt 0.311 azimuth 0.067."
});

rebuilds.set('roof/blackpine-5/roofs', {
  "note": "Slate mansard with mitred caps, four copper eyebrow dormers, two chimney stacks and a round glazed roof lantern",
  "reference": "262f7c6",
  "file": "blackpinePayroll.js",
  "comparison": "Kestrel-Line-Blackpine-Mill-Payroll.jpg",
  "camera": "Blackpine day 201 at 13:00 clear. Player 185.5 58.43 at 1x. Roof 182.74 51.8 height 3.95 distance 19.55 tilt 0.895 azimuth 0.282."
});

rebuilds.set('pickup/rig-quartermaster/drops', {
  "note": "Contoured breastplate with bevelled shoulders, overlapping lower plates, rear yoke, rolled perimeter and individual pocket catches",
  "reference": "4396c3e",
  "file": "quarterEquipment.js",
  "comparison": "Kestrel-Line-Quartermaster-Kit.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear, 1x, 0.17 and 0.21. Drop 89.22 124.33. Inspection yaw -1.08 zoom 1.97 height 1.183."
});

rebuilds.set('pickup/bag-climber/weaponmesh', {
  "note": "Alpine pack with a gathered lid, compression straps, diagonal pocket zipper, coiled climbing rope and curved axe head",
  "reference": "4396c3e",
  "file": "quarterEquipment.js",
  "comparison": "Kestrel-Line-Quartermaster-Kit.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear, 1x, 0.17 and 0.21. Drop 90.52 124.33. Inspection yaw 1.15 zoom 2.05 height 1.234."
});

rebuilds.set('pickup/rig-ferry/weaponmesh', {
  "note": "Two separate banks of sewn flotation panels, centre zipper, locking webbing buckles, woven tab and tethered whistle",
  "reference": "4396c3e",
  "file": "quarterEquipment.js",
  "comparison": "Kestrel-Line-Quartermaster-Kit.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear, 1x, 0.17 and 0.21. Drop 91.8 124.33. Inspection yaw -1.07 zoom 2.06 height 1.177."
});

rebuilds.set('pickup/mag-carbine-summit/weaponmesh', {
  "note": "Curved olive polymer body with reinforcing ribs, an inset witness window and a rubber heel",
  "reference": "4396c3e",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Farm-Double.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

rebuilds.set('pickup/mag-smg-swift/weaponmesh', {
  "note": "Tall fluted steel case with a row of witness holes, folded feed lips and a narrow lacquer stripe",
  "reference": "4396c3e",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Farm-Double.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

rebuilds.set('pickup/shotgun-farm/weaponmesh', {
  "note": "Sculpted walnut stock and fore-end, checkering, twin triggers, engraved lock plate, raised rib, brass bead and two distinct bore openings",
  "reference": "4396c3e",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Farm-Double.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12."
});

rebuilds.set('pickup/mag-smg-pipit/weaponmesh', {
  "note": "Short folded case with transverse pressings, a textured olive base and finger ledge",
  "reference": "4396c3e",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Farm-Double.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

rebuilds.set('pickup/mag-rifle-cirque/weaponmesh', {
  "note": "Broad cold gray box with twin recesses, a contrasting heel band and latch",
  "reference": "4396c3e",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Farm-Double.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

rebuilds.set('street-elevation/blackpine/ranger/architecture', {
  "note": "Two-storey ranger office with casing around the twelve upper panes, wrapped corner window returns, tailored door frames and sign clearance",
  "reference": "4396c3e",
  "file": "blackpineRanger.js",
  "comparison": "Kestrel-Line-Blackpine-Ranger.jpg",
  "camera": "Blackpine day 201 at 13:00 clear. Player 40.06 40.76 at 1x. Entrance 35.9 39.87 height 2.638 distance 14.3 tilt 0.28 azimuth 0.16."
});

rebuilds.set('roof/blackpine-2/roofs', {
  "note": "Hipped slate roof with separate metal caps and eaves, raised lookout, exposed snow-bearing deck and directional radio aerial",
  "reference": "4396c3e",
  "file": "blackpineRanger.js",
  "comparison": "Kestrel-Line-Blackpine-Ranger.jpg",
  "camera": "Blackpine day 201 at 13:00 clear. Player 40.06 40.76 at 1x. Roof 35.09 32.65 height 6.91 distance 20.92 tilt 0.823 azimuth 0.341."
});

rebuilds.set('street-elevation/blackpine/rescue/architecture', {
  "note": "Red vertical metal ribs, light trim, fitted jambs clear of breakable windows and high glazing flanking the Helitack sign",
  "reference": "4396c3e",
  "file": "blackpineRescue.js",
  "comparison": "Kestrel-Line-Blackpine-Rescue.jpg",
  "camera": "Blackpine day 201 at 13:00 clear. Player 63.44 59.8 at 1x. Entrance 58.9 58.9 height 2.13 distance 13.7 tilt 0.287 azimuth -0.139."
});

rebuilds.set('roof/blackpine-4/roofs', {
  "note": "Curved standing-seam steel in place of the original slate. Raised seams carry snow, two louvred extractors have folded caps and the striped windsock has an open throat",
  "reference": "4396c3e",
  "file": "blackpineRescue.js",
  "comparison": "Kestrel-Line-Blackpine-Rescue.jpg",
  "camera": "Blackpine day 201 at 13:00 clear. Player 63.44 59.8 at 1x. Roof 58.33 52.4 height 4.029 distance 19.61 tilt 0.793 azimuth -0.365."
});

rebuilds.set('pickup/mag-carbine-rook/weaponmesh', {
  "note": "Short blued case with folded shoulders, pressed chevron, recessed three-hole inspection strip and stepped heel",
  "reference": "d8f06ff",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Glade-Magazines.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

rebuilds.set('pickup/mag-smg-kite/weaponmesh', {
  "note": "Bowed steel case with rolled rails, six openings along a curved channel and an emerald band over the rubber shoe",
  "reference": "d8f06ff",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Glade-Magazines.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

rebuilds.set('pickup/mag-rifle-rampart/weaponmesh', {
  "note": "Parkerized box with twin formed recesses, a low inspection port and textured olive bumper",
  "reference": "d8f06ff",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Glade-Magazines.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

rebuilds.set('pickup/mag-pistol-union/weaponmesh', {
  "note": "Raked nickel case with a rectangular catch, rolled seam, seven witness holes and steel base",
  "reference": "d8f06ff",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Glade-Magazines.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

rebuilds.set('pickup/mag-pistol-zarya/weaponmesh', {
  "note": "Narrow blued pressing with a recessed guide, follower stud, offset witness row and red release tab",
  "reference": "d8f06ff",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Glade-Magazines.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.82 125.10. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Loose at 0.48 pitch 0.21."
});

rebuilds.set('pickup/rig-gantry/weaponmesh', {
  "note": "Slate steel yoke, faded safety tapes, rolled chest sleeve, three rows of bowed webbing, open magazine pouches, radio and flexible whip. Empty carrier collapses at the sides.",
  "reference": "3610a1d",
  "file": "gantryEquipment.js",
  "comparison": "Kestrel-Line-Gantry-Kit.jpg",
  "camera": "Resort 89.05 124.78 at 1x, clear day 201 at 13:00. Drop 87.66 123.91 at 0.17. Crew at 0.21. Squad inspection yaw / zoom / height -1.10 / 2.04 / 1.193."
});

rebuilds.set('pickup/bag-ticket/weaponmesh', {
  "note": "Soft russet leather with folded gussets, envelope flap, paper ticket in a brass holder, rounded turn lock, twin D rings and a folded sling.",
  "reference": "3610a1d",
  "file": "gantryEquipment.js",
  "comparison": "Kestrel-Line-Gantry-Kit.jpg",
  "camera": "Resort 89.05 124.78 at 1x, clear day 201 at 13:00. Drop 89.05 123.91 at 0.17. Crew at 0.21. Squad inspection yaw / zoom / height 1.17 / 2.19 / 1.252."
});

rebuilds.set('pickup/bag-toolbox/weaponmesh', {
  "note": "Broad patrol pack with a raised zip, paired end pockets, knotted pulls, elastic side lacing, map sheet, pencil and a fastened lower tool compartment.",
  "reference": "3610a1d",
  "file": "gantryEquipment.js",
  "comparison": "Kestrel-Line-Gantry-Kit.jpg",
  "camera": "Resort 89.05 124.78 at 1x, clear day 201 at 13:00. Drop 90.44 123.91 at 0.17. Crew at 0.21. Squad inspection yaw / zoom / height 1.14 / 2.17 / 1.217."
});

rebuilds.set('pickup/mag-pistol-volna/weaponmesh', {
  "note": "Angled compact shell with folded lips, recessed spring channel, brass follower stud and stepped heel",
  "reference": "3610a1d",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Wren-Sidearms.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading. Loose at 0.48 pitch 0.21."
});

rebuilds.set('pickup/mag-smg-spur/weaponmesh', {
  "note": "Bowed steel box with raised spine, stepped flutes, three witness openings and a brass heel band",
  "reference": "3610a1d",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Wren-Sidearms.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading. Loose at 0.48 pitch 0.21."
});

rebuilds.set('pickup/revolver-wren/weaponmesh', {
  "note": "Five-flute cylinder, shaped frame and hammer, short shrouded barrel, sight ramp and plum grip with inset medallion",
  "reference": "3610a1d",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Wren-Sidearms.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading."
});

rebuilds.set('pickup/pistol-union/weaponmesh', {
  "note": "Broad satin slide, serrations, walnut scales with diamond screw surrounds, open guard and pierced trigger",
  "reference": "3610a1d",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Wren-Sidearms.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading."
});

rebuilds.set('pickup/pistol-zarya/weaponmesh', {
  "note": "Narrow blued slide, rounded hammer spur, milled grooves and fluted red grip with a faceted star",
  "reference": "3610a1d",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Wren-Sidearms.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading."
});

for(const [id,note,detail,bank] of [
  ['street-elevation/blackpine/seed/architecture','Insulated panels, two brass seedling reliefs, wall drainage, window hoods and lab windows aligned to the upper floor. Original district board and recessed entry light','Entrance 179.52 126.19 height 2.47 distance 13.1 tilt 0.143 azimuth -0.034 near 11.21',true],
  ['roof/blackpine-10/roofs','Two low steel pitches, capped parapet, four guarded condenser fans, louvred refrigeration cases and insulated pipes. Snow gathers against the parapet and leaves the fan grilles exposed','Roof 179.52 117.44 height 6.18 distance 23.61 tilt 0.897 azimuth 0.231',true],
  ['street-elevation/blackpine/shed/architecture','Ochre steel and concrete service bays, transoms, striped guide rails, roll drums, wall louvres, a cutaway shop sign and the retained overdoor light','Entrance 207.66 52.35 height 2.15 distance 12.55 tilt 0.266 azimuth 0.762',false],
  ['roof/blackpine-3/roofs','Oxide steel wings, raised glazed monitor with end louvres, a separate zinc ridge, flashed exhaust stacks and snow drifts at the foot of the clerestory','Roof 208.61 45.95 height 4.56 distance 19.845 tilt 0.758 azimuth -0.418',false]
])rebuilds.set(id,{
  note,reference:'3610a1d',file:bank?'blackpineSeed.js':'blackpineShed.js',
  comparison:'Kestrel-Line-Blackpine-'+(bank?'Seed-Bank':'Trail-Garage')+'.jpg',
  camera:'Blackpine day 201 at 13:00 clear. 1x at '+(bank?'183.06 127.08 and inside 180.39 122.95. ':'212.18 52.95 and inside 209.5 48.5. ')+detail+'. Rebuilt roof also shown on day 18.'
});

for(const [id,note,detail,forest] of [
  ['street-elevation/blackpine/watch/architecture','Cedar weatherboards, shutters, wraparound glass, a fire patrol plaque and timber portal with the original header light','Entrance 24.93 60.07 height 2.335 distance 13.58 tilt 0.203 azimuth -0.237 near 7.83',true],
  ['roof/blackpine-6/roofs','Asymmetric standing-seam steel, glazed octagonal observation cab, raised deck with railing and ladder, wind cups and separate gallery snow','Roof 24.03 55.6 height 5.31 distance 19.85 tilt 0.661 azimuth 0.365',true],
  ['street-elevation/checkpoint/bakehouse/frontage','Bread & Rye storefront. Dressed stone, brickwork, joined counters with scored loaves, twisted pretzel and scalloped canopies with the original board and live openings','Entrance 16.97 91.322 height 2.193 distance 13.02 tilt 0.179 azimuth -0.132 near 9.46',false],
  ['roof/checkpoint-28/roofs','Barrel tile courses aligned with the regional clay swatch, stepped end walls, louvred copper oven cowl and twin flue pots, shaped snow over both slopes','Roof 16.82 86.29 height 6.17 distance 17.671 tilt 0.726 azimuth -0.224',false]
])rebuilds.set(id,{
  note,reference:'986a9f6',file:forest?'blackpineWatch.js':'checkpointBakehouse.js',
  comparison:'Kestrel-Line-'+(forest?'Blackpine-Fire-Watch':'Checkpoint-Bakehouse')+'.jpg',
  camera:(forest?'Blackpine 1x at 27.5 61.1 and inside 24.5 57.3. ':'Checkpoint 1x at 20.5 92.1 and inside 17.5 88.5. ')+'Day 201 at 13:00 clear. '+detail+'. Rebuilt roof also shown on day 18.'
});

rebuilds.set('pickup/bag-quiver/weaponmesh', {
  "note": "Tall scrapper sack with a gathered canvas throat, metal tube rims, leather wrench sheath, two lashed scraps and a gusseted front pocket.",
  "reference": "986a9f6",
  "file": "quiverEquipment.js",
  "comparison": "Kestrel-Line-Quiver-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 87.66 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height 1.17 / 2.12 / 1.232."
});

rebuilds.set('pickup/bag-aid/weaponmesh', {
  "note": "Ivory rescue clamshell with teal zip binding, high-visibility pulls and pulse stitching, independent tall side sleeves and tactile pocket tabs.",
  "reference": "986a9f6",
  "file": "quiverEquipment.js",
  "comparison": "Kestrel-Line-Quiver-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 89.05 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height 1.22 / 2.02 / 1.249."
});

rebuilds.set('pickup/bag-wader/weaponmesh', {
  "note": "Tapered waterproof shell with a pinched yellow roll top, folded spiral ends, welded seams, twin retainers, flask and raised drainage ribs.",
  "reference": "986a9f6",
  "file": "quiverEquipment.js",
  "comparison": "Kestrel-Line-Quiver-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 90.44 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height 1.15 / 2.07 / 1.230."
});

rebuilds.set('pickup/pistol-volna/weaponmesh', {
  "note": "Blued radiused slide with inset barrel hood, raked serrations, checkered amber scales and recessed V medallion",
  "reference": "986a9f6",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Stub-and-Switchback.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading."
});

rebuilds.set('pickup/shotgun-stub/weaponmesh', {
  "note": "Single-barrel profile, exposed hammer, hinge pin and contoured walnut grip and forearm",
  "reference": "986a9f6",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Stub-and-Switchback.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading. Thigh holster at 0.25 rad."
});

rebuilds.set('pickup/carbine-switch/weaponmesh', {
  "note": "Open shoulder stock, ochre split handguard with diagonal vents, carry handle and hooded front sight",
  "reference": "986a9f6",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Stub-and-Switchback.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading."
});

rebuilds.set('pickup/mag-carbine-rime/weaponmesh', {
  "note": "Pressed silver shell, folded feed lips, recessed inspection holes and ash-toned heel",
  "reference": "986a9f6",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Stub-and-Switchback.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading. Loose at 0.48 pitch 0.21."
});

rebuilds.set('pickup/mag-rifle-sleet/weaponmesh', {
  "note": "Slate box with folded lid, raised seams, webbing catches and a recessed ID plate",
  "reference": "986a9f6",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Stub-and-Switchback.jpg",
  "camera": "Resort 87.66 125.52 day 201 at 13:00 clear. 1x and 0.19 at 89.47 124.96. Armory yaw 0.38 pitch 0.32. Kit yaw 0.12, carried and reloading. Loose at 0.48 pitch 0.21."
});

rebuilds.set('pickup/bag-freight/drops', {
  "note": "External metal frame with an articulated shelf, heavy canvas sack, two side pouches, slate front pocket and a pinched bedroll with stitched ends.",
  "reference": "4fa04a1",
  "file": "skyEquipment.js",
  "comparison": "Kestrel-Line-Skylark-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 87.66 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height 1.17 / 1.74 / 1.147."
});

rebuilds.set('pickup/helm-skylark/weaponmesh', {
  "note": "Olive laminate dome with paired crown slots, six smaller louvres, raised scalloped lip and slotted side rails.",
  "reference": "4fa04a1",
  "file": "skyEquipment.js",
  "comparison": "Kestrel-Line-Skylark-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 89.05 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height -1.04 / 3.12 / 1.652."
});

rebuilds.set('pickup/bag-parcel/weaponmesh', {
  "note": "Blue soft messenger bag with an independent U zipper, orange pull loops, a framed shipping label, two bands and an ivory reflector.",
  "reference": "4fa04a1",
  "file": "skyEquipment.js",
  "comparison": "Kestrel-Line-Skylark-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 90.44 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height 1.25 / 2.37 / 1.195."
});

rebuilds.set('pickup/helm-tarn/weaponmesh', {
  "note": "Shaped forest cover with tied scrim leaves, a crossed cord net, radio stub and bound hem over a composite bowl.",
  "reference": "4fa04a1",
  "file": "patrolShells.js",
  "comparison": "Kestrel-Line-Skylark-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 87.66 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height -1.09 / 2.94 / 1.657."
});

rebuilds.set('pickup/helm-lock/weaponmesh', {
  "note": "Rolled blue steel shell with a ribbed collar, padded ear cups and a deep curved visor on captive pivot screws.",
  "reference": "4fa04a1",
  "file": "patrolShells.js",
  "comparison": "Kestrel-Line-Skylark-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 89.05 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height -1.01 / 3.06 / 1.64."
});

rebuilds.set('pickup/helm-flint/weaponmesh', {
  "note": "Eight bevelled ceramic facets with twin raised stiffeners, three brass tabs on each side and a twist-lock brow socket.",
  "reference": "4fa04a1",
  "file": "patrolShells.js",
  "comparison": "Kestrel-Line-Skylark-Kit.jpg",
  "camera": "Resort 89.05 124.72 at 1x, clear day 201 at 13:00. Drop 90.44 123.59 at 0.164. Crew at 0.21. Squad inspection yaw / zoom / height -1.03 / 3.14 / 1.651."
});

rebuilds.set('pickup/carbine-talus/weaponmesh', {
  "note": "Folding pivot, bronze skeletal stock, low folding sights and slotted heat shield on a stepped upper",
  "reference": "4fa04a1",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Resort Talus set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mag-smg-shrew/weaponmesh', {
  "note": "Slim rearward bend, copper band, raised steel flutes and four witness openings",
  "reference": "4fa04a1",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose at 0.48 pitch 0.21. Kit yaw 0.12. Resort Talus set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mag-carbine-larch/weaponmesh', {
  "note": "Folded silver lips and a recessed stamped wall over a brass-edged heel",
  "reference": "4fa04a1",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose at 0.48 pitch 0.21. Kit yaw 0.12. Resort Talus set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mod-handstop/weaponmesh', {
  "note": "Open triangular brace, grooved stop and two through-fasteners on a beveled rail shoe",
  "reference": "4fa04a1",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose at 0.48 pitch 0.21. Kit yaw 0.12. Resort Talus set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mod-stock/weaponmesh', {
  "note": "Grooved recoil pad, checkered olive cheekpiece, sling eye, rocker and telescoping sleeve",
  "reference": "4fa04a1",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose at 0.48 pitch 0.21. Kit yaw 0.12. Resort Talus set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mag-pistol-gilt/weaponmesh', {
  "note": "Wide satin box with seven witness openings and a brass rim over the rubber shoe",
  "reference": "4fa04a1",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose at 0.48 pitch 0.21. Kit yaw 0.12. Resort Bell set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mod-wire/weaponmesh', {
  "note": "Wrapped cheek bar, bent lower rod, round hinge and grooved rubber shoulder pad",
  "reference": "4fa04a1",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose at 0.48 pitch 0.21. Kit yaw 0.12. Resort Bell set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mag-smg-tug/weaponmesh', {
  "note": "Curved steel box, raised teal ribs and scalloped channel with five witness openings",
  "reference": "4fa04a1",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose at 0.48 pitch 0.21. Kit yaw 0.12. Resort Bell set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/shotgun-bell/weaponmesh', {
  "note": "Brass hotel bell inlay on walnut, vented rib, scalloped forearm and bronze receiver",
  "reference": "4fa04a1",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Resort Bell set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/rifle-signal/weaponmesh', {
  "note": "Heavy blued receiver with a red mountain-watch stripe, raised comb, bolt and checkered fore-end",
  "reference": "4fa04a1",
  "file": "fieldArms.js",
  "comparison": "Kestrel-Line-Talus-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Kit yaw 0.12. Resort Bell set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

for(const [zone,roofId,file,front,roofNote,player,entrance,top] of [
  ['bakeryrow',25,'valleyBakery.js',
    'Cordon Café. Two fitted pastry cases on solid bays, curved glass entrance canopy, timber and enamel casings and brass stays',
    'Folded hip roof with zinc ribs, three curved dormers, twin flue pots and separate snow cover following the pitch breaks',
    '62.93 65.24 and inside 60.5 61.53','60.14 64.36 2.31 10.38 0.136 0.046 near 8.308','60.114 59.14 5.643 16.374 0.744 0.388'],
  ['bank',16,'valleyBank.js',
    'Stone ashlar, four fluted columns offset from the live double door, fanlights, cast scales, pediment and deposit chute',
    'Copper dome with 24 clerestory bays, radial folded panels, skylight and finial. Crown and deck hold distinct snow deposits',
    '42.195 40.52 and inside 46.5 36.48','46.53 39.74 2.954 13.24 0.244 -0.114 near 8.2','46.55 33.485 5.997 17.86 0.581 -0.343'],
  ['bazaar',40,'valleyMarket.js',
    'Iron clerestory and three produce stalls sized to the brick piers. Bins, fruit, label clips, pendant ornaments and raised shades',
    'Curved glazed roof lantern with separate ribs and transoms. Zinc wings, gutters and shaped snow cover',
    '42.7 134.09 and inside 38.5 130.5','38.05 133.41 2.225 14.37 0.192 0.105 near 10.28','38.06 128.31 5.186 18.359 0.687 0.419'],
  ['bondhouse',8,'valleyBondhouse.js',
    'Brick and concrete, high windows, paired secure bays with cross bracing, steel lock bars and a cantilevered striped loading hood',
    'Three sloped zinc bays with glazed northlights, structural braces, two flashed extraction hoods and separate snow deposition on each pitch',
    '190.5 28.84 and inside 185.5 25.5','184.62 28.56 2.348 14.87 0.238 0.181 near 9.11','184.32 21.45 5.75 22.12 0.631 2.835']
]){
  for(const [id,note,detail] of [
    ['street-elevation/checkpoint/'+zone+'/frontage',front,'Entrance '+entrance],
    ['roof/checkpoint-'+roofId+'/roofs',roofNote,'Roof '+top]
  ])rebuilds.set(id,{
    note,reference:'4fa04a1',file,comparison:'Kestrel-Line-Checkpoint-Fronts.jpg',
    camera:'Checkpoint day 201 at 13:00 clear, 1x at '+player+'. '+detail+' (x y height distance tilt azimuth). Roof also checked on day 18.'
  });
}

rebuilds.set('pickup/rig-porcelain/weaponmesh', {
  "note": "Nine individual ceramic inserts have raised bevels, recessed gaps and a folded woven backing.",
  "reference": "game-7a4fa26527",
  "file": "porcelainEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height -1.23 / 1.94 / 1.205 and -2.05 / 1.21 / 1.045."
});

rebuilds.set('pickup/helm-switchyard/weaponmesh', {
  "note": "Blue steel shell with orange forehead tabs, a narrow curved eye shield and a vented armoured jaw.",
  "reference": "game-7a4fa26527",
  "file": "industrialHeadwear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -1.02 / 2.97 / 1.647 and 1.06 / 2.86 / 1.646."
});

rebuilds.set('pickup/rig-pathfinder/weaponmesh', {
  "note": "Crossed olive webbing wraps a map case with a raised compass ring, inset dial and two-tone needle.",
  "reference": "game-7a4fa26527",
  "file": "porcelainEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -1.42 / 1.94 / 1.205 and -2.05 / 1.21 / 1.045."
});

rebuilds.set('pickup/rig-stoker/weaponmesh', {
  "note": "A burnished apron carries rows of rivets, overlapping lower heat shields and a bellows pocket.",
  "reference": "game-7a4fa26527",
  "file": "porcelainEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height -1.23 / 1.65 / 1.154 and -2.05 / 1.21 / 1.045."
});

rebuilds.set('pickup/rig-sorter/weaponmesh', {
  "note": "Nine separate gusseted sorting pouches line the upper and lower webbing around an open centre.",
  "reference": "game-7a4fa26527",
  "file": "porcelainEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -1.325 / 1.94 / 1.205 and -2.05 / 1.21 / 1.045."
});

rebuilds.set('pickup/rig-underpass/weaponmesh', {
  "note": "Chevron quilting rises between sewn channels on both sides of a continuous contrasting zip.",
  "reference": "game-7a4fa26527",
  "file": "porcelainEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -1.42 / 1.94 / 1.205 and -2.05 / 1.21 / 1.045."
});

rebuilds.set('pickup/helm-foundry/weaponmesh', {
  "note": "An oxide-red fire hood with a gathered crown, rolled opening and flared hem.",
  "reference": "game-7a4fa26527",
  "file": "industrialHeadwear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height -1.02 / 2.97 / 1.647 and 1.06 / 2.86 / 1.646."
});

rebuilds.set('pickup/helm-brakeman/weaponmesh', {
  "note": "Six creased cotton panels meet over a curved peak with paired gold tapes.",
  "reference": "game-7a4fa26527",
  "file": "industrialHeadwear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -1.02 / 2.97 / 1.647 and 1.06 / 2.86 / 1.646."
});

rebuilds.set('pickup/helm-rivet/weaponmesh', {
  "note": "A pressed steel dome flares into a rolled lip with a ring of raised rivets.",
  "reference": "game-7a4fa26527",
  "file": "industrialHeadwear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -1.02 / 2.97 / 1.647 and 1.06 / 2.86 / 1.646."
});

rebuilds.set('pickup/helm-patrol/drops', {
  "note": "A curved umber crown carries two faded trail stripes, side hardware and a rear leather keeper.",
  "reference": "game-7a4fa26527",
  "file": "industrialHeadwear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height -1.02 / 2.97 / 1.647 and 1.06 / 2.86 / 1.646."
});

rebuilds.set('pickup/rig-revetment/drops', {
  "note": "Stepped impact panels extend down the front of a folded carrier with three projecting cargo pockets.",
  "reference": "game-7a4fa26527",
  "file": "porcelainEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -1.325 / 1.65 / 1.154 and -2.05 / 1.21 / 1.045."
});

rebuilds.set('pickup/wear-needle-soles/weaponmesh', {
  "note": "A high field boot lies on its side with contrasting laces, split rubber tread and a reinforced toe.",
  "reference": "game-7a4fa26527",
  "file": "needleSoles.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -0.59 / 2.31 / 0.154 and 2.18 / 2.35 / 0.156."
});

rebuilds.set('pickup/bag-courier/drops', {
  "note": "Waxed red cloth gathers into a rolled closure over a leather heel and an envelope pocket with an inset address flap.",
  "reference": "game-7a4fa26527",
  "file": "driftEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height 1.08 / 1.94 / 1.189 and -1.12 / 1.48 / 1.177."
});

rebuilds.set('pickup/wear-drift-hood/weaponmesh', {
  "note": "A gathered sage shell folds around the lining, bound hem and paired cream drawcords.",
  "reference": "game-7a4fa26527",
  "file": "weatherWraps.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -1.19 / 2.81 / 1.524 and -0.49 / 2.51 / 1.534."
});

rebuilds.set('pickup/wear-coal-scarf/weaponmesh', {
  "note": "A rust-coloured twill scarf with overlapping folds, dark binding and individually cut fringe.",
  "reference": "game-7a4fa26527",
  "file": "weatherWraps.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -1.19 / 2.81 / 1.524 and -0.49 / 2.51 / 1.534."
});

rebuilds.set('pickup/wear-whistle-earhooks/weaponmesh', {
  "note": "Twin blue receivers carry yellow tabs, separate flexible loops and a folded cable.",
  "reference": "game-7a4fa26527",
  "file": "earAndEyeGear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height -0.36 / 3.11 / 1.613 and -2.63 / 2.99 / 1.59."
});

rebuilds.set('pickup/wear-canvas-walkers/weaponmesh', {
  "note": "An orange low-top canvas shoe with metal eyelets, a rubber toe cap and alternating gum tread ribs.",
  "reference": "game-7a4fa26527",
  "file": "courierWear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -0.59 / 2.31 / 0.154 and 2.18 / 2.35 / 0.156."
});

rebuilds.set('pickup/wear-parcel-gloves/weaponmesh', {
  "note": "A relaxed pair of padded green work gloves exposes the palm reinforcement on one side and stitched finger seams on the other.",
  "reference": "game-7a4fa26527",
  "file": "courierWear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -1.46 / 1.99 / 1.04 and -2.16 / 2.18 / 1.116."
});

rebuilds.set('pickup/wear-cut-glasses/weaponmesh', {
  "note": "A thin burgundy wire frame encloses two convex oval blue lenses with a separate metal bridge.",
  "reference": "game-7a4fa26527",
  "file": "earAndEyeGear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height -1.14 / 3.41 / 1.597 and -0.53 / 2.96 / 1.579."
});

rebuilds.set('pickup/rig-quay/drops', {
  "note": "Six staggered magazine cells and orange chest tabs project from two blue foam panels divided by a zip.",
  "reference": "game-7a4fa26527",
  "file": "driftEquipment.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -1.29 / 1.91 / 1.196 and -2.05 / 1.21 / 1.045."
});

rebuilds.set('pickup/wear-blast-visor/weaponmesh', {
  "note": "One broad teal eye shield curves continuously across an orange edge seal and a folded retention band.",
  "reference": "game-7a4fa26527",
  "file": "earAndEyeGear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -1.14 / 3.41 / 1.597 and -0.53 / 2.96 / 1.579."
});

rebuilds.set('pickup/wear-horizon-muffs/weaponmesh', {
  "note": "Paired cyan ear defenders with thick pads, hinged supports and a jointed microphone boom.",
  "reference": "game-7a4fa26527",
  "file": "earAndEyeGear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 87.66 124.15 at 0.164, crew 87.66 126.08 at 0.21. Inspection yaw / zoom / height -0.36 / 3.11 / 1.613 and -2.63 / 2.99 / 1.59."
});

rebuilds.set('pickup/wear-slate-shades/weaponmesh', {
  "note": "Dark squared lenses sit in separate bevelled rims joined by two copper bridge bars.",
  "reference": "game-7a4fa26527",
  "file": "earAndEyeGear.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 89.05 124.15 at 0.164, crew 89.05 126.08 at 0.21. Inspection yaw / zoom / height -1.14 / 3.41 / 1.597 and -0.53 / 2.96 / 1.579."
});

rebuilds.set('pickup/wear-frost-wrap/weaponmesh', {
  "note": "A dense folded fleece gaiter with contrasting teal binding, vent holes and an elastic drawcord.",
  "reference": "game-7a4fa26527",
  "file": "weatherWraps.js",
  "comparison": "Kestrel-Line-Porcelain-Kit.jpg",
  "camera": "Resort, clear day 201 at 13:00. 1x at 89.05 125.28. Pickup 90.44 124.15 at 0.164, crew 90.44 126.08 at 0.21. Inspection yaw / zoom / height -1.19 / 2.81 / 1.524 and -0.49 / 2.51 / 1.534."
});

rebuilds.set('pickup/mod-midnight/weaponmesh', {
  "note": "Heat-darkened recessed crown, indigo shroud and milled rear collar",
  "reference": "7a4fa26",
  "file": "surveyFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Summit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/shotgun-alder/weaponmesh', {
  "note": "Amber wood stock with a rounded wrist, slim steel action and separate lower tube",
  "reference": "7a4fa26",
  "file": "midnightArms.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort Summit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mag-pistol-fjord/weaponmesh', {
  "note": "Rolled steel body with raised witness panel and an orange cold-weather bumper",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Summit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mag-smg-dart/weaponmesh', {
  "note": "Folded steel sides, paired beads, stepped heel and orange corner marker",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Summit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/carbine-summit/weaponmesh', {
  "note": "Olive cheekpiece, triangulated brace, target medallion and long slotted heat shield",
  "reference": "7a4fa26",
  "file": "midnightArms.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort Summit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mag-pistol-brno/weaponmesh', {
  "note": "Tapered polished pressing with alternating witness holes and a slim blue heel",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Pipit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mag-pistol-adler/weaponmesh', {
  "note": "Broad phosphate walls and twin witness rows above a notched olive bumper",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Pipit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mod-port/weaponmesh', {
  "note": "Rounded open hood with coated window, clamp screws and separate side controls",
  "reference": "7a4fa26",
  "file": "surveyFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Pipit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/smg-pipit/weaponmesh', {
  "note": "Stamped upper, scalloped khaki shoulder and short vented fore-end under the support hand",
  "reference": "7a4fa26",
  "file": "midnightArms.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort Pipit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mag-pistol-jade/weaponmesh', {
  "note": "Blued single stack with rolled spine, witness line and a green enamel heel",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Pipit set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/pistol-gilt/weaponmesh', {
  "note": "Burnished brass slide, extractor, sight ears and checked oxblood grip with an inlaid badge",
  "reference": "7a4fa26",
  "file": "midnightArms.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort Heath set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/smg-swift/weaponmesh', {
  "note": "Blue cheek rest, swept carrying bridge and bright upper over a ribbed fore-end",
  "reference": "7a4fa26",
  "file": "midnightArms.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort Heath set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/shotgun-heath/weaponmesh', {
  "note": "Paired blacked barrels, two triggers and russet leather stitched around the butt",
  "reference": "7a4fa26",
  "file": "midnightArms.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort Heath set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mag-carbine-basin/weaponmesh', {
  "note": "Curved copper-brown pressing with rolled ribs following the case and two inspection marks",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Midnight-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort Heath set, day 201 at 13:00, clear. 87.66 125.52 at 1x and 89.47 124.96 at 0.19."
});

rebuilds.set('pickup/mag-pistol-crane/weaponmesh', {
  "note": "Narrow tapered steel box, staggered witness marks and a stepped, sand-coloured heel",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Cirque supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

rebuilds.set('pickup/mod-fold/weaponmesh', {
  "note": "Hinged green Tern rail, angled steel support, cheek sleeve and grooved rubber shoe",
  "reference": "7a4fa26",
  "file": "emberFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Cirque supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

rebuilds.set('pickup/mod-fan/weaponmesh', {
  "note": "Amber lens, recessed reflector, stepped bronze cone and rounded scalloped hood",
  "reference": "7a4fa26",
  "file": "emberFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Cirque supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

rebuilds.set('pickup/rifle-cirque/weaponmesh', {
  "note": "Glacier-blue barrel over a cutaway chassis, elevated cheek pad and asymmetric bolt knob",
  "reference": "7a4fa26",
  "file": "emberArms.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Cirque supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

rebuilds.set('pickup/mod-ridge/weaponmesh', {
  "note": "Sculpted blue palm, textured rubber insert and stepped pinch rail with two slotted screws",
  "reference": "7a4fa26",
  "file": "emberFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Cirque supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

rebuilds.set('pickup/mod-hook/weaponmesh', {
  "note": "Open angled bronze hook with steel contact face, bolted pivot and black rail",
  "reference": "7a4fa26",
  "file": "emberFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Cirque supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

rebuilds.set('pickup/mod-rose/weaponmesh', {
  "note": "Low burgundy housing with ribbed control, shutter ring and recessed rose lens",
  "reference": "7a4fa26",
  "file": "emberFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Kite supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

rebuilds.set('pickup/mod-ember/weaponmesh', {
  "note": "Three twisted copper vanes with open lateral passages, separate tapered collars and a dark recess",
  "reference": "7a4fa26",
  "file": "emberFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Kite supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

rebuilds.set('pickup/carbine-rook/weaponmesh', {
  "note": "Navy stamped receiver under a raised carry loop, silver vent jacket and tapered sliding butt",
  "reference": "7a4fa26",
  "file": "emberArms.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Cirque supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

rebuilds.set('pickup/mag-rifle-pike/weaponmesh', {
  "note": "Short phosphate box with broad recessed wall, two punch marks and copper heel line",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Kite supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

rebuilds.set('pickup/smg-kite/weaponmesh', {
  "note": "Swept turquoise shell over an angled rear spar, deep ribbed fore-end and a separate magazine well",
  "reference": "7a4fa26",
  "file": "emberArms.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Kite supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

rebuilds.set('pickup/smg-dart/weaponmesh', {
  "note": "Wire brace with a twin hinge, orange sleeve, dark raked grip and compact slotted nose",
  "reference": "7a4fa26",
  "file": "emberArms.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Kite supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

rebuilds.set('pickup/pistol-fjord/weaponmesh', {
  "note": "Orange winter frame and slide over a blued grip, rear spur and snow-peak inlay on the grip",
  "reference": "7a4fa26",
  "file": "emberArms.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Kite supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});

rebuilds.set('pickup/pistol-adler/weaponmesh', {
  "note": "Dark parkerised slide, separate sights, olive duty frame and broad checked rear grip",
  "reference": "7a4fa26",
  "file": "emberArms.js",
  "comparison": "Kestrel-Line-Ember-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Kite overview at 1x and 0.215, Kite supplement at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight armory."
});


for(const [zone,roofId,file,front,roofNote,player,entrance,top] of [
  ["bookshop", 10, "arcadeBooks.js", "Two displays hold standing and stacked books behind an open folio with a ribbon. Brass feet support the shelves.", "Slate pitches and raised gables flank a glazed copper ridge light.", "7.16 25.58 and inside 11.5 22.5", "10 25.12 2.36 11.85 0.145 0.062 near 8.6", "10 20.5 5.121 16.1 0.705 0.34"],
  ["chemist", 5, "arcadeBooks.js", "Enamel shopfront with separate shelves of turned pharmacy bottles. Each bottle has a shoulder, a paper band and a cap.", "Two screened condenser boxes, a raised rear parapet and ribbed lead panels.", "85.46 17.65 and inside 83.5 14.5", "82 17.24 2.31 13.25 0.132 -0.175 near 9.14", "82 12.5 5.012 16.9 0.747 -0.39"],
  ["cinema", 15, "arcadeCivic.js", "The ticket booth sits between two framed posters under a fluted marquee with individual lamps.", "A ribbed zinc barrel spans the auditorium behind a stepped front wall.", "62.52 42.85 and inside 61.5 39.5", "67 42.53 3.12 19.67 0.146 0.094 near 14.12", "67 34.5 6.241 26.4 0.658 0.21"],
  ["clockhouse", 4, "arcadeCivic.js", "A detailed fanlight spans the original entry. Pier trim follows the doorway and leaves the sightline clear.", "A raised tower with two detailed dials, both set to 10:08, rises above the street.", "69.88 19.61 and inside 67.5 16.5", "66 18.67 4.36 15.32 0.193 -0.109 near 11", "66 15.1 12.34 39.45 0.446 -0.32"],
  ["coach", 29, "arcadeTransit.js", "Two projecting shelters cover the departure bays. Timetables have fare rules, tabs and separate headers.", "A long raised ventilator spans the departure hall.", "63.53 94.71 and inside 66.5 91.5", "65.5 94.58 2.229 16.8 0.13 -0.012 near 15.14", "65.5 88.5 4.786 19.58 0.722 -0.24"],
  ["customs", 18, "arcadeTransit.js", "Stone corners and pilasters support a projecting cornice over the customs gallery.", "A copper vault runs between two independent roof courts.", "168.41 48.84 and inside 164.5 45.5", "163.5 48.74 3.694 21.02 0.136 -0.067 near 15.2", "163.5 42 8.36 38.95 0.818 0.106"]
]){
  for(const [id,note,detail] of [
    ['street-elevation/checkpoint/'+zone+'/frontage',front,'Entrance '+entrance],
    ['roof/checkpoint-'+roofId+'/roofs',roofNote,'Roof '+top]
  ])rebuilds.set(id,{
    note,reference:'7a4fa26',file,comparison:'Kestrel-Line-Checkpoint-Arcade.jpg',
    camera:'Checkpoint day 201 at 13:00 clear, 1x at '+player+'. '+detail+' (x y height distance tilt azimuth). Roof also checked on day 18.'
  });
}


for(const [id,file,note,camera] of [
  ["street-elevation/checkpoint/customsannex/frontage", "depotAnnex.js", "Limestone piers, notice cabinets, cast emblem and braced patinated canopy at the main filing room.", "Checkpoint day 201 at 13:00 clear, 1x at 198.5 48.83 and inside 201.5 45.5. Entrance 200.8 48.35 2.667 17.275 0.157 -0.063 near 13.739 (x y height distance tilt azimuth). Roof checked at day 18."],
  ["roof/checkpoint-19/roofs", "depotAnnex.js", "Low seam roof with octagonal glazed ventilator, eight projecting ribs, copper cap and brass finial.", "Checkpoint day 201 at 13:00 clear, 1x at 198.5 48.83 and inside 201.5 45.5. Roof 201 43 5.353 19.672 0.622 0.473 (x y height distance tilt azimuth). Roof checked at day 18."],
  ["street-elevation/checkpoint/dogrun/frontage", "depotKennels.js", "Timber weatherboards, divided kennel bays and gates with individual drinkers, shade and cast paw.", "Checkpoint day 201 at 13:00 clear, 1x at 169.5 131.83 and inside 169.5 128.5. Entrance 169.02 131.44 2.13 21.626 0.11 0.012 near 20.47 (x y height distance tilt azimuth). Roof checked at day 18."],
  ["roof/checkpoint-39/roofs", "depotKennels.js", "Red metal pitches, raised screened ventilator, glass and a separate slatted hood over the central ridge.", "Checkpoint day 201 at 13:00 clear, 1x at 169.5 131.83 and inside 169.5 128.5. Roof 169 126.5 4.389 23.14 0.699 -0.429 (x y height distance tilt azimuth). Roof checked at day 18."],
  ["street-elevation/checkpoint/dyer/frontage", "depotDyer.js", "Draped dyed cloth cut into three runs with individual folds, contrasting weave bands, pegs and tassels.", "Checkpoint day 201 at 13:00 clear, 1x at 47.5 24.83 and inside 48.5 21.5. Entrance 47.82 24.35 2.535 12.929 0.154 -0.037 near 10.07 (x y height distance tilt azimuth). Roof checked at day 18."],
  ["roof/checkpoint-11/roofs", "depotDyer.js", "A zinc butterfly roof with steam main, glass transoms and two banded brick flues.", "Checkpoint day 201 at 13:00 clear, 1x at 47.5 24.83 and inside 48.5 21.5. Roof 48 20 5.621 14.983 0.679 2.793 (x y height distance tilt azimuth). Roof checked at day 18."],
  ["street-elevation/checkpoint/flats/frontage", "depotFlats.js", "Three occupied storeys traced to the live windows with bracketed balconies, planters, shutters and rustication.", "Checkpoint day 201 at 13:00 clear, 1x at 24.5 23.83 and inside 30.5 20.5. Entrance 29.044 23.67 3.697 19.623 0.126 0.011 near 17.84 (x y height distance tilt azimuth). Roof checked at day 18."],
  ["roof/checkpoint-6/roofs", "depotFlats.js", "A high hipped slate roof. Three shed dormers, twin chimney stacks and four clay pots.", "Checkpoint day 201 at 13:00 clear, 1x at 24.5 23.83 and inside 30.5 20.5. Roof 29 16.5 8.717 22.712 0.717 0.446 (x y height distance tilt azimuth). Roof checked at day 18."],
  ["street-elevation/checkpoint/freighthouse/frontage", "depotRail.js", "Rail timetable cabinets, panelled timber, cantilevered platform canopy and riveted brackets.", "Checkpoint day 201 at 13:00 clear, 1x at 118.5 25.83 and inside 122.5 22.5. Entrance 121.958 25.628 2.164 11.866 0.125 -0.034 near 10.506 (x y height distance tilt azimuth). Roof checked at day 18."],
  ["roof/checkpoint-9/roofs", "depotRail.js", "Station hipped tile roof with raised glazed lookout, four-way cap and semaphore on the left hip.", "Checkpoint day 201 at 13:00 clear, 1x at 118.5 25.83 and inside 122.5 22.5. Roof 122 20 5.662 15.467 0.632 0.394 (x y height distance tilt azimuth). Roof checked at day 18."],
  ["street-elevation/checkpoint/garage-row/frontage", "depotService.js", "Roller doors on the two closed bays, hazard stripe plates on the jambs, hose reel and walk-in canopy.", "Checkpoint day 201 at 13:00 clear, 1x at 129.5 121.83 and inside 130.5 118.5. Entrance 130.5 121.48 2.46 22.776 0.147 -0.007 near 21.37 (x y height distance tilt azimuth). Roof checked at day 18."],
  ["roof/checkpoint-35/roofs", "depotService.js", "Zinc barrel vault with curved metal ribs and five glazed skylights.", "Checkpoint day 201 at 13:00 clear, 1x at 129.5 121.83 and inside 130.5 118.5. Roof 130.5 116.88 4.377 26.91 0.625 -0.391 (x y height distance tilt azimuth). Roof checked at day 18."],
  ["street-elevation/checkpoint/garage/frontage", "depotGarage.js", "Bi-fold steel doors on closed bays only, high glass panels, red lintels and spare wheels.", "Checkpoint day 201 at 13:00 clear, 1x at 12.5 109.83 and inside 15.5 106.5. Entrance 15.336 109.5 2.046 19.469 0.169 0.152 near 12.77 (x y height distance tilt azimuth). Roof checked at day 18."],
  ["roof/checkpoint-33/roofs", "depotGarage.js", "An asymmetric clerestory, a raised flue and rooftop extraction duct with its own louvred air handler.", "Checkpoint day 201 at 13:00 clear, 1x at 12.5 109.83 and inside 15.5 106.5. Roof 15 102.5 4.73 22.21 0.665 0.41 (x y height distance tilt azimuth). Roof checked at day 18."]
])rebuilds.set(id,{file,note,camera,reference:'game-7a4fa26527',comparison:'Kestrel-Line-Depot-Fronts.jpg'});

rebuilds.set('pickup/wear-yard-monitor/weaponmesh', {
  "note": "Two rectangular blue ear cups have a metal adjustment dial, rocker switches and a short boom.",
  "reference": "1d0cba5",
  "file": "yardHeadwear.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 86.000 125.99 aim 2.28. Ground 86.000 124.03. Inspection yaw / zoom / height -0.36 / 3.11 / 1.613 and -2.63 / 2.99 / 1.59."
});

rebuilds.set('pickup/wear-cable-mitts/weaponmesh', {
  "note": "A matched pair of burgundy work mitts with reinforced tips, long cuffs and separate index fingers.",
  "reference": "1d0cba5",
  "file": "yardWorkwear.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 87.220 125.99 aim 1.95. Ground 87.220 124.03. Inspection yaw / zoom / height -1.46 / 1.99 / 1.04 and -2.16 / 2.18 / 1.116."
});

rebuilds.set('pickup/wear-felt-patrol-boots/weaponmesh', {
  "note": "A tall felt boot with double-density tread blocks, raised rubber toe guard and brass eyelets.",
  "reference": "1d0cba5",
  "file": "yardWorkwear.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 88.440 125.99 aim 2.45. Ground 88.440 124.03. Inspection yaw / zoom / height -0.59 / 2.31 / 0.154 and 2.18 / 2.35 / 0.156."
});

rebuilds.set('pickup/rig-redoubt/weaponmesh', {
  "note": "Four curved crimson breast plates step down into a row of bellows pockets on a folded carrier.",
  "reference": "1d0cba5",
  "file": "yardCarriers.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 89.660 125.99 aim 1.44. Ground 89.660 124.03. Inspection yaw / zoom / height -1.29 / 1.91 / 1.196 and -2.05 / 1.21 / 1.045."
});

rebuilds.set('pickup/wear-fitter-goggles/weaponmesh', {
  "note": "Independent pale blue safety lenses sit in raised gaskets with a flexible bridge and a folded elastic strap.",
  "reference": "1d0cba5",
  "file": "yardHeadwear.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 90.880 125.99 aim 1.27. Ground 90.880 124.03. Inspection yaw / zoom / height -1.18 / 3.22 / 1.608 and -0.53 / 2.82 / 1.579."
});

rebuilds.set('pickup/wear-sluice-mask/weaponmesh', {
  "note": "A tapered neoprene mask carries a central vent with four louvres and a curved nose strip.",
  "reference": "1d0cba5",
  "file": "yardHeadwear.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 92.100 125.99 aim 1.35. Ground 92.100 124.03. Inspection yaw / zoom / height -1.19 / 2.81 / 1.524 and -0.49 / 2.51 / 1.534."
});

rebuilds.set('pickup/wear-mechanic-wraps/weaponmesh', {
  "note": "Ochre fabric strips cross each palm over fingerless glove liners and narrow wrist bands.",
  "reference": "1d0cba5",
  "file": "yardWorkwear.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 87.536 129.86 aim 1.95. Ground 87.536 127.90. Inspection yaw / zoom / height -1.46 / 1.99 / 1.04 and -2.16 / 2.18 / 1.116."
});

rebuilds.set('pickup/bag-rapid/weaponmesh', {
  "note": "A slim zippered lid carries a pull loop between two tapered cyan straps and flanking elastic pouches.",
  "reference": "1d0cba5",
  "file": "yardCarriers.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 88.558 129.86 aim -1.83. Ground 88.558 127.90. Inspection yaw / zoom / height 1.05 / 1.64 / 1.158 and -1.12 / 1.48 / 1.177."
});

rebuilds.set('pickup/wear-hollow-reed-set/weaponmesh', {
  "note": "Compact olive ear receivers have inset slotted faces and a narrow folded spring hoop.",
  "reference": "1d0cba5",
  "file": "yardHeadwear.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 89.580 129.86 aim 2.28. Ground 89.580 127.90. Inspection yaw / zoom / height -0.36 / 3.11 / 1.613 and -2.63 / 2.99 / 1.59."
});

rebuilds.set('pickup/bag-frost/weaponmesh', {
  "note": "Red canvas gathers beneath a deep cap with a rolled edge. Bent uprights turn forward into a lower shelf.",
  "reference": "1d0cba5",
  "file": "yardCarriers.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 90.602 129.86 aim -1.83. Ground 90.602 127.90. Inspection yaw / zoom / height 1.05 / 1.64 / 1.158 and -1.12 / 1.48 / 1.177."
});

rebuilds.set('pickup/rig-keystone/weaponmesh', {
  "note": "An angular navy shield joins a central keystone insert between two copper-coloured reinforcement bands.",
  "reference": "1d0cba5",
  "file": "yardCarriers.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 91.624 129.86 aim 1.44. Ground 91.624 127.90. Inspection yaw / zoom / height -1.29 / 1.91 / 1.196 and -2.05 / 1.21 / 1.045."
});

rebuilds.set('pickup/helm-bastion/weaponmesh', {
  "note": "A broad smoke-tinted shield curves into a bowed metal return beneath a reinforced brow.",
  "reference": "1d0cba5",
  "file": "bastionMasks.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 86.000 125.99 aim 1.62. Ground 86.000 124.03. Inspection yaw / zoom / height -0.96 / 2.73 / 1.628 and 0.91 / 2.64 / 1.6."
});

rebuilds.set('pickup/wear-night-clerk-set/weaponmesh', {
  "note": "Copper radio shells have a sprung wire clip, a short signal coil and an offset battery door.",
  "reference": "1d0cba5",
  "file": "bastionOptics.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 87.220 125.99 aim 2.28. Ground 87.220 124.03. Inspection yaw / zoom / height -0.36 / 3.11 / 1.613 and -2.63 / 2.99 / 1.59."
});

rebuilds.set('pickup/wear-survey-phones/weaponmesh', {
  "note": "Wine-red oval ear cups with deep cushions, parallel slots and two metal folding forks.",
  "reference": "1d0cba5",
  "file": "bastionOptics.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 88.440 125.99 aim 2.28. Ground 88.440 124.03. Inspection yaw / zoom / height -0.36 / 3.11 / 1.613 and -2.63 / 2.99 / 1.59."
});

rebuilds.set('pickup/wear-courier-gloves/weaponmesh', {
  "note": "Paired blue gloves have stitched back strips, short cinches and separate padded fingertips.",
  "reference": "1d0cba5",
  "file": "bastionKit.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 89.660 125.99 aim 1.95. Ground 89.660 124.03. Inspection yaw / zoom / height -1.46 / 1.99 / 1.04 and -2.16 / 2.18 / 1.116."
});

rebuilds.set('pickup/wear-ash-filter/weaponmesh', {
  "note": "Two angled filter canisters sit behind slatted retaining covers on either side of a raised central valve.",
  "reference": "1d0cba5",
  "file": "bastionMasks.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 90.880 125.99 aim 1.35. Ground 90.880 124.03. Inspection yaw / zoom / height -1.19 / 2.81 / 1.524 and -0.49 / 2.51 / 1.534."
});

rebuilds.set('pickup/wear-lampwick-mono/weaponmesh', {
  "note": "A single long barrel has a rubber eyecup, ribbed focus ring, side battery and recessed front lens.",
  "reference": "1d0cba5",
  "file": "bastionOptics.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 125.03. Actor 92.100 125.99 aim 1.27. Ground 92.100 124.03. Inspection yaw / zoom / height -1.18 / 2.68 / 1.608 and -0.53 / 2.33 / 1.579."
});

rebuilds.set('pickup/rig-bulwark/weaponmesh', {
  "note": "Broad ballistic yoke, six gusseted pouches and three lower apron plates over a folded olive carrier.",
  "reference": "1d0cba5",
  "file": "bastionKit.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 87.025 129.86 aim 1.44. Ground 87.025 127.90. Inspection yaw / zoom / height -1.29 / 1.91 / 1.196 and -2.05 / 1.21 / 1.045."
});

rebuilds.set('pickup/helm-warden/weaponmesh', {
  "note": "A heavy blue shell encloses an amber eye slit under a projecting brow, with a louvred mandible and stepped nape.",
  "reference": "1d0cba5",
  "file": "bastionMasks.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 88.047 129.86 aim 1.62. Ground 88.047 127.90. Inspection yaw / zoom / height -0.96 / 2.73 / 1.628 and 0.91 / 2.64 / 1.6."
});

rebuilds.set('pickup/bag-portage/weaponmesh', {
  "note": "Twin loaded compartments bulge between an external tube frame and cross lashings. An ochre bedroll shows a spiral at each end.",
  "reference": "1d0cba5",
  "file": "bastionKit.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 89.069 129.86 aim -1.83. Ground 89.069 127.90. Inspection yaw / zoom / height 1.05 / 1.64 / 1.158 and -1.12 / 1.48 / 1.177."
});

rebuilds.set('pickup/wear-snowblind-twin/weaponmesh', {
  "note": "Two independent slate barrels have brass retaining rings, focus teeth and inset green glass.",
  "reference": "1d0cba5",
  "file": "bastionOptics.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 90.091 129.86 aim 1.27. Ground 90.091 127.90. Inspection yaw / zoom / height -1.18 / 2.68 / 1.608 and -0.53 / 2.33 / 1.579."
});

rebuilds.set('pickup/wear-starling-array/weaponmesh', {
  "note": "A longer central tube separates two outward-facing lenses with their own toothed focus rings.",
  "reference": "1d0cba5",
  "file": "bastionOptics.js",
  "comparison": "Kestrel-Line-Yard-Kit.jpg",
  "camera": "Resort clear day 201 at 13:00, 1x at 89.05 126.81 and 0.222 at 89.05 128.90. Actor 91.113 129.86 aim 1.27. Ground 91.113 127.90. Inspection yaw / zoom / height -1.18 / 2.68 / 1.608 and -0.53 / 2.33 / 1.579."
});

rebuilds.set('pickup/pistol-brno/weaponmesh', {
  "note": "Bright machined slide set low in a blue frame, exposed ring hammer and a checked dark grip",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Twin detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

rebuilds.set('pickup/shotgun-twin/weaponmesh', {
  "note": "Side-by-side twin barrels with matching front mouths, a ventilated rib and a red wooden grip",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Twin detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

rebuilds.set('pickup/revolver-torch/weaponmesh', {
  "note": "Five-flute cylinder, copper recoil shield, short barrel shroud and flared orange grip",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Twin detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

rebuilds.set('pickup/pistol-jade/weaponmesh', {
  "note": "Slim dark slide over straight jade panels with vertical ribs and an inset brass flower",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Twin detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

rebuilds.set('pickup/revolver-marshal/weaponmesh', {
  "note": "Six-flute silver cylinder, walnut grip scales with brass medallions and a separate lanyard stud",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Twin detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

rebuilds.set('pickup/mag-rifle-anvil/weaponmesh', {
  "note": "Deep olive box, reinforced corner straps, raised lid and a separate square bridge catch",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Spur detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

rebuilds.set('pickup/mag-rifle-hail/weaponmesh', {
  "note": "Blue folded-steel box with diagonal pressings, twin top catches and a recessed spine",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Spur detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

rebuilds.set('pickup/rifle-rampart/weaponmesh', {
  "note": "Green competition stock with twin cheek supports, exposed bolt track and extended perforated jacket",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Spur detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

rebuilds.set('pickup/pistol-crane/weaponmesh', {
  "note": "Sand-finished frame with a stepped dark slide, ring hammer and an inset grip crest",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Twin detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

rebuilds.set('pickup/shotgun-weir/weaponmesh', {
  "note": "Tapered brown stock, fluted fore-end, bronze retaining clips and a long return tube",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Spur detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

rebuilds.set('pickup/smg-spur/weaponmesh', {
  "note": "Two-bar wire heel, copper receiver, ribbed black fore-end and tapered muzzle sleeve",
  "reference": "7a4fa26",
  "file": "torchArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Spur detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

rebuilds.set('pickup/mag-rifle-spire/weaponmesh', {
  "note": "Short dark box with two bright raised rails, three circular witnesses and a brass heel stripe",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Spur overview at 1x, Spur detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight and Ember armory."
});

rebuilds.set('pickup/carbine-rime/weaponmesh', {
  "note": "Pale birch stock, stamped patrol number, blue action with a projecting bolt handle and a loop guard",
  "reference": "7a4fa26",
  "file": "rimeArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

rebuilds.set('pickup/smg-tug/weaponmesh', {
  "note": "Open steel stock, green carry handle, vented wraparound fore-end and shorter support-hand reach",
  "reference": "7a4fa26",
  "file": "rimeArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

rebuilds.set('pickup/mag-carbine-slate/weaponmesh', {
  "note": "Blue steel pressing with twin tall channels, recessed witnesses and a stepped rubber foot",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

rebuilds.set('pickup/carbine-larch/weaponmesh', {
  "note": "Twin cheek supports, sanded beech stock, long stop rail and a hooded aperture",
  "reference": "7a4fa26",
  "file": "rimeArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

rebuilds.set('pickup/mag-rifle-ash/weaponmesh', {
  "note": "Shallow steel magazine, stepped feed lips, three stamped holes and a pale toe plate",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

rebuilds.set('pickup/mod-ash/weaponmesh', {
  "note": "Solid ash stock with stitched brown cheek roll, brass rivets, open-grain panels and a grooved heel",
  "reference": "7a4fa26",
  "file": "rimeFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

rebuilds.set('pickup/smg-shrew/weaponmesh', {
  "note": "Bent wire stock, copper shroud, ribbed nose and forward stop with the hand drawn back under the fore-end",
  "reference": "7a4fa26",
  "file": "rimeArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

rebuilds.set('pickup/mag-rifle-registrar/weaponmesh', {
  "note": "Russet faces with a raised seal between two gold stripes and a layered dark foot",
  "reference": "7a4fa26",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

rebuilds.set('pickup/mod-alpine/weaponmesh', {
  "note": "Broad olive bell with a recessed blue lens, focus collar, two mounting saddles and elevation markings",
  "reference": "7a4fa26",
  "file": "rimeFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

rebuilds.set('pickup/revolver-bison/weaponmesh', {
  "note": "Seven-flute drum, raised vented rib over a brushed barrel and individual antler scales",
  "reference": "7a4fa26",
  "file": "rimeArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

rebuilds.set('pickup/rifle-sleet/weaponmesh', {
  "note": "Short vented jacket with separate folded feet and a wide stamped feed cover",
  "reference": "7a4fa26",
  "file": "rimeArms.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

rebuilds.set('pickup/mod-tower/weaponmesh', {
  "note": "Ribbed silver lamp, raised pressure pad and a stepped reflector around a cold blue lens",
  "reference": "7a4fa26",
  "file": "rimeFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

rebuilds.set('pickup/mod-lime/weaponmesh', {
  "note": "Low green case with a raised pad, a separate thumb dial and a recessed lime aperture",
  "reference": "7a4fa26",
  "file": "rimeFittings.js",
  "comparison": "Kestrel-Line-Torch-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Tug overview at 1x, Tug detail and Shrew hosts at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember and Torch armory."
});

rebuilds.set('pickup/mod-hollow/weaponmesh', {
  "note": "Green enamel jacket with a stepped steel collet, a recessed crown and a bronze heat ring",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

rebuilds.set('pickup/shotgun-boar/weaponmesh', {
  "note": "Red grooved pump, two linked tubes, raised ventilated rib and dark grip with separate steel pins",
  "reference": "game-7a4fa26527",
  "file": "boar.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

rebuilds.set('pickup/fit-cabin-pad/weaponmesh', {
  "note": "Ribbed heel and blue padded stock with a rolled cheek cushion over an open cut",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

rebuilds.set('pickup/fit-forge-handguard/weaponmesh', {
  "note": "Perforated blue heat shield, rubber valley and two separately fastened clamps",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

rebuilds.set('pickup/fit-stove-can/weaponmesh', {
  "note": "Short blue sleeve, stepped rear coupling and rolled steel mouth with a recessed bore",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

rebuilds.set('pickup/fit-spool-suppressor/weaponmesh', {
  "note": "Twin broad copper shoulders, a narrower sleeve and a separate collar around the dark crown",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

rebuilds.set('pickup/fit-pylon-stock/weaponmesh', {
  "note": "Open triangular frame with twin pivot pins, split heel and a separate mounting tube",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

rebuilds.set('pickup/fit-pinecone-hush/weaponmesh', {
  "note": "Graduated stepped rings leading to a narrow shoulder and a recessed front lip",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

rebuilds.set('pickup/fit-ledger-dot/weaponmesh', {
  "note": "Compact two-bolt shoe under a short olive optic with separate amber and blue panes",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

rebuilds.set('pickup/mag-rifle-breakwater/weaponmesh', {
  "note": "Curved blue-grey pressing with an enclosed spine, folded brass trim and a black heel",
  "reference": "game-7a4fa26527",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

rebuilds.set('pickup/fit-parade-reflex/weaponmesh', {
  "note": "Red open frame with two narrow uprights, a separate blue window and an inset side switch",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

rebuilds.set('pickup/fit-tailboard-stock/weaponmesh', {
  "note": "Stitched green cheek pad above an angled lower brace with a ribbed heel and pinned toe",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

rebuilds.set('pickup/fit-bluebell-pointer/weaponmesh', {
  "note": "Copper saddle against a blued diode housing, a side switch and recessed blue lens",
  "reference": "game-7a4fa26527",
  "file": "hollowFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Boar 12 overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime armory."
});

rebuilds.set('pickup/fit-busker-ring/weaponmesh', {
  "note": "Blue hoop on a chamfered rail shoe, a separate side dial and recessed amber front pane",
  "reference": "game-7a4fa26527",
  "file": "buskerFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

rebuilds.set('pickup/fit-porthole-flood/weaponmesh', {
  "note": "Wide bronze head with stacked cooling fins, a green saddle and a dished reflector",
  "reference": "game-7a4fa26527",
  "file": "buskerFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

rebuilds.set('pickup/fit-pivot-grip/weaponmesh', {
  "note": "Raked handgrip with a cross hinge, sloped rubber folds and a metal base plug",
  "reference": "game-7a4fa26527",
  "file": "buskerFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

rebuilds.set('pickup/fit-barge-lamp/weaponmesh', {
  "note": "Short rubber sleeve, orange rail lock and a dark bell over the warm reflector",
  "reference": "game-7a4fa26527",
  "file": "buskerFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

rebuilds.set('pickup/fit-fuchsia-line/weaponmesh', {
  "note": "Compact pressure pad and a pink side window echoing the recessed pink diode",
  "reference": "game-7a4fa26527",
  "file": "buskerFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

rebuilds.set('pickup/shotgun-patrol/weaponmesh', {
  "note": "Blued repeater with a night-shift stamp, keeper bands and a grooved sliding fore-end",
  "reference": "game-7a4fa26527",
  "file": "buskerArms.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

rebuilds.set('pickup/fit-skiff-palm-rest/weaponmesh', {
  "note": "Tapered saddle on an angled shoe with contrasting steel ridges and a yellow lock",
  "reference": "game-7a4fa26527",
  "file": "buskerFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

rebuilds.set('pickup/carbine-basin/weaponmesh', {
  "note": "Copper cheek rest, walnut stock, three punched ownership marks and a ventilated fore-end",
  "reference": "game-7a4fa26527",
  "file": "buskerArms.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

rebuilds.set('pickup/fit-pinpoint-glass/weaponmesh', {
  "note": "Blued tube with copper collars, two recessed lenses and separate elevation and side controls",
  "reference": "game-7a4fa26527",
  "file": "buskerFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

rebuilds.set('pickup/carbine-slate/weaponmesh', {
  "note": "Compact blue service receiver, open stock, short segmented rail and vented composite shroud",
  "reference": "game-7a4fa26527",
  "file": "buskerArms.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

rebuilds.set('pickup/rifle-pike/weaponmesh', {
  "note": "Numbered warden receiver above a green wooden stock with a silver bolt and long slim barrel",
  "reference": "game-7a4fa26527",
  "file": "buskerArms.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Side yaw -0.08 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

rebuilds.set('pickup/long-carbine-larch/weaponmesh', {
  "note": "Extended club magazine with twin embossed channels, five witness apertures and a brass bumper",
  "reference": "game-7a4fa26527",
  "file": "issueFittings.js",
  "comparison": "Kestrel-Line-Hollow-Armory.jpg",
  "camera": "Armory yaw 0.38 pitch 0.32. Loose yaw 0.48 pitch 0.21. Kit yaw 0.12. Resort day 201 at 13:00 clear. Freight Marshal overview at 1x and detail at 0.215. Viper 87.25 125.38, focus 89.47 125.04. Base game-7a4fa26527 with Midnight, Ember, Torch and Rime plus Hollow armory."
});

// Pass 2, positions 61–72. Each roof and frontage has its own matched views.
rebuilds.set("street-elevation/checkpoint/hatter/frontage", {
  "note": "Six different hats stand inside twin display cases. Scalloped striped awnings clear the shop opening.",
  "reference": "game-1aeadb7db5",
  "file": "hatterHouse.js",
  "comparison": "Kestrel-Line-Hatter-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 28.5 31.83 and inside 30.5 29.5. Wall x 30.5 y 31.46 height 2.18 distance 10.69 tilt 0.063 azimuth 0. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-14/roofs", {
  "note": "A pair of round dormers with radial mullions projects through a folded metal roof.",
  "reference": "game-1aeadb7db5",
  "file": "hatterHouse.js",
  "comparison": "Kestrel-Line-Hatter-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 28.5 31.83 and inside 30.5 29.5. Roof x 30.5 y 29.1 height 4.78 distance 13.43 tilt 1.195 azimuth 0.008. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/inspection/frontage", {
  "note": "Industrial weigh station with ticket windows, a large mechanical dial, signal housings and a striped lintel.",
  "reference": "game-1aeadb7db5",
  "file": "hatterInspection.js",
  "comparison": "Kestrel-Line-Hatter-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 141.5 105.83 and inside 145.5 102.5. Wall x 144.211 y 105.487 height 2.897 distance 20.377 tilt 0.165 azimuth -0.059. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-32/roofs", {
  "note": "An elevated glazed gallery runs between two counterweighted semaphore arms on a metal roof.",
  "reference": "game-1aeadb7db5",
  "file": "hatterInspection.js",
  "comparison": "Kestrel-Line-Hatter-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 141.5 105.83 and inside 145.5 102.5. Roof x 144.55 y 100.016 height 5.534 distance 22.518 tilt 0.659 azimuth 0.367. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/isolation/frontage", {
  "note": "Horizontal medical privacy screens, a cross medallion and a shielded canopy surround the existing entrance.",
  "reference": "game-1aeadb7db5",
  "file": "hatterWard.js",
  "comparison": "Kestrel-Line-Hatter-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 56.5 134.83 and inside 60.5 131.5. Wall x 59.624 y 134.348 height 2.745 distance 17.817 tilt 0.127 azimuth 0.052. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-41/roofs", {
  "note": "Twin raised condenser fans, connected ductwork, a parapet and a roof cross replace the hipped cap.",
  "reference": "game-1aeadb7db5",
  "file": "hatterWard.js",
  "comparison": "Kestrel-Line-Hatter-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 56.5 134.83 and inside 60.5 131.5. Roof x 59.571 y 129.233 height 5.173 distance 19.662 tilt 0.723 azimuth -0.417. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/kilnrow/frontage", {
  "note": "A rack of ten glazed pots sits opposite the iron firing door set in a radial brick arch.",
  "reference": "game-1aeadb7db5",
  "file": "hatterKiln.js",
  "comparison": "Kestrel-Line-Hatter-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 83.5 48.83 and inside 87.5 45.5. Wall x 86.513 y 48.411 height 2.083 distance 10.38 tilt 0.139 azimuth -0.065. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-20/roofs", {
  "note": "A tapered brick bottle kiln with binding rings and a recessed flue rises through the clay hip roof.",
  "reference": "game-1aeadb7db5",
  "file": "hatterKiln.js",
  "comparison": "Kestrel-Line-Hatter-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 83.5 48.83 and inside 87.5 45.5. Roof x 86.395 y 43.672 height 6.439 distance 17.395 tilt 0.647 azimuth -0.382. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/linden/frontage", {
  "note": "Cross-braced oak frame, two shuttered bays and deep flower troughs flank the entry.",
  "reference": "game-1aeadb7db5",
  "file": "hatterLinden.js",
  "comparison": "Kestrel-Line-Hatter-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 78.5 136.83 and inside 81.5 133.5. Wall x 81.106 y 136.451 height 2.329 distance 11.251 tilt 0.099 azimuth 0.048. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-43/roofs", {
  "note": "A pitched cross gable with cut plaster infill joins the main slope. Twin pots rise from a single stack.",
  "reference": "game-1aeadb7db5",
  "file": "hatterLinden.js",
  "comparison": "Kestrel-Line-Hatter-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 78.5 136.83 and inside 81.5 133.5. Roof x 81.221 y 132.178 height 4.938 distance 16.379 tilt 0.614 azimuth 0.377. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/lodgegate/frontage", {
  "note": "Log walls, an attendant counter, a ticket cabinet and an upright gate arm leave the original path clear.",
  "reference": "game-1aeadb7db5",
  "file": "hatterGate.js",
  "comparison": "Kestrel-Line-Hatter-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 38.5 92.83 and inside 36.5 89.5. Wall x 35.513 y 92.483 height 2.332 distance 10.614 tilt 0.096 azimuth -0.038. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-30/roofs", {
  "note": "Folded green service roof with a separate apron, exposed rafters, seam caps and a stove pipe.",
  "reference": "game-1aeadb7db5",
  "file": "hatterGate.js",
  "comparison": "Kestrel-Line-Hatter-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 38.5 92.83 and inside 36.5 89.5. Roof x 35.753 y 88.474 height 4.263 distance 15.637 tilt 0.751 azimuth -0.369. Winter roof day 18."
});

// Pass 2, positions 73–84. Each roof and frontage has its own matched views.
rebuilds.set("street-elevation/checkpoint/mail/frontage", {
  "note": "Two walls of metal parcel boxes, a pair of collection drawers and a hood cover the sorting counter.",
  "reference": "game-1aeadb7db5",
  "file": "postService.js",
  "comparison": "Kestrel-Line-Post-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 39.5 58.87 and inside 43.5 55.5. Wall x 43.5 y 58.45 height 2.458 distance 16.359 tilt 0.118 azimuth 0.048. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-23/roofs", {
  "note": "A glazed monitor runs the length of the low metal roof, flanked by two slopes and raised seams.",
  "reference": "game-1aeadb7db5",
  "file": "postService.js",
  "comparison": "Kestrel-Line-Post-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 39.5 58.87 and inside 43.5 55.5. Roof x 43.5 y 52.1 height 4.032 distance 25.513 tilt 0.646 azimuth 0.235. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/motorpool/frontage", {
  "note": "A pair of ribbed workshop shutters with striped jambs and a rack of wheels frame a separate entrance.",
  "reference": "game-1aeadb7db5",
  "file": "postService.js",
  "comparison": "Kestrel-Line-Post-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 142.6 135.88 and inside 139.5 132.5. Wall x 139.5 y 135.46 height 2.291 distance 18.544 tilt 0.141 azimuth -0.051. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-42/roofs", {
  "note": "A barrel vault with transverse join strips and three exhaust cowls replaces the pitched roof.",
  "reference": "game-1aeadb7db5",
  "file": "postService.js",
  "comparison": "Kestrel-Line-Post-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 142.6 135.88 and inside 139.5 132.5. Roof x 139.5 y 130.5 height 3.694 distance 25.958 tilt 0.657 azimuth -0.422. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/orchard/frontage", {
  "note": "Weatherboards behind stepped orchard bins, a vent above the entrance and a deep serving hatch.",
  "reference": "game-1aeadb7db5",
  "file": "postHomes.js",
  "comparison": "Kestrel-Line-Post-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 7.45 12.89 and inside 11.5 9.5. Wall x 10 y 12.36 height 2.352 distance 11.976 tilt 0.124 azimuth 0.088. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-1/roofs", {
  "note": "A grey slate hip roof with rolled metal hips and a brick chimney carrying two terracotta pots.",
  "reference": "game-1aeadb7db5",
  "file": "postHomes.js",
  "comparison": "Kestrel-Line-Post-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 7.45 12.89 and inside 11.5 9.5. Roof x 10 y 8 height 3.661 distance 19.914 tilt 0.662 azimuth 0.372. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/pension/frontage", {
  "note": "The projecting tea room has a framed balustrade and curved canopy brackets.",
  "reference": "game-1aeadb7db5",
  "file": "postHomes.js",
  "comparison": "Kestrel-Line-Post-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 82.72 35.89 and inside 85.5 32.5. Wall x 85.5 y 35.54 height 2.446 distance 12.126 tilt 0.157 azimuth -0.042. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-12/roofs", {
  "note": "The roof has a steep mansard skirt and a separate cap over the hall.",
  "reference": "game-1aeadb7db5",
  "file": "postHomes.js",
  "comparison": "Kestrel-Line-Post-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 82.72 35.89 and inside 85.5 32.5. Roof x 85.5 y 29.5 height 3.615 distance 23.818 tilt 0.687 azimuth -0.313. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/police/frontage", {
  "note": "Stone piers frame an arched entrance, fanlight and relief of the scales of justice.",
  "reference": "game-1aeadb7db5",
  "file": "postCivic.js",
  "comparison": "Kestrel-Line-Post-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 80.5 63.83 and inside 78.5 60.5. Wall x 77 y 63.38 height 2.76 distance 15.764 tilt 0.123 azimuth 0.086. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-24/roofs", {
  "note": "Two raised glass roof lights with zinc curbs and individual bars stand above the court.",
  "reference": "game-1aeadb7db5",
  "file": "postCivic.js",
  "comparison": "Kestrel-Line-Post-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 80.5 63.83 and inside 78.5 60.5. Roof x 77 y 58 height 4.471 distance 22.71 tilt 0.703 azimuth 0.226. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/post/frontage", {
  "note": "A recessed sandbag wall protects the guard station beside a lockable duty board.",
  "reference": "game-1aeadb7db5",
  "file": "postCivic.js",
  "comparison": "Kestrel-Line-Post-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 220.5 50.83 and inside 224.5 47.5. Wall x 223 y 50.44 height 2.169 distance 13.175 tilt 0.137 azimuth -0.059. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-22/roofs", {
  "note": "An elevated watch cabin has sloping glass, a protective overhang and a rear ladder.",
  "reference": "game-1aeadb7db5",
  "file": "postCivic.js",
  "comparison": "Kestrel-Line-Post-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 220.5 50.83 and inside 224.5 47.5. Roof x 223 y 45.5 height 3.969 distance 24.628 tilt 0.598 azimuth -0.456. Winter roof day 18."
});

// Pass 2, positions 85–96. Each roof and frontage has its own matched views.
rebuilds.set("street-elevation/checkpoint/posthouse/frontage", {
  "note": "Numbered payment windows, separate shades, a rate board and projecting trays mark the toll office.",
  "reference": "game-1aeadb7db5",
  "file": "pressToll.js",
  "comparison": "Kestrel-Line-Press-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 190.5 102.83 and inside 192.5 99.5. Wall x 191.817 y 102.38 height 2.374 distance 15.962 tilt 0.131 azimuth -0.076. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-31/roofs", {
  "note": "A flared zinc apron wraps a raised curved fanlight.",
  "reference": "game-1aeadb7db5",
  "file": "pressToll.js",
  "comparison": "Kestrel-Line-Press-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 190.5 102.83 and inside 192.5 99.5. Roof x 192 y 98.638 height 3.965 distance 20.821 tilt 0.638 azimuth 0.426. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/print/frontage", {
  "note": "Recessed brickwork and a relief of press rollers and paper below a sign mounted to the cornice.",
  "reference": "game-1aeadb7db5",
  "file": "pressFactory.js",
  "comparison": "Kestrel-Line-Press-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 13.5 52.83 and inside 19.5 49.5. Wall x 18.534 y 52.413 height 4.77 distance 24.939 tilt 0.131 azimuth 0.063. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-17/roofs", {
  "note": "A ventilated roof monitor runs along the press aisle beside the tall factory stack.",
  "reference": "game-1aeadb7db5",
  "file": "pressFactory.js",
  "comparison": "Kestrel-Line-Press-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 13.5 52.83 and inside 19.5 49.5. Roof x 18.275 y 42.307 height 11.836 distance 49.37 tilt 0.601 azimuth -1.109. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/rectory/frontage", {
  "note": "Dressed stone surrounds a pointed porch hood in the rubble masonry.",
  "reference": "game-1aeadb7db5",
  "file": "pressRectory.js",
  "comparison": "Kestrel-Line-Press-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 47.5 13.83 and inside 52.5 10.5. Wall x 51.379 y 13.443 height 2.648 distance 12.351 tilt 0.121 azimuth -0.026. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-2/roofs", {
  "note": "A pair of stepped stone stacks at the ends of the high slate ridge.",
  "reference": "game-1aeadb7db5",
  "file": "pressRectory.js",
  "comparison": "Kestrel-Line-Press-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 47.5 13.83 and inside 52.5 10.5. Roof x 51.613 y 9.413 height 5.237 distance 20.781 tilt 0.679 azimuth -0.327. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/scale/frontage", {
  "note": "Two witness dials and a balance beam mark the weighing room.",
  "reference": "game-1aeadb7db5",
  "file": "pressWeigh.js",
  "comparison": "Kestrel-Line-Press-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 210.5 35.83 and inside 213.5 32.5. Wall x 212.811 y 35.356 height 2.468 distance 16.132 tilt 0.122 azimuth 0.069. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-13/roofs", {
  "note": "A projecting lookout with a braced staff and two vanes rises above the roof.",
  "reference": "game-1aeadb7db5",
  "file": "pressWeigh.js",
  "comparison": "Kestrel-Line-Press-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 210.5 35.83 and inside 213.5 32.5. Roof x 212.533 y 30.789 height 3.832 distance 24.663 tilt 0.701 azimuth 0.477. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/stable/frontage", {
  "note": "Dutch doors cover the stall ends while the aisle doors and corner glazing remain clear.",
  "reference": "game-1aeadb7db5",
  "file": "pressStables.js",
  "comparison": "Kestrel-Line-Press-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 99.5 16.83 and inside 96.5 13.5. Wall x 96.5 y 16.393 height 2.957 distance 12.027 tilt 0.114 azimuth -0.089. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-3/roofs", {
  "note": "A hay loft and lifting tackle stand forward of the raised ridge louvers.",
  "reference": "game-1aeadb7db5",
  "file": "pressStables.js",
  "comparison": "Kestrel-Line-Press-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 99.5 16.83 and inside 96.5 13.5. Roof x 96.487 y 11.767 height 3.928 distance 21.912 tilt 0.596 azimuth 0.514. Winter roof day 18."
});
rebuilds.set("street-elevation/checkpoint/stationer/frontage", {
  "note": "Form spools, document pigeonholes and an ink display flank the old stationery office.",
  "reference": "game-1aeadb7db5",
  "file": "pressTelegraph.js",
  "comparison": "Kestrel-Line-Press-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 22.5 65.83 and inside 27.5 62.5. Wall x 26.119 y 65.482 height 2.214 distance 11.405 tilt 0.159 azimuth 0.081. Winter roof day 18."
});
rebuilds.set("roof/checkpoint-27/roofs", {
  "note": "A pair of braced telegraph masts carry stacked crossarms and rows of insulators.",
  "reference": "game-1aeadb7db5",
  "file": "pressTelegraph.js",
  "comparison": "Kestrel-Line-Press-Fronts.jpg",
  "camera": "Checkpoint, clear day 201 at 13:00. At 1x outside 22.5 65.83 and inside 27.5 62.5. Roof x 26 y 60.899 height 5.073 distance 21.991 tilt 0.661 azimuth -0.397. Winter roof day 18."
});

rebuilds.set('pickup/long-rifle-breakwater/weaponmesh', {
  "note": "Curved marine finish with twin rolled spines, six stamped apertures and a brass heel ring",
  "reference": "game-57e9844a58",
  "file": "canterMagazines.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory rifle-breakwater yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/fit-signal-red-dot/weaponmesh', {
  "note": "Recessed red emitter, copper saddle, teal pressure key and sliding indicator",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-carbine-slate/weaponmesh', {
  "note": "Cold-blue stepped sleeve with four broad openings and a separate rubber bumper",
  "reference": "game-57e9844a58",
  "file": "canterMagazines.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-slate yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/fit-canter-rail/weaponmesh', {
  "note": "Olive open brace with ivory clamp, relieved rear lip and four grip steps",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/fit-night-ferry-can/weaponmesh', {
  "note": "Marine blue heat sleeve with rear lock, silver ring, index plate and a recessed crown",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/fit-contour-rest/weaponmesh', {
  "note": "Burgundy shell, stitched dark comb, rubber heel and recessed lever",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/fit-tackle-fold/weaponmesh', {
  "note": "Rust-colored folding brace, steel hinge barrel, compact cheek strip and split heel",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/fit-slope-magnifier/weaponmesh', {
  "note": "Bell-shaped amber housing, two blue lenses, eyecup and indexed turret",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/fit-spindle-prism/weaponmesh', {
  "note": "Faceted navy case, blue collar, two coated panes and brass index",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/fit-vesper-tube/weaponmesh', {
  "note": "Three longitudinal flutes, bronze collar and a castellated rim",
  "reference": "game-57e9844a58",
  "file": "canterFittings.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-rifle-sleet/weaponmesh', {
  "note": "Wrapped case with two straps, draw latches, inventory tag and removable top insert",
  "reference": "game-57e9844a58",
  "file": "canterMagazines.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory rifle-sleet yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-smg-dart/weaponmesh', {
  "note": "Slim rearward sweep with an orange identification tab and six round witness holes",
  "reference": "game-57e9844a58",
  "file": "canterMagazines.js",
  "comparison": "Kestrel-Line-Canter-Armory.jpg",
  "camera": "Armory smg-dart yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-smg-shrew/weaponmesh', {
  "note": "Slender dogleg pressing with a red rack band, rolled rail, six paired ports and a separate heel",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory smg-shrew yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/fit-carriage-torch/weaponmesh', {
  "note": "Stepped reflector, copper heat ring, toggle pad, recessed lens, adjustment lever and a narrow tail switch",
  "reference": "game-57e9844a58",
  "file": "carriageFittings.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-smg-tug/weaponmesh', {
  "note": "Curved navy shell with raised teal steps, salt-grey seam, six witness openings and a broad rubber shoe",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory smg-tug yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-rifle-pike/weaponmesh', {
  "note": "Zinc pressing with a recessed patinated centre, vertical flutes, three large openings and brass base inset",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory rifle-pike yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/fit-sidecar-handstop/weaponmesh', {
  "note": "Hooked burgundy grip with three angled steps, an inset side pad, relief at the back and a stainless clamp",
  "reference": "game-57e9844a58",
  "file": "carriageFittings.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-pistol-crane/weaponmesh', {
  "note": "Brushed tin with ten staggered openings and an extended sand-coloured collar with four grip flutes",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory pistol-crane yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-pistol-volna/weaponmesh', {
  "note": "Narrow blue steel wall with a long silver guide, resin extension and a recessed heel catch",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory pistol-volna yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-rifle-spire/weaponmesh', {
  "note": "Indigo body with a rearward sweep, brass inspection strip, five raised pads and a flared shoe",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory rifle-spire yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-rifle-anvil/weaponmesh', {
  "note": "Welded box with raised corner strips, folded handle, paired catches, crossed stampings and feed insert",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory rifle-anvil yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-carbine-summit/weaponmesh', {
  "note": "Forward-curved olive shell with split panel grips, raised tread, dark inspection strip and broad foot",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory carbine-summit yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-pistol-adler/weaponmesh', {
  "note": "Dark steel case and olive grip extension with two textured bands and a checkered toe",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory pistol-adler yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-pistol-gilt/weaponmesh', {
  "note": "Wide nickel sleeve, polished rails, seven openings, twin gold bands and a polished catch",
  "reference": "game-57e9844a58",
  "file": "carriageMagazines.js",
  "comparison": "Kestrel-Line-Carriage-Armory.jpg",
  "camera": "Armory pistol-gilt yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-smg-kite/weaponmesh', {
  "note": "Curved jade body with a silver guide, offset seven-hole strip, locking collar and stepped black bumper",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory smg-kite yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-rifle-cirque/weaponmesh', {
  "note": "Twin pressed wells, cold-grey shoulders, a central rail and recessed bright heel catch",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory rifle-cirque yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-rifle-rampart/weaponmesh', {
  "note": "Olive sleeve with four raised grip pads and a brass-edged inspection slot",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory rifle-rampart yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-carbine-talus/weaponmesh', {
  "note": "Curved sandy jacket with three grip flutes and staggered openings",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory carbine-talus yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-rifle-ash/weaponmesh', {
  "note": "Shallow charcoal shell with horizontal witness row and a tan stamped base",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory rifle-ash yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-rifle-hail/weaponmesh', {
  "note": "Navy canvas case, webbing, steel buckles, pocket flap, fold-down handle and a separate loose feed insert",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory rifle-hail yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-carbine-rook/weaponmesh', {
  "note": "Blue enamel wall with two pressings, paired apertures and an angled copper marking",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory carbine-rook yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/rifle-hail/weaponmesh', {
  "note": "Ice-blue open jacket with separate ribs, skeleton stock, cheek pad, feed cover, curved grip and folded bipod",
  "reference": "game-57e9844a58",
  "file": "longspurArmory.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory rifle-hail with Meadow, Spindle, Sidecar, Contour, Vesper and XL yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/fit-meadow-beam/weaponmesh', {
  "note": "Copper housing, recessed green emitter, low tail switch, three control ribs and an indexed side dial",
  "reference": "game-57e9844a58",
  "file": "longspurArmory.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-carbine-basin/weaponmesh', {
  "note": "Copper-brown sweep with two recessed channels, bright spines, dark foot and five heel grips",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory carbine-basin yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-pistol-brno/weaponmesh', {
  "note": "Bright steel double column, blued extension with two grip cuts and captive release",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory pistol-brno yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('pickup/long-pistol-union/weaponmesh', {
  "note": "Nickel sleeve with eight single-file apertures and a brown extension with brass catch",
  "reference": "game-57e9844a58",
  "file": "longspurMagazines.js",
  "comparison": "Kestrel-Line-Longspur-Armory.jpg",
  "camera": "Armory pistol-union yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4. Busker, Hatter and Post baseline vs Canter through Longspur."
});

rebuilds.set('street-elevation/checkpoint/toll/frontage', {
  "note": "Two ticket windows have separate brass trays, protected rate boards and bells. The east booth sits partly behind a tree.",
  "reference": "game-1aeadb7db5",
  "file": "crossingOffices.js",
  "comparison": "Kestrel-Line-Crossing-Fronts.jpg",
  "camera": "West Office on checkpoint. 1x outside 115.5 49.87 and inside 119.5 46.5. Wall 118.5 49.425 -13.00965 2.14011 0.136 -0.037. Roof 118.5 44 -30.08722 5.91592 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/checkpoint-21/roofs', {
  "note": "A glazed lantern with a folded copper cap replaces the twin dormers above the tiled hips.",
  "reference": "game-1aeadb7db5",
  "file": "crossingOffices.js",
  "comparison": "Kestrel-Line-Crossing-Fronts.jpg",
  "camera": "West Office on checkpoint. 1x outside 115.5 49.87 and inside 119.5 46.5. Wall 118.5 49.425 -13.00965 2.14011 0.136 -0.037. Roof 118.5 44 -30.08722 5.91592 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/checkpoint/trades/frontage', {
  "note": "Twin hose reels sit beside guide brackets and the pressure cabinet, clear of the entrance.",
  "reference": "game-1aeadb7db5",
  "file": "crossingYards.js",
  "comparison": "Kestrel-Line-Crossing-Fronts.jpg",
  "camera": "Field Service on checkpoint. 1x outside 200.5 129.87 and inside 197.5 126.5. Wall 197 129.425 -13.9887 2.15199 0.136 0.037. Roof 197 124 -27.78397 4.84225 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/checkpoint-38/roofs', {
  "note": "The low green roof slopes toward the street. Two raised air handlers connect to pipes across the sheet.",
  "reference": "game-1aeadb7db5",
  "file": "crossingYards.js",
  "comparison": "Kestrel-Line-Crossing-Fronts.jpg",
  "camera": "Field Service on checkpoint. 1x outside 200.5 129.87 and inside 197.5 126.5. Wall 197 129.425 -13.9887 2.15199 0.136 0.037. Roof 197 124 -27.78397 4.84225 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/checkpoint/warden/frontage', {
  "note": "Brick piers carry two lockable key displays under a peaked surround with the Warden lettering.",
  "reference": "game-1aeadb7db5",
  "file": "crossingOffices.js",
  "comparison": "Kestrel-Line-Crossing-Fronts.jpg",
  "camera": "Warden’s Office on checkpoint. 1x outside 153.5 118.87 and inside 157.5 115.5. Wall 157 118.425 -13.9538 2.40938 0.136 -0.037. Roof 157 114 -27.55905 5.8795 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/checkpoint-36/roofs', {
  "note": "The steep roof has a continuous folded ridge and paired chimney stacks. Four pots emerge above the winter snow.",
  "reference": "game-1aeadb7db5",
  "file": "crossingOffices.js",
  "comparison": "Kestrel-Line-Crossing-Fronts.jpg",
  "camera": "Warden’s Office on checkpoint. 1x outside 153.5 118.87 and inside 157.5 115.5. Wall 157 118.425 -13.9538 2.40938 0.136 -0.037. Roof 157 114 -27.55905 5.8795 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/checkpoint/warehouse/frontage', {
  "note": "Four shuttered truck bays and two braced canopies leave a central passage. A single North Line plate across the upper brickwork clears both awnings.",
  "reference": "game-1aeadb7db5",
  "file": "crossingYards.js",
  "comparison": "Kestrel-Line-Crossing-Fronts.jpg",
  "camera": "Transit Warehouse on checkpoint. 1x outside 150.5 26.87 and inside 148.5 23.5. Wall 147.5 26.425 -34.62235 3.43625 0.136 0.037. Roof 147.5 18.5 -52.01592 5.66654 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/checkpoint-7/roofs', {
  "note": "Three sawtooth roof spans replace the flat skylights. Glazing follows the steep faces and snow collects on the shallow ones.",
  "reference": "game-1aeadb7db5",
  "file": "crossingYards.js",
  "comparison": "Kestrel-Line-Crossing-Fronts.jpg",
  "camera": "Transit Warehouse on checkpoint. 1x outside 150.5 26.87 and inside 148.5 23.5. Wall 147.5 26.425 -34.62235 3.43625 0.136 0.037. Roof 147.5 18.5 -52.01592 5.66654 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/checkpoint/watch/frontage', {
  "note": "Shutter hoods and hand cranks sit beside the notice case and two different signal lenses.",
  "reference": "game-1aeadb7db5",
  "file": "crossingOffices.js",
  "comparison": "Kestrel-Line-Crossing-Fronts.jpg",
  "camera": "Watch House on checkpoint. 1x outside 179.5 115.87 and inside 183.5 112.5. Wall 183 115.425 -16.14733 2.0146 0.136 -0.037. Roof 183 110 -36.40153 7.7335 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/checkpoint-34/roofs', {
  "note": "A braced octagonal lookout casts a distinct shadow across the flat deck beneath its projecting gallery.",
  "reference": "game-1aeadb7db5",
  "file": "crossingOffices.js",
  "comparison": "Kestrel-Line-Crossing-Fronts.jpg",
  "camera": "Watch House on checkpoint. 1x outside 179.5 115.87 and inside 183.5 112.5. Wall 183 115.425 -16.14733 2.0146 0.136 -0.037. Roof 183 110 -36.40153 7.7335 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/checkpoint/weaver/frontage', {
  "note": "Scalloped awnings cover two racks of rolled linen. Trees partly hide the display at playing distance.",
  "reference": "game-1aeadb7db5",
  "file": "crossingTextile.js",
  "comparison": "Kestrel-Line-Crossing-Fronts.jpg",
  "camera": "Weaver House on checkpoint. 1x outside 14.5 64.87 and inside 11.5 61.5. Wall 11 64.425 -11.94751 2.08215 0.136 0.037. Roof 11 60 -26.49988 4.6411 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/checkpoint-26/roofs', {
  "note": "The uneven green pitches wrap around the loom shed glazing. Vertical seams follow the roof fall.",
  "reference": "game-1aeadb7db5",
  "file": "crossingTextile.js",
  "comparison": "Kestrel-Line-Crossing-Fronts.jpg",
  "camera": "Weaver House on checkpoint. 1x outside 14.5 64.87 and inside 11.5 61.5. Wall 11 64.425 -11.94751 2.08215 0.136 0.037. Roof 11 60 -26.49988 4.6411 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/checkpoint/wool/frontage', {
  "note": "Strapped bales of fleece sit in two tiers beneath lean-to covers. Daylight separates the bales and sheds, with an unobstructed opening between them.",
  "reference": "game-1aeadb7db5",
  "file": "crossingTextile.js",
  "comparison": "Kestrel-Line-Pier-Fronts.jpg",
  "camera": "Wool Store on checkpoint. 1x outside 81.5 122.87 and inside 85.5 119.5. Wall 84.5 122.425 -10.75818 2.30322 0.136 -0.037. Roof 84.5 117.5 -26.03471 5.3255 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/checkpoint-37/roofs', {
  "note": "The gambrel roof folds below a pair of ventilators. Both cap profiles remain visible above winter snow.",
  "reference": "game-1aeadb7db5",
  "file": "crossingTextile.js",
  "comparison": "Kestrel-Line-Pier-Fronts.jpg",
  "camera": "Wool Store on checkpoint. 1x outside 81.5 122.87 and inside 85.5 119.5. Wall 84.5 122.425 -10.75818 2.30322 0.136 -0.037. Roof 84.5 117.5 -26.03471 5.3255 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/auction/portbuildings', {
  "note": "Two small suspended awnings project from a continuous band of quay windows. The fish emblem sits above the entrance and the doorway remains clear from inside.",
  "reference": "game-1aeadb7db5",
  "file": "pierWorks.js",
  "comparison": "Kestrel-Line-Pier-Fronts.jpg",
  "camera": "Fish Auction on freight. 1x outside 113.5 27.87 and inside 117.5 24.5. Wall 116.5 27.425 -33.8878 2.55125 0.136 -0.037. Roof 116.5 21.5 -45.54972 5.1095 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-4/roofs', {
  "note": "Parallel glazed northlights span the sorting floor. A pair of condensers breaks the profile at the east end, still visible with snow on the canopy.",
  "reference": "game-1aeadb7db5",
  "file": "pierWorks.js",
  "comparison": "Kestrel-Line-Pier-Fronts.jpg",
  "camera": "Fish Auction on freight. 1x outside 113.5 27.87 and inside 117.5 24.5. Wall 116.5 27.425 -33.8878 2.55125 0.136 -0.037. Roof 116.5 21.5 -45.54972 5.1095 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/boatyard/portbuildings', {
  "note": "Brick piers flank divided loft windows beneath a projecting hoist. The pulley hangs clear of the workshop opening when seen from the yard.",
  "reference": "game-1aeadb7db5",
  "file": "pierWorks.js",
  "comparison": "Kestrel-Line-Pier-Fronts.jpg",
  "camera": "Hull Workshop on freight. 1x outside 251.5 52.87 and inside 248.5 49.5. Wall 248 52.425 -11.71142 2.17952 0.136 0.037. Roof 248 43 -39.43983 5.58656 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-9/roofs', {
  "note": "Metal ribs trace the curved hangar roof to its gold edging. The arch is legible above the neighboring storage shed even under snow.",
  "reference": "game-1aeadb7db5",
  "file": "pierWorks.js",
  "comparison": "Kestrel-Line-Pier-Fronts.jpg",
  "camera": "Hull Workshop on freight. 1x outside 251.5 52.87 and inside 248.5 49.5. Wall 248 52.425 -11.71142 2.17952 0.136 0.037. Roof 248 43 -39.43983 5.58656 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/bond/portbuildings', {
  "note": "Numbered banks of shutters stand above barred windows on either side of the projecting canopy. The door and the inside aisle stay visible on approach.",
  "reference": "game-1aeadb7db5",
  "file": "pierService.js",
  "comparison": "Kestrel-Line-Pier-Fronts.jpg",
  "camera": "Bonded Store on freight. 1x outside 32.5 52.87 and inside 36.5 49.5. Wall 36 52.425 -43.47788 2.84584 0.136 -0.037. Roof 36 44.5 -45.54623 5.38149 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-10/roofs', {
  "note": "Long louver banks below an orange-red ridge distinguish the dark slopes. Snow follows the ridge and leaves the raised vents exposed.",
  "reference": "game-1aeadb7db5",
  "file": "pierService.js",
  "comparison": "Kestrel-Line-Pier-Fronts.jpg",
  "camera": "Bonded Store on freight. 1x outside 32.5 52.87 and inside 36.5 49.5. Wall 36 52.425 -43.47788 2.84584 0.136 -0.037. Roof 36 44.5 -45.54623 5.38149 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/bridge/portbuildings', {
  "note": "Divided pilothouse windows, guardrails and a starboard lifebuoy separate the three decks. The crane sign clears the operator at the foot of the stairs.",
  "reference": "game-1aeadb7db5",
  "file": "pierBridge.js",
  "comparison": "Kestrel-Line-Pier-Fronts.jpg",
  "camera": "Ship’s Bridge on freight. 1x outside 205.5 27.87 and inside 202.5 24.5. Wall 202 27.425 -18.83093 3.55796 0.136 0.037. Roof 202 21 -35.63859 10.99618 0.838 0.14. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-3/roofs', {
  "note": "Two red-banded stacks with raised crowns flank the stayed mast and wing instruments. Their shadows separate on the green deck around the hatch.",
  "reference": "game-1aeadb7db5",
  "file": "pierBridge.js",
  "comparison": "Kestrel-Line-Pier-Fronts.jpg",
  "camera": "Ship’s Bridge on freight. 1x outside 205.5 27.87 and inside 202.5 24.5. Wall 202 27.425 -18.83093 3.55796 0.136 0.037. Roof 202 21 -35.63859 10.99618 0.838 0.14. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/clinic/portbuildings', {
  "note": "Two white crosses mark the steel canopy above the tiled base. Privacy panes shield the treatment area while the interior floor marking stays visible.",
  "reference": "game-1aeadb7db5",
  "file": "pierService.js",
  "comparison": "Kestrel-Line-Pier-Fronts.jpg",
  "camera": "Rail Clinic on freight. 1x outside 139.5 142.87 and inside 143.5 139.5. Wall 142.5 142.425 -19.03347 1.94656 0.136 -0.037. Roof 142.5 136.5 -30.58616 4.40072 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-23/roofs', {
  "note": "Raised green glazing divides the low roof beside the ventilation housings. Under winter cover the housings remain distinct after the glass disappears.",
  "reference": "game-1aeadb7db5",
  "file": "pierService.js",
  "comparison": "Kestrel-Line-Pier-Fronts.jpg",
  "camera": "Rail Clinic on freight. 1x outside 139.5 142.87 and inside 143.5 139.5. Wall 142.5 142.425 -19.03347 1.94656 0.136 -0.037. Roof 142.5 136.5 -30.58616 4.40072 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/depot/portbuildings', {
  "note": "Three arched banks of glass follow the riveted frame down to the brick piers. The low nameplate leaves the central entrance unobstructed from inside.",
  "reference": "game-1aeadb7db5",
  "file": "pierShed.js",
  "comparison": "Kestrel-Line-Basin-Fronts.jpg",
  "camera": "Engine Shed on freight. 1x outside 217.5 129.87 and inside 214.5 126.5. Wall 214 129.425 -52.06647 4.455 0.136 0.037. Roof 214 116 -72.173 9.56425 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-19/roofs', {
  "note": "Parallel barrel vaults replace the sawtooth profile. Each has a raised ridge strip with two dark vents visible through snow.",
  "reference": "game-1aeadb7db5",
  "file": "pierShed.js",
  "comparison": "Kestrel-Line-Basin-Fronts.jpg",
  "camera": "Engine Shed on freight. 1x outside 217.5 129.87 and inside 214.5 126.5. Wall 214 129.425 -52.06647 4.455 0.136 0.037. Roof 214 116 -72.173 9.56425 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/diesel/portbuildings', {
  "note": "A red pump and an ochre pump with separate gauges flank the lane into the workshop. A steel awning shades the open bay.",
  "reference": "game-1aeadb7db5",
  "file": "basinDiesel.js",
  "comparison": "Kestrel-Line-Basin-Fronts.jpg",
  "camera": "Diesel Shop on freight. 1x outside 6.5 43.87 and inside 10.5 40.5. Wall 10 43.425 -11.87285 2.16876 0.136 -0.037. Roof 10 35 -33.28172 4.34756 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-5/roofs', {
  "note": "A continuous strip of glass lights the back half of the shop above a lower terrace. Two fan housings still show their radial blades in the snow.",
  "reference": "game-1aeadb7db5",
  "file": "basinDiesel.js",
  "comparison": "Kestrel-Line-Basin-Fronts.jpg",
  "camera": "Diesel Shop on freight. 1x outside 6.5 43.87 and inside 10.5 40.5. Wall 10 43.425 -11.87285 2.16876 0.136 -0.037. Roof 10 35 -33.28172 4.34756 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/dispatch/portbuildings', {
  "note": "Two storeys of smaller open windows replace the tall shed glazing. Timetable cases run below the West Dispatch board and clear the entrance.",
  "reference": "game-1aeadb7db5",
  "file": "basinDispatch.js",
  "comparison": "Kestrel-Line-Basin-Fronts.jpg",
  "camera": "Dispatch Office on freight. 1x outside 97.5 125.87 and inside 94.5 122.5. Wall 94 125.425 -35.64546 3.42126 0.136 0.037. Roof 94 116.5 -54.10308 9.88105 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-20/roofs', {
  "note": "The hipped roof carries two chimneys, an offset aerial and a glazed lookout with a wheel badge facing the road. Snow collects around the lookout.",
  "reference": "game-1aeadb7db5",
  "file": "basinDispatch.js",
  "comparison": "Kestrel-Line-Basin-Fronts.jpg",
  "camera": "Dispatch Office on freight. 1x outside 97.5 125.87 and inside 94.5 122.5. Wall 94 125.425 -35.64546 3.42126 0.136 0.037. Roof 94 116.5 -54.10308 9.88105 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/distillery/portbuildings', {
  "note": "Two barrel heads with individual staves frame the bonded spirits sign. The green-edged awning hangs above the shutter beside the tracks.",
  "reference": "game-1aeadb7db5",
  "file": "basinSpirits.js",
  "comparison": "Kestrel-Line-Basin-Fronts.jpg",
  "camera": "Bonded Spirits on freight. 1x outside 7.5 65.87 and inside 11.5 62.5. Wall 11 65.425 -14.10088 2.21417 0.136 -0.037. Roof 11 60 -31.89258 7.22509 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-14/roofs', {
  "note": "A weathered green cap tops the stepped copper kiln hood. The vent band still reads between the two tiers when the copper is covered in snow.",
  "reference": "game-1aeadb7db5",
  "file": "basinSpirits.js",
  "comparison": "Kestrel-Line-Basin-Fronts.jpg",
  "camera": "Bonded Spirits on freight. 1x outside 7.5 65.87 and inside 11.5 62.5. Wall 11 65.425 -14.10088 2.21417 0.136 -0.037. Roof 11 60 -31.89258 7.22509 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/dockers/portbuildings', {
  "note": "Horizontal timber boards, anchor emblems and two notice cases flank the bunk hall entrance. The covered porch projects toward the tracks.",
  "reference": "game-1aeadb7db5",
  "file": "basinHall.js",
  "comparison": "Kestrel-Line-Basin-Fronts.jpg",
  "camera": "Dockers’ Hall on freight. 1x outside 89.5 68.87 and inside 86.5 65.5. Wall 86 68.425 -18.39256 1.89754 0.136 0.037. Roof 86 63 -31.9059 5.23984 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-16/roofs', {
  "note": "Three deep dormers sit across the steep lower slope of the gambrel. Their glass stays exposed below the projecting snowy brows.",
  "reference": "game-1aeadb7db5",
  "file": "basinHall.js",
  "comparison": "Kestrel-Line-Basin-Fronts.jpg",
  "camera": "Dockers’ Hall on freight. 1x outside 89.5 68.87 and inside 86.5 65.5. Wall 86 68.425 -18.39256 1.89754 0.136 0.037. Roof 86 63 -31.9059 5.23984 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/engine/portbuildings', {
  "note": "The engine room has welded blue-grey steel panels, five scuttles and a life ring between the lower intakes. The door frames clear both stairways.",
  "reference": "game-1aeadb7db5",
  "file": "basinMarine.js",
  "comparison": "Kestrel-Line-Basin-Fronts.jpg",
  "camera": "Marine Engines on freight. 1x outside 198.5 46.13 and inside 202.5 49.5. Wall 202 46.575 -18.54237 2.59453 0.136 3.10459. Roof 202 52.5 -28.66332 7.227 0.838 3.00159. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-12/roofs', {
  "note": "Four glazed hatches flank the banded twin exhaust. The two forward ventilators and funnel cast distinct shadows across the snowy deck.",
  "reference": "game-1aeadb7db5",
  "file": "basinMarine.js",
  "comparison": "Kestrel-Line-Basin-Fronts.jpg",
  "camera": "Marine Engines on freight. 1x outside 198.5 46.13 and inside 202.5 49.5. Wall 202 46.575 -18.54237 2.59453 0.136 3.10459. Roof 202 52.5 -28.66332 7.227 0.838 3.00159. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/foundry/portbuildings', {
  "note": "Two cast wheels sit in recessed bays between the gridded windows. A yellow lifting beam projects over the entrance below the long foundry sign.",
  "reference": "game-1aeadb7db5",
  "file": "basinFoundry.js",
  "comparison": "Kestrel-Line-Harbor-Fronts.jpg",
  "camera": "Wheel Foundry on freight. 1x outside 35.5 130.87 and inside 32.5 127.5. Wall 32 130.425 -50.61401 3.69437 0.136 0.037. Roof 32 116 -98.25248 19.034 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-18/roofs', {
  "note": "The tall stack shadows a raised red exhaust gallery. Two separate fan boxes stand above the lower pitch and remain visible under snow.",
  "reference": "game-1aeadb7db5",
  "file": "basinFoundry.js",
  "comparison": "Kestrel-Line-Harbor-Fronts.jpg",
  "camera": "Wheel Foundry on freight. 1x outside 35.5 130.87 and inside 32.5 127.5. Wall 32 130.425 -50.61401 3.69437 0.136 0.037. Roof 32 116 -98.25248 19.034 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/hold/portbuildings', {
  "note": "Yellow handwheels flank the lower hatch between framed red panels. Stripes mark each deck opening and the upper stairs are visible through the sides.",
  "reference": "game-1aeadb7db5",
  "file": "harborHold.js",
  "comparison": "Kestrel-Line-Harbor-Fronts.jpg",
  "camera": "Open Hold on freight. 1x outside 198.5 43.87 and inside 202.5 40.5. Wall 202 43.425 -18.5605 2.446 0.136 -0.037. Roof 202 37 -30.69184 5.41249 1.205 -0.14. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-6/roofs', {
  "note": "The covers draw back on either side of a raised rim. A striped spreader hangs over the exposed cases and throws a shadow across the hatch.",
  "reference": "game-1aeadb7db5",
  "file": "harborHold.js",
  "comparison": "Kestrel-Line-Harbor-Fronts.jpg",
  "camera": "Open Hold on freight. 1x outside 198.5 43.87 and inside 202.5 40.5. Wall 202 43.425 -18.5605 2.446 0.136 -0.037. Roof 202 37 -30.69184 5.41249 1.205 -0.14. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/luggage/portbuildings', {
  "note": "Two banks of keyed luggage lockers sit either side of the platform windows under a long awning. Each bay has separate pulls and card holders.",
  "reference": "game-1aeadb7db5",
  "file": "harborLuggage.js",
  "comparison": "Kestrel-Line-Harbor-Fronts.jpg",
  "camera": "Left Luggage on freight. 1x outside 122.5 122.87 and inside 120.5 119.5. Wall 119.5 122.425 -13.0544 1.851 0.136 0.037. Roof 119.5 115.5 -35.89266 5.35735 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-21/roofs', {
  "note": "A narrow run of divided glass follows the top of the arched vault. Winter cover softens the glazing while the curve still stands out beside Dispatch.",
  "reference": "game-1aeadb7db5",
  "file": "harborLuggage.js",
  "comparison": "Kestrel-Line-Harbor-Fronts.jpg",
  "camera": "Left Luggage on freight. 1x outside 122.5 122.87 and inside 120.5 119.5. Wall 119.5 122.425 -13.0544 1.851 0.136 0.037. Roof 119.5 115.5 -35.89266 5.35735 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/net/portbuildings', {
  "note": "Two nets hang in different colors of cord with red and pale floats. The loading beam projects from a timber gable above the entrance.",
  "reference": "game-1aeadb7db5",
  "file": "harborNet.js",
  "comparison": "Kestrel-Line-Harbor-Fronts.jpg",
  "camera": "Net Loft on freight. 1x outside 104.5 43.87 and inside 108.5 40.5. Wall 108 43.425 -12.0648 1.8775 0.136 -0.037. Roof 108 37.5 -29.1455 5.7149 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-7/roofs', {
  "note": "Two green pitches with raised seams replace the tiled hips and chimney. The narrow eaves stand clear of the loading beam under snow.",
  "reference": "game-1aeadb7db5",
  "file": "harborNet.js",
  "comparison": "Kestrel-Line-Harbor-Fronts.jpg",
  "camera": "Net Loft on freight. 1x outside 104.5 43.87 and inside 108.5 40.5. Wall 108 43.425 -12.0648 1.8775 0.136 -0.037. Roof 108 37.5 -29.1455 5.7149 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/netaid/portbuildings', {
  "note": "Two white crosses on dark teal panels bracket a row of high windows. The projecting canopy marks the low entrance beside two narrow panes.",
  "reference": "game-1aeadb7db5",
  "file": "harborInfirmary.js",
  "comparison": "Kestrel-Line-Harbor-Fronts.jpg",
  "camera": "Port Infirmary on freight. 1x outside 144.5 27.87 and inside 142.5 24.5. Wall 141.5 27.425 -16.7702 2.8505 0.136 0.037. Roof 141.5 19.5 -42.62791 6.3295 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-1/roofs', {
  "note": "Three banks of frosted glass occupy the forward slope. A stepped duct runs from a single fan to the exhaust on the high side above the quay.",
  "reference": "game-1aeadb7db5",
  "file": "harborInfirmary.js",
  "comparison": "Kestrel-Line-Harbor-Fronts.jpg",
  "camera": "Port Infirmary on freight. 1x outside 144.5 27.87 and inside 142.5 24.5. Wall 141.5 27.425 -16.7702 2.8505 0.136 0.037. Roof 141.5 19.5 -42.62791 6.3295 0.624 0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('street-elevation/freight/parcels/portbuildings', {
  "note": "Envelope emblems and banks of brass-handled drawers mark the return office. Separate corner windows turn around both ends of the facade.",
  "reference": "game-1aeadb7db5",
  "file": "harborMail.js",
  "comparison": "Kestrel-Line-Harbor-Fronts.jpg",
  "camera": "Dead Letter Office on freight. 1x outside 43.5 67.87 and inside 47.5 64.5. Wall 46.5 67.425 -17.3288 2.268 0.136 -0.037. Roof 46.5 62 -31.78802 5.77959 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('roof/freight-15/roofs', {
  "note": "A red double-pitched cap rises above the dark hipped roof. The glazed sorting gallery and two chimneys stay exposed above the snow.",
  "reference": "game-1aeadb7db5",
  "file": "harborMail.js",
  "comparison": "Kestrel-Line-Harbor-Fronts.jpg",
  "camera": "Dead Letter Office on freight. 1x outside 43.5 67.87 and inside 47.5 64.5. Wall 46.5 67.425 -17.3288 2.268 0.136 -0.037. Roof 46.5 62 -31.78802 5.77959 0.624 -0.336. Clear day 201 at 13:00 and day 18 snow at the same roof pose."
});

rebuilds.set('pickup/long-pistol-zarya/weaponmesh', {
  "note": "Cobalt tube, recessed counting channel and raised russet lip under the wooden grip",
  "reference": "game-87ba48e646",
  "file": "stampMagazines.js",
  "camera": "Armory pistol-zarya yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg"
});

rebuilds.set('pickup/long-pistol-mk3/weaponmesh', {
  "note": "Silver double column with staggered ports, a ribbed graphite heel and locking plate",
  "reference": "game-87ba48e646",
  "file": "stampMagazines.js",
  "camera": "Armory pistol-mk3 yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg"
});

rebuilds.set('pickup/fit-foundry-barrel-kit/weaponmesh', {
  "note": "Eight beveled steel splines, contrasting collar, heat tint and a recessed front opening",
  "reference": "game-87ba48e646",
  "file": "stampFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg"
});

rebuilds.set('pickup/long-pistol-fjord/weaponmesh', {
  "note": "Dark case with parallel silver edge rails and a bright orange extension with four grip cuts",
  "reference": "game-87ba48e646",
  "file": "stampMagazines.js",
  "camera": "Armory pistol-fjord yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg"
});

rebuilds.set('pickup/rifle-registrar/weaponmesh', {
  "note": "Curved walnut comb, checkered wrist, exposed bolt face, engraved receiver, gold inlays and matching seal",
  "reference": "game-87ba48e646",
  "file": "finalStamp.js",
  "camera": "Armory rifle-registrar with Ember, Spindle, Crossbar, Contour, Crown and XL yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg"
});

rebuilds.set('pickup/long-smg-swift/weaponmesh', {
  "note": "Long coated stick with angled collar, twin steel rails and a three-port centre channel",
  "reference": "game-87ba48e646",
  "file": "stampMagazines.js",
  "camera": "Armory smg-swift yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg"
});

rebuilds.set('pickup/fit-crown-brake/weaponmesh', {
  "note": "Green collar with open vents, slanted ribs, recessed central tube and a stepped rim",
  "reference": "game-87ba48e646",
  "file": "stampFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg"
});

rebuilds.set('pickup/fit-crossbar-grip/weaponmesh', {
  "note": "Five transverse rubber ribs, two fasteners and a darker foot with a pale blue edge",
  "reference": "game-87ba48e646",
  "file": "stampFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg"
});

rebuilds.set('pickup/long-smg-spur/weaponmesh', {
  "note": "Swept metal body, polished spine, brass index marks, heel lock and a brown lower collar",
  "reference": "game-87ba48e646",
  "file": "stampMagazines.js",
  "camera": "Armory smg-spur yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg"
});

rebuilds.set('pickup/mod-laser/weaponmesh', {
  "note": "Red glass emitter behind a rolled lip with a shortened rubber tail, side dial and red control strip",
  "reference": "game-87ba48e646",
  "file": "stampFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg"
});

rebuilds.set('pickup/long-pistol-jade/weaponmesh', {
  "note": "Green enamel, polished side channel and jade heel insert above a brass trim band",
  "reference": "game-87ba48e646",
  "file": "stampMagazines.js",
  "camera": "Armory pistol-jade yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg"
});

rebuilds.set('pickup/fit-herringbone-wrap/weaponmesh', {
  "note": "Two rows of russet cloth tape crossing in chevrons below a beveled rail and two slotted fasteners",
  "reference": "game-87ba48e646",
  "file": "stampFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4.",
  "comparison": "Kestrel-Line-Stamp-Armory.jpg"
});

rebuilds.set('pickup/rifle-anvil/weaponmesh', {
  "note": "Box-fed body, hinged feed cover, split heat jacket and a carrying bar that folds when an optic is present",
  "reference": "game-87ba48e646",
  "file": "anvilArms.js",
  "camera": "Armory rifle-anvil with Narrow Cut, Twin Gate, Crossbar, Reed, Wye and XL yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg"
});

rebuilds.set('pickup/fit-twin-gate-scope/weaponmesh', {
  "note": "Twin tubes, relief flats between the bells, blue and amber glass, a stepped rail clamp and a side dial",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg"
});

rebuilds.set('pickup/mod-baffle/weaponmesh', {
  "note": "Four separate cooling collars, stepped front lip and a warm bronze heat band",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg"
});

rebuilds.set('pickup/fit-sidetrack-canted-sight/weaponmesh', {
  "note": "Offset amber glass, diagonal shoe, open bracket and an asymmetric objective housing",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg"
});

rebuilds.set('pickup/fit-narrow-cut-light/weaponmesh', {
  "note": "Recessed reflector, knurled switch and a narrow rubber tail with clearance over all heavy boxes",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw -2.76 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg"
});

rebuilds.set('pickup/fit-vantage-variable/weaponmesh', {
  "note": "Tapered front bell, magnification collar, indexed turret and two recessed optical surfaces",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg"
});

rebuilds.set('pickup/mod-hush/weaponmesh', {
  "note": "Smooth blue steel sleeve, flush silver line, locking collar and short knurl bands",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg"
});

rebuilds.set('pickup/rifle-spire/weaponmesh', {
  "note": "Low composite receiver, padded open butt, asymmetric bolt lever and a tapered handguard with open vents",
  "reference": "game-87ba48e646",
  "file": "anvilArms.js",
  "camera": "Armory rifle-spire with Narrow Cut, Twin Gate, Crossbar, Reed, Wye and XL yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg"
});

rebuilds.set('pickup/mod-halo/weaponmesh', {
  "note": "Deep orange lens in a stepped bronze ring with a low clamp and side adjustment screw",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg"
});

rebuilds.set('pickup/mod-willow/weaponmesh', {
  "note": "Tapered bronze insert with a spiralled ribbed body, polished step and recessed bore",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory shotgun-alder yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg"
});

rebuilds.set('pickup/fit-reed-adjustable/weaponmesh', {
  "note": "Braced telescoping stock with a slanted heel, exposed tube and seven ribs at each length",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg"
});

rebuilds.set('pickup/fit-wye-compensator/weaponmesh', {
  "note": "Y-shaped swept side braces, open windows, copper inset and contrasting bevels",
  "reference": "game-87ba48e646",
  "file": "anvilFittings.js",
  "camera": "Armory carbine-line yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4.",
  "comparison": "Kestrel-Line-Anvil-Armory.jpg"
});

rebuilds.set('pickup/mod-skate/weaponmesh', {
  "note": "A blue swept toe, split shoe, screw heads and a narrow rubber tread distinguish the compact stop.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory smg-shrew standard with mod-skate yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg"
});

rebuilds.set('pickup/mod-reed/weaponmesh', {
  "note": "The short olive sleeve has a knurled rear collar, two raised bands and a recessed lip with an oxidized finish.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory carbine-line standard with mod-reed yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg"
});

rebuilds.set('pickup/mod-talon/weaponmesh', {
  "note": "Paired swept bronze vanes and open side windows interrupt the front and rear steel rings.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory carbine-talus standard with mod-talon yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg"
});

rebuilds.set('pickup/reserve-smg-dart/weaponmesh', {
  "note": "Eight swept ribs frame a brass winding nut on a shallow blue pressed cover.",
  "reference": "game-c9df58c309",
  "file": "ashMagazines.js",
  "camera": "Armory smg-dart reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg"
});

rebuilds.set('pickup/mod-bark/weaponmesh', {
  "note": "Faceted walnut cheeks, a bronze ferrule and rubber palm swell sit below a clamp with relieved ears.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory carbine-line standard with mod-bark yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg"
});

rebuilds.set('pickup/rifle-ash/weaponmesh', {
  "note": "A pale wood comb, checkered wrist, sloped forearm, asymmetric bolt handle and horn tip replace the older panel stock.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory rifle-ash extended with mod-fern, fit-vantage-variable, mod-bark, fit-reed-adjustable, mod-reed yaw 2.53 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg"
});

rebuilds.set('pickup/mod-fern/weaponmesh', {
  "note": "A cut-back olive housing has a raised pressure pad, steel fasteners and a recessed green lens.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory carbine-line standard with mod-fern yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg"
});

rebuilds.set('pickup/reserve-smg-tug/weaponmesh', {
  "note": "An extended neck, broad webbed cover, olive raised ribs and central folding latch identify the larger drum.",
  "reference": "game-c9df58c309",
  "file": "ashMagazines.js",
  "camera": "Armory smg-tug reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg"
});

rebuilds.set('pickup/mod-cinder/weaponmesh', {
  "note": "A stepped silver lid, copper index, side wheel and shallow amber emitter distinguish this compact pointer.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory carbine-line standard with mod-cinder yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg"
});

rebuilds.set('pickup/reserve-rifle-breakwater/weaponmesh', {
  "note": "A bowed sea-green body with long rolled channels, inset apertures and a ribbed rubber heel.",
  "reference": "game-c9df58c309",
  "file": "ashMagazines.js",
  "camera": "Armory rifle-breakwater reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg"
});

rebuilds.set('pickup/mod-fins/weaponmesh', {
  "note": "Five stepped cooling discs span a narrow dark core. Steel and bronze shoulders pick up the inspection light.",
  "reference": "game-c9df58c309",
  "file": "ashArmory.js",
  "camera": "Armory carbine-line standard with mod-fins yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg"
});

rebuilds.set('pickup/reserve-rifle-pike/weaponmesh', {
  "note": "A straight blued body carries paired witness columns and a chestnut base with brushed retaining plate.",
  "reference": "game-c9df58c309",
  "file": "ashMagazines.js",
  "camera": "Armory rifle-pike reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4.",
  "comparison": "Kestrel-Line-Ash-Armory.jpg"
});

rebuilds.set('pickup/fit-railway-adjustable/weaponmesh', {
  "note": "Buckskin cheek pad above an open twin-brace truss with a ribbed rubber heel, stepped extension and recessed lock stud.",
  "reference": "game-c9df58c309",
  "file": "cairnFittings.js",
  "camera": "Armory carbine-line standard with fit-railway-adjustable yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg"
});

rebuilds.set('pickup/mod-dawn/weaponmesh', {
  "note": "Blue enamel cell, warm brass bell, copper shoulder, recessed amber glass and a raised orange pressure switch.",
  "reference": "game-c9df58c309",
  "file": "cairnFittings.js",
  "camera": "Armory carbine-line standard with mod-dawn yaw 2.53 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg"
});

rebuilds.set('pickup/mod-spot/weaponmesh', {
  "note": "Narrow blue objective under a projecting silver rim, ridged long neck and paired bronze clamp fasteners.",
  "reference": "game-c9df58c309",
  "file": "cairnFittings.js",
  "camera": "Armory carbine-line standard with mod-spot yaw 2.53 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg"
});

rebuilds.set('pickup/reserve-carbine-slate/weaponmesh', {
  "note": "Blue pressed shell with rolled shoulder rings, eight shallow reinforcing ribs, amber hub and separate follower.",
  "reference": "game-c9df58c309",
  "file": "cairnMagazines.js",
  "camera": "Armory carbine-slate reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg"
});

rebuilds.set('pickup/reserve-pistol-adler/weaponmesh', {
  "note": "Slate pressing with central witness channel, steel side ribs, olive stepped heel and a dark elastomer stop.",
  "reference": "game-c9df58c309",
  "file": "cairnMagazines.js",
  "camera": "Armory pistol-adler reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg"
});

rebuilds.set('pickup/mod-veil/weaponmesh', {
  "note": "Relieved oxide collar and deep mouth, with rolled outer rails and three inclined vanes spanning each side.",
  "reference": "game-c9df58c309",
  "file": "cairnFittings.js",
  "camera": "Armory carbine-line standard with mod-veil yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg"
});

rebuilds.set('pickup/reserve-carbine-larch/weaponmesh', {
  "note": "Bronze segmented drum with a central dark band, four pairs of asymmetrical ribs and a small raised gold hub.",
  "reference": "game-c9df58c309",
  "file": "cairnMagazines.js",
  "camera": "Armory carbine-larch reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg"
});

rebuilds.set('pickup/reserve-pistol-gilt/weaponmesh', {
  "note": "Curved satin case with alternating witness apertures, a wine-coloured boot, rectangular brass inlay and flared heel.",
  "reference": "game-c9df58c309",
  "file": "cairnMagazines.js",
  "camera": "Armory pistol-gilt reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg"
});

rebuilds.set('pickup/reserve-pistol-union/weaponmesh', {
  "note": "Blued case with three deep pressed flutes, walnut extension, paired fasteners and thin brass trim.",
  "reference": "game-c9df58c309",
  "file": "cairnMagazines.js",
  "camera": "Armory pistol-union reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg"
});

rebuilds.set('pickup/mod-flood/weaponmesh', {
  "note": "Short copper cell, arched collar, brass bezel, wide warm lens and low shoe with a slotted fastener.",
  "reference": "game-c9df58c309",
  "file": "cairnFittings.js",
  "camera": "Armory carbine-line standard with mod-flood yaw 2.53 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg"
});

rebuilds.set('pickup/shotgun-cairn/weaponmesh', {
  "note": "Open sage loop, rubber comb, inset nameplate, inclined stippled grip, twin tubes, vented sight rib and orange rescue accents.",
  "reference": "game-c9df58c309",
  "file": "cairnArms.js",
  "camera": "Armory shotgun-cairn standard with fit-railway-adjustable, mod-spot, mod-veil, mod-grip, fit-twin-gate-scope yaw 2.53 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg"
});

rebuilds.set('pickup/mod-grip/weaponmesh', {
  "note": "Waisted polymer casting with rounded knuckles, textured inset pads, ridged face, slotted cross-pin and flared heel.",
  "reference": "game-c9df58c309",
  "file": "cairnFittings.js",
  "camera": "Armory carbine-line standard with mod-grip yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4.",
  "comparison": "Kestrel-Line-Cairn-Armory.jpg"
});

rebuilds.set('street-elevation/freight/parts/portbuildings', {
  "note": "Steel parts racks sit under rows of workshop glazing on either side of a sheltered entrance.",
  "reference": "game-c9df58c309",
  "file": "quayParts.js",
  "camera": "freight, day 201 clear at 13:00. 1× outside 235.5 29.87 and inside 239.5 26.5. Wall x 238.5 y 29.425 height 2.5015 distance 23.6891 tilt 0.136 azimuth -0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Quay-Fronts.jpg"
});

rebuilds.set('roof/freight-2/roofs', {
  "note": "Two extractors share a raised duct across the broad work roof beside a narrow ridge walk.",
  "reference": "game-c9df58c309",
  "file": "quayParts.js",
  "camera": "freight, day 201 clear at 13:00. 1× outside 235.5 29.87 and inside 239.5 26.5. Roof x 238.5 y 21.5 height 6.6328 distance 39.4735 tilt 0.624 azimuth -0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Quay-Fronts.jpg"
});

rebuilds.set('street-elevation/freight/pilot/portbuildings', {
  "note": "Twin spoked medallions flank the pilot station board above the chart room windows.",
  "reference": "game-c9df58c309",
  "file": "quayPilot.js",
  "camera": "freight, day 201 clear at 13:00. 1× outside 171.5 46.87 and inside 168.5 43.5. Wall x 168 y 46.425 height 2.1737 distance 13.7313 tilt 0.136 azimuth 0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Quay-Fronts.jpg"
});

rebuilds.set('roof/freight-8/roofs', {
  "note": "An octagonal lookout and railed gallery occupy one side of the flat roof beside the navigation mast.",
  "reference": "game-c9df58c309",
  "file": "quayPilot.js",
  "camera": "freight, day 201 clear at 13:00. 1× outside 171.5 46.87 and inside 168.5 43.5. Roof x 168 y 39 height 6.09025 distance 36.89834 tilt 0.624 azimuth 0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Quay-Fronts.jpg"
});

rebuilds.set('street-elevation/freight/sorting/portbuildings', {
  "note": "Paired shuttered loading chutes fill the outer bays of the parcel hall.",
  "reference": "game-c9df58c309",
  "file": "quaySorting.js",
  "camera": "freight, day 201 clear at 13:00. 1× outside 62.5 51.87 and inside 66.5 48.5. Wall x 65.5 y 51.425 height 2.231 distance 15.0009 tilt 0.136 azimuth -0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Quay-Fronts.jpg"
});

rebuilds.set('roof/freight-11/roofs', {
  "note": "Four roof slopes fall toward the square daylight lantern.",
  "reference": "game-c9df58c309",
  "file": "quaySorting.js",
  "camera": "freight, day 201 clear at 13:00. 1× outside 62.5 51.87 and inside 66.5 48.5. Roof x 65.5 y 44.5 height 5.14893 distance 33.25555 tilt 0.624 azimuth -0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Quay-Fronts.jpg"
});

rebuilds.set('street-elevation/freight/switchman/portbuildings', {
  "note": "A railed exterior walkway sits below the upper ribbon of signal box windows.",
  "reference": "game-c9df58c309",
  "file": "quaySignal.js",
  "camera": "freight, day 201 clear at 13:00. 1× outside 136.5 105.87 and inside 133.5 102.5. Wall x 133 y 105.425 height 3.0358 distance 16.3637 tilt 0.136 azimuth 0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Quay-Fronts.jpg"
});

rebuilds.set('roof/freight-17/roofs', {
  "note": "A striped semaphore and lines of insulators stand above the hipped roof.",
  "reference": "game-c9df58c309",
  "file": "quaySignal.js",
  "camera": "freight, day 201 clear at 13:00. 1× outside 136.5 105.87 and inside 133.5 102.5. Roof x 133 y 100 height 7.87215 distance 39.54487 tilt 0.624 azimuth 0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Quay-Fronts.jpg"
});

rebuilds.set('street-elevation/freight/tackle/portbuildings', {
  "note": "An anchor and coils of rope fill the display bays beneath the striped awning.",
  "reference": "game-c9df58c309",
  "file": "quayChandlery.js",
  "camera": "freight, day 201 clear at 13:00. 1× outside 164.5 62.87 and inside 168.5 59.5. Wall x 167.5 y 62.425 height 1.954 distance 13.0329 tilt 0.136 azimuth -0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Quay-Fronts.jpg"
});

rebuilds.set('roof/freight-13/roofs', {
  "note": "Paired skylights sit on the longer pitch below the offset ridge above the chandlery.",
  "reference": "game-c9df58c309",
  "file": "quayChandlery.js",
  "camera": "freight, day 201 clear at 13:00. 1× outside 164.5 62.87 and inside 168.5 59.5. Roof x 167.5 y 56.5 height 5.15678 distance 33.43441 tilt 0.624 azimuth -0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Quay-Fronts.jpg"
});

rebuilds.set('street-elevation/freight/union/portbuildings', {
  "note": "A menu board and place settings mark the shutters on both sides of the entrance.",
  "reference": "game-c9df58c309",
  "file": "quayCanteen.js",
  "camera": "freight, day 201 clear at 13:00. 1× outside 162.5 122.87 and inside 159.5 119.5. Wall x 159 y 122.425 height 2.2205 distance 24.7328 tilt 0.136 azimuth 0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Quay-Fronts.jpg"
});

rebuilds.set('roof/freight-22/roofs', {
  "note": "Three folded roof sections rise toward the line of kitchen exhausts.",
  "reference": "game-c9df58c309",
  "file": "quayCanteen.js",
  "camera": "freight, day 201 clear at 13:00. 1× outside 162.5 122.87 and inside 159.5 119.5. Roof x 159 y 115.5 height 5.37862 distance 42.28233 tilt 0.624 azimuth 0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Quay-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/bakehouse/architecture', {
  "note": "Glazed bread cases line the solid piers under the bakery canopy.",
  "reference": "game-c9df58c309 plus Quay",
  "file": "millKitchen.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 156.5 59.87 and inside 160.5 56.5. Wall x 159.5 y 59.425 height 4.95891 distance 21.7094 tilt 0.136 azimuth -0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Bakehouse-Fronts.jpg"
});

rebuilds.set('roof/mill-8/roofs', {
  "note": "Oven flues cluster near the ridge of a hipped clay roof.",
  "reference": "game-c9df58c309 plus Quay",
  "file": "millKitchen.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 156.5 59.87 and inside 160.5 56.5. Roof x 159.5 y 51.5 height 8.2302 distance 44.0005 tilt 0.624 azimuth -0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Bakehouse-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/boiler/architecture', {
  "note": "Exposed valve wheels sit between the glazed bays of the steam house.",
  "reference": "game-c9df58c309 plus Quay",
  "file": "millSteam.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 22.5 49.87 and inside 19.5 46.5. Wall x 19 y 49.425 height 5.36036 distance 22.6793 tilt 0.136 azimuth 0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Bakehouse-Fronts.jpg"
});

rebuilds.set('roof/mill-6/roofs', {
  "note": "The west boiler stack sits clear of the raised ridge vents and copper outlets.",
  "reference": "game-c9df58c309 plus Quay",
  "file": "millSteam.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 22.5 49.87 and inside 19.5 46.5. Roof x 19 y 42.5 height 8.0879 distance 47.0996 tilt 0.624 azimuth 0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Bakehouse-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/chapel/architecture', {
  "note": "Stone tracery on the south gable sits above tall lancet windows.",
  "reference": "game-c9df58c309 plus Quay",
  "file": "millChapel.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 144.5 28.87 and inside 148.5 25.5. Wall x 148 y 28.425 height 4.0675 distance 16.5567 tilt 0.136 azimuth -0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Bakehouse-Fronts.jpg"
});

rebuilds.set('roof/mill-1/roofs', {
  "note": "An open bell cage rises over the chapel nave.",
  "reference": "game-c9df58c309 plus Quay",
  "file": "millChapel.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 144.5 28.87 and inside 148.5 25.5. Roof x 148 y 19 height 9.2044 distance 54.3101 tilt 0.624 azimuth -0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Bakehouse-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/clinic/architecture', {
  "note": "A covered drop-off fronts the ward glazing that wraps around the corners.",
  "reference": "game-c9df58c309 plus Quay",
  "file": "millRelief.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 124.5 53.87 and inside 122.5 50.5. Wall x 121.5 y 53.425 height 5.66176 distance 23.7402 tilt 0.136 azimuth 0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Bakehouse-Fronts.jpg"
});

rebuilds.set('roof/mill-7/roofs', {
  "note": "A steel water tank occupies the service side of the relief station.",
  "reference": "game-c9df58c309 plus Quay",
  "file": "millRelief.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 124.5 53.87 and inside 122.5 50.5. Roof x 121.5 y 45 height 7.7058 distance 45.1269 tilt 0.624 azimuth 0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Bakehouse-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/cottages/architecture', {
  "note": "The paired cottages share a covered passage through the original opening.",
  "reference": "game-c9df58c309 plus Quay",
  "file": "millCottages.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 165.5 27.87 and inside 169.5 24.5. Wall x 169 y 27.425 height 3.01951 distance 13.9079 tilt 0.136 azimuth -0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Bakehouse-Fronts.jpg"
});

rebuilds.set('roof/mill-5/roofs', {
  "note": "Dormers face both ways across the central party stack with four chimney pots.",
  "reference": "game-c9df58c309 plus Quay",
  "file": "millCottages.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 165.5 27.87 and inside 169.5 24.5. Roof x 169 y 20.5 height 5.5947 distance 36.439 tilt 0.624 azimuth -0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Bakehouse-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/depot/architecture', {
  "note": "Baled fabric waits at the warehouse pickup hatches beside the working door.",
  "reference": "game-c9df58c309 plus Quay",
  "file": "millRags.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 22.5 29.87 and inside 20.5 26.5. Wall x 19.5 y 29.425 height 6.05029 distance 25.9498 tilt 0.136 azimuth 0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Bakehouse-Fronts.jpg"
});

rebuilds.set('roof/mill-2/roofs', {
  "note": "Glazed sawtooth ridges face north to light the grading tables.",
  "reference": "game-c9df58c309 plus Quay",
  "file": "millRags.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 22.5 29.87 and inside 20.5 26.5. Roof x 19.5 y 20.5 height 4.903 distance 46.1791 tilt 0.624 azimuth 0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Bakehouse-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/dispatch/architecture', {
  "note": "A speaking grille, payment tray and clock face the river from the toll office.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse",
  "file": "millToll.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 54.5 108.87 and inside 59.5 95.5. Wall x 59 y 108.425 height 4.37861 distance 18.3816 tilt 0.136 azimuth -0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Dispatch-Fronts.jpg"
});

rebuilds.set('roof/mill-13/roofs', {
  "note": "A peaked copper cap shelters the raised roof lantern.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse",
  "file": "millToll.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 54.5 108.87 and inside 59.5 95.5. Roof x 59 y 100.5 height 6.9543 distance 45.013 tilt 0.624 azimuth -0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Dispatch-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/laundry/architecture', {
  "note": "Circular laundry drums and a covered entry distinguish the public washhouse.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse",
  "file": "millWash.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 160.5 98.87 and inside 157.5 95.5. Wall x 157 y 98.425 height 5.96225 distance 24.7979 tilt 0.136 azimuth 0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Dispatch-Fronts.jpg"
});

rebuilds.set('roof/mill-12/roofs', {
  "note": "Two barrel vaults carry strips of glazing and short steam flues.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse",
  "file": "millWash.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 160.5 98.87 and inside 157.5 95.5. Roof x 157 y 91 height 5.2718 distance 42.2114 tilt 0.624 azimuth 0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Dispatch-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/lodge/architecture', {
  "note": "A timber drying porch spans the front of the guest house.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse",
  "file": "millPilgrim.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 119.5 26.87 and inside 123.5 23.5. Wall x 122.5 y 26.425 height 5.02837 distance 21.5107 tilt 0.136 azimuth -0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Dispatch-Fronts.jpg"
});

rebuilds.set('roof/mill-4/roofs', {
  "note": "Twin cross gables expose the attic trusses over deep windows.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse",
  "file": "millPilgrim.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 119.5 26.87 and inside 123.5 23.5. Roof x 122.5 y 19 height 5.8048 distance 42.0664 tilt 0.624 azimuth -0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Dispatch-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/mail/architecture', {
  "note": "Letter banks frame a covered dispatch hatch at the ferry post.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse",
  "file": "millFerry.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 155.5 124.87 and inside 152.5 121.5. Wall x 152 y 124.425 height 5.29585 distance 22.4522 tilt 0.136 azimuth 0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Dispatch-Fronts.jpg"
});

rebuilds.set('roof/mill-15/roofs', {
  "note": "A telegraph connection sits beside the raised sorting room.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse",
  "file": "millFerry.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 155.5 124.87 and inside 152.5 121.5. Roof x 152 y 117 height 5.1355 distance 40.8245 tilt 0.624 azimuth 0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Dispatch-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/mill/architecture', {
  "note": "Brick pilasters follow the openings through the paper mill's successive floors.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse",
  "file": "millPaper.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 53.5 41.87 and inside 57.5 38.5. Wall x 57 y 41.425 height 9.60684 distance 38.0697 tilt 0.136 azimuth -0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Dispatch-Fronts.jpg"
});

rebuilds.set('roof/mill-3/roofs', {
  "note": "The process stack rises off the northwest side of the machine hall ridge.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse",
  "file": "millPaper.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 53.5 41.87 and inside 57.5 38.5. Roof x 57 y 26.5 height 16.3615 distance 81.8814 tilt 0.624 azimuth -0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Dispatch-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/payroll/architecture', {
  "note": "Barred pay windows and ledgers fit between the wage office openings.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse",
  "file": "millWages.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 49.5 58.87 and inside 47.5 55.5. Wall x 46.5 y 58.425 height 4.4762 distance 19.5671 tilt 0.136 azimuth 0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Dispatch-Fronts.jpg"
});

rebuilds.set('roof/mill-9/roofs', {
  "note": "A raised cupola marks the wage office roof.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse",
  "file": "millWages.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 49.5 58.87 and inside 47.5 55.5. Roof x 46.5 y 52 height 7.7608 distance 37.3182 tilt 0.624 azimuth 0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Dispatch-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/pumps/architecture', {
  "note": "An exposed valve manifold routes pipes past the glazed corners.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse, Dispatch",
  "file": "millPumps.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 120.5 99.87 and inside 124.5 96.5. Wall x 123.5 y 99.425 height 4.97822 distance 21.3342 tilt 0.136 azimuth -0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Assay-Fronts.jpg"
});

rebuilds.set('roof/mill-11/roofs', {
  "note": "Two pressure tanks stand over the lift shafts of the pump exchange.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse, Dispatch",
  "file": "millPumps.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 120.5 99.87 and inside 124.5 96.5. Roof x 123.5 y 91 height 6.1883 distance 46.0201 tilt 0.624 azimuth -0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Assay-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/shed/architecture', {
  "note": "Buoys hang from repair frames carrying hand-strung sections of fishing net.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse, Dispatch",
  "file": "millMender.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 27.5 111.87 and inside 24.5 108.5. Wall x 24 y 111.425 height 6.54536 distance 26.8504 tilt 0.136 azimuth 0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Assay-Fronts.jpg"
});

rebuilds.set('roof/mill-14/roofs', {
  "note": "Rows of drying rails cover the sheltered rear portion of the net shed.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse, Dispatch",
  "file": "millMender.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 27.5 111.87 and inside 24.5 108.5. Roof x 24 y 103.5 height 4.2195 distance 41.9527 tilt 0.624 azimuth 0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Assay-Fronts.jpg"
});

rebuilds.set('street-elevation/mill/sorting/architecture', {
  "note": "Racks of washed pulp sheets hang within slatted drying bays.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse, Dispatch",
  "file": "millDrying.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 16.5 71.87 and inside 20.5 68.5. Wall x 20 y 71.425 height 4.76924 distance 20.5986 tilt 0.136 azimuth -0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Assay-Fronts.jpg"
});

rebuilds.set('roof/mill-10/roofs', {
  "note": "Louvered monitors ventilate the long ridge of the drying loft.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse, Dispatch",
  "file": "millDrying.js",
  "camera": "mill, day 201 clear at 13:00. 1× outside 16.5 71.87 and inside 20.5 68.5. Roof x 20 y 64.5 height 6.4449 distance 41.7581 tilt 0.624 azimuth -0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Assay-Fronts.jpg"
});

rebuilds.set('street-elevation/quarry/assay/architecture', {
  "note": "Core sample trays occupy both solid bays below the archive.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse, Dispatch",
  "file": "quarryAssay.js",
  "camera": "quarry, day 201 clear at 13:00. 1× outside 38.5 32.87 and inside 42.5 29.5. Wall x 41.5 y 32.425 height 5.67728 distance 23.7948 tilt 0.136 azimuth -0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Assay-Fronts.jpg"
});

rebuilds.set('roof/quarry-4/roofs', {
  "note": "The workroom roof has separate fume stacks and glazed roof lights.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse, Dispatch",
  "file": "quarryAssay.js",
  "camera": "quarry, day 201 clear at 13:00. 1× outside 38.5 32.87 and inside 42.5 29.5. Roof x 41.5 y 25 height 7.5907 distance 40.6457 tilt 0.624 azimuth -0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Assay-Fronts.jpg"
});

rebuilds.set('street-elevation/quarry/baths/architecture', {
  "note": "Raised boot storage and shower fittings flank the miners’ washroom.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse, Dispatch",
  "file": "quarryBaths.js",
  "camera": "quarry, day 201 clear at 13:00. 1× outside 184.5 73.87 and inside 182.5 70.5. Wall x 181.5 y 73.425 height 6.2584 distance 25.8403 tilt 0.136 azimuth 0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Assay-Fronts.jpg"
});

rebuilds.set('roof/quarry-8/roofs', {
  "note": "Steel saddles support hot water cylinders along the ridge, away from the locker room vents.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse, Dispatch",
  "file": "quarryBaths.js",
  "camera": "quarry, day 201 clear at 13:00. 1× outside 184.5 73.87 and inside 182.5 70.5. Roof x 181.5 y 66 height 5.541 distance 42.2005 tilt 0.624 azimuth 0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Assay-Fronts.jpg"
});

rebuilds.set('street-elevation/quarry/canteen/architecture', {
  "note": "A serving hatch and cup display mark the dining room.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse, Dispatch",
  "file": "quarryCanteen.js",
  "camera": "quarry, day 201 clear at 13:00. 1× outside 49.5 134.87 and inside 53.5 131.5. Wall x 53 y 134.425 height 5.98223 distance 24.8682 tilt 0.136 azimuth -0.037. Winter roof day 18.",
  "comparison": "Kestrel-Line-Assay-Fronts.jpg"
});

rebuilds.set('roof/quarry-12/roofs', {
  "note": "The roof falls toward a central gutter with extractors at the rear kitchen.",
  "reference": "game-c9df58c309 plus Quay, Bakehouse, Dispatch",
  "file": "quarryCanteen.js",
  "camera": "quarry, day 201 clear at 13:00. 1× outside 49.5 134.87 and inside 53.5 131.5. Roof x 53 y 126.5 height 4.8416 distance 41.3238 tilt 0.624 azimuth -0.336. Winter roof day 18.",
  "comparison": "Kestrel-Line-Assay-Fronts.jpg"
});

rebuilds.set('pickup/reserve-pistol-zarya/weaponmesh', {
  "note": "Cold blue stepped sleeve with a deep witness channel, multiple embossed ribs and a lacquer-red bumper over the Zarya extension.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory pistol-zarya reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg"
});

rebuilds.set('pickup/mag-smg-wasp/weaponmesh', {
  "note": "Raked Wasp issue box with visibly separate feed edges, longitudinal folds, round witness ports and a gold keeper over a rubber toe.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory smg-wasp standard yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg"
});

rebuilds.set('pickup/mod-wedge/weaponmesh', {
  "note": "Open angular Wedge grip with a slotted steel shoe, twin countersunk bolts, a bronze frame and a skid-resistant ribbed lower edge.",
  "reference": "game-2408aba2f1",
  "file": "waspArmory.js",
  "camera": "Armory carbine-line standard with mod-wedge yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg"
});

rebuilds.set('pickup/reserve-rifle-anvil/weaponmesh', {
  "note": "Anvil field box with folded canvas cheeks, webbing bands, hardware loops, a buckled lid pocket and a woven identification label.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory rifle-anvil reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg"
});

rebuilds.set('pickup/smg-wasp/weaponmesh', {
  "note": "Wasp Nine with a hinged folding heel, two open rails, a textured grip, a stamped upper shell, open bridge, vented honey-gold shroud and fitted support wrist.",
  "reference": "game-2408aba2f1",
  "file": "waspArmory.js",
  "camera": "Armory smg-wasp standard with fit-sulfur-laser, mod-reflex, mod-wedge, mod-cheek, mod-reed yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg"
});

rebuilds.set('pickup/fit-sulfur-laser/weaponmesh', {
  "note": "Sulfur pointer with asymmetric cell housing, stepped steel collar, raised pressure pad, yellow control and a recessed amber glass emitter.",
  "reference": "game-2408aba2f1",
  "file": "waspArmory.js",
  "camera": "Armory carbine-line standard with fit-sulfur-laser yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg"
});

rebuilds.set('pickup/mod-cheek/weaponmesh', {
  "note": "Summit stock with a stitched saddle, floating cushion, two support posts, dark truss, fluted butt pad and scalloped length sleeve.",
  "reference": "game-2408aba2f1",
  "file": "waspArmory.js",
  "camera": "Armory carbine-summit standard with mod-cheek yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg"
});

rebuilds.set('pickup/reserve-pistol-crane/weaponmesh', {
  "note": "Crane nickel shell with paired offset apertures, a bronze ribbed extension and a rubber-capped base skirt.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory pistol-crane reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg"
});

rebuilds.set('pickup/reserve-smg-shrew/weaponmesh', {
  "note": "Shrew drum with a lobed four-panel winding cover, layered slate skins, four recessed fasteners and a bright crossbar.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory smg-shrew reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg"
});

rebuilds.set('pickup/reserve-carbine-talus/weaponmesh', {
  "note": "Talus drum with five circular depressions around a slotted key, segmented radial ribs and a sand enamel rim.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory carbine-talus reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg"
});

rebuilds.set('pickup/reserve-rifle-spire/weaponmesh', {
  "note": "Spire narrow magazine with a contrasting steel throat, four pressed flutes, central perforated strip and brass tab on the retaining collar.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory rifle-spire reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg"
});

rebuilds.set('pickup/reserve-carbine-summit/weaponmesh', {
  "note": "Summit olive drum with a three-spoke pressure face, twelve rolled index lugs, metal centre boss and twin brass locking ears.",
  "reference": "game-2408aba2f1",
  "file": "waspMagazines.js",
  "camera": "Armory carbine-summit reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4.",
  "comparison": "Kestrel-Line-Wasp-Armory.jpg"
});

rebuilds.set('pickup/reserve-pistol-fjord/weaponmesh', {
  "note": "Fjord reserve with a folded steel tube, contrasting inner spine, five recessed ports, an orange crest and a two-tone bumper.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory pistol-fjord reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 1.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg"
});

rebuilds.set('pickup/reserve-rifle-hail/weaponmesh', {
  "note": "Hail field box with a marine-blue fabric wrap, recessed throat, folded lip, side pockets, clasp and woven equipment tag.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory rifle-hail reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 2.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg"
});

rebuilds.set('pickup/reserve-pistol-volna/weaponmesh', {
  "note": "Volna reserve with a bowed iron back, offset stamped ports and a walnut boot with a circular brass latch.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory pistol-volna reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 3.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg"
});

rebuilds.set('pickup/reserve-rifle-ash/weaponmesh', {
  "note": "Ash six-round reserve with a deep pressed silver cheek plate, three witness ports and a walnut and brass retaining band.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory rifle-ash reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 1 column 4.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg"
});

rebuilds.set('pickup/mod-finch/weaponmesh', {
  "note": "Finch palm rest with a sculpted green cup, fluted inset, rubber toe, contrasting lock bolts and a low rear skirt.",
  "reference": "game-2408aba2f1",
  "file": "finchArmory.js",
  "camera": "Armory smg-spur standard with mod-finch yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 1.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg"
});

rebuilds.set('pickup/reserve-carbine-basin/weaponmesh', {
  "note": "Basin drum with a six-web green winding plate, bright folded locking bar, dark nested rim and six sets of reinforcement ribs.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory carbine-basin reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 2.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg"
});

rebuilds.set('pickup/reserve-pistol-brno/weaponmesh', {
  "note": "Morava extension with staggered paired witness holes, a bright steel collar and a dark shoe with diagonal ribs.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory pistol-brno reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 3.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg"
});

rebuilds.set('pickup/rifle-breakwater/weaponmesh', {
  "note": "Breakwater with a marine-finish truss stock, dark cheek pad, cast bronze upper, open vent shroud, split rail and turned brass collars.",
  "reference": "game-2408aba2f1",
  "file": "finchArmory.js",
  "camera": "Armory rifle-breakwater standard with fit-sulfur-laser, mod-reflex, mod-wedge, fit-atlas-brace, mod-reed yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 2 column 4.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg"
});

rebuilds.set('pickup/reserve-pistol-jade/weaponmesh', {
  "note": "Jade reserve with a dark blue upper, recessed witness strip, fluted green wrap and brass retaining stud.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory pistol-jade reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 1.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg"
});

rebuilds.set('pickup/reserve-pistol-mk3/weaponmesh', {
  "note": "Vessel reserve with charcoal steel, a burnished spine, three-window brass heel insert and a russet extension.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory pistol-mk3 reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 2.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg"
});

rebuilds.set('pickup/fit-atlas-brace/weaponmesh', {
  "note": "Atlas brace with a floating cheek pad, alloy sleeve, slotted truss, ribbed heel and cushioned lower foot.",
  "reference": "game-2408aba2f1",
  "file": "finchArmory.js",
  "camera": "Armory rifle-breakwater standard with fit-atlas-brace yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 3.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg"
});

rebuilds.set('pickup/reserve-smg-spur/weaponmesh', {
  "note": "Spur drum with a blue-steel face, copper locking ring, crescent winding plates, warm rivets and a stepped hub.",
  "reference": "game-2408aba2f1",
  "file": "finchMagazines.js",
  "camera": "Armory smg-spur reserve yaw 0.38 pitch 0.32. Loose 0.48 0.21 and reverse -2.61 0.41. Resort clear day 201 at 13:00, focus 89.47 125.04, 1x and 0.215, row 3 column 4.",
  "comparison": "Kestrel-Line-Finch-Armory.jpg"
});
