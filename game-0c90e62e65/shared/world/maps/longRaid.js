import {settlements} from './settlements.js';
import {reclaim,watercourse,finishBanks} from './banks.js';
import { fields } from './corridors.js';
import { districts } from './railbeds.js';
import { makeRng } from '../../core/rng.js';

// The coordinate source is the long-raid survey. Millrace is authored in survey
// coordinates, then transformed once, including basements and quest anchors.
// The same everywhere (asked for by the user: nobody was ever still there after 21 minutes of 31 to 48). It still leaves
// the long extraction walk at 2.6 m/s, a separate objective leg, and search/combat time.
import {RAID} from '../../tuning.js';
import {regions} from './historicSizes.js';
export const raidMinutes=Object.fromEntries(Object.keys(regions).map(id=>[id,RAID.DURATION/60]));
raidMinutes.mall=25; raidMinutes.tram=12; raidMinutes.garrison=25; // The current town has no pre-expansion survey.
const plans = {
  checkpoint:{
    hub:'Customs Garrison', spawn:['Red Junction','Border Depot','Crossroads','Transit Camp','Gatehouse'],
    use:'depot weigh camp records stop tanks barracks mast gate stop',
    more:[[253,190,'Rail Checkpoint','check'],[379,70,'Signal Stores','mast'],[556,261,'Vehicle Reserve','garage'],[339,227,'Inspection Shed','weigh'],[120,292,'Supply Convoy','camp']],
    tracks:[[[198,135],[198,92]],[[177,92],[177,50],[198,32],[253,40]],[[282,159],[253,159]],[[458,191],[556,261],[556,305]],[[198,262],[198,237],[103,201],[53,201]],[[339,262],[339,227],[379,164],[379,70]],[[120,292],[170,252]],[[253,92],[253,40],[504,36]],[[438,279],[448,312]],[[321,277],[321,262]]],
    gates:[[[138,92],[166,92]],[[38,96],[38,115],[46,127],[46,146],[53,154]]],
  },
  freight:{
    hub:'West Marshalling Yard',spawn:['Dry Dock','Harbour Office','Container Port','Coal Siding','Freeport'],
    use:'cargo dry market port scrap pier records cargo bridge coal',
    more:[[778,53,'Fuel Jetty','tanks'],[541,223,'Cold Store','depot'],[357,309,'Customs Bond','records'],[863,123,'Salvage Slip','scrap']],
    tracks:[[[30,225],[65,225],[239,235],[310,275]],[[339,110],[370,110],[395,85]],[[471,216],[541,223],[694,223]],[[778,53],[758,136]],[[863,123],[863,173]],[[832,251],[832,275]],[[357,309],[357,275]],[[396,85],[443,128],[471,128]],[[615,39],[615,85]],[[720,158],[722,107]],[[150,278],[150,251]]],
    gates:[[[338,68],[361,68],[395,85]],[[30,89],[30,107],[30,127]],[[213,106],[213,177],[238,206],[239,235]]],
  },
  mill:{
    hub:'Paper Mill',spawn:['Mill Cottages','Water Tower','Kiln Row','Silage Plant','Pulpworks'],
    use:'kiln mill cottages records tower hut logs logs lock silo',
    more:[[257,49,'Charcoal Pits','kiln'],[458,175,'Log Pond','pier'],[178,327,'Woodcutters Camp','camp'],[531,328,'Saw Shed','mill']],
    tracks:[[[38,119],[70,119],[83,151],[122,157]],[[122,185],[167,185],[289,138]],[[257,49],[257,111]],[[356,195],[458,175],[494,130],[478,58]],[[505,31],[505,72]],[[531,328],[534,271]],[[178,327],[189,271]],[[297,346],[297,303]],[[85,234],[122,234]],[[541,232],[543,266]]],
    gates:[[[134,78],[192,78],[209,95],[209,111]],[[134,131],[122,157]]],
  },
  blackpine:{
    hub:'Forestry Station',spawn:['North Clearing','Ranger Camp','Dry Creek','High Meadow','Pine Lodge'],
    use:'camp hut lodge farm hide meadow hut',
    more:[[176,351,'Trappers Pool','pier'],[403,353,'Old Hide','hide'],[607,307,'Fire Lookout','tower'],[682,483,'Elk Crossing','hide'],[443,497,'Lower Camp','camp'],[349,89,'Tree Nursery','farm'],[702,286,'East Bluff','hut'],[65,469,'Fish Camp','pier'],[550,430,'Burn Scar','logs']],
    tracks:[[[146,271],[176,351],[258,435],[65,469]],[[163,88],[163,110],[185,128],[239,232],[259,309]],[[278,88],[349,89],[438,204]],[[294,321],[334,294],[382,314],[403,353],[455,340],[486,329],[507,325],[543,295],[607,307],[702,286],[712,230]],[[403,353],[361,395],[365,456],[443,497],[505,465]],[[607,307],[635,364],[585,412],[682,483]],[[325,181],[334,294]],[[486,329],[455,402],[505,465]],[[591,119],[607,307]],[[693,150],[712,230]]],
    gates:[[[89,88],[203,88]],[[73,152],[73,185],[79,202]]],
  },
  resort:{
    hub:'Kestrelhorn Village',spawn:['West Cabins','Summit Hotel','Lake Club','Hillside Villas','Power Yard'],
    use:'club villas cabins bus school lodge plant lodge chapel hotel',
    more:[[411,268,'Passageway','pass'],[204,254,'Ski Tow','lift'],[703,245,'Ice Rink','rink'],[292,403,'Lower Chalets','cabins'],[512,402,'Rescue Post','camp'],[696,416,'Gondola Base','lift'],[101,387,'Piste Lodge','lodge'],[541,106,'North Lift','lift']],
    tracks:[[[204,96],[204,254],[130,310]],[[204,214],[285,212]],[[444,135],[444,172]],[[541,106],[541,59]],[[630,183],[609,175]],[[703,245],[706,122]],[[703,245],[695,327]],[[292,346],[292,403],[390,403]],[[650,371],[696,416]],[[512,402],[512,381]],[[101,387],[233,346]],[[55,283],[101,387]]],
    gates:[[[138,116],[174,116],[183,107],[183,96]],[[43,116],[43,141],[55,161],[55,185]]],
  },
  quarry:{
    hub:'Crusher Works',spawn:['Cut Stone','Dredge Works','Test Pit','Equipment Park'],
    use:'pit garage wash camp spoil rig stone belt hut wash',
    more:[[517,312,'Haul Garage','garage'],[172,273,'Aggregate Bin','silo'],[468,186,'East Ramp','pass'],[152,214,'West Ramp','pass'],[480,43,'Blasting Store','depot']],
    tracks:[[[150,119],[181,180]],[[172,273],[152,214],[208,149],[255,160],[294,150]],[[314,304],[357,261]],[[437,102],[437,156]],[[480,43],[480,156]],[[468,156],[468,236],[517,312]],[[225,367],[244,350]],[[599,105],[585,156]]],
    gates:[[[150,63],[184,63],[201,79]],[[85,119],[85,144],[89,165]]],
  },
  relay:{
    hub:'Summit Command',spawn:['Doppler Site','Radio Hill','Cable Station','Signal School','Supply Camp'],
    use:'lift mast radar camp plant air mast met garage school',
    more:[[312,310,'Ice Observatory','radar'],[119,498,'Repeater 6','mast'],[336,675,'Weather Annex','met'],[445,112,'East Notch','hut'],[164,698,'Snowcat Depot','garage'],[428,486,'Avalanche Post','hut']],
    tracks:[[[203,130],[208,178],[253,212],[312,310]],[[119,498],[112,409],[76,357]],[[312,310],[322,130]],[[286,426],[312,310],[407,342]],[[428,486],[407,342]],[[336,675],[413,640]],[[164,698],[185,615]],[[445,112],[407,226]],[[87,591],[87,615]],[[342,98],[322,130]],[[242,594],[236,556]],[[286,499],[428,486],[439,622]]],
    gates:[[[114,123],[190,123],[203,130]],[[76,177],[76,239]]],
  },
  tunnels:{hub:'Turbine Hall',spawn:['Valve Bank','Crosscut','Ore Line','Pump Control'],use:'ore valve cross',
    more:[[187,185,'Pump Control','pump'],[304,179,'Service Bays','bay'],[345,84,'Filter Hall','valve'],[49,184,'Cable Store','bay']],
    tracks:[],gates:[[[213,77],[230,77],[247,60]],[[178,116],[187,154]],[[124,117],[124,126]],[[45,116],[45,154]]]}
};
const slug=s=>s.toLowerCase().replaceAll(' ','-');
export function longRaid(base){
 const id=base.id, plan=plans[id], {w,h,roads,rail,towns}=districts[id];
 const W=base.floors[0][0].length,H=base.floors[0].length, under=id==='tunnels', mill=id==='mill';
 const rng=makeRng(w*19+h), int=rng.int, len=w*h;
 const a=Array.from({length:h},(_,y)=>[...((base.floors[0][y]||'').padEnd(w,under?'R':'.'))]);
 const def={...base,zones:base.zones.map(q=>({...q})),spawns:[{...base.spawns[0]}],extracts:base.extracts.map(q=>({...q})),posts:base.posts.map(q=>({...q})),marks:base.marks.map(q=>({...q})),fittings:base.fittings.map(q=>({...q}))};
 const sites=towns.map(({x,y,name},i)=>({x,y,name,type:plan.use.split(' ')[i]}));

 for(const [x,y,name,type] of plan.more)sites.push({x,y,name,type});
 const land={w,h,W,H,hub:plan.hub,sites,lines:[],blocks:[],props:[],hides:[],rooms:[],trees:[],pantry:[],relief:new Int16Array(len),surface:new Uint8Array(len)};
 // Open approaches for distant sightlines, measured in the final north-up grid.
 land.fields=fields[id];
 const {relief,surface}=land, safe=new Uint8Array(len);
 const fitted=(x,y)=>base.fittings.some(q=>!q.z&&x>=q.x&&x<q.x+q.w&&y>=q.y&&y<q.y+q.h);
 const within=(x,y)=>x>=1&&x<w-1&&y>=1&&y<h-1;
 const core=(x,y)=>x<W&&y<H;
 function area(x,y,rx,ry,fn){
  for(let v=Math.max(1,Math.floor(y-ry));v<=Math.min(h-2,y+ry);v++)
   for(let u=Math.max(1,Math.floor(x-rx));u<=Math.min(w-2,x+rx);u++)fn(u,v,v*w+u);
 }
 function stroke(points,r,fn){
  for(let k=1;k<points.length;k++){
   const [x,y]=points[k-1],[u,v]=points[k],n=Math.ceil(Math.hypot(u-x,v-y))||1;
   for(let j=0;j<=n;j++){const X=Math.round(x+(u-x)*j/n),Y=Math.round(y+(v-y)*j/n);
    area(X,Y,r,r,(i,b,t)=>{if((i-X)**2+(b-Y)**2<=r*r)fn(i,b,t)});
   }
  }
 }
 function line(kind,points,r,open=false){
  land.lines.push({kind,points,r,approach:open&&kind==='road'});
  stroke(points,r+2,(x,y,i)=>{safe[i]=1});
  stroke(points,r,(x,y,i)=>{
   if(core(x,y)&&!open)return;
   if(!core(x,y)||'!Rfnt.'.includes(a[y][x])||open&&a[y][x]==='o'&&!fitted(x,y)){
     a[y][x]='.';
     const gravel=kind==='trail'||kind==='drive';
     if(!gravel||!surface[i])surface[i]=kind==='rail'?4:gravel?5:1;
   }
  });
 }
 // Retain interiors and stairs. Open the survey cuts through the old rim.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(under && a[y][x]==='!')a[y][x]='R';
 }
 const reclaimed=!under&&reclaim(base,a,land);
 // Keep three small, deliberate sightlines per outdoor map. Millrace fields
 // use final map coordinates, so reserve them before turning the grid.
 if(!under)for(const [cx,cy,rx,ry] of land.fields){
   const [x,y,a0,b0]=mill?[w-1-cy,cx,ry,rx]:[cx,cy,rx,ry];
   area(x,y,a0,b0,(u,v,i)=>{
     if(((u-x)/a0)**2+((v-y)/b0)**2<1)safe[i]=1;
   });
 }
 // The raised northern edge overlooks two switchback exits below it.
 if(id==='relay')for(let x=1;x<W;x++)relief[x]=(h*.67)+650;
 const river=(points,r)=>watercourse(points,r,land,a,reclaimed);
 if(mill)river([[111,148],[110,164],[110,183],[168,196],[214,193],[250,181],[326,192],[406,144],[457,153],[482,111],[494,35],[499,0]],8);
 if(id==='freight'){
   river([[0,127],[56,131],[124,124],[185,128],[230,149],[341,151],[405,149],[438,190],[511,190],[543,149],[591,149],[623,100],[708,49],[796,54],[899,48]],12);
   river([[899,236],[853,233],[813,236]],14);
   river([[560,147],[557,90],[560,0]],10);
   river([[370,145],[378,128],[380,103]],9);
 }
 if(id==='blackpine')river([[0,419],[98,390],[126,341],[211,312],[237,271],[268,258],[290,218],[298,153],[320,78],[345,0]],7);
 if(id==='resort')river([[455,118],[473,110],[493,93],[509,87]],19);
 // Approach roads meet the highway at its first vertex. Use the same
 // surface on both sides, narrowing where buildings pinch the approach.
 for(const p of plan.gates){
   const narrow=under||['blackpine','relay','resort'].includes(id)||(id==='checkpoint'&&p[0][0]===38);
   line(under?'gallery':'road',p,narrow?3:5,true);
 }
 for(const p of roads)line(under?'gallery':'road',p,under||id==='blackpine'?4:5);
 for(const p of plan.tracks)line('trail',p,2,true);
 if(id==='relay')line('runway',[[211,541],[211,681]],7);
 if(rail)line('rail',rail,under?4:2);
 // Connections to individual compounds stop short of the main building.
 if(!under)for(const s of sites){
   let d=1e5,pt;
   for(const {points,kind} of land.lines.filter(l=>l.kind==='road'||l.kind==='trail')){
    for(let j=1;j<points.length;j++){
     let [x,y]=points[j-1],dx=points[j][0]-x,dy=points[j][1]-y;
     const t=Math.max(0,Math.min(1,((s.x-x)*dx+(s.y-y)*dy)/(dx*dx+dy*dy||1)));
     x=Math.round(x+dx*t);y=Math.round(y+dy*t);
     const gap=Math.hypot(s.x-x,s.y-y);
     if(gap<d){d=gap;pt=[x,y]}
    }
   }
   if(d>6)line('drive',[[s.x,s.y],pt],2);
 }


 function zone(name,x,y,rx,ry,s,tag,openAir=true){
   def.zones.push({id:tag||'outer-'+slug(name),name,x0:Math.max(1,x-rx),x1:Math.min(w-2,x+rx),y0:Math.max(1,y-ry),y1:Math.min(h-2,y+ry),surface:s,z:0,openAir});
 }
 zone(plan.hub,W>>1,H>>1,(W>>1)-1,(H>>1)-1);
 if(under){
   // Narrow drift, wider haul galleries and staggered, two-door back routes.
   for(const p of [
    [[247,60],[247,31],[325,31],[325,60]],[[280,60],[280,154]],
    [[325,84],[349,84],[349,185],[325,185]],[[247,124],[325,124]],
    [[45,154],[45,211]],[[85,154],[85,211]],[[187,154],[187,211]],
    [[124,184],[187,184],[247,184]],[[304,154],[304,211]],
    [[15,154],[15,230]],[[234,211],[234,232]],[[325,211],[356,211],[356,231]]
   ])line('gallery',p,2);
   function room(x,y,rx,ry,loot){
     area(x,y,rx,ry,(u,v,i)=>{a[v][u]='.';surface[i]=4;safe[i]=1});
     land.rooms.push([x,y,rx,ry]);
     if(loot)a[y-ry+1][x-rx+1]=loot;
   }
   // Service drifts taper into rooms at the edge of the original station.
   for(const p of [[[230,77],[247,94]],[[143,124],[154,136],[154,154]],[[64,117],[64,135],[85,154]]]){
     line('gallery',p,2,true);
   }
   room(247,60,5,5);room(230,77,7,5);room(154,139,6,5);room(64,135,7,4);
   const stations={ore:'winding',valve:'vault',cross:'north-line',pump:'pump-hall',bay:'refit'};
   for(const {x,y,name,type} of sites){
     room(x,y,10,8,'T');
     zone(name,x,y,10,8,'metal',undefined,false);
     def.zones.at(-1).trade=name==='Cable Store'?'bypass':name==='Filter Hall'?'sluice':stations[type];
   }
   for(const [x,y,dx,dy] of [[23,211,0,-1],[68,211,0,1],[104,211,0,-1],[153,211,0,1],[204,211,0,-1],[267,211,0,1],[293,211,0,-1],[326,104,1,0],[325,70,-1,0],[247,87,1,0],[280,98,-1,0],[124,166,1,0],[247,170,-1,0],[349,141,1,0],[187,194,-1,0],[45,171,1,0],[307,60,0,1],[259,31,0,-1],[347,211,0,-1],[85,192,1,0],[148,154,0,-1],[217,154,0,-1],[53,154,0,-1],[302,154,0,-1]]){
     line('alcove',[[x,y],[x+dx*9,y+dy*9]],1);
     room(x+dx*10,y+dy*10,int(3,5),int(3,5),rng.pick(['A','M','T','C',null]));
   }
   // Recessed equipment bays break up the gallery edges without blocking
   // a single lane of the rail bed or the parallel service road.
   for(const [x,y] of [[30,158],[66,149],[112,158],[164,149],[207,158],[266,149],[314,158],[108,205],[200,217],[256,217],[331,133]]){
     area(x,y,4,3,(u,v,i)=>{if(a[v][u]==='R'){a[v][u]='.';surface[i]=4}});
     area(x,y,2,1,(u,v)=>{if(a[v][u]==='.')a[v][u]='o'});
   }
 }else{
   finishBanks(a,w,h);
   // Relief in decimetres. Flat yards and road cuts take precedence over rock.
   const alpine=id==='relay'||id==='resort', pine=id==='blackpine';
   const wave=(x,y)=>Math.sin(x/29+y/39)+.55*Math.cos(y/19-x/28)+.34*Math.sin((x+y)/9);
   const fall=(x,y,X,Y,rx,ry)=>Math.max(0,1-((x-X)/rx)**2-((y-Y)/ry)**2);
   for(let k=0;k<len/6300;k++){
     let x=int(15,w-15),y=int(15,h-15);
     if(core(x,y))continue;
     const rx=int(9,33),ry=int(5,18);
     area(x,y,rx,ry,(u,v,i)=>{if(!core(u,v))relief[i]+=Math.round(38*fall(u,v,x,y,rx,ry)**2)});
   }
   const level=new Uint8Array(len);
   for(const s of sites)area(s.x,s.y,49,43,(x,y,i)=>{const r=Math.max(Math.abs(x-s.x),Math.abs(y-s.y));level[i]=Math.max(level[i],Math.min(20,Math.max(0,43-r)))});
   for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
     const i=x+y*w;
     const old=core(x,y);
     const edge=Math.max(x-W,y-H);
     const slope=id==='relay'?(h-y)*.67:0;
     if(old&&edge < -26){ relief[i]=Math.round(slope);continue; }
     const d=wave(x,y),noise=d+Math.sin(x*.47-y*.35)*.24;
     let cliff=relief[i]>29&&d>0, height=relief[i]+d*9;
     if(id==='resort'){
       const v=Math.max(fall(x,y,466,269,116,65),fall(x,y,533,218,55,47),fall(x,y,385,264,90,48));
       const p=Math.max(0,v+noise*.083)*Math.min(1,v*8);
       height+=p*(720+105*wave(y,x));cliff||=p>.27;
     }
     if(id==='relay'){
       const edge=Math.max(0,1-y/(65+noise*12));
       const knob=fall(x,y,87,591,88,61),spur=fall(x,y,111,409,100,57);
       const rise=knob*190+spur*130+edge*740;
       height+=rise+(h-y)*.67;
       cliff||=edge>.2||knob>.52&&knob<.69||spur>.49&&spur<.6;
     }
     if(id==='quarry'){
       const [, [x0,y0],[x1,y1]]=rail;
       const cut=Math.abs(y-(y0+(y1-y0)*Math.min(1,Math.max(0,(x-x0)/(x1-x0))))+noise*3);
       height-=cut<22?185:cut<36?118:cut<49?56:0;
       cliff=cut<52?[22,36,49].some(t=>Math.abs(cut-t)<1.6):cliff;
     }
     const blend=level[i]/20;
     if(blend){
       const yard=sites.find(s=>Math.max(Math.abs(x-s.x),Math.abs(y-s.y))<43);
       const pad=id==='relay'&&yard?(h-yard.y)*.67+(yard.name==='Doppler Site'?170:yard.name==='Radio Hill'?115:0):0;
       height=height*(1-blend)+blend*pad;
     }
     // Ease ridgelines into the existing street grid rather than ending
     // relief in a cliff along the original rectangle.
     const transition=Math.min(1,Math.max(0,(edge+26+noise*4)/47));
     relief[i]=Math.round(slope+(height-slope)*transition*transition*(3-2*transition));
     if(old)continue;
     if(cliff&&!safe[i]&&!level[i]&&a[y][x]==='.')a[y][x]='R';
   }
   function clear(x,y,rx,ry){
     if(x-rx<2||x+rx>w-3||y-ry<2||y+ry>h-3)return false;
     for(let v=y-ry;v<=y+ry;v++)for(let u=x-rx;u<=x+rx;u++)if(core(u,v)||safe[v*w+u]||a[v][u]!=='.')return false;
     return true;
   }
   function locate(x,y,rx,ry,dist){
    for(let r=0;r<dist;r+=3)for(let i=0;i<16;i++){
     const u=x+Math.round(Math.cos(i*.393)*r),v=y+Math.round(Math.sin(i*.393)*r);
     if(clear(u,v,rx+2,ry+2))return [u,v];
    }
   }
   function house(s,X,Y,rx,ry,wall,loot,k){
     const c=locate(X,Y,rx,ry,46); if(!c)return;
     const [x,y]=c,tag='out-'+slug(s.name)+'-'+k;
     const material=wall==='w'?'wood':wall==='s'?'metal':'tile';
     area(x,y,rx+2,ry+2,(u,v,i)=>{
       safe[i]=1;const dx=Math.abs(x-u),dy=Math.abs(y-v);
       if(dx>rx||dy>ry)return;
       surface[i]=0;
       if(dy===ry&&dx>1||dx===rx&&dy>1)a[v][u]=(dx===4||dy===4)&&wall!=='s'?'g':wall;
       if(dx<rx&&dy<ry&&rx>=9&&u===x+3&&dy>1)a[v][u]=wall;
     });
     zone(s.name,x,y,rx,ry,material,tag,false);
     const pantry=!k&&['camp','cabins','cottages','school','barracks','hotel','lodge','market','records','farm','hut','garage','club','depot','mill','tower','stone','bus','plant','radar','dry','lock'].includes(s.type);
     a[y-ry+1][x-rx+1]=pantry?'L':loot;
     if(pantry)land.pantry.push([x-rx+1,y-ry+1]);
     if(rx>6){a[y+ry-1][x+rx-1]=rng.pick(['C','T','L','M']);a[y-ry+1][x+rx-2]='o'}
     land.blocks.push({x,y,rx,ry,wall,tag,type:s.type,unit:k});
     return true;
   }
   function prop(x,y,rx,ry,type,tile,dist=13){
     const c=locate(x,y,rx,ry,dist);if(!c)return;
     [x,y]=c;
     area(x,y,rx,ry,(u,v,i)=>{a[v][u]=tile;safe[i]=1});
     land.props.push({x,y,rx,ry,type});
   }
   if(id==='checkpoint'){
     // Gate towers occupy the same tiles used for cover and visibility.
     for(const [x,y] of [[178,77],[185,103],[40,166],[68,166],[246,184],[260,196]])prop(x,y,1,1,'sentry','v',22);
     for(const [x,y] of [[196,78],[24,169],[241,194],[266,185]])prop(x,y,3,1,'truck','v',16);
   }
   for(const s of sites){
     const {x,y,name,type}=s;
     const industrial='depot cargo dry plant silo garage mill coal scrap logs kiln weigh belt wash stone tanks rig'.split(' ').includes(type);
     const simple=['hide','hut','meadow','pass','pit','spoil','pier','stop','mast'].includes(type);
     const R=simple?13:industrial?34:27;
     zone(name,x,y,R,R);
     area(x,y,R,R,(u,v,i)=>{if(!core(u,v)&&!safe[i]&&a[v][u]==='.'&&industrial&&Math.hypot(u-x,v-y)<R+3*Math.sin(.31*u+.24*v)+3*Math.cos(.23*u-.17*v))surface[i]=5});
     const wall=industrial?'s':pine||['lodge','villas','cabins','cottages','farm','hide','pier','chapel'].includes(type)?'w':alpine?'#':'b';
     const loot=industrial?'T':type==='camp'||type==='school'?'M':type==='records'?'F':type==='barracks'||type==='check'?'A':'C';
     const layouts={
      hotel:[[-14,-10,13,9],[13,-5,8,14],[2,18,14,5]],barracks:[[-9,-32,12,5],[15,-31,9,5],[31,16,9,5]],
      check:[[-13,-12,4,6],[13,10,4,6]],air:[[-22,13,14,6],[19,13,9,6]],chapel:[[0,0,6,13]],
      records:[[0,-8,10,7],[-15,11,6,5]],pass:[],meadow:[],pit:[],spoil:[],hide:[[4,0,3,3]],
      dry:[[0,9,17,6]],cargo:[[0,0,12,6]],club:[[0,0,13,7],[17,14,6,6]],
      cabins:[[-15,-14,6,5],[8,-17,6,5],[-8,9,6,5],[14,12,6,5]],
      stop:[[-8,0,6,4]],market:[[-14,-9,10,6],[9,-9,8,6],[0,11,13,5]],
     };
     const layout=layouts[type]||(['villas','cottages','farm'].includes(type)?layouts.cabins:simple?[[0,0,5,4]]:industrial?[[-13,-8,12,8],[13,-9,7,8]]:[[0,-10,10,6],[14,8,6,5],[-12,10,5,5]]);
     layout.forEach(([dx,dy,r,b],k)=>house(s,x+dx,y+dy,r,b,wall,loot,k));

     const art=({mast:'antenna',radar:'dish',tower:'tank',silo:'tank',kiln:'tank',tanks:'tank',cargo:'box',dry:'crane',pier:'crane',coal:'wagon',belt:'conveyor',logs:'timber',garage:'truck',scrap:'truck',rig:'derrick',bus:'bus',plant:'transformer',camp:'tent',lift:'lift',check:'barrier',stone:'stone',spoil:'stone',pit:'stone',weigh:'truck',gate:'barrier',met:'antenna',wash:'tank',school:'bus',port:'box',bridge:'barrier',mill:'timber',hide:'timber',barracks:'truck',rink:'barrier'})[type];
     const count={box:12,stone:7,timber:7,antenna:2,tank:3,tent:4,barrier:4,truck:3,transformer:5,bus:3}[art]||1;
     if(art)for(let k=0;k<count;k++){
       const round=['tank','dish','crane','lift','derrick'].includes(art),low=['stone','barrier','timber','transformer'].includes(art);
       prop(x+(k%3-1)*11,y+(type==='cargo'?0:14)+Math.floor(k/3)*6,round?3:art==='conveyor'?11:art==='antenna'?1:3,round?3:1,art,low?'o':'v',24);
     }
   }
   // Forest density varies locally. The logging cuts, soft clearings and trails
   // remain continuous, even through the two stands around Cedar Hollow.
   for(let n=0;n<len/(pine?28:alpine?70:mill?45:105);n++){
    const x=int(3,w-4),y=int(3,h-4),i=y*w+x;
    if(core(x,y)||safe[i]||level[i]>5||a[y][x]!=='.')continue;
    const dense=pine&&(fall(x,y,392,325,88,71)>0||fall(x,y,579,303,65,36)>0);
    if(!dense&&wave(x,y)+wave(y/2,x/2)<.62)continue;
    a[y][x]='t';land.trees.push([x,y]);
    if(dense&&rng.chance(.045))prop(x+4,y+3,2,0,'timber','o',4);
   }
   // Stalled traffic, equipment and cover off the shoulders of the long roads.
   for(const l of land.lines.filter(l=>l.kind==='road'||l.kind==='rail')){
     for(let j=1;j<l.points.length;j++){
      const [x,y]=l.points[j-1],[u,v]=l.points[j],d=Math.hypot(u-x,v-y);
      for(let t=31;t<d-10;t+=int(39,77)){
       const X=Math.round(x+(u-x)*t/d),Y=Math.round(y+(v-y)*t/d);
       const type=l.kind==='rail'?'wagon':pine?'timber':alpine?'snowcat':rng.pick(['truck','barrier','car']);
       prop(X,Y,3,1,type,type==='barrier'||pine?'o':'v',19);
      }
     }
   }

   // Grow small companion stands near existing trunks. Keep logging
   // lanes, field reservations and approach clearances untouched.
   const grove=makeRng(w*97+h);
   if(id!=='quarry'&&id!=='freight')for(const [x,y] of land.trees.slice()){
     if(!grove.chance(pine?.36:alpine?.47:.6))continue;
     const angle=grove.range(0,6.283);
     for(let j=0;j<3;j++){
       const d=grove.range(2.3,7),u=x+Math.round(d*Math.cos(angle+j)),v=y+Math.round(d*Math.sin(angle+j));
       if(!clear(u,v,1,1)||level[v*w+u]||surface[v*w+u])continue;
       a[v][u]='t';land.trees.push([u,v]);
     }
   }
   // Extend stands across both sides of the old survey edge. Old
   // buildings, road approaches, sightlines and extraction circles stay free.
   const fringe=makeRng(653*W+H);
   for(let t=0;t<(W+H)*7;t++){
     const east=fringe.chance(.5);
     const x=east?W+fringe.int(-32,53):fringe.int(4,W+31);
     const y=east?fringe.int(4,H+31):H+fringe.int(-32,53), i=y*w+x;
     if(a[y][x]!=='.'||safe[i]||surface[i]||core(x,y)&&!reclaimed[i])continue;
     if(wave(x,y)+Math.sin(x*.18-y*.14)<.18||fringe.chance(pine?.23:.61))continue;
     if(sites.some(p=>Math.hypot(p.x-x,p.y-y)<21)||def.extracts.some(p=>Math.hypot(p.x-x,p.y-y)<6))continue;
     if(id==='quarry'&&fringe.chance(.72))continue;
     a[y][x]='t';land.trees.push([x,y]);
   }
   // Break up only the bare stretches. Preserve the reserved sightlines,
   // roads, approaches and yards. Distances are measured from solid cover.
   const gapRng=makeRng(w*101+h);
   const radius=pine||mill?19:22;
   function exposed(x,y){
     for(let v=y-radius;v<=y+radius;v++)for(let u=x-radius;u<=x+radius;u++){
       if((u-x)**2+(v-y)**2<=radius**2 && !'.!'.includes(a[v][u]))return false;
     }
     return true;
   }
   for(let n=0;n<len/165;n++){
     const x=gapRng.int(radius+2,w-radius-3),y=gapRng.int(radius+2,h-radius-3);
     if(core(x,y)||safe[y*w+x]||!clear(x,y,4,4)||!exposed(x,y))continue;
     if(id==='quarry'||(alpine&&gapRng.chance(.58))){
       prop(x,y,3,1,'stone','o',1);
       prop(x+9,y+gapRng.int(-5,5),3,1,'stone','o',1);
     }else if(id==='freight'&&surface[y*w+x]===5){
       prop(x,y,3,1,'box','v',1);
     }else{
       // Irregular tree groups with walkable space between the trunks.
       const count=gapRng.int(3,pine?9:6);
       for(let j=0;j<count;j++){
         const u=j?x+gapRng.int(-7,7):x,v=j?y+gapRng.int(-6,6):y;
         if(!clear(u,v,1,1))continue;
         a[v][u]='t';land.trees.push([u,v]);
       }
     }
   }
 }


 // A continuous rim also prevents row-wrap on navigation grids.
 const rim=under||id==='relay'||id==='resort'?'R':'f';
 for(let y=0;y<h;y++)for(const x of [0,w-1])a[y][x]=rim;
 for(let x=0;x<w;x++)for(const y of [0,h-1])a[y][x]=rim;
 const free=(x,y,r)=>{for(let j=y-r;j<=y+r;j++)for(let k=x-r;k<=x+r;k++)if(!within(k,j)||a[j][k]!=='.')return false;return true};
 function near(X,Y,r=1){
   for(let d=0;d<70;d++)for(let j=-d;j<=d;j++)for(const [x,y] of [[X+j,Y-d],[X+j,Y+d],[X-d,Y+j],[X+d,Y+j]])if(free(x,y,r))return {x:x+.5,y:y+.5,z:0};
   throw Error('No landing at '+X+','+Y);
 }
 if(id==='relay'){
   Object.assign(def.spawns[0],near(51,23,2));
   for(const e of def.extracts)if(e.y<12)Object.assign(e,near(Math.floor(e.x),20));
 }
 for(const [k,name] of plan.spawn.entries()){
   const s=sites.find(q=>q.name===name);
   def.spawns.push({id:slug(name),name,radius:2,...near(s.x,s.y,2),featured:k<({checkpoint:1,freight:2,mill:2,blackpine:1,resort:1,quarry:1,relay:2}[id]||0)});
 }
 def.spawns[0].name=plan.hub;
 const north=id==='relay'?86:12;
 const ends=under?[[234,230,'South Cut'],[15,228,'West Break'],[356,228,'Last Convoy','time'],[347,84,'East Vent'],[311,31,'Lift House','fee']]:
 [[w-12,north+6,'East Spur'],[16,h-12,'West Break'],[Math.floor(w*.64),h-12,'South Cut'],[Math.floor(w*.33),h-12,'Shuttle Stop','fee'],[Math.floor(w*.63),north,'Night Patrol','time'],[w-12,Math.floor(h*.38),'Motor Transfer','fee'],[w-12,h-12,'Last Convoy','time'],[Math.floor(w*.36),north,'North Pass']];
 for(const [x,y,name,rule] of ends){
   const pos=near(x,y,1);
   const label=mill?({'East Spur':'North Spur','West Break':'South Break','South Cut':'East Cut','North Pass':'West Pass'}[name]||name):name;
   def.extracts.push({id:'outer-'+slug(name),name:label,...pos,radius:2,kind:under?'gate':rule?'gate':'trail',approach:label,require:rule==='fee'?{fee:1800}:rule?{after:Math.round(raidMinutes[id]*(name==='Last Convoy'?.60:.32))*60}:null});
 }
 if(id==='blackpine')land.hides=[[344,307],[392,323],[404,353],[435,363],[455,340],[507,325],[571,297],[607,307],[365,456]].map(([x,y])=>near(x,y,1));
 def.minutes=raidMinutes[id];
 def.floors=[a.map(row=>row.join('')),...base.floors.slice(1).map(rows=>Array.from({length:h},(_,y)=>(rows[y]||'').padEnd(w,'~')))];
 def.contour={W,H,area:len,runs:[]};
 def.land=land;
 // Keep the old track bed and footpaths in the same coordinate frame
 // as the rest of the district, including the turned mill.
 land.localRuns=base.contour.runs.map(([r,...points])=>[r,...points]);
 if(mill)rotateMill(def);
 if(!under)settlements(def);
 def.contour.runs=land.lines.filter(l=>['road','gallery','runway','rail'].includes(l.kind)).map(l=>[l.r,...l.points]);
 return def;
}
function rotateMill(def){
 const l=def.land,{w,h}=l;
 def.floors=def.floors.map(rows=>Array.from({length:w},(_,y)=>rows.map(r=>r[w-1-y]).join('')));
 for(const k of ['relief','surface']){
   const old=l[k],out=new old.constructor(old.length);
   for(let i=0;i<old.length;i++)out[(w-1-i%w)*h+Math.floor(i/w)]=old[i];
   l[k]=out;
 }
 for(const p of [...def.spawns,...def.extracts,...def.posts])[p.x,p.y]=[p.y,w-p.x];
 for(const p of [...def.marks,...def.fittings])[p.x,p.y,p.w,p.h]=[p.y,w-p.x-p.w,p.h,p.w];
 for(const q of def.zones)[q.x0,q.y0,q.x1,q.y1]=[q.y0,w-1-q.x1,q.y1,w-1-q.x0];
 for(const p of [...l.sites,...l.blocks,...l.props]){
   [p.x,p.y]=[p.y,w-1-p.x];
   if('rx' in p)[p.rx,p.ry]=[p.ry,p.rx];
 }
 const turn=([x,y])=>[y,w-1-x];
 for(const line of l.lines)line.points=line.points.map(turn);
 l.localRuns=l.localRuns.map(([r,...points])=>[r,...points.map(turn)]);
 l.trees=l.trees.map(turn);
 l.pantry=l.pantry.map(turn);
 const approaches={paper:'Beyond the market stalls to the south',barge:'East of Ferry Post',ash:'South of the Toll House',bus:'North end of Market Bridge',skiff:'West of Wage Office'};
 for(const e of def.extracts)if(approaches[e.id])e.approach=approaches[e.id];
 [l.w,l.h,l.W,l.H]=[h,w,l.H,l.W];
 def.contour.W=l.W;def.contour.H=l.H;
}
