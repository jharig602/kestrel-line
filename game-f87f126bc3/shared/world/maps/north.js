/** Map construction is deterministic. Every wall and search point goes through floorFromAscii. */
import { MAT } from '../../sim/materials.js';

export function yard(w,h) {
  const cells=Array.from({length:h},(_,y)=>Array.from({length:w},(_,x)=>x<1||x>=w-1||y<1||y>=h-1?'R':'.'));
  const zones=[], marks=[], spawns=[], extracts=[];
  function rect(x,y,width,height,tile) {
    for(let j=y;j<y+height;j++) for(let i=x;i<x+width;i++) cells[j][i]=tile;
  }
  const zone=(id,name,x,y,width,height,surface)=>zones.push({id,name,x0:x,y0:y,x1:x+width-1,y1:y+height-1,surface,z:0});
  // Each building has a side approach and a second door facing another lane.
  function hall(id,name,x,y,width,height,wall,surface,stock) {
    zone(id,name,x,y,width,height,surface);
    rect(x,y,width,height,wall);
    rect(x+1,y+1,width-2,height-2,'.');
    const mx=x+Math.floor(width/2), my=y+Math.floor(height/2);
    rect(mx-1,y+height-1,2,1,'.'); rect(x,my,1,2,'.');
    rect(x+width-1,my-2,1,2,'.'); rect(x+2,y,2,1,'g');
    rect(mx,y+2,1,Math.max(1,height-7),'w');
    stock.split('').forEach((c,k)=>{cells[y+1+Math.floor(k/2)*3][k%2?x+width-2:x+1]=c;});
  }
  function landmark(kind,name,x,y,w,h,mat=MAT.TALL) {marks.push({id:kind,kind,name,x,y,w,h,mat});}
  function entry(id,x,y,mark){spawns.push({id,x:x+.5,y:y+.5,z:0,radius:1.05,mark});}
  function exit(id,name,x,y,require=null){extracts.push({id,name,x:x+.5,y:y+.5,z:0,radius:1.8,require});}
  const finish=(meta)=>({...meta,zones,marks,spawns,extracts,posts:meta.posts||[],floors:[cells.map(r=>r.join(''))]});
  return {cells,zones,extracts,zone,hall,rect,landmark,entry,exit,finish};
}

function freightYard(){
  const {zone,hall,rect,landmark,entry,exit,finish}=yard(110,68);
  zone('switches','Switch Yard',2,25,106,18,'road');
  zone('road',null,50,1,9,66,'road');
  hall('dispatch','Dispatch Office',9,7,20,14,'b','wood','FLFMCT');
  hall('bond','Bonded Store',38,5,24,16,'s','metal','CCSLATCA');
  hall('depot','Engine Shed',74,7,26,15,'s','metal','TCACLTCT');
  hall('sorting','Sorting Hall',8,48,28,13,'s','metal','CLFTCA');
  hall('union','Union Canteen',45,47,16,11,'w','tile','MLFF');
  hall('clinic','Rail Clinic',72,48,20,14,'b','tile','MFMCLM');
  for(const [i,y] of [27,34,40].entries()){
    for(const x of [13,35,63,85]){
      const a=x+(i===1?8:0);
      rect(a,y,9,2,'s'); rect(a-2,y,2,1,'o'); rect(a+5,y+2,1,1,i===1?'A':'C');
    }
  }
  for(const x of [5,32,66,103])for(const y of [8,16,47,56]) rect(x,y,1,1,'t');
  for(const x of [14,28,44,68,80,92])rect(x,23,5,1,'f');
  landmark('shunter','Engine 217',4,29,6,2);
  landmark('flatbed','Freight Lorry',100,35,5,2);
  landmark('punchclock','Shift Clock',33,4,2,2);
  landmark('fuelrack','Tank Stand',66,61,2,2,MAT.LOW);
  entry('west',4,35,'shunter');entry('north',35,3,'punchclock');entry('south',62,64,'fuelrack');entry('east',105,32,'flatbed');
  exit('west','Down Line',3,34);exit('east','Marshalling Gate',106,30);
  exit('union','Staff Coach',50,64,{after:300});exit('north','Parcel Van',35,3,{fee:6500});
  return finish({id:'freight',name:'Freight Yard',light:'dusk',level:3,danger:1,minutes:26,key:'key-bond',
    blurb:'Three rows of freight cars divide the yard. Cross between trains or take the long way through the sheds.'});
}

function relayStation(){
  const {zone,hall,rect,landmark,entry,exit,finish}=yard(104,80);
  zone('approach','Maintenance Road',47,1,9,78,'road');
  zone('ring','Service Ring',24,20,56,40,'road');
  for(const y of [20,59])for(const x of [24,57])rect(x,y,23,1,'f');
  for(const x of [24,79])for(const y of [20,44])rect(x,y,1,16,'f');
  hall('broadcast','Broadcast Hall',34,25,36,26,'#','tile','FSLACFMCTTCA');
  rect(37,38,10,1,'w');rect(57,38,10,1,'w');rect(51,25,3,1,'.');
  hall('batteries','Battery House',5,9,16,15,'s','metal','TTACTC');
  hall('dorm','Night Quarters',71,5,22,12,'w','wood','FLML');
  hall('aerial','Antenna Workshop',83,45,15,17,'b','metal','TCALCT');
  hall('records','Tape Library',12,62,22,12,'b','wood','FFLF');
  hall('aid','Aid Station',61,64,16,11,'w','tile','MMCA');
  for(const [x,y] of [[9,32],[15,51],[20,28],[84,29],[90,39],[38,11],[58,14],[42,67],[84,68]]) {
    rect(x,y,5,2,'n');rect(x+2,y-2,1,1,'t');rect(x-2,y+1,1,1,'t');
  }
  for(const [x,y] of [[29,24],[72,30],[28,48],[65,54],[38,54],[59,22]]){
    rect(x,y,3,2,'o');rect(x+1,y+2,1,1,'C');
  }
  landmark('dish','Relay Mast',50,54,2,2);
  landmark('medevac','Rescue Flight',4,39,5,2);
  landmark('auger','Snow Tractor',94,33,4,2);
  landmark('belfry','Chapel Bell',49,6,2,2);
  landmark('kiosk','Service Kiosk',50,71,2,2);
  entry('north',52,3,'belfry');entry('west',4,44,'medevac');entry('south',53,76,'kiosk');entry('east',99,36,'auger');
  exit('west','Medical Flight',3,43);exit('north','Summit Pass',52,3);
  exit('east','Tractor Trail',100,36,{after:480});exit('south','Company Bus',54,76,{fee:9000});
  return finish({id:'relay',name:'Summit Relay',light:'night',level:7,danger:3,minutes:28,key:'key-relay',
    // Nobody is in charge up here. They were told to keep people away from the safe, and nobody has told them to stop.
    posts:[{role:'guard',x:65.5,y:29.5,z:0},{role:'guard',x:58.5,y:31.5,z:0},{role:'guard',x:66.5,y:45.5,z:0}],
    blurb:'A fenced transmitter above the snow line. Find the gap in the perimeter or search the outlying stations.'});
}

export const freight=freightYard(), relay=relayStation();

/** Expand east while preserving every original coordinate, staircase and extraction ID. */
export function extendEast(def) {
  const old=def.floors[0], w=old[0].length, h=old.length;
  const {cells,zones,rect,hall,zone,exit,extracts}=yard(w+24,h);
  old.forEach((row,y)=>{for(let x=0;x<w;x++)cells[y][x]=row[x];});
  const links={checkpoint:[10,22,36],resort:[9,27,42],tunnels:[9,35]}[def.id];
  for(const y of links)for(let j=y;j<y+2;j++){
    for(let x=w-1;x>=w-6&&cells[j][x]==='R';x--)cells[j][x]='.';
  }
  if(def.id==='tunnels'){
    rect(w,1,23,h-2,'R');rect(w,7,20,6,'.');rect(w,33,20,6,'.');
    rect(w+12,8,6,30,'.');rect(w+3,16,12,14,'.');
    zone('bypass','Cable Bypass',w+3,16,12,14,'metal');
    for(const y of [17,21,25]){rect(w+4,y,1,1,'T');rect(w+9,y,1,3,'o');rect(w+17,y,1,1,'C');}
  } else {
    const hotel=def.id==='resort';
    hall(hotel?'annex':'mail',hotel?'Ski Annex':'Parcel Office',w+5,5,14,13,hotel?'w':'b',hotel?'wood':'tile',hotel?'LMFLTC':'FFLTCA');
    hall(hotel?'rental':'garage',hotel?'Rental Shop':'Motor Pool',w+4,h-17,15,12,'s','metal','TCAC');
    for(let y=19;y<h-19;y+=4){rect(w+3,y,1,1,'t');rect(w+9,y,4,1,'n');rect(w+19,y,1,1,'t');}
  }
  exit('cutoff',{checkpoint:'Mail Road',resort:'Ski Trail',tunnels:'Cable Lift'}[def.id],w+16,def.id==='tunnels'?35:21,{after:240});
  return {...def, floors:[cells.map(r=>r.join('')),...def.floors.slice(1).map(rows=>rows.map(r=>r.padEnd(w+24,'~')))],
    zones:[...def.zones,...zones],extracts:[...def.extracts,...extracts]};
}
