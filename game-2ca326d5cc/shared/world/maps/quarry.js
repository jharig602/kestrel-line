import {yard} from './north.js';

// A flooded excavation cut by a single conveyor. The flat benches encircle
// the pool, stepped retaining walls separate their staggered approaches.
export function quarry(){
  const w=202,h=166;
  const {cells,rect,zone,hall,landmark,entry,exit,extracts,finish}=yard(w,h);
  const dry=(x,y)=>{
    const a=Math.abs(x-101),b=Math.abs(y-83);
    if(a>94 || b>76 || a+b>137+Math.floor(4*Math.sin(x/9)))return false;
    return Math.abs(y-82)<=3 || ((x-101)/34)**2+((y-82)/25)**2>1+.06*Math.sin(y*.56);
  };
  let area=0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    if(!dry(x,y)){cells[y][x]='!';continue;}
    area++;
    cells[y][x]=[[1,0],[0,1],[-1,0],[0,-1]].some(([i,j])=>!dry(x+i,y+j))?'f':'.';
  }
  zone('belt','Belt Nine',58,79,88,7,'metal');
  zone('rim','North Bench',42,42,118,9,'road');
  zone('bend','Lower Haul',42,115,118,9,'road');
  zone('west','Mule Run',47,51,9,64,'road');
  zone('east','Shale Ramp',146,51,9,64,'road');
  const rooms=[
    ['assay','Assay House',48,15,'tile'],['office','Shift Office',85,14,'wood'],
    ['screen','Screen House',126,17,'metal'],['garage','Jack Shed',22,47,'metal'],
    ['parts','Bit Store',18,73,'metal'],['ward','Dust Clinic',21,99,'tile'],
    ['winch','Crusher Head',161,45,'metal'],['baths','Miner Baths',166,71,'tile'],
    ['depot','Powder Vault',161,98,'metal'],['canteen','Copper Canteen',47,129,'wood'],
    ['pump-hall','Sump Pumps',91,130,'metal'],['print','Survey Cabin',129,130,'wood']
  ];
  rooms.forEach(([id,name,x,y,s],i)=>hall(id,name,x,y,19,16,['b','#','s','w'][i%4],s,['FLMCCATA','CTAMLSFC','ALCLTFAM'][i%3]));
  const runs=[[3,[51,46],[150,46],[150,119],[51,119],[51,46]],[2,[42,82],[159,82]]];
  for(const [x,y,n,dy] of [[62,54,16,0],[86,54,10,0],[108,54,25,0],[68,111,24,0],[100,111,12,0],[121,111,19,0],[60,58,13,1],[60,94,11,1],[141,56,18,1],[141,95,12,1]]) {
    rect(x,y,dy?1:n,dy?n:1,'R');
    rect(x-2,y,1,1,y%2?'A':'T');
  }
  for(const x of [74,92,115,127])rect(x,x%3?81:83,3,1,'o');
  for(const [i,[x,y]] of [[37,37],[77,33],[118,28],[159,33],[41,66],[42,96],[156,68],[157,90],[39,121],[79,129],[119,135],[155,127],[89,38],[107,125],[62,71],[136,99]].entries()){
    rect(x,y,4,1,'o');rect(x+1,y+1,1,1,'TFACLM'[i%6]);rect(x+3,y+1,1,1,'LTFCAM'[i%6]);
  }
  for(const [kind,name,x,y,a,b,sx,sy] of [
    ['crusher','Jaw Crusher',32,30,5,3,32,36],['coreborer','Test Bore',71,18,3,3,75,23],
    ['hopper','Ore Hopper',151,24,4,3,154,30],['dumper','Yellow Hauler',183,60,6,3,185,66],
    ['cable','Cable Reel',181,121,4,2,178,120],['shaft','Shaft Seven',116,144,4,3,119,141],
    ['core','Core Samples',37,135,4,3,42,131],['bank','Settling Tanks',12,94,4,3,16,100]
  ]){landmark(kind,name,x,y,a,b);entry(kind,sx,sy,kind);}
  for(const [id,name,x,y,kind,approach,require] of [
    ['cut','Survey Cut',104,10,'trail','North of Shift Office'],
    ['pass','Blasting Pass',11,62,'trail','West of Jack Shed'],
    ['rail','Skip Siding',190,92,'gate','Past the Miner Baths'],
    ['slope','Tailings Road',79,153,'gate','Between the canteen and pumps'],
    ['lift','Night Lift',159,138,'gate','Above the survey cabin',{after:240}],
    ['truck','Ore Truck',146,13,'gate','North of Screen House',{fee:4800}]
  ]){exit(id,name,x,y,require);Object.assign(extracts.at(-1),{kind,approach});}
  const def=finish({id:'quarry',name:'Redwater Quarry',level:6,light:'dusk',minutes:27,danger:3,
    contour:{W:168,H:136,area,runs},blurb:'The pumps stopped on the night shift. Cross Belt Nine above the flooded pit or take the drainage galleries below.'});
  def.zones.slice(0,5).forEach(z=>z.openAir=true);
  return def;
}
