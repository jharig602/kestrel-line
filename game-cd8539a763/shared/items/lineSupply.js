import { headsetText } from './headsets.js';
import { foundWear } from './foundWear.js';
import { SMART_GLASSES } from './smartGlasses.js';
// Permanent catalog IDs derive from the fixed English slugs below. Display
// labels may be localized independently. Keep slugs stable across saves.
export const supply=[];
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/-$/,'');
function add(prefix,name,type,price,kg,rarity,props={},key=slug(name)){
  supply.push({id:prefix+'-'+key,name,type,price,kg,rarity,lineSupply:true,...props});
}
const sites=
{"checkpoint": [["Courtyard Apartments","1.35.21"],["Dispensary","0.85.15"],["Motor Pool","0.21.107"],["Print Archive","3.27.50"],["Watch House","0.187.113"]],"freight": [["Diesel Shop","0.12.41"],["Dead Letter Office","0.51.65"],["Port Infirmary","0.146.25"],["Engine Control","1.207.56"],["Left Luggage","0.122.120"]],"mill": [["Mill Records","3.71.39"],["Paymaster’s Office","1.52.56"],["Recovery Ward","1.129.51"],["Pump Exchange","0.130.97"],["Sluice Control","4.111.57"]],"blackpine": [["Ranger Map Room","1.43.38"],["Trail Garage","0.214.50"],["Germination Lab","1.188.124"],["Crew Dormitory","1.208.103"],["Boat Cellar","2.95.97"]],"resort": [["North Loft","1.171.27"],["Ski Patrol","0.26.129"],["Wine Cellar","2.78.29"],["Boiler Room","2.110.38"],["Rental Shop","0.162.81"]],"quarry": [["Core Archive","1.49.30"],["Screen Controls","2.133.30"],["Dust Clinic","0.30.103"],["Haul Garage","0.192.129"],["Powder Vault","0.185.110"]],"relay": [["Monitoring Room","2.118.63"],["Tape Library","0.64.77"],["Weather Lab","0.35.74"],["Snowcat Shed","0.203.129"],["Command Bunker","4.90.63"]],"tunnels": [["Barracks","0.37.28"],["Hoist Controls","1.68.121"],["Repair Bay","0.191.112"],["Filter Vault","0.130.75"],["Rotor Gallery","1.158.60"]],"garrison": [["Kit Loft","1.75.22"],["Field Hospital","0.111.22"],["Transit Depot","0.52.79"],["Mast Room","2.91.46"],["Muster Vault","3.129.79"]],"tram": [["Lost Property","0.4.24"],["Power Room","0.95.24"],["Drivers’ Lockers","0.61.70"],["Archive","1.105.70"],["Lamp Store","2.19.57"]],"mall":[["Department Store","0.36.33"],["Ice Plant","2.76.75"],["Toy Workshop","1.36.83"],["Security Office","1.148.83"],["Bank","1.120.95"]]};
const districts=['Kestrel Crossing','Freight Yard','Millrace','Blackpine Timberlands','Kestrelhorn Hotel','Redwater Quarry','Summit Relay','Tunnel Complex','Hawksgate','Tram Depot','Lantern Arcades'];
const stock=['house medical motor electronics military','motor value medical electronics house','electronics value medical tool military','military motor medical house value','house medical value tool electronics','value electronics medical motor military','electronics value medical motor military','military electronics motor medical tool','house medical motor electronics military','house electronics military value tool','house tool electronics military value'];
for(const [i,[map,list]] of Object.entries(sites).entries())list.forEach(([room,anchor],j)=>{
  const access=[3,4].includes(j)?'Pass':'Key',uses=[12,8,8,5,4][j];
  add('pass',room+' '+access,'key',[7900,12900,15500,19900,27600][j],.04,[1,2,2,2,3][j],
    {map,anchor,room,uses,stock:stock[i].split(' ')[j],desc:districts[i]+' · '+room+' · Opens the reserve locker. '+uses+' releases.'},map+'-'+slug(room.replace('’','')));
});

// Each shipment favors the corresponding district work sites.
const lots={
electronics:[
'Graphics Board|Socket Processor|Archive Drive|Mesh Router|Pocket Camera|Survey Tablet|Memory Pair|Panel Display|Copper Heat Sink|Tape Transport|Relay Crystal|Battery Bank|Microphone Capsule|Portable Printer|Radio Scanner|Control Joystick|Glass Diode|Fiber Coupler|Stepper Driver|Film Projector',
'Halvard • communications, offices and control rooms'],
house:[
'Juniper Toothpaste|Hotel Shampoo|Laundry Powder|Enamel Pan|Milk Glass Bulb|Cedar Brush|Baking Scale|Darning Kit|Shoe Wax|Pocket Mirror|Stoneware Mug|Hand Crank Whisk|Scented Oil|Braided Mat|Check Tea Towel|Clothes Pegs|Thread Shears|Kitchen Timer|Stove Kettle|Porcelain Vase',
'Residential blocks, lodgings and kitchens'],
tool:[
'Thrust Bearing|Welding Hood|Hydraulic Pump|Air Compressor|Brass Gear Set|Locking Clamp|Cold Chisel|Bench Vise|Ratchet Handle|Spirit Level|Pipe Cutter|Spindle Chuck|Calibration Block|Chain Hoist|Sealant Tube|Rivet Box|Hacksaw Frame|Gate Hinge|Folding Rule|Grinding Wheel',
'Workshops, warehouses and maintenance bays'],
medical:[
'Banked Blood|Suture Scissors|Oxygen Bottle|Specimen Rack|Centrifuge Rotor|Sterile Drapes|Glass Pipettes|Portable Suction Unit|Pulse Reader|Cold Chain Bag|Rescue Blankets|Glass Syringe Set|Exam Light|Wound Staples|Radiograph Film|Dental Mirror|Fluid Warmer|Diagnostic Lens',
'Clinics, aid stations and laboratories'],
value:[
'Railway Chronometer|Smoked Pearl Brooch|Old Fare Coins|Cut Topaz|Gold Cufflinks|Platinum Band|Painted Miniature|Silver Tea Strainer|Porcelain Crane|Pearl Hairpin|Brass Opera Glasses|Amber Comb|Gilded Pen|Opal Earrings|Ivory Glass Cameo|Crystal Decanter',
'Hotel suites, archives and cash offices'],
military:[
'Encoded Receiver|Observation Lens|Patrol Map Folio|Armored Cable|Unit Cipher Wheel|Listening Dish|Recon Film|Weatherproof Log|Signal Reflector|Officer Compass|Field Switchboard|Marching Orders|Beacon Coil|Range Card Set|Optical Sensor|Parachute Silk',
'Barracks, patrol posts and secure offices'],
motor:[
'Ignition Plugs|Truck Alternator|Canister Oil Filter|Starter Battery|Clutch Disc|Fan Belt|Mirror Housing|Starter Motor|Pressure Gauge|Radiator Core|Brake Shoe|Axle Boot|Fuel Cap|Injector Rail|Tail Lamp',
'Garages, vehicle yards and engine rooms']
};
for(const [group,[names,loc]] of Object.entries(lots))names.split('|').forEach((name,i)=>{
  const big=/Projector|Compressor|Pump|Vise|Hoist|Bottle|Suction|Switchboard|Starter Battery|Radiator|Printer|Dish|Warmer/.test(name);
  const long=big||/Drive|Router|Tablet|Display|Pan|Scale|Shears|Kettle|Vase|Handle|Frame|Wheel|Rack|Blankets|Exam|Decanter|Folio|Compass|Silk|Alternator|Disc|Motor|Rail|Lamp/.test(name);
  const rarity=group==='value'?2+(i%4===0?1:0):big?2:(i+2)%5===0?2:i%2;
  const base=group==='value'?8500:group==='house'?440:group==='medical'?1680:1600;
  add('supply',name,'loot',Math.round((base*(1+.58*rarity)+(i*379)%1750)*(big?2:long?1.4:1)/10)*10,
    big?3.2:long?1.1:.08+.04*(i%7),rarity,{w:long?2:1,h:big?2:1,stock:group,exchange:({electronics:'l-wires',house:'l-soap',tool:'l-screws',motor:'l-pliers',medical:'med-bandage',value:'med-pouch',military:'l-clean'})[group],tag:group==='motor'?'tool':group,desc:loc+'. Trade or exchange at the Bivouac.'});
});
const treasures='First Crossing Die|Last Customs Seal|Ivory Glass Falcon|Courier Zero Badge|Brass Tide Clock|Captain’s Star Chart|Founders’ Press Plate|Flood Year Medal|Fireline Silver Axe|Blackpine Amber Cone|Midwinter Music Box|Gondola No. One|Redwater Star Ruby|Prospector’s Platinum Dial|Prototype Aurora Lens|Lost Station Reel|Surveyor’s Deep Compass|Tunnel Charter|Sealed Border Dossier|Postmaster’s Gold Punch';
treasures.split('|').forEach((name,i)=>{
 const origin=Object.keys(sites)[Math.max(0,Math.min(7,Math.floor((i-2)/2)))];
 add('relic',name,'loot',101000+7800*i,.16+.1*(i%5),4,{tag:'value',origin,w:i%3===1?2:1,desc:'Line Archive · '+districts[Object.keys(sites).indexOf(origin)]+' · Rare exhibition piece. Recover it or sell it.'});
});
// Hawksgate came later than the first list, whose order decides which map each piece belongs to.
add('relic','Hawksgate Toll Bell','loot',218000,.9,4,{tag:'value',origin:'garrison',w:1,desc:'Line Archive · Hawksgate · Rare exhibition piece. Recover it or sell it.'});
add('relic','Tram Seventeen Bell','loot',96000,.6,4,{tag:'value',origin:'tram',w:1,desc:'Line Archive · Tram Depot · Rare exhibition piece. Recover it or sell it.'});
add('relic','Lantern Matinée Token','loot',184000,.08,4,{tag:'value',origin:'mall',w:1,desc:'Line Archive · Lantern Arcades · A brass token stamped with the star of the Lantern Cinema.'},'lantern-matinee-token');
const wardrobe={
ears:['Whistle Earhooks|Yard Monitor|Hollow Reed Set|Survey Phones|Night Clerk Set|Horizon Muffs',[6,9,12,15,18,21]],
face:['Coal Scarf|Frost Wrap|Sluice Mask|Ash Filter|Drift Hood',[10,18,24,32,40]],
eyes:['Cut Glasses|Slate Shades|Fitter Goggles|Blast Visor',[18,27,38,48]],
night:['Lampwick Mono|Snowblind Twin|Starling Array',[18,29,40]],
hands:['Parcel Gloves|Cable Mitts|Mechanic Wraps|Courier Gloves',[4,6,8,10]],
feet:['Canvas Walkers|Felt Patrol Boots|Needle Soles',[7,12,17]]
};
for(const [kind,[names,values]] of Object.entries(wardrobe))names.split('|').forEach((name,i)=>{
 const slot=kind==='night'?'eyes':kind, effect=values[i];
 const [gain,half,grain,tubes]=kind==='night'?[[7,.42,.15,1],[11,.55,.08,2],[16,.87,.04,4]][i]:[];
 const label={ears:'clearer sound cues',face:'less heat loss',eyes:'less flash blindness',night:'low-light lift',hands:'faster searching',feet:'quieter steps'}[kind];
 add('wear',name,'wearable',kind==='night'?[68000,176000,430000][i]:4100+2100*(i+1)*(i+1),.11+.06*i+(slot==='feet'?.7:0),kind==='night'?Math.min(3,i+2):Math.min(3,i),{slot,kind,effect,tag:'military',w:slot==='feet'||kind==='night'?2:1,...(tubes?{gain,half,grain,tubes,white:tubes>2}:{}),desc:kind==='night'?
   ['Night vision for one eye, and a grainy one.','Night vision for both eyes. Clearer, and a little wider.','Four tubes, and white instead of green. Nearly as wide as you can see.'][i]+' It strengthens what light there is: a room without any stays dark. Long scopes cannot be used through it. Requires an open helmet.':
   kind==='ears'?headsetText('wear-'+slug(name)):effect+'% '+label+'.'});
});
for(const d of SMART_GLASSES) add('wear',d.name,'wearable',d.price,d.kg,d.rarity,{
  slot:'eyes',kind:'smart',smart:d.tier,effect:0,tag:'military',w:1,modeled:true,
  desc:['Compass strip and visible terrain range.','Compass, visible range, magazine rounds and squad/objective bearings.','Adds wind and visible searched-container marks.'][d.tier-1]+' No flash protection or night vision. Faint lens glow in low light.'
},d.id.slice(5));
const cases=[
 ['Magazine File',2,2,6,5,'magazine'],['Ordnance Drawer',2,2,5,4,'grenade'],['Optician Latchbox',2,2,6,6,'mod'],
 ['Archive Folio',2,1,5,4,'doc'],['Key Cabinet',2,2,8,6,'key keyring'],['Pantry Chest',3,2,7,6,'food'],
 ['Counting Safe',2,2,6,5,'money cash wallet'],['Relay Cabinet',3,2,7,6,'electronics'],['Fitters Locker',3,2,8,6,'tool'],
 ['Quartier Armoire',4,3,9,8,'helmet body wearable'],['Long Gun Cupboard',5,3,10,9,'weapon'],['Sealkeeper Vault',4,3,9,8,'value streamer doc key tags']
];
for(const [i,[name,w,h,x,y,types]] of cases.entries())add('box',name,'case',18000+Math.floor(i/3)*17000+x*y*900,1+w*h*.6,Math.floor(i/3),{w,h,grid:[x,y],takes:types.split(' '),desc:'Stash only · '+types.replaceAll(' ', ', ')+' · '+x+'×'+y});
const medicines=[
 ['Cinder Clot',1.2,2,'heavy-bleed light-bleed',5200],
 ['Stopline Gauze',.95,3,'light-bleed',3900],
 ['Harbor Clamp',1.9,6,'heavy-bleed',9300],
 ['Telescoping Brace',2.7,3,'fracture',7600],
 ['Rigging Splint',3.2,5,'fracture light-bleed',9800],
 ['Wayfarer Sutures',11,1,'blacked',6300,{keep:.52}],
 ['Canal Surgery Set',7,2,'blacked',19500,{keep:.64,w:2}],
 ['Spine Rescue Kit',8,6,'blacked fracture',48000,{keep:.76,w:2,h:2}],
 ['Emergency Plasma',2.8,0,'',6400,{pool:145,each:110}],
 ['Transit Trauma Pack',1.65,0,'heavy-bleed light-bleed',26700,{pool:380,each:115,w:2}],
 ['Relay Aid Chest',2.7,0,'heavy-bleed light-bleed fracture',54000,{pool:1080,each:145,w:2,h:2}],
 ['Bitterleaf Antibiotic',3,0,'light-bleed',3100,{pool:72,each:24}],
 ['Clinic Refill Kit',3.4,0,'light-bleed fracture',18000,{pool:510,each:75,h:2}],
 ['Lantern Pain Ampoule',.8,1,'',2600,{buff:'pain',dur:90}],
 ['Numbroot Tabs',2.2,6,'',8700,{buff:'pain',dur:155,thirst:5}],
 ['Bellrush Injector',.7,1,'',8900,{buff:'stim',dur:26,thirst:8}],
 ['Long Haul Serum',1.8,1,'',27300,{buff:'stim',dur:100,thirst:22}],
 ['Second Wind Vial',1.5,2,'',15900,{buff:'stim',dur:35,thirst:12}],
 ['Triage Responder',4.5,2,'',19400,{revive:.35,w:2}],
 ['Line Medic Console',5.5,7,'',57000,{revive:.55,w:2,h:2}]
];
for(const [name,time,uses,what,price,extra={}] of medicines){
 const fixes=what?what.split(' '):[], level=1+Number(price>5000)+Number(price>15000)+Number(price>30000);
 const detail=extra.revive?'Revive a teammate':extra.buff?(extra.buff==='stim'?'Endurance and recovery':'Pain relief')+' for '+extra.dur+'s'+(extra.thirst?' · Costs '+extra.thirst+' water':''):[extra.pool?'Restore health':'',...fixes].filter(Boolean).join(' · ');
 add('aid',name,'med',price,(extra.w||1)*(extra.h||1)*.29,level-1,{time,...(uses?{uses}:{}),...(extra.buff||extra.revive?{}:{fixes,wide:true,level}),...extra,desc:detail+' · '+time+' s'});
}
const fittings={
 optic:'Busker Ring|Ledger Dot|Parade Reflex|Pinpoint Glass|Spindle Prism|Slope Magnifier|Sidetrack Canted Sight|Twin Gate Scope|Vantage Variable|Timberline Variable|Skylight Surveyor|Lookout Long Glass',
 muzzle:'Stove Can|Pinecone Hush|Spool Suppressor|Vesper Tube|Night Ferry Can|Crown Brake|Foundry Barrel Kit|Wye Compensator|Highline Barrel Kit|Barrel Shroud',
 grip:'Pivot Grip|Skiff Palm Rest|Forge Handguard|Canter Rail|Sidecar Handstop|Herringbone Wrap|Crossbar Grip|Static Bipod|Longbridge Bipod',
 stock:'Pylon Stock|Cabin Pad|Tailboard Stock|Contour Rest|Tackle Fold|Reed Adjustable|Railway Adjustable|Shoulder Yoke|Atlas Brace',
 laser:'Fuchsia Line|Bluebell Pointer|Signal Red Dot|Meadow Beam|Sulfur Laser',
 light:'Barge Lamp|Porthole Flood|Carriage Torch|Narrow Cut Light|Whitecap Beam'
};
for(const [slot,names] of Object.entries(fittings))names.split('|').forEach((name,i)=>{
 const tier=Math.min(3,Math.floor(i*4/names.split('|').length)), n=i%5;
 const props={
  optic:{ads:.86-.025*i,zoom:1.06+.071*i,moving:.94+.024*i,...(name.includes('Variable')?{variable:true}:{})},
  muzzle:i<5?{loud:.65-i*.085,flare:.4-i*.06,moving:1+i*.027}:{recoil:.88-.042*n,loud:1.01+n*.05},
  grip:i>=7?{recoil:i===7?.63:.59,ads:.97,moving:1.25+.12*(i-7)}:{moving:.75+i*.042,hip:.81+.022*i,recoil:.96-i*.035},
  stock:{moving:.77+.044*i,recoil:1.04-.046*i,hip:1+.009*i},
  laser:{dot:['#ff68cc','#63bfff','#ff4545','#83f994','#ffdb35'][i],hip:.75-.055*i,moving:.85+i*.062},
  light:{beam:[.68+.072*i,5.6+2*i],moving:1+.014*i}
 }[slot];
 add('fit',name,'mod',5200+4200*tier+470*i+(slot==='optic'?3500:0),.08+.03*i+(['grip','stock'].includes(slot)?.17:0),tier,{slot,modeled:true,variant:i,...props,w:i>6||slot==='stock'?2:1,desc:slot+' · '+Object.entries(props).filter(([,v])=>typeof v==='number').map(([k,v])=>k+' ×'+v.toFixed(2)).join(' · ')});
});
// Infrared: nobody sees either of these without night vision on, and that includes you.
add('fit','Nocturne IR Laser','mod',34500,.13,2,{slot:'laser',modeled:true,variant:3,ir:true,dot:'#dfffe6',hip:.5,moving:.8,desc:'An aiming laser that only shows through night vision, to you and to anybody else. Without it on your eyes it does nothing.'});
add('fit','Umbral IR Lamp','mod',27500,.2,2,{slot:'light',modeled:true,variant:2,ir:true,beam:[.86,13],desc:'A lamp for night vision. It lights a dark room for whoever wears it and for nobody else.'});
const throws=[
 ['pebble','Pebble Frag','frag',1.25,3.6,3800,'#ffba53'],
 ['scree','Scree Frag','frag',2.4,5.8,7200,'#ff8048'],
 ['ruby','Ruby Smoke','smoke',1.3,3.5,3100,'#e44859'],
 ['sapphire','Sapphire Smoke','smoke',1.6,3.5,3200,'#5994ff'],
 ['ochre','Ochre Smoke','smoke',1,3.5,3700,'#f5b143'],
 ['arc','Arc Flash','flash',1.05,6,4300,'#d6f8ff'],
 ['kiln','Kiln Incendiary','fire',2,3.4,7400,'#ff6927'],
 ['chatter','Chatter Decoy','decoy',1.4,11,3900,'#d7a5ff'],
 ['whistler','Whistler Trip Alarm','alarm',1.7,4,5900,'#7bffd5'],
 ['lark','Lark Rescue Flare','flare',1.2,9,4200,'#ff5880']
];
for(const [kind,name,effect,fuse,radius,price,colour] of throws){
 const life=({smoke:12,alarm:45,fire:5,decoy:8,flare:18})[effect]||.8;
 add('g',name,'grenade',price,.32,price>5000?2:1,{tag:'military',throwable:{kind,effect,fuse,radius,life,colour,name},desc:'Throw · '+effect+' · '+fuse+'s fuse · '+radius+' m'+(life>1?' · '+life+'s':'')},kind);
}
for(const [name,model,speed,battery] of [['Skylark Recon Drone','moth',7.5,68],['Bore Survey Rover','badger',3,240]])
 add('scout',name,'drone',12400,.78,2,{modeled:true,model,speed,battery,strike:false,w:2,tag:'military',desc:'Remote scout · '+battery+' seconds a raid. Land it and pick it up again.'});
for(const [key,name,price,desc] of [
 ['glass','Overlook Binoculars',8800,'Longer look ahead while aiming for 90 seconds'],
 ['range','Survey Pocket Meter',7200,'Read distance to the nearest wall ahead for 90 seconds'],
 ['sensor','Tripod Motion Sensor',12500,'Audible alert when movement crosses a nearby perimeter'],
 ['camera','Sill Camera',15200,'Place a stationary camera and monitor the view'],
 ['wedge','Iron Door Wedge',2300,'Hold a closed door for 35 seconds'],
 ['breach','Porter Breach Bar',5100,'Force a wedged door open with a loud report'],
 ['marker','Wayfinder Beacon',4300,'Signal your position with a long bright marker'],
 ['screen','Escape Smoke Pot',3300,'Drop a smoke screen at your feet']
])add('tool',name,'utility',price,.48,price>9000?2:1,{tag:'military',action:key,...(key==='camera'?{model:'fixed',speed:0,battery:150}:{}),desc:desc+(key==='camera'?'. 150 seconds a raid. Take it down and use it again.':'. Single use.')},key);
const reserves=new Map(supply.filter(d=>d.anchor).map(d=>[d.map+'/'+d.anchor,d]));
export const reserveAt=(mapId,c)=>reserves.get(mapId+'/'+c.id);
export const wearSlots=['ears','face','eyes','hands','feet'];
export const lineById=Object.fromEntries(supply.map(d=>[d.id,d]));
export const isWear=d=>wearSlots.includes(d?.slot);
export function wearEffect(equip,slot,kind=slot){
  const id=equip?.[slot]?.id, f=foundWear[id], d=f?{kind:f[1],effect:f[2]}:lineById[id];
  return d?.kind===kind?d.effect/100:0;
}

/** Appearance only. Do not serialize UIDs, condition or contents. */
export const visibleWear=e=>wearSlots.map(slot=>e?.[slot]?.id||null);
