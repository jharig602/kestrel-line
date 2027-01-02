/** Outer districts. Absolute metres keep old route, loot and underground coordinates stable.
 * Only the last row and column of the original rock perimeter are opened. */
import { MAT } from '../../sim/materials.js';
import { yard } from './north.js';

const districts = {
  checkpoint: [168,118, [6,32,55,78,100], [6,26,49,67], oldTown],
  freight: [348,128, [], [7,32,53,82,102], shipyard],
  resort: [184,144, [8,27,55,88,112], [6,29,48,67,85], winterPark],
  relay: [204,188, [6,29,51,81,99,121], [6,26,51,72,93,114], highPass],
  tunnels: [188,128, [], [], powerhouse],
};

export function outerDistrict(def) {
  const [w,h,south,east,drawDistrict] = districts[def.id], [base,...other] = def.floors;
  const edge = base[0].length-1, foot = base.length-1;
  const tools = yard(w,h), {cells,rect,zone,finish} = tools;
  if(def.id==='tunnels') rect(1,1,w-2,h-2,'R');
  base.forEach((r,y)=>cells[y].splice(0,r.length,...r));
  for(const x of south) rect(x,foot,5,1,'.');
  for(const y of east) rect(edge,y,1,5,'.');

  // Doors open onto different streets. Stock along the back walls leaves the thresholds clear.
  function shell(id,name,x,y,width,height,wall,surface,stock) {
    zone(id,name,x,y,width,height,surface);
    rect(x,y,width,height,wall);
    rect(x+1,y+1,width-2,height-2,'.');
    const mx=x+Math.floor(width/2), my=y+Math.floor(height/2);
    rect(x,my,1,2,'.'); rect(x+width-1,my-2,1,2,'.');
    rect(mx-1,y+height-1,2,1,'.');
    rect(x+2,y,3,1,'g');rect(x+width-5,y,2,1,'g');
    const n=Math.ceil(stock.length/2);
    [...stock].forEach((c,i)=>{
      const u=x+1+Math.round((width-3)*Math.floor(i/2)/(n-1));
      const v=i%2?y+height-2:y+1;
      cells[v][i%2 && (u===mx-1 || u===mx)?u+2:u]=c;
    });
  }
  function cache(x,y,tile) {
    if(cells[y][x]!=='.') throw Error('Occupied loot point '+def.id+' '+x+','+y);
    cells[y][x]=tile;
  }
  function copse(...pairs) {
    for(const [x,y] of pairs) {
      rect(x,y,1,1,'t');rect(x+2,y+1,1,1,'t');rect(x-1,y+2,2,1,'n');
    }
  }
  drawDistrict({...tools,shell,cache,copse});
  const extra=finish({});
  // Metal decking and rink ice are outdoors. Cabins inside these zones still have roofs.
  for(const q of extra.zones) if(['ice','dock','summit','hold'].includes(q.id)) q.openAir=true;
  const floors=[extra.floors[0], ...other.map(rows=>Array.from({length:h},(_,i)=>(rows[i]||'').padEnd(w,'~')))];
  const result={...def,floors};
  for(const key of ['zones','marks','spawns','extracts']) result[key]=def[key].concat(extra[key]);
  return result;
}

// The customs town: shuttered shopfronts along a bus route, alleys through a
// brick tenement, a cinema with an open projection booth and a covered bazaar.
function oldTown({zone,shell,rect,cache,copse,landmark,entry,exit}) {
  zone('boulevard','Border Boulevard',134,1,9,115,'road');
  zone('tramway',null,1,93,132,7,'road');
  shell('bank','Exchange Bank',117,5,14,17,'b','tile','FFLLFCAF');
  rect(121,9,1,7,'#');rect(122,12,5,1,'g');rect(127,13,1,5,'#');
  shell('chemist','Dispensary',147,6,16,13,'b','tile','MMFLMM');
  for(const x of [151,155,159])rect(x,10,1,4,'o');
  shell('cinema','Aurora Cinema',146,25,18,24,'b','wood','FLCCLFTA');
  rect(149,28,12,1,'w');
  for(const y of [32,35,38,41])for(const x of [149,156])rect(x,y,5,1,'o');
  rect(151,44,8,1,'w');rect(153,44,2,1,'.');
  shell('print','Print Works',118,34,13,16,'s','metal','CTFFLT');
  rect(122,38,3,6,'s');rect(126,45,3,1,'o');
  // U-shaped flats around an accessible snow courtyard.
  shell('flats','Courtyard Flats',146,56,18,31,'b','wood','LFCMMTAC');
  rect(146,65,11,13,'.');zone('laundry-yard',null,146,65,11,13,'snow');
  for(const y of [64,78]){rect(146,y,12,1,'b');rect(151,y,2,1,'.');}
  rect(157,65,1,13,'g');rect(157,71,1,2,'.');
  for(const y of [59,80])rect(155,y,1,4,'w');
  rect(150,68,4,1,'n');rect(150,74,4,1,'n');cache(160,72,'L');cache(154,75,'C');
  shell('stationer','Telegraph Office',117,59,14,12,'b','wood','FFLTCL');
  rect(120,63,8,1,'o');rect(123,63,2,1,'.');
  // The long aisles are broken up by alternating stalls.
  zone('bazaar','Covered Market',41,79,47,34,'tile');
  for(const x of [42,57,72])for(const y of [80,101]){
    rect(x,y,12,1,'b');rect(x,y,1,9,'s');rect(x+11,y,1,5,'w');
    rect(x+3,y+6,7,1,'o');cache(x+2,y+1,x===57?'M':'C');cache(x+9,y+2,y===80?'F':'T');
  }
  shell('bakehouse','Bakehouse',6,80,21,11,'b','tile','CFMCTL');
  rect(11,83,5,2,'#');rect(19,85,1,3,'o');
  shell('pension','Pension No. 4',11,102,24,12,'w','wood','MLFCLF');
  for(const x of [17,23,29])rect(x,105,1,5,'w');
  shell('garage-row','Motor Pool',94,80,25,11,'s','metal','TTCLACTT');
  for(const x of [100,107,114]){rect(x,82,1,6,'s');rect(x-4,90,3,1,'.');}
  shell('police','Night Court',99,102,28,12,'#','tile','FFALCMFA');
  for(const x of [104,109,114,119]){rect(x,105,1,5,'#');rect(x+1,107,2,1,'f');}
  shell('coach','Coach Station',145,96,18,15,'b','tile','CFLMMC');
  for(const y of [100,104])rect(149,y,9,1,'o');
  for(const y of [13,39,64,87,103])rect(y%3?134:140,y,3,2,'o');
  copse([34,81],[6,103],[91,105],[126,83],[151,51],[121,26],[135,55],[158,90]);
  landmark('tram','Last Tram',29,94,8,3);entry('town-west',32,99,'tram');
  landmark('marquee','Neon Ticket Booth',138,29,3,3);entry('ticket-line',136,33,'marquee');
  exit('city-limit','City Limits',163,114);
}

// A freighter in a dry dock. Three gangways per side, fore and aft ladders,
// a tapered bow and a cargo hold split by hatch coamings.
function shipyard({zone,shell,rect,cache,landmark,entry,exit,copse}) {
  // Dry Dock 9 now terminates the eastbound tracks. Keep all three gangways clear.
  const dockX=282;
  zone('quay','Fitting Quay',dockX,1,62,126,'road');
  zone('dock','Dry Dock 9',294,11,39,112,'metal');
  for(const x of [294,332])for(const y of [11,37,64,91])rect(x,y,1,21,'f');
  for(const x of [300,326])rect(x,25,1,90,'s');
  for(let i=0;i<13;i++){
    rect(300+i,25-i,2,1,'s');rect(325-i,25-i,2,1,'s');
  }
  rect(300,114,27,1,'s');rect(311,114,5,1,'.');rect(312,13,3,2,'.');
  for(const y of [33,60,87]){
    for(const x of [300,326])rect(x,y,1,4,'.');
    for(const x of [294,327]){rect(x,y-1,6,1,'f');rect(x,y+4,6,1,'f');}
  }
  shell('bridge','Ship’s Bridge',304,26,19,13,'s','wood','FLFALMTF');
  rect(307,29,13,1,'g');rect(310,32,7,1,'o');
  zone('hold','Open Hold',302,42,23,49,'metal');
  for(const [r,y] of [43,53,65,77,85].entries())for(const x of [303,316]){
    rect(x,y,8,3,'s');rect(x+2,y+1,6,1,'o');rect(x+1,y+2,3,1,'.');
    cache(x+2,y+2,r%2?'T':'C');cache(x+6,y+3,x===303?'A':'L');
  }
  shell('engine','Marine Engines',304,94,19,16,'s','metal','TACLTCTT');
  for(const x of [308,313,318])rect(x,98,2,7,'#');
  for(const x of [285,336])for(const y of [8,25,49,69,98,118]){
    rect(x,y,5,3,'s');rect(x+1,y+3,2,1,'o');cache(x+4,y+3,y%2?'C':'T');
  }
  // Three through tracks between the north lofts and the port district.
  // Stagger the wagons to break long sight lines and leave crossing gaps.
  for(const [y,starts] of [[27,[145,181,222,256]],[34,[160,206,239,269]],[40,[142,174,195,229,260]]]){
    for(const x of starts)rect(x,y,10,2,'s');
  }
  for(const x of [155,171,205,222,250,272])rect(x,44,5,1,'o');
  zone('shiplane',null,139,66,143,8,'road');
  shell('auction','Fish Auction',152,48,30,15,'b','tile','CCFCLMCC');
  for(const y of [52,56])for(const x of [155,165,174])rect(x,y,5,1,'o');
  shell('net','Net Loft',176,8,24,14,'w','wood','TCLFFL');
  rect(182,12,1,6,'w');rect(189,11,1,4,'w');rect(190,15,6,1,'f');
  shell('distillery','Bonded Spirits',191,49,22,15,'b','wood','FCLCFCTC');
  for(const x of [195,200,205])for(const y of [53,58])rect(x,y,3,2,'o');
  shell('dockers','Dockers’ Hall',223,47,21,16,'b','wood','FMCLLFCA');
  for(const x of [228,233,238])rect(x,51,1,7,'s');
  shell('netaid','Port Infirmary',255,50,23,14,'#','tile','MMMLFMMT');
  rect(259,56,14,1,'w');rect(265,56,3,1,'.');
  shell('tackle','Chandlery',220,7,33,15,'s','metal','CTLATCTC');
  for(const x of [225,233,241,247])rect(x,11,1,7,'s');
  shell('boatyard','Hull Workshop',172,76,33,31,'s','metal','TTACCLFATT');
  for(const y of [81,91,99]){rect(177,y,21,1,'s');rect(y===91?180:192,y,3,1,'.');}
  shell('pilot','Harbour Pilot',215,80,20,18,'w','wood','FFALMC');
  rect(219,85,10,1,'g');rect(226,85,1,5,'w');
  for(const x of [240,251,262,273]){rect(x,77,5,10,'s');cache(x+1,76,'C');cache(x+4,87,'T');}
  for(const x of [163,184,214,248,272])rect(x,68,4,2,'o');
  copse([168,78],[209,92],[211,19],[258,16],[249,49]);
  landmark('gantry','Transfer Crane',247,72,6,3);entry('crane',244,73,'gantry');
  landmark('fuelrack','Tank Stand',337,84,2,2,MAT.LOW);entry('south',334,87,'fuelrack');
  landmark('anchor','Stockless Anchor',186,73,4,3);entry('mooring',191,71,'anchor');
  landmark('capstan','Bow Capstan',312,19,3,3);entry('foredeck',313,23,'capstan');
  exit('slip','Slipway',341,117);
}

// Winter festival grounds. The open rink is the fast crossing; hedged walks,
// changing rooms and the covered stands follow its boards instead.
function winterPark({zone,shell,rect,cache,copse,landmark,entry,exit}) {
  zone('ice','Lantern Rink',130,28,49,29,'tile');
  for(const y of [28,56]) for(const x of [135,158])rect(x,y,16,1,'f');
  for(const x of [130,178]) for(const y of [33,45])rect(x,y,1,7,'f');
  for(const x of [133,174]){rect(x,41,2,3,'f');cache(x,40,'C');}
  for(const [x,y] of [[131,30],[131,54],[175,30],[175,54]])rect(x,y,3,1,'n');
  shell('skate','Skate Hire',131,6,20,15,'w','wood','CTLLFT');
  for(const x of [135,140,145])rect(x,10,1,6,'o');
  shell('rinkaid','First Aid Hut',158,7,19,13,'b','tile','MMMCLM');
  rect(162,12,11,1,'w');rect(168,12,2,1,'.');
  shell('stands','Grandstand',132,62,44,14,'s','wood','CCFLTMCLAFTL');
  for(const y of [65,68,71]) for(const x of [135,149,163])rect(x,y,10,1,'o');
  shell('glasshouse','Winter Garden',143,85,32,25,'b','tile','MLFCLTMF');
  for(const x of [144,155,166])rect(x,85,8,1,'g');
  for(const x of [147,156,165])for(const y of [89,100]){
    rect(x,y,6,4,'w');rect(x+1,y+1,4,2,'t');cache(x+5,y+4,y===89?'M':'C');
  }
  zone('walk','Lantern Walk',3,113,136,6,'road');
  // Each lodge has a stone hearth, a bunk room and a separate rear entrance.
  for(const [id,name,x,y] of [['pine','Pine Lodge',6,97],['hare','Hare Lodge',37,99],['stag','Stag Lodge',16,123]]){
    shell(id,name,x,y,21,13,'w','wood','CFMLTL');
    rect(x+8,y+3,1,7,'w');rect(x+8,y+5,1,2,'.');
    rect(x+13,y+3,4,2,'b');rect(x+2,y+8,4,1,'o');rect(x+13,y,2,1,'.');
  }
  shell('club','Curling Club',65,98,30,13,'b','wood','CLFFLMCC');
  rect(72,101,1,7,'w');rect(81,101,1,7,'w');rect(89,101,1,7,'w');
  shell('festival','Festival Hall',49,124,40,16,'b','tile','CFMMFCLAFC');
  rect(52,127,4,10,'w');rect(56,130,1,3,'o');
  for(const x of [62,71,80])for(const y of [128,134])rect(x,y,4,2,'o');
  shell('radio','Race Control',105,99,20,12,'s','metal','LTFCAF');
  rect(109,104,12,1,'g');rect(115,104,3,1,'.');
  shell('barn','Sleigh Barn',148,122,28,17,'w','wood','TTCCLATC');
  for(const x of [153,159,165,171])rect(x,125,1,7,'w');
  for(const [x,y,l] of [[99,122,22],[114,129,24],[96,136,28],[135,91,3],[134,106,5],[136,117,8]]){
    rect(x,y,l,1,'n');rect(x,y,1,4,'n');cache(x+2,y+2,'C');
  }
  copse([31,102],[61,108],[6,126],[41,123],[44,134],[127,121],[139,135],[179,118],[144,79],[176,80],[131,23],[162,23],[177,60],[80,119],[92,126],[104,131]);
  landmark('sleigh','Mail Sleigh',30,114,4,2);entry('winter-mail',33,112,'sleigh');
  landmark('score','Rink Scoreboard',151,57,6,2);entry('rinkside',155,53,'score');
  exit('piste','Birch Trail',181,138);
}

// A high-altitude science station. The ridge path zigzags between snow cuts.
// A separate route cuts through the round telescope enclosure and the labs.
function highPass({zone,shell,rect,cache,copse,landmark,entry,exit}) {
  zone('summit','Telescope Enclosure',145,12,48,48,'metal');
  for(let y=-23;y<=23;y++)for(let x=-23;x<=23;x++){
    const r=Math.hypot(x,y);
    if(r>=21.5 && r<23 && Math.abs(x)>2 && Math.abs(y)>2)rect(169+x,36+y,1,1,'#');
    if(r>=12 && r<13.5 && Math.abs(Math.abs(x)-Math.abs(y))>3)rect(169+x,36+y,1,1,'s');
  }
  for(const [x,y] of [[153,32],[184,37],[165,19],[174,51],[163,39],[175,33]]){
    rect(x,y,2,2,'o');cache(x,y-1,'T');cache(x+1,y+2,'L');
  }
  landmark('scope','Polar Telescope',167,34,5,5);entry('observatory',169,42,'scope');
  shell('plates','Plate Archive',145,68,22,19,'b','tile','FFLFCFLT');
  for(const x of [149,154,159,163])rect(x,72,1,10,'s');
  shell('cryolab','Cryogenics',173,64,25,23,'#','metal','TMLCMTLL');
  for(const x of [178,189])for(const y of [69,78])rect(x,y,4,4,'#');
  rect(185,64,2,1,'.');
  shell('astronomy','Astronomers’ Lodge',160,94,31,20,'w','wood','MLCFLMFTA');
  rect(174,98,1,11,'w');rect(174,103,1,3,'.');rect(164,99,7,1,'b');
  for(const x of [179,184])rect(x,97,1,7,'w');
  shell('parachute','Drop Store',143,105,12,16,'s','metal','AATCCT');
  rect(148,109,2,6,'s');
  // The cliff has short foot cuts between the long vehicle turns.
  zone('pass','Serpentine Pass',5,133,122,48,'snow');
  for(const [y,x] of [[136,5],[149,20],[162,5],[175,20]]){
    zone('turn-'+y,null,x,y,106,6,'road');
    for(const u of [x+12,x+38,x+72,x+91]){rect(u,y+1,5,1,'f');rect(u+2,y+2,2,1,'o');}
    for(const u of [x,x+30,x+65,x+84]) {
      rect(u,y+7,14,2,'R');rect(u+3,y+6,9,1,'n');cache(u+2,y+6,'C');
    }
  }
  for(const [x,y] of [[112,139],[10,153],[112,166]])zone('bend-'+y,null,x,y,9,16,'road');
  for(const [x,y] of [[22,130],[56,129],[81,131],[121,130],[40,146],[71,159],[60,173],[93,146],[19,170]])copse([x,y]);
  shell('winch','Winch House',132,131,19,16,'s','metal','TCLATC');
  rect(137,136,8,3,'s');
  shell('stores-south','Expedition Base',160,126,35,23,'w','wood','CMLLFAAMTC');
  for(const x of [168,178,186]){rect(x,130,1,15,'w');rect(x,134,1,3,'.');}
  shell('rescue','Avalanche Rescue',135,158,27,21,'b','tile','MMLACTMMLF');
  rect(139,166,18,1,'g');rect(144,166,3,1,'.');
  shell('motor','Snowcat Shed',172,160,22,16,'s','metal','TTCACTL');
  for(const x of [177,185])rect(x,164,3,8,'o');
  for(const [x,y] of [[142,5],[192,8],[139,43],[194,53],[152,93],[196,97],[199,123],[161,151],[131,181],[178,181],[194,181],[130,151]])copse([x,y]);
  landmark('beacon','Rescue Beacon',14,156,3,3);entry('hairpin',12,159,'beacon');
  exit('saddle','South Col',199,183);
}

// Underground: four old south drifts and three east crosscuts lead to a
// double annulus. Mine galleries run on either side of the pump rooms.
function powerhouse({zone,shell,rect,cache,landmark,entry,exit}) {
  const cut=(x,y,w,h)=>rect(x,y,w,h,'.');
  for(const x of [10,32,62,96])cut(x,74,4,46);
  for(const y of [20,46,68])cut(124,y,56,4);
  cut(7,86,170,5);cut(9,115,168,5);
  cut(118,73,4,44);cut(136,8,5,112);cut(174,8,6,109);
  cut(135,7,45,5);cut(139,100,40,4);
  for(const [id,name,x,y,w,h,surface,stock] of [
    ['reserves','Emergency Rations',5,95,21,17,'tile','CMCCLMCF'],
    ['winding','Winding Room',37,93,21,19,'metal','TCALCTLT'],
    ['vaulted','Survey Vault',70,94,22,18,'tile','FFLAFMTF'],
    ['pump-hall','Pressure Hall',102,94,28,18,'metal','TTLCCTTA'],
    ['sluice','Sluice Control',147,81,23,16,'metal','LFTTMC'],
    ['refuge-b','Refuge Chamber',147,106,23,16,'tile','MCMLFA'],
  ]){
    cut(x-2,y-2,w+4,h+4);
    shell(id,name,x,y,w,h,'#',surface,stock);
    rect(x+4,y,3,1,'.');
    for(const u of [x+5,x+w-7])rect(u,y+5,2,h-10,surface==='tile'?'o':'s');
  }
  for(const x of [29,62,94,134]){cut(x,80,8,44);rect(x+3,94,2,7,'#');cache(x+2,99,'T');cache(x+5,102,'A');}
  zone('turbines','Turbine Hall',132,16,52,53,'metal');
  for(let y=-26;y<=26;y++)for(let x=-26;x<=26;x++){
    const r=Math.hypot(x,y);
    if(r>26)continue;
    const spoke=Math.min(Math.abs(x),Math.abs(y),Math.abs(Math.abs(x)-Math.abs(y)))<=2;
    rect(158+x,42+y,1,1,spoke||r<10||(r>=13&&r<21)||r>=23?'.':'#');
  }
  for(const [x,y] of [[141,36],[150,26],[164,26],[173,35],[172,48],[164,56],[150,56],[141,48]]){
    rect(x,y,2,2,'s');cache(x,y+2,'T');cache(x+1,y-1,'C');
  }
  for(const x of [149,164]){cut(x,10,4,12);cut(x,64,4,15);}
  for(const x of [18,46,80,109]){rect(x,87,3,1,'o');rect(x+4,117,3,1,'o');}
  landmark('rotor','Generator Rotor',156,40,5,5);entry('rotor-hall',161,46,'rotor');
  landmark('muckcart','Ore Tipper',42,114,5,2);entry('boring',47,117,'muckcart');
  exit('airlock','Intake Shaft',177,10);
}
