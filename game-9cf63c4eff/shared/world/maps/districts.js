/** Ground extensions use local coordinates from the previous south wall. Old quest,
 * extraction, container and stair coordinates stay fixed on every storey. */
import { yard } from './north.js';

function customs({hall,zone,rect,landmark,entry,exit}) {
  zone('inspection','Weigh Station',29,0,14,32,'road');
  zone('compound','Quarantine Yard',49,3,42,24,'road');
  hall('bondhouse','Seizure Store',7,6,17,15,'b','metal','LCACTF');
  hall('scale','Weigh Office',46,6,13,12,'w','wood','FTLF');
  hall('isolation','Isolation Ward',68,8,19,14,'#','tile','MMFLTC');
  rect(77,8,1,4,'#');rect(70,16,5,1,'w');rect(81,16,4,1,'g');
  for (const x of [27,44]) for (const y of [3,16,25]) rect(x,y,1,5,'f');
  for (const [x,y] of [[30,5],[38,14],[30,22],[51,22],[63,7],[72,25],[12,25],[20,3]]) rect(x,y,4,1,'o');
  for (const x of [48,66,82]) rect(x,27,10,1,'f');
  for (const [x,y] of [[4,12],[6,23],[21,26],[25,13],[92,5],[90,17],[61,25]]) rect(x,y,1,1,'t');
  landmark('scanner','Cargo Scanner',33,11,5,2);
  landmark('ambulance','Field Ambulance',81,24,5,2);
  entry('weigh-in',30,13,'scanner'); entry('quarantine',88,26,'ambulance');
  exit('customs-lane','Forester’s Gate',5,29);
}
function marshalling({hall,zone,rect,landmark,entry,exit}) {
  zone('interchange','Transfer Sidings',1,17,108,11,'road');
  hall('parts','Parts Depot',8,4,22,11,'b','metal','TCTLAC');
  hall('parcels','Dead Letter Office',41,30,20,11,'b','wood','FFCL');
  hall('foundry','Wheel Foundry',75,4,27,12,'s','metal','CTACTCTC');
  rect(87,5,1,7,'s');rect(76,10,5,1,'o');rect(92,10,7,1,'w');
  for (const [x,y] of [[5,19],[23,19],[55,19],[83,19],[16,25],[42,25],[70,25],[96,25]]) {
    rect(x,y,10,2,'s');rect(x-1,y,1,1,'C');
  }
  for (const [x,y] of [[9,32],[17,35],[26,31],[35,9],[43,4],[49,11],[61,7],[68,12],[67,33],[80,37],[88,32],[99,38]]) {
    rect(x,y,5,2,'o');rect(x+1,y+2,2,1,'s');
  }
  for (const x of [6,29,65,92]) rect(x,29,10,1,'f');
  landmark('gantry','Transfer Crane',72,33,6,3);
  landmark('bobbin','Cable Drums',13,39,4,2);
  entry('crane',79,35,'gantry');entry('drums',9,39,'bobbin');
  exit('depot-gate','Foundry Spur',105,32);
}
function spa({hall,zone,rect,landmark,entry,exit}) {
  zone('path','Promenade',3,19,95,6,'road');
  hall('spa','Bathhouse',34,5,25,13,'b','tile','MMCLFL');
  hall('lodge','Ski Patrol',7,8,17,13,'w','wood','ACLM');
  hall('tavern','Alpine Bar',74,20,18,14,'w','wood','FCTL');
  rect(36,10,6,2,'o');rect(50,10,6,2,'o');rect(76,27,5,1,'w');
  for (const [x,y] of [[5,28],[16,24],[25,29],[31,22],[44,28],[53,23],[69,33],[65,19],[72,7],[84,13],[96,20],[28,5]]) {
    rect(x,y,5,2,'n');rect(x+1,y-2,1,1,'t');rect(x+4,y+2,1,1,'t');
  }
  for(const x of [35,55,75])rect(x,2,12,1,'f');
  for(const x of [73,82,89])rect(x,10,3,1,'o');
  landmark('gondola','Red Gondola',12,30,4,3);
  landmark('kiln','Sauna Stove',87,5,3,2);
  entry('gondola',18,32,'gondola');entry('stove',92,6,'kiln');
  exit('creek','Frozen Creek',50,35);
}
function ridge({hall,zone,rect,landmark,entry,exit}) {
  zone('ridgeway','Ridge Road',46,0,10,45,'road');
  hall('weather','Weather Lab',10,7,22,14,'#','tile','FFLMCA');
  hall('rectifier','Converter Hall',66,5,26,14,'s','metal','TCAFLCTT');
  hall('refuge','Storm Shelter',37,29,19,13,'w','wood','CLMM');
  rect(71,11,5,1,'s');rect(83,9,1,7,'s');
  for(const [x,y,w] of [[5,25,14],[24,28,8],[32,12,7],[44,22,13],[57,7,4],[62,25,15],[80,34,14],[92,22,9],[13,38,11]]){
    rect(x,y,w,2,'R');rect(x+1,y-2,4,2,'n');rect(x,y+3,1,1,'t');
  }
  for(const x of [9,25,60,75,89])rect(x,4,6,1,'f');
  for(const [x,y] of [[36,18],[49,7],[59,33],[74,39],[83,23],[24,33],[97,13]]){
    rect(x,y,3,2,'o');rect(x+3,y,1,1,'C');
  }
  landmark('radome','Weather Dome',14,30,4,4);
  landmark('windmill','Wind Turbine',88,28,3,3);
  entry('observers',11,33,'radome');entry('service',94,29,'windmill');
  exit('traverse','East Traverse',99,42);
}
function workings({zone,rect,landmark,entry,exit}) {
  rect(1,1,106,31,'R');
  // Four shafts, two staggered galleries, lateral chambers with multiple approaches.
  for(const [x,w,h] of [[17,3,27],[43,3,16],[62,3,28],[95,4,29]])rect(x,0,w,h,'.');
  for(const [x,y,w,h] of [[5,5,43,5],[40,8,62,5],[8,23,64,5],[69,20,33,5],
    [6,15,17,15],[29,13,14,14],[51,4,21,14],[76,9,14,14],[91,19,12,11]])rect(x,y,w,h,'.');
  for(const x of [9,31,55,82])rect(x,7,3,18,'.');
  zone('refit','Repair Bay',6,15,17,15,'metal');
  zone('vault','Filter Vault',29,13,14,14,'tile');
  zone('sump','The Sump',51,4,21,14,'rock');
  zone('compressor','Air Works',76,9,14,14,'metal');
  for(const [x,y] of [[14,6],[34,8],[24,25],[51,23],[72,22],[87,20],[44,10],[64,9],[94,11]])rect(x,y,4,1,'o');
  for(const [x,y] of [[14,18],[34,15],[37,21],[56,10],[67,12],[81,13],[85,17]]) {
    rect(x,y,2,3,'#');rect(x+2,y,1,1,'T');rect(x-1,y+1,1,1,'C');
  }
  landmark('fan','Intake Fan',7,21,2,3);
  landmark('liftcage','Mine Cage',98,25,3,3);
  entry('airway',12,24,'fan');entry('hoist',94,26,'liftcage');
  exit('drift','Lower Drift',53,26);
}
const plans = {
  checkpoint:[32,[[7,4],[32,8],[61,4],[81,5]],customs],
  freight:[44,[[5,5],[31,6],[51,8],[71,5],[99,5]],marshalling],
  resort:[38,[[5,4],[23,4],[36,6],[62,5],[89,4]],spa],
  relay:[46,[[6,5],[32,4],[48,7],[77,4],[96,4]],ridge],
  tunnels:[32,[[17,3],[43,3],[62,3],[95,4]],workings],
};

function south(def) {
  const [depth,links,drawDistrict]=plans[def.id], original=def.floors[0], width=original[0].length, offset=original.length-1;
  const section=yard(width,depth+1);
  drawDistrict(section);
  const part=section.finish({}), ground=original.slice(0,-1).concat(part.floors[0]).map(row=>[...row]);
  // Open only the rock perimeter, never an existing building or search point.
  for(const [left,count] of links) for(let x=left;x<left+count;x++) {
    ground[offset][x]='.';
    for(let y=offset-1;y>0 && ground[y][x]==='R';y--) ground[y][x]='.';
  }
  const append=(key)=>def[key].concat(part[key].map(p=>({...p,y:p.y+offset})));
  return {...def, floors:[ground.map(row=>row.join('')),...def.floors.slice(1).map(f=>f.concat(Array(depth).fill('~'.repeat(width))))],
    zones:def.zones.concat(part.zones.map(q=>({...q,y0:q.y0+offset,y1:q.y1+offset}))),
    marks:append('marks'), spawns:append('spawns'), extracts:append('extracts')};
}

// The east flank runs past both the original perimeter and the southern extension.
// Leave bends between gates so a single sightline cannot cover the whole approach.
function flank(def) {
  const ground=def.floors[0], h=ground.length, offset=ground[0].length-1;
  const {id}=def;
  const [width,openings]={
    checkpoint:[18,[4,19,32,47,62,70]],freight:[28,[5,23,38,59,70,89,104]],
    resort:[22,[6,22,37,49,60,73,85]],relay:[32,[8,24,37,57,72,84,99,116]],
    tunnels:[22,[8,34,55,68]],
  }[id];
  const {zone,hall,rect,finish}=yard(width+1,h);
  if (id==='checkpoint') {
    hall('watch','Watch House',4,9,11,10,'b','wood','FALC');
    hall('dogrun','Kennels',3,50,12,10,'w','road','MLCT');
    for(const y of [27,34,41,63])rect(5,y,8,1,'f');
    for(const y of [3,23,38,48,68])rect(10,y,4,2,'n');
  } else if (id==='freight') {
    hall('switchman','Signal Box',6,7,15,13,'b','wood','FLAT');
    hall('diesel','Diesel Shop',4,50,20,15,'s','metal','TTCCLA');
    hall('luggage','Left Luggage',6,94,17,12,'w','tile','LFCL');
    for (const y of [27,34,40,86,92]) {rect(y%2?4:13,y,10,2,'s');rect(10,y+2,1,1,'o');}
    for (const x of [5,14,22]) for(const y of [22,72,80])rect(x,y,3,3,'o');
  } else if (id==='resort') {
    hall('staff','Staff House',5,11,13,11,'w','wood','MLFL');
    hall('nursery','Ski School',4,63,14,13,'b','tile','MCLT');
    zone('slalom','Slalom Run',2,27,18,31,'snow');
    for(let i=0;i<6;i++) {
      const x=i%2?4:12,y=27+i*5;
      rect(x,y,6,1,'n');rect(x,y+1,1,1,'t');rect(x+5,y+1,1,1,'t');
    }
    for(const x of [3,11,17])rect(x,81,3,2,'o');
  } else if (id==='relay') {
    hall('array','Tracking Station',7,8,20,15,'s','metal','FCAFLT');
    hall('cache','Avalanche Cache',6,53,18,11,'#','tile','MACC');
    hall('fuel','Fuel House',13,95,14,16,'s','metal','TCLT');
    for(const [x,y] of [[3,29],[15,35],[7,42],[18,47],[15,70],[7,76],[16,82],[4,89],[2,104],[13,116]]) {
      rect(x,y,10,2,'R');rect(x+3,y+2,6,2,'n');rect(x+1,y-2,1,1,'t');
    }
  } else {
    rect(1,1,width-1,h-2,'R');
    for(const y of openings)rect(1,y,17,4,'.');
    rect(11,5,5,69,'.');rect(5,17,14,14,'.');rect(3,43,15,8,'.');
    rect(3,47,4,23,'.');rect(4,61,14,4,'.');
    zone('cistern','Cistern',5,17,14,14,'metal');
    zone('gallery','Flood Gallery',3,43,15,8,'rock');
    for (const [x,y] of [[7,21],[13,26],[6,46],[13,49],[11,58],[4,65]]) {
      rect(x,y,2,2,'#');rect(x+2,y,1,1,'C');
    }
  }
  if(id!=='tunnels') {
    for(let i=0;i<openings.length;i++){
      const y=openings[i];
      rect(width-2,y,1,2,'t');
      rect(1,y+1,2,1,i%2?'o':'n');
    }
  }
  const part=finish({});
  const rows=ground.map((r,y)=>{
    const open=openings.some(n=>y>=n&&y<n+4);
    let left=r.slice(0,offset);
    if(open)left=left.replace(/R+$/,m=>'.'.repeat(m.length));
    return left+(open?'.':'R')+part.floors[0][y].slice(1);
  });
  return {...def, floors:[rows,...def.floors.slice(1).map(f=>f.map(r=>r.padEnd(rows[0].length,'~')))],
    zones:def.zones.concat(part.zones.map(q=>({...q,x0:q.x0+offset,x1:q.x1+offset})))};
}
export function expand(def) { return flank(south(def)); }
