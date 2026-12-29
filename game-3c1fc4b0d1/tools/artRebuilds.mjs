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
