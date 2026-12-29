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
