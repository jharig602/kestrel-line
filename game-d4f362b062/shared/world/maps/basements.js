/** Below street level. A stair stays in the same column on both floors.
 * Passage coordinates run along the centre of a three-metre-wide cut. */
function passages(def) {
  const street=def.floors[0].map(row=>[...row]), h=street.length, w=street[0].length;
  const cells=street.map(()=>Array(w).fill('~')), zones=[], basement=def.floors.length;
  function rect(x,y,width,height,tile='.') {
    for(let j=y;j<y+height;j++) cells[j].fill(tile,x,x+width);
  }
  function room(id,name,x,y,width,height,surface) {
    rect(x,y,width,height);
    zones.push({id,name,x0:x,y0:y,x1:x+width-1,y1:y+height-1,surface,z:basement});
  }
  function link(...points) {
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1], [u,v]=points[i];
      rect(Math.min(x,u)-1,Math.min(y,v)-1,Math.abs(x-u)+3,Math.abs(y-v)+3);
    }
  }
  function stair(x,y) {
    if(street[y][x]!=='.' || cells[y][x]!=='.') throw Error('Invalid stair in '+def.id);
    street[y][x]='<'; cells[y][x]='>';
  }
  function finish() {
    // Wall each excavation with one course of concrete. Never build terrain in the unused void.
    cells.forEach((row,y)=>row.forEach((c,x)=>{
      if(c==='~' && [[0,-1],[0,1],[1,0],[-1,0]].some(([dx,dy])=>cells[y+dy]?.[x+dx]==='.')) row[x]='#';
    }));
    return {...def, basement, zones:def.zones.concat(zones),
      floors:[street.map(r=>r.join('')),...def.floors.slice(1),cells.map(r=>r.join(''))]};
  }
  return {rect,room,link,stair,finish};
}

export function withBasement(def) {
  if(def.id==='tunnels') return def;
  const {rect,room,link,stair,finish}=passages(def);
  if(def.id==='quarry'){
    link([51,64],[51,92],[99,92],[99,68],[150,68],[150,97]);
    link([99,92],[99,126]);
    room('intake','Slurry Intake',46,59,12,11,'metal');
    room('seals','Pressure Locks',92,84,15,15,'metal');
    room('tail','Drainage Adit',94,120,11,11,'rock');
    room('refuge','Refuge Chamber',144,90,13,12,'tile');
    for(const [x,y,t] of [[47,60,'T'],[55,67,'C'],[93,85,'F'],[104,97,'S'],[95,121,'L'],[103,129,'A'],[145,91,'M'],[154,99,'T']])rect(x,y,1,1,t);
    stair(51,64);stair(99,126);stair(150,97);
  } else if(def.id==='mill'){
    link([57,55],[57,72],[82,72],[82,96],[118,96],[118,101],[153,101]);
    link([82,96],[82,108],[118,108],[118,101]);
    link([57,72],[57,100]);
    room('pulper','Pulper Pit',51,51,12,11,'metal');
    room('filter','Sand Filters',51,94,13,11,'tile');
    room('vaulted','Flood Archive',94,91,14,12,'metal');
    room('sluice','Sluice Control',147,95,13,12,'metal');
    for(const [x,y,t] of [[52,54,'T'],[61,60,'C'],[52,95,'L'],[62,102,'M'],[95,92,'F'],[106,101,'S'],[148,105,'A'],[158,96,'T']])rect(x,y,1,1,t);
    stair(57,55);stair(57,100);stair(153,101);
  } else if(def.id==='blackpine') {
    link([69,50],[69,63],[90,63],[90,49]);
    link([90,63],[106,63],[106,87]);
    room('cistern-pine','Fire Cistern',64,46,11,10,'metal');
    room('culvert','Storm Culvert',78,59,15,9,'rock');
    room('boathouse','Boat Cellar',101,83,10,9,'wood');
    rect(66,48,1,1,'M');rect(72,53,1,1,'T');rect(82,61,2,4,'#');
    rect(91,65,1,1,'C');rect(103,89,1,1,'L');rect(109,85,1,1,'A');
    stair(69,50);stair(90,49);stair(106,87);
  } else if (def.id==='checkpoint') {
    // Slip past the exposed north-south crossing or take the drain to the Seizure Store.
    link([12,29],[25,29],[25,20],[44,20],[44,16],[60,16]);
    link([12,29],[12,55]); link([12,48],[33,48],[33,20]);
    room('hideout','Smuggler’s Cellar',8,25,11,9,'wood');
    room('cistern','Runoff Tank',28,30,11,11,'metal');
    room('custody','Evidence Lockup',50,12,14,9,'tile');
    room('drain','Old Drain',8,46,12,13,'rock');
    rect(17,26,1,1,'A');rect(10,32,1,1,'C');rect(32,33,3,4,'#');rect(29,38,1,1,'T');
    rect(55,13,1,5,'s');rect(51,13,1,1,'L');rect(62,19,1,1,'F');rect(17,54,1,1,'C');
    stair(12,29); stair(60,16); stair(12,55);
  } else if (def.id==='resort') {
    link([27,29],[50,29]);link([27,29],[27,45],[42,45],[42,67]);
    link([50,29],[50,39],[58,39],[58,53],[42,53]);
    room('wine','Wine Cellar',22,24,13,11,'wood');
    room('laundry','Laundry',44,24,12,11,'tile');
    room('boiler','Boiler Room',35,41,15,15,'metal');
    room('bores','Thermal Springs',37,61,13,10,'rock');
    for(const x of [25,30]) {rect(x,25,1,3,'w');rect(x,31,1,3,'w');}
    for(const x of [39,45]) rect(x,47,2,5,'s');
    rect(23,26,1,1,'F');rect(32,32,1,1,'C');rect(45,26,1,1,'M');rect(53,33,1,1,'L');
    rect(48,26,1,6,'o');rect(36,54,1,1,'T');rect(48,43,1,1,'T');rect(47,68,1,1,'M');
    stair(27,29);stair(50,30);stair(42,67);
  } else if (def.id==='freight') {
    link([15,13],[15,34],[35,34],[35,52],[56,52],[56,75],[80,75]);
    link([15,26],[43,26],[43,40],[56,40],[56,52]);
    room('ticket','Ticket Hall',10,9,12,10,'tile');
    room('pedestrian','Foot Tunnel',12,23,12,15,'tile');
    room('switchgear','Switchgear',30,30,11,11,'metal');
    room('waiting','Waiting Room',50,47,13,11,'wood');
    room('cold','Cold Store',71,70,13,11,'metal');
    rect(13,11,1,1,'F');rect(13,31,6,1,'o');rect(21,25,1,1,'L');
    rect(34,33,2,4,'s');rect(38,32,1,1,'T');rect(51,55,1,1,'M');
    rect(74,72,1,6,'o');rect(81,79,1,1,'C');rect(78,71,1,1,'A');
    stair(15,13);stair(56,52);stair(80,75);
  } else {
    link([10,15],[28,15],[28,32],[45,32],[45,57],[65,57],[65,90],[85,90]);
    link([45,42],[57,42],[57,48],[73,48],[73,69],[65,69]);
    room('ups','Reserve Cells',6,10,12,11,'metal');
    room('bunker','Command Bunker',38,27,15,12,'tile');
    room('exchange','Exchange',52,38,12,10,'tile');
    room('cooling','Cooling Plant',59,52,13,12,'metal');
    room('escape','Escape Shaft',77,84,13,11,'rock');
    rect(12,12,2,6,'s');rect(7,19,1,1,'T');rect(47,29,1,7,'#');rect(49,36,1,1,'F');
    rect(39,28,1,1,'L');rect(54,43,1,1,'M');rect(61,54,3,5,'s');rect(68,60,1,1,'T');
    rect(80,86,1,1,'A');rect(88,93,1,1,'C');
    stair(10,15);stair(45,32);stair(85,90);
  }
  return finish();
}
