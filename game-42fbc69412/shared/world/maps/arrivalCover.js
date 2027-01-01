// West, north, width, depth, ballistic material, model, radio callout.
// Starts retain their array indices and 5x5 clearings. Keep the short sides
// open for flanking, especially the two passages either side of South Line.
const arrivals={
 checkpoint:[
  [22,5,1,4,'s','pipe','Drain Pipes'],
  [19,130,2,5,'s','medic','South Field Ambulance'],
  [225,27,2,5,'s','tram','Rail Approach Tram'],
  [208,130,2,5,'s','tow','Impound Recovery'],
  [91,82,1,4,'s','pipe','West Bank Pipes'],
  [122,130,2,4,'s','tail','Recovery Tailfin']],
 freight:[
  [8,19,1,3,'#','weight','Quay Counterweight'],
  [15,138,2,4,'s','skip','Foundry Skip'],
  [243,144,2,5,'s','hood','Engine Cradle'],
  [247,56,2,4,'s','jig','Hull Repair Jig'],
  [64,105,2,5,'s','carrier','Foundry Wheel Carrier'],
  [100,27,1,3,'s','winch','Net Loft Winch']],
 mill:[
  [9,6,2,3,'w','logs','Kiln Woodpile'],
  [9,128,2,5,'s','dinghy','Rescue Dinghy'],
  [170,129,2,4,'s','drum','Ferry Chain Drum'],
  [169,6,1,4,'w','logs','Cottage Woodpile'],
  [101,44,1,1,'s','gauge','Quay Gauge'],
  [123,120,2,5,'w','logs','Ferry Road Cart']],
 garrison:[
  [13,10,2,5,'s','van','Chain Survey Van'],[183,10,2,5,'b','blocks','Border Cairns'],
  [183,122,2,5,'s','trailer','Boiler Trailer'],[13,122,2,5,'w','logs','Tally Woodpile'],
  [57,13,5,2,'s','medic','Surgeon’s Wagon'],[137,123,5,2,'b','garden','Levy Garden']],
 blackpine:[
  [14,10,2,4,'R','granite','Ranger Ledge'],
  [206,10,2,3,'w','logs','Ridge Woodpile'],
  [208,144,2,4,'s','hopper','Seed Hopper'],
  [18,132,2,5,'s','trailer','Survey Trailer'],
  [122,50,2,4,'R','roots','Windthrow Roots'],
  [163,88,2,4,'s','skidder','Skidder Bay']],
 resort:[
  [10,8,1,6,'R','pulley','Lift Return'],
  [180,6,2,3,'b','bell','Bell Arch'],
  [180,130,2,5,'s','shuttle','Ski Shuttle'],
  [41,131,2,4,'s','aid','Rescue Sled'],
  [16,74,2,3,'s','kiosk','Rink Kiosk'],
  [117,102,2,3,'R','statue','Founder’s Plinth']],
 quarry:[
  [15,11,2,3,'s','reel','Armored Cable Reel'],
  [188,9,2,5,'R','berm','Blast Store Berm'],
  [15,141,2,4,'R','granite','Split Boulders'],
  [166,138,2,4,'s','rig','Bore Engine'],
  [50,68,2,3,'s','bucket','Mule Run Bucket'],
  [147,87,2,5,'s','axle','Hauler Axle']],
 relay:[
  [15,10,2,3,'#','anchor','Turbine Footing'],
  [203,8,2,4,'R','granite','Telescope Shoulder'],
  [204,143,2,5,'s','cat','Snow Tractor'],
  [15,136,2,4,'w','shelter','Rescue Cache'],
  [73,102,2,3,'s','rescue','Emergency Kiosk'],
  [150,41,2,5,'s','van','Antenna Van']],
 tunnels:[
  [11,22,1,4,'R','ice','Barracks Icefall'],
  [188,7,1,4,'s','winding','Generator Guard'],
  [182,123,1,3,'R','rib','South Line Rib'],
  [19,124,2,4,'s','drum','Cage Drum'],
  [74,88,2,3,'R','blocks','Supply Alcove'],
  [145,84,1,3,'s','pump','Sump Motor']]
};

const routes={
 checkpoint:[[228,116,2,5,'s','tow'],[102,65,1,3,'#','abutment']],
 freight:[[207,90,5,2,'s','wagon'],[233,87,1,1,'s','switch']],
 mill:[[46,108,4,2,'w','logs'],[104,117,3,2,'s','winch'],[70,77,3,2,'s','toll'],[102,21,4,1,'s','pipe']],
 garrison:[
  [137,6,1,3,'b','pier'],
  [61,126,1,3,'b','blocks'],
  [194,36,1,3,'b','pier'],
  [7,102,1,3,'b','blocks'],
  [39,6,1,3,'b','garden'],
  [181,73,1,3,'b','pier'],
  [33,82,1,3,'b','blocks'],
  [161,48,1,3,'b','pier'],
  [114,89,1,3,'b','pier'],
  [47,65,3,1,'b','blocks'],
  [88,89,1,3,'b','garden'],
  [26,126,1,3,'b','pier'],
  [155,5,1,3,'b','blocks'],
  [78,124,1,3,'b','blocks'],
  [118,6,1,3,'b','blocks'],
  [43,126,1,3,'b','blocks'],
  [192,51,1,3,'b','garden'],
  [190,21,1,3,'b','blocks'],
  [4,73,3,1,'b','pier'],
  [78,64,1,3,'b','blocks'],
  [15,48,1,3,'b','garden'],
  [69,6,1,3,'b','garden'],
  [39,74,1,3,'b','pier'],
  [7,89,1,3,'b','garden'],
  [151,129,1,3,'b','blocks'],
  [95,125,3,1,'b','blocks'],
  [90,65,4,1,'b','planter'],[108,71,4,1,'b','planter'],
  [95,73,1,3,'b','blocks'],[105,60,1,3,'b','blocks'],
  [68,71,3,1,'b','blocks'],[131,63,3,1,'b','blocks']],
 blackpine:[[62,14,4,2,'R','granite'],[96,17,3,1,'R','roots'],[123,12,4,1,'R','granite'],[51,33,3,1,'R','cairn']],
 resort:[[90,65,5,2,'s','shuttle'],[103,64,3,2,'b','planter'],[70,134,4,1,'R','blocks']],
 // The entire Belt Nine crossing is a seven-metre span. Stagger the
 // supports at the outer edges, never inside the five-metre cart lane.
 quarry:[[67,85,3,1,'#','anchor'],[106,79,3,1,'#','anchor'],[149,84,5,2,'s','loader']],
 relay:[[115,143,4,2,'R','granite'],[165,141,4,2,'R','granite'],[120,88,3,2,'s','vault']],
 tunnels:[[102,89,3,2,'s','pump'],[116,86,2,1,'#','pier'],[161,49,4,2,'s','motor']]
};

export function placeCover(def,grid,reserved){
 const {id,land,w,h,spawns}=def;
 const cells=land.coverCells=new Uint8Array(w*h);
 land.cover=[];
 // Only undo our own reservations. Other rocks, tree trunks, buildings
 // and water can touch the old footprint and must remain intact.
 for(const [x,y] of reserved)grid[y][x]='.';
 // The transfer cranes have two bogies and a clear four-metre aisle.
 // Clear only the span between their legs, after seeded scatter.
 if(id==='freight'){
  for(const q of [...def.marks,...def.fittings])if(['gantry','quayCrane'].includes(q.kind)){
   q.openSpan=true;
   for(let j=q.y;j<q.y+q.h;j++)for(let i=q.x+1;i<q.x+q.w-1;i++){
    if(grid[j][i]!=='v')throw Error('Crane span changed');
    grid[j][i]='.';
   }
  }
 }
 function add([x,y,width,depth,material,kind,name],start=-1){
  for(let j=y;j<y+depth;j++)for(let i=x;i<x+width;i++){
   if(!'.t'.includes(grid[j][i])&&!(id==='tunnels'&&grid[j][i]==='R'&&material==='R')||spawns.some(s=>Math.abs(i+.5-s.x)<=2&&Math.abs(j+.5-s.y)<=2))
    throw Error(id+' '+kind+' occupied at '+i+','+j+' by '+grid[j][i]);
   grid[j][i]=material;
   cells[j*w+i]=1;
  }
  if(name)spawns[start].name=name;
  land.cover.push({x,y,w:width,h:depth,material,kind,start});
 }
 arrivals[id].forEach(add);
 for(const spec of routes[id])add(spec);
}
