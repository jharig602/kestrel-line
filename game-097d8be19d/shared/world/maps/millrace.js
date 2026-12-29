// Two inhabited banks of a flooded mill town. The terrain, chart and collision
// use the same river cut. Three causeways and a buried conduit cross the cut.
import {yard} from './north.js';
import {makeRng} from '../../core/rng.js';

export function millrace(){
  const w=210,h=158,rng=makeRng(4217);
  const {cells,rect,zone,hall,landmark,entry,exit,extracts,finish}=yard(w,h);
  const crossings=[
    ['lock','Upper Lock',34,3,77,134,'metal'],
    ['span','Market Bridge',78,6,76,127,'road'],
    ['weir','Timber Weir',120,3,73,130,'wood']
  ];
  const runs=crossings.map(([, ,y,r,a,b])=>[r-1,[a,y],[b,y]]);
  runs.push([3,[12,78],[76,78]],[3,[127,78],[196,78]],[2,[71,17],[71,137]],[2,[135,20],[135,140]]);
  const spine=y=>104+9*Math.sin(y*.052)+3*Math.sin(y*.107);
  const dry=(x,y)=>{
    if(x<1||x>=w-1||y<1||y>=h-1)return false;
    if(crossings.some(([, ,v,r,a,b])=>Math.abs(y-v)<=r&&x>=a&&x<=b))return true;
    if(Math.abs(x-spine(y))<9+3*Math.cos(y*.1))return false;
    // Scalloped quay on the mill side, two projecting neighbourhoods opposite.
    if(x<spine(y))return x>5+Math.max(0,15-Math.abs(y-31)*1.1,13-Math.abs(y-110)*1.4)+Math.max(0,38-y, y-119)*.85+4*Math.sin(y/9)
      && y>5+Math.max(0,x-65)*.53+3*Math.sin(x/7) && y<148+5*Math.sin(x/10);
    return x<202-Math.max(0,24-Math.abs(y-27)*1.6,14-Math.abs(y-139)*1.7)-Math.max(0,32-y,y-130)*.91+5*Math.cos(y/11)
      && y>8+Math.max(0,150-x)*.45+4*Math.sin(x/8) && y<151+4*Math.sin(x/13)-Math.max(0,151-x)*.45;
  };
  let area=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(!dry(x,y)){cells[y][x]='!';continue;}
    area++;
    cells[y][x]=[[0,1],[1,0],[0,-1],[-1,0]].some(([i,j])=>!dry(x+i,y+j))?'f':'.';
  }
  const outside=(id,name,x,y,a,b,surface)=>{
    zone(id,name,x,y,a,b,surface);
    // yard zones are normal rooms by default. Keep these exposed to weather.
    open.add(id);
  };
  const open=new Set();
  for(const [id,name,y,r,a,b,surface] of crossings)outside(id,name,a,y-r,b-a+1,2*r+1,surface);
  outside('square','Flood Market',35,70,32,18,'road');
  outside('levee','Quay Road',133,20,5,121,'road');
  // The west bank is a working mill. Double doors face the wagon lane.
  hall('payroll','Wage Office',39,17,21,16,'b','wood','FFSLLTMC');
  hall('depot','Rag Warehouse',18,43,22,20,'s','metal','TACCALTFCL');
  hall('mill','Paper Machine Hall',45,42,21,24,'b','metal','TTCLAMCLTF');
  rect(54,42,4,1,'.');rect(53,65,5,1,'.');rect(26,43,5,1,'.');
  hall('sorting','Drying Loft',23,95,25,18,'w','wood','CLCTAFLC');
  hall('boiler','Steam House',54,91,13,20,'#','metal','TACMTLTC');
  hall('dispatch','Toll House',43,126,19,13,'w','wood','FLFCMA');
  // The east bank is residential, with a sheltered court and a public washhouse.
  hall('clinic','Flood Relief',146,21,23,18,'b','tile','MMFLMATL');
  hall('lodge','Pilgrim House',172,41,15,21,'w','wood','LMCFLACL');
  hall('bakehouse','Bread Kitchen',142,48,22,16,'w','tile','CFLFMLAC');
  hall('pumps','Pump Exchange',143,90,23,20,'#','metal','TCALTACMFF');
  hall('laundry','Public Washhouse',173,96,19,17,'b','tile','LMCFLMTC');
  hall('mail','Ferry Post',147,122,19,17,'w','wood','FFALCLMT');
  hall('shed','Net Mender',117,93,13,15,'s','metal','LTCTAA');
  rect(153,90,4,1,'.');rect(165,101,1,4,'.');
  // Low stalls, piled pulp and stopped vehicles break up the long approaches.
  for(const [x,y,tile] of [[36,72,'L'],[47,72,'C'],[58,72,'T'],[40,84,'F'],[53,84,'M'],
    [18,70,'A'],[25,85,'C'],[76,52,'T'],[77,65,'C'],[77,97,'A'],[74,112,'L'],
    [121,63,'M'],[141,69,'T'],[159,84,'A'],[171,71,'C'],[184,85,'L'],[175,122,'T'],[123,114,'C']]){
    rect(x,y,4,1,'o');rect(x+1,y+1,1,1,tile);
  }
  for(const [x,y,n] of [[43,74,3],[54,81,3],[67,37,3],[72,57,4],[72,101,5],[130,76,3],[131,43,4],[134,98,4],[120,118,3],[152,79,5],[92,76,3],[107,80,4]]){
    rect(x,y,n,1,'o');
  }
  for(const [kind,name,x,y,a,b,sx,sy] of [
    ['reels','Paper Reels',28,33,5,2,31,37],['paddle','Red Waterwheel',96,39,5,2,94,43],
    ['press','Scrap Press',14,87,4,3,19,90],['chimney','Banded Stack',71,129,3,3,76,132],
    ['float','Rescue Dinghy',131,26,4,2,137,29],['awning','Fish Auction Stall',187,64,5,3,184,66],
    ['gauge','Flood Gauge',113,105,2,2,112,110],['davit','Ferry Hoist',183,119,4,3,181,124]
  ]){
    landmark(kind,name,x,y,a,b);entry(kind,sx,sy,kind);
  }
  for(const [id,name,x,y,kind,approach,require] of [
    ['paper','Paper Road',12,78,'gate','Beyond the market stalls to the west'],
    ['steps','Chapel Steps',151,13,'trail','Behind Flood Relief'],
    ['barge','Grain Barge',155,142,'gate','South of Ferry Post'],
    ['ash','Ash Track',34,132,'trail','West of the Toll House'],
    ['bus','Relief Coach',196,78,'gate','East end of Market Bridge',{after:270}],
    ['skiff','Charter Skiff',65,14,'trail','North of Wage Office',{fee:3700}]
  ]){
    exit(id,name,x,y,require);
    Object.assign(extracts.at(-1),{kind,approach});
  }
  // Groves grow only on the outside banks, never in doorways or escape circles.
  const def=finish({id:'mill',name:'Millrace',level:3,light:'dusk',minutes:23,danger:2,
    contour:{W:170,H:135,area,runs},blurb:'Cross at the iron lock, fight through Flood Market or follow the buried pipe under the river.'});
  for(const q of def.zones)if(open.has(q.id))q.openAir=true;
  const fixed=[...def.extracts,...def.spawns,...def.marks.map(m=>({x:m.x+m.w/2,y:m.y+m.h/2}))];
  for(let i=0;i<1600;i++){
    const x=Math.floor(rng.range(3,w-3)),y=Math.floor(rng.range(3,h-3));
    if(x>40&&x<170&&y>20&&y<131||Math.abs(y-78)<6)continue;
    if(def.zones.some(q=>x>=q.x0-3&&x<=q.x1+3&&y>=q.y0-3&&y<=q.y1+3))continue;
    if(fixed.some(p=>Math.hypot(x+.5-p.x,y+.5-p.y)<5))continue;
    if([y-2,y-1,y,y+1,y+2].every(j=>cells[j].slice(x-2,x+3).every(v=>v==='.')))rect(x,y,1,1,'t');
  }
  def.floors[0]=cells.map(r=>r.join(''));
  return def;
}
