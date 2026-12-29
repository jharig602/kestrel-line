// Blackpine is one continuous watershed. Trails, trees, caches and the map
// drawing all use the same paths. Coordinates are metres from the northwest.
import { yard } from './north.js';
import { makeRng } from '../../core/rng.js';

export function reserve(){
  const w=174,h=148, rng=makeRng(3077);
  const {zone,rect,landmark,entry,exit,cells,finish}=yard(w,h);
  const trails=[
    [[3,65],[23,62],[44,70],[71,61],[90,62],[112,74],[145,73],[170,90]],
    [[55,4],[49,25],[57,45],[44,70],[45,89],[33,108],[18,132]],
    [[104,4],[109,19],[99,43],[90,62],[86,89],[99,112],[85,143]],
    [[109,19],[128,42],[151,51],[145,73],[151,95],[129,119],[99,112]],
    [[45,89],[65,103],[86,89]]
  ];
  const protectedGround=new Set();
  function clear(x,y,r) {
    for(let j=Math.floor(y-r);j<=y+r;j++)for(let i=Math.floor(x-r);i<=x+r;i++)
      if(Math.hypot(i-x,j-y)<=r)protectedGround.add(j*w+i);
  }
  for(const [i,line] of trails.entries()) for(let n=1;n<line.length;n++){
    const [x,y]=line[n-1],[u,v]=line[n];
    for(let k=0;k<=50;k++) clear(x+(u-x)*k/50,y+(v-y)*k/50,i?2:3.4);
  }
  // A broad firebreak and a high meadow let squads skirt the tree cover.
  zone('meadow','Elk Meadow',53,72,29,24,'snow');clear(67,83,16);
  zone('burn','Lightning Scar',66,12,24,27,'rock');clear(77,25,13);
  zone('landing','Log Landing',115,50,31,19,'snow');clear(132,61,16);
  zone('tarn','Dry Tarn',48,113,28,18,'rock');clear(62,122,12);
  zone('orchard','Old Orchard',12,75,22,22,'snow');clear(22,86,14);
  for(let i=0;i<4;i++)for(let j=0;j<5;j++)rect(14+i*5,77+j*4,1,1,'t');
  for(const [x,y,len] of [[73,17,4],[76,32,6],[62,117,7],[55,123,4],[68,128,4],[80,25,3],[120,53,7],[133,57,9],[124,64,6]])rect(x,y,len,1,'o');

  function lodge(id,name,x,y,a,b,wall,surface,stock,door){
    zone(id,name,x,y,a,b,surface);
    rect(x,y,a,b,wall);rect(x+1,y+1,a-2,b-2,'.');
    rect(x+door,y+b-1,3,1,'.');rect(x,y+3,1,2,'.');
    rect(x+a-1,y+b-5,1,2,'.');rect(x+2,y,3,1,'g');
    for(let i=0;i<stock.length;i++){
      const u=x+1+Math.floor(i/2)*2;
      rect(i%2 && u>=x+door && u<x+door+3?x+a-2:u,y+(i%2?b-2:1),1,1,stock[i]);
    }
    for(let j=y-2;j<=y+b+1;j++)for(let i=x-2;i<=x+a+1;i++)protectedGround.add(j*w+i);
  }
  lodge('ranger','Ranger House',24,15,19,13,'w','wood','FFLACMTL',11);
  rect(31,15,1,7,'w');rect(32,21,3,1,'w');
  lodge('rescue','Helitack Base',60,43,16,12,'s','tile','MMFLMCTA',4);
  lodge('mill','Saw Hall',115,29,26,17,'s','metal','TTCCLTAFCT',16);
  rect(121,29,5,1,'.');rect(140,36,1,4,'.');rect(129,31,1,7,'f');
  lodge('payroll','Mill Payroll',145,32,14,10,'b','wood','FSLFCA',7);
  lodge('hides','Trapper’s Cabin',9,40,12,10,'w','wood','LCATM',6);
  lodge('outfit','Canoe Hire',101,83,23,11,'w','wood','CTLCFCMA',13);
  rect(107,89,1,5,'w');rect(110,89,5,1,'w');
  lodge('seed','Seed Bank',116,120,18,15,'#','tile','FLMCTCFA',10);
  rect(116,126,6,1,'g');rect(129,126,5,1,'g');
  lodge('bunk','Planting Crew',24,114,17,12,'w','wood','LLMACCTM',9);
  lodge('shed','Trail Garage',144,103,16,11,'s','metal','ATCTCL',8);
  rect(144,106,1,4,'.');
  lodge('watch','Fire Watch',84,44,12,9,'w','wood','FFLA',6);
  // Distinct silhouettes at each entry, clear of the extraction circles.
  for(const [kind,name,x,y,a,b,sx,sy] of [
    ['tower','Fire Tower',19,20,3,3,16,24],['kilns','Charcoal Kilns',92,10,5,2,96,14],
    ['skidder','Timber Skidder',144,18,5,3,142,22],['hide','Deer Blind',159,68,3,2,156,66],
    ['canoes','Canoe Rack',148,128,5,2,146,125],['silo','Seed Hopper',104,131,3,3,101,129],
    ['windfall','The Windthrow',11,112,5,2,17,111],['tent','Survey Camp',7,73,4,3,13,75]
  ]){
    landmark(kind,name,x,y,a,b);entry(kind,sx,sy,kind);
    clear(sx,sy,4);clear(x+a/2,y+b/2,5);
  }
  for(const [id,name,x,y,require] of [
    ['ford','West Ford',4,65],['firetrail','Fire Road',55,4],['haul','Haul Road',169,90],
    ['trailhead','South Trailhead',85,143],['resupply','Ranger Pickup',104,4,{after:360}],
    ['outfitter','Guide’s Truck',18,132,{fee:4500}]
  ]) {exit(id,name,x,y,require);clear(x,y,5);}
  // Cache pairs along trails. Keep the middle of the track clear.
  for(const [x,y] of [[21,64],[42,72],[53,38],[18,92],[64,91],[45,107],[70,112],[74,47],
    [91,74],[88,101],[92,116],[105,56],[139,76],[158,87],[138,116],[125,96],[32,32],
    [81,34],[101,24],[69,76],[62,126],[116,63],[82,134],[152,56],[46,17]]){
    const c=rng.pick(['C','A','M','T','L']);
    rect(x,y,1,1,c);rect(x+2,y+1,1,1,rng.pick(['C','T','A','M']));clear(x+1,y,3);
  }
  // Clustered growth, with one free tile around every trunk.
  for(let i=0;i<190;i++){
    const u=rng.range(1,w-1),v=rng.range(1,h-1);
    for(let j=0;j<10;j++){
      const x=Math.round(u+rng.range(-7,7)),y=Math.round(v+rng.range(-7,7));
      if(x<2||y<2||x>=w-2||y>=h-2||protectedGround.has(y*w+x))continue;
      if([y-1,y,y+1].some(k=>cells[k].slice(x-1,x+2).some(c=>c!=='.')))continue;
      rect(x,y,1,1,j===1?'R':'t');clear(x,y,2.65);
    }
  }
  return finish({id:'blackpine',name:'Blackpine Timberlands',trails,level:4,minutes:29,danger:2,light:'dusk',
    blurb:'Follow the logging tracks to the sawmill, cross the exposed meadow or take the storm culvert under the firebreak.'});
}
