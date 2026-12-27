import { districts } from './railbeds.js';
import { makeRng } from '../../core/rng.js';

// The coordinate source is the long-raid survey. Millrace is authored in survey
// coordinates, then transformed once, including basements and quest anchors.
// Budget includes the long extraction walk at 2.6 m/s, a separate
// objective leg, and search/combat time. Keep the close-quarters raid short.
import {regions} from './longRaids.js';
export const raidMinutes=Object.fromEntries(Object.entries(regions).map(([id,a])=>[id,a[2]]));
const plans = {
  checkpoint:{
    hub:'Customs Garrison', spawn:['Red Junction','Border Depot','Crossroads','Transit Camp','Gatehouse'],
    use:'depot weigh camp records stop tanks barracks mast gate stop',
    more:[[302,203,'Rail Checkpoint','check'],[527,70,'Signal Stores','mast'],[842,345,'Vehicle Reserve','garage'],[455,276,'Inspection Shed','weigh'],[120,409,'Supply Convoy','camp']],
    tracks:[[[205,135],[205,92]],[[354,159],[302,159]],[[713,255],[841,345],[841,435]],[[205,348],[205,297],[103,225],[53,225]],[[455,348],[455,276],[526,164],[526,70]],[[120,409],[170,325]],[[302,92],[302,40],[750,40]],[[631,381],[650,448]],[[424,378],[424,348]]],
    gates:[[137,109,185,92],[46,117,53,163],[159,33,193,92]],
  },
  freight:{
    hub:'West Marshalling Yard',spawn:['Dry Dock','Harbour Office','Container Port','Coal Siding','Freeport'],
    use:'cargo dry market port scrap pier records cargo bridge coal',
    more:[[958,53,'Fuel Jetty','tanks'],[603,250,'Cold Store','depot'],[357,369,'Customs Bond','records'],[1085,123,'Salvage Slip','scrap']],
    tracks:[[[30,253],[65,253],[239,267],[310,322]],[[497,241],[603,250],[831,250]],[[958,53],[924,138]],[[1085,123],[1085,182]],[[1038,289],[1038,322]],[[357,369],[357,322]],[[396,85],[455,128],[497,128]],[[713,39],[713,85]],[[870,161],[870,110]],[[150,327],[150,290]]],
    gates:[[339,64,401,85],[338,110,395,151],[14,108,30,134],[213,108,213,155]],
  },
  mill:{
    hub:'Paper Mill',spawn:['Mill Cottages','Water Tower','Kiln Row','Silage Plant','Pulpworks'],
    use:'kiln mill cottages records tower hut logs logs lock silo',
    more:[[265,49,'Charcoal Pits','kiln'],[532,175,'Log Pond','pier'],[178,385,'Woodcutters Camp','camp'],[628,386,'Saw Shed','mill']],
    tracks:[[[122,187],[167,187],[307,138]],[[265,49],[265,111]],[[396,201],[532,175],[594,104]],[[594,31],[594,72]],[[628,386],[628,300]],[[178,385],[178,344]],[[318,411],[318,352]],[[85,255],[122,255]],[[642,253],[642,296]]],
    gates:[[184,78,218,111],[130,119,122,166],[42,113,58,172]],
  },
  blackpine:{
    hub:'Forestry Station',spawn:['North Clearing','Ranger Camp','Dry Creek','High Meadow','Pine Lodge'],
    use:'camp hut lodge farm hide meadow hut',
    more:[[176,535,'Trappers Pool','pier'],[628,540,'Old Hide','hide'],[1093,426,'Fire Lookout','tower'],[1264,860,'Elk Crossing','hide'],[720,896,'Lower Camp','camp'],[507,89,'Tree Nursery','farm'],[1310,373,'East Bluff','hut'],[65,825,'Fish Camp','pier'],[963,731,'Burn Scar','logs']],
    tracks:[[[79,202],[156,319],[176,535],[299,742],[65,825]],[[345,88],[507,89],[708,204]],[[380,460],[472,395],[581,444],[628,540],[748,508],[817,481],[865,470],[947,397],[1093,426],[1310,373],[1332,236]],[[628,540],[534,644],[542,795],[720,896],[861,816]],[[1093,426],[1156,566],[1044,685],[1264,860]],[[452,181],[472,395]],[[817,481],[748,660],[861,816]],[[1056,119],[1093,426]],[[1288,150],[1332,236]]],
    gates:[[186,115,211,88],[104,179,79,210],[177,159,239,232]],
  },
  resort:{
    hub:'Kestrelhorn Village',spawn:['West Cabins','Summit Hotel','Lake Club','Hillside Villas','Power Yard'],
    use:'club villas cabins bus school lodge plant lodge chapel hotel',
    more:[[660,360,'Passageway','pass'],[204,324,'Ski Tow','lift'],[1305,302,'Ice Rink','rink'],[396,700,'Lower Chalets','cabins'],[882,698,'Rescue Post','camp'],[1288,733,'Gondola Base','lift'],[101,659,'Piste Lodge','lodge'],[947,106,'North Lift','lift']],
    tracks:[[[204,96],[204,324],[135,456]],[[731,135],[731,172]],[[947,106],[947,59]],[[1142,183],[1102,176]],[[1305,302],[1305,125]],[[1305,302],[1287,509]],[[396,555],[396,700],[603,700]],[[1186,618],[1288,733]],[[882,698],[882,645]],[[101,659],[265,555]],[[55,398],[101,659]]],
    gates:[[165,107,196,96],[54,139,55,193],[143,137,216,211]],
  },
  quarry:{
    hub:'Crusher Works',spawn:['Cut Stone','Dredge Works','Test Pit','Equipment Park'],
    use:'pit garage wash camp spoil rig stone belt hut wash',
    more:[[626,360,'Haul Garage','garage'],[172,306,'Aggregate Bin','silo'],[559,186,'East Ramp','pass'],[152,224,'West Ramp','pass'],[576,43,'Blasting Store','depot']],
    tracks:[[[172,306],[152,224],[208,149],[266,160],[320,150]],[[347,350],[407,289]],[[516,102],[516,156]],[[576,43],[576,156]],[[559,156],[559,255],[626,360]],[[226,437],[252,414]],[[739,105],[720,156]]],
    gates:[[177,82,211,79],[80,127,89,174],[158,117,185,174]],
  },
  relay:{
    hub:'Summit Command',spawn:['Doppler Site','Radio Hill','Cable Station','Signal School','Supply Camp'],
    use:'lift mast radar camp plant air mast met garage school',
    more:[[353,333,'Ice Observatory','radar'],[119,611,'Repeater 6','mast'],[389,873,'Weather Annex','met'],[551,112,'East Notch','hut'],[164,906,'Snowcat Depot','garage'],[525,593,'Avalanche Post','hut']],
    tracks:[[[119,611],[112,479],[76,403]],[[353,333],[369,130]],[[315,505],[353,333],[495,380]],[[525,593],[495,380]],[[389,873],[504,821]],[[164,906],[185,784]],[[551,112],[495,226]],[[87,748],[87,784]],[[398,98],[369,130]],[[249,753],[249,704]],[[315,613],[525,593],[542,794]]],
    gates:[[190,103,210,130],[76,175,76,249],[187,167,249,212]],
  },
  tunnels:{hub:'Turbine Hall',spawn:['Valve Bank','Crosscut','Ore Line','Pump Control'],use:'ore valve cross',
    more:[[187,185,'Pump Control','pump'],[304,179,'Service Bays','bay'],[345,84,'Filter Hall','valve'],[49,184,'Cable Store','bay']],
    tracks:[],gates:[[220,70,249,60],[178,110,187,154],[124,115,124,154],[45,110,45,154]]}
};
const slug=s=>s.toLowerCase().replaceAll(' ','-');
export function longRaid(base){
 const id=base.id, plan=plans[id], {w,h,roads,rail,towns}=districts[id];
 const W=base.floors[0][0].length,H=base.floors[0].length, under=id==='tunnels', mill=id==='mill';
 const rng=makeRng(w*19+h), int=rng.int, len=w*h;
 const a=Array.from({length:h},(_,y)=>[...((base.floors[0][y]||'').padEnd(w,under?'R':'.'))]);
 const def={...base,zones:base.zones.map(q=>({...q})),spawns:[{...base.spawns[0]}],extracts:base.extracts.map(q=>({...q})),posts:base.posts.map(q=>({...q})),marks:base.marks.map(q=>({...q})),fittings:base.fittings.map(q=>({...q}))};
 const sites=towns.map(({x,y,name},i)=>({x,y,name,type:plan.use.split(' ')[i]}));
 if(id==='quarry'){sites[3].y=102;sites[5].y=350;}
 for(const [x,y,name,type] of plan.more)sites.push({x,y,name,type});
 const land={w,h,W,H,hub:plan.hub,sites,lines:[],blocks:[],props:[],hides:[],rooms:[],trees:[],pantry:[],relief:new Int16Array(len),surface:new Uint8Array(len)};
 // Open approaches for distant sightlines, measured in the final north-up grid.
 land.fields={
   checkpoint:[[185,416,30,28],[605,115,30,25],[794,45,32,27]],
   freight:[[241,374,32,27],[598,367,25,22],[892,367,32,28]],
   mill:[[136,38,24,18],[297,353,33,27],[332,605,28,24]],
   blackpine:[[374,45,29,28],[829,45,30,22],[1214,45,32,28]],
   resort:[[353,45,32,28],[822,738,32,26],[1291,45,30,28]],
   quarry:[[283,38,28,24],[472,38,26,25],[654,45,32,30]],
   relay:[[269,339,30,27],[339,710,29,27],[584,598,29,23]],
   tunnels:[[187,185,7,5],[272,30,7,5],[345,84,7,5]]
 }[id];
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
  land.lines.push({kind,points,r});
  stroke(points,r+2,(x,y,i)=>{safe[i]=1});
  stroke(points,r,(x,y,i)=>{
   if(core(x,y)&&!open)return;
   if(!core(x,y)||'!Rfnt.'.includes(a[y][x])){a[y][x]='.';surface[i]=kind==='rail'?4:kind==='trail'?5:1}
  });
 }
 // Retain interiors and stairs. Open the survey cuts through the old rim.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(under && a[y][x]==='!')a[y][x]='R';
  if(!under&&(x===W-1||y===H-1)&&'Rf'.includes(a[y][x]))a[y][x]='.';
  if(!under&&'on'.includes(a[y][x])&&(x*7+y*11)%4===0&&!fitted(x,y))a[y][x]='.';
 }
 // The raised northern edge overlooks two switchback exits below it.
 if(id==='relay')for(let x=1;x<W;x++)relief[x]=(h*.67)+650;
 const river=(p,r)=>{land.lines.push({kind:'water',points:p,r});stroke(p,r,(x,y)=>{if(!core(x,y))a[y][x]='!'})};
 if(mill)river([[99,157],[104,186],[217,201],[248,180],[357,197],[463,144],[530,153],[564,111],[580,35],[586,0]],8);
 if(id==='freight'){
   river([[185,128],[230,149],[405,149],[448,205],[558,205],[605,149],[678,149],[726,100],[852,49],[1139,48]],13);
   river([[1139,269],[1070,269],[1010,269]],14);
   river([[631,147],[631,0]],10);
 }
 if(id==='blackpine') river([[0,702],[98,632],[126,510],[211,438],[250,336],[321,306],[372,218],[390,153],[439,78],[497,0]],7);
 if(id==='resort')river([[769,118],[829,110],[858,87]],21);
 for(const [x,y,u,v] of plan.gates)line(under?'gallery':'road',[[x,y],[u,v]],under?3:4,true);
 for(const p of roads)line(under?'gallery':'road',p,under||id==='blackpine'?4:5);
 for(const p of plan.tracks)line('trail',p,2);
 if(id==='relay')line('runway',[[211,675],[211,882]],7);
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
   for(const {x,y,name} of sites){room(x,y,10,8,'T');zone(name,x,y,10,8,'metal')}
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
     if(core(x,y)){
       if(id==='relay')relief[i]=Math.round((h-y)*.67);
       continue;
     }
     const d=wave(x,y),noise=d+Math.sin(x*.47-y*.35)*.24;
     let cliff=relief[i]>29&&d>0, height=relief[i]+d*9;
     if(id==='resort'){
       const v=Math.max(fall(x,y,780,362,257,164),fall(x,y,928,233,123,119),fall(x,y,602,350,199,120));
       const p=Math.max(0,v+noise*.083)*Math.min(1,v*8);
       height+=p*(720+105*wave(y,x));cliff||=p>.27;
     }
     if(id==='relay'){
       const edge=Math.max(0,1-y/(65+noise*12));
       const knob=fall(x,y,87,748,88,91),spur=fall(x,y,111,479,100,84);
       const rise=knob*190+spur*130+edge*740;
       height+=rise+(h-y)*.67;
       cliff||=edge>.2||knob>.52&&knob<.69||spur>.49&&spur<.6;
     }
     if(id==='quarry'){
       const cut=Math.abs(y-(251-Math.min(36,Math.max(0,(x-315)*36/194)))+noise*3);
       height-=cut<22?185:cut<36?118:cut<49?56:0;
       cliff=cut<52?[22,36,49].some(t=>Math.abs(cut-t)<1.6):cliff;
     }
     const blend=level[i]/20;
     if(blend){
       const yard=sites.find(s=>Math.max(Math.abs(x-s.x),Math.abs(y-s.y))<43);
       const pad=id==='relay'&&yard?(h-yard.y)*.67+(yard.type==='radar'&&yard.y>700?170:yard.name==='Radio Hill'?115:0):0;
       height=height*(1-blend)+blend*pad;
     }
     relief[i]=Math.round(height);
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
     const c=locate(X,Y,rx,ry,31); if(!c)return;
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
     land.blocks.push({x,y,rx,ry,wall,tag});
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
     for(const [x,y] of [[178,77],[185,103],[40,166],[68,166],[289,191],[315,214]])prop(x,y,1,1,'sentry','v',22);
     for(const [x,y] of [[200,78],[24,169],[281,211],[325,192]])prop(x,y,3,1,'truck','v',16);
   }
   for(const s of sites){
     const {x,y,name,type}=s;
     const industrial='depot cargo dry plant silo garage mill coal scrap logs kiln weigh belt wash stone tanks rig'.split(' ').includes(type);
     const simple=['hide','hut','meadow','pass','pit','spoil','pier','stop','mast'].includes(type);
     const R=simple?13:industrial?34:27;
     zone(name,x,y,R,R);
     area(x,y,R,R,(u,v,i)=>{if(!core(u,v)&&!safe[i]&&a[v][u]==='.'&&industrial)surface[i]=5});
     const wall=industrial?'s':pine||['lodge','villas','cabins','cottages','farm','hide','pier','chapel'].includes(type)?'w':alpine?'#':'b';
     const loot=industrial?'T':type==='camp'||type==='school'?'M':type==='records'?'F':type==='barracks'||type==='check'?'A':'C';
     const layouts={
      hotel:[[-14,-10,13,9],[13,-5,8,14],[2,18,14,5]],barracks:[[-18,0,6,16],[0,0,6,16],[18,0,6,16]],
      check:[[-13,-12,4,6],[13,10,4,6]],air:[[-22,13,14,6],[19,13,9,6]],chapel:[[0,0,6,13]],
      records:[[0,-8,10,7],[-15,11,6,5]],pass:[],meadow:[],pit:[],spoil:[],hide:[[4,0,3,3]],
      dry:[[0,9,17,6]],cargo:[[-20,0,8,14]],club:[[0,0,13,7],[17,14,6,6]],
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
    const dense=pine&&(fall(x,y,604,470,201,177)>0||fall(x,y,1030,416,148,90)>0);
    if(!dense&&wave(x,y)+wave(y/2,x/2)<.62)continue;
    a[y][x]='t';land.trees.push([x,y]);
    if(dense&&rng.chance(.045))prop(x+4,y+3,2,0,'timber','o',4);
   }
   // Stalled traffic, equipment and cover off the shoulders of the long roads.
   for(const l of land.lines.filter(l=>l.kind==='road'||l.kind==='rail')){
     for(let j=1;j<l.points.length;j++){
      const [x,y]=l.points[j-1],[u,v]=l.points[j],d=Math.hypot(u-x,v-y);
      for(let t=40;t<d-10;t+=int(53,107)){
       const X=Math.round(x+(u-x)*t/d),Y=Math.round(y+(v-y)*t/d);
       const type=l.kind==='rail'?'wagon':pine?'timber':alpine?'snowcat':rng.pick(['truck','barrier','car']);
       prop(X,Y,3,1,type,type==='barrier'||pine?'o':'v',19);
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
 if(id==='blackpine')land.hides=[[494,427],[604,465],[630,540],[701,565],[748,508],[865,470],[1011,401],[1093,426],[542,795]].map(([x,y])=>near(x,y,1));
 def.minutes=raidMinutes[id];
 def.floors=[a.map(row=>row.join('')),...base.floors.slice(1).map(rows=>Array.from({length:h},(_,y)=>(rows[y]||'').padEnd(w,'~')))];
 def.contour={W,H,area:len,runs:[]};
 def.land=land;
 if(mill)rotateMill(def);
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
 l.trees=l.trees.map(turn);
 l.pantry=l.pantry.map(turn);
 const approaches={paper:'Beyond the market stalls to the south',barge:'East of Ferry Post',ash:'South of the Toll House',bus:'North end of Market Bridge',skiff:'West of Wage Office'};
 for(const e of def.extracts)if(approaches[e.id])e.approach=approaches[e.id];
 [l.w,l.h,l.W,l.H]=[h,w,l.H,l.W];
 def.contour.W=l.W;def.contour.H=l.H;
}
