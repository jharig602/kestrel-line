import {fortifications} from './fortifications.js';
import {placeCover} from './arrivalCover.js';
import {returnStairs} from './returnStairs.js';
import {roomPlans,roomDetails} from './roomPlans.js';
import {portGrid,shipping,shed} from './harbor.js';
import {customsPaving,customsTraffic} from './cordon.js';
import {grades} from './grades.js';
import {roadside,offLine} from './roadside.js';
import {makeRng} from '../../core/rng.js';
import {regions} from './longRaids.js';
import {plans} from './plans.js';
import {use} from './interiorTypes.js';
import {upperRooms,buildTowerDeck,buildRotorGallery} from './storeys.js';

const goods={ward:'MM',bunk:'LM',machine:'TC',rack:'CL',desk:'FF',plant:'MT',screen:'TL',meal:'CM',pew:'FL',ski:'LT',pool:'MT'};
const extras={checkpoint:{customs:'registry',warehouse:'mezzanine'},resort:{hotel:'upstairs'}};
const special={dyer:'Dyer House',hatter:'Hatter House',stable:'Stables',wool:'Wool Store',posthouse:'Toll Office',lodgeGate:'Attendant’s Cabin',freightHouse:'Rail Office',linden:'Linden House',warden:'Warden’s Office',toll:'West Office',rectory:'Old Rectory',bookshop:'The Bookshop',weaver:'Weaver House',bakeryRow:'Cordon Café',kilnRow:'Kiln House',clockhouse:'Clock Lane',orchard:'Orchard Cottage',customsAnnex:'Customs Annex',motorpool:'Motor Pool',trades:'Field Service',chapel:'Chapel Steps',cottages:'Mill Cottages',nursery:'Tree Nursery',shop:'Haul Garage',store:'Test Pit',weigh:'Blasting Store'};
const slug=name=>name.toLowerCase().replaceAll(' ','-');

export function buildDistrictGrid(meta){
 const {id,names,icons}=meta,p=plans[id], [w,h]=regions[id],mine=id==='tunnels',pine=id==='blackpine',hotel=id==='resort';
 const rand=makeRng(w*723+h).next, N=w*h,grid=t=>Array.from({length:h},()=>Array(w).fill(t));
 const basement=p.cellar?Math.max(2,...Object.values(upperRooms[id]).map(r=>r.length+1)):undefined;
 const floors=[grid(mine?'R':'.'),...Array.from({length:basement||1},()=>grid('~'))],a=floors[0];
 const zones=[],marks=[],fittings=[],spawns=[],extracts=[],posts=[],buildings=[],doors=[];
 const surface=new Uint8Array(N),relief=new Int16Array(N),safe=new Uint8Array(N);
 const land={w,h,W:w,H:h,lines:[],blocks:[],props:[],rooms:[],trees:[],hides:[],fields:[],sites:[],pantry:[],hub:meta.name,localRuns:[],surface,relief};
 const def={...meta,w,h,land,zones,marks,fittings,spawns,extracts,posts,basement,contour:{area:N,runs:[]}};
 const rect=(x,y,W,H,fn)=>{for(let j=Math.max(1,y);j<Math.min(h-1,y+H);j++)for(let i=Math.max(1,x);i<Math.min(w-1,x+W);i++)fn(i,j,j*w+i)};
 function zone(k,x,y,W,H,z=0,s,openAir=false,name=names[k]||special[k]||k){
  const q={id:k,name,z,x0:x,x1:x+W-1,y0:y,y1:y+H-1,surface:s,openAir};
  zones.push(q);return q;
 }
 function ribbon(points,r,fn){
  for(let k=1;k<points.length;k++){
   const [x,y]=points[k-1],[u,v]=points[k],n=Math.ceil(Math.hypot(x-u,y-v));
   for(let i=0;i<=n;i++){
    const X=Math.round(x+(u-x)*i/n),Y=Math.round(y+(v-y)*i/n);
    rect(X-r,Y-r,r*2+1,r*2+1,(j,l,t)=>{if((X-j)**2+(Y-l)**2<=r*r)fn(j,l,t)});
   }
  }
 }
 const water=(x,y)=>a[y][x]='!';
 for(const [r,...path] of p.water||[])ribbon(path,r,water);
 if(id==='mill')rect(74,22,8,14,water);
 for(const b of p.sea||[])rect(...b,water);
 for(const [x,y,rx,ry] of p.lakes||[])rect(x-rx,y-ry,rx*2+1,ry*2+1,(i,j)=>{
  if(((i-x)/rx)**2+((j-y)/ry)**2<1+.054*Math.sin(i*.29+j*.33))water(i,j);
 });
 for(const b of p.piers||[])rect(...b,(x,y,t)=>{a[y][x]='.';surface[t]=2});
 for(const [kind,r,...points] of p.lines){
  land.lines.push({kind,r,points});
  ribbon(points,r,(x,y,t)=>{a[y][x]='.';surface[t]=kind==='rail'||mine?4:kind==='trail'?5:1});
 }
 // Keep the traversable surface, but let the river mesh continue below each span.
 land.spans=({
  checkpoint:[[99,110,23,1],[92,105,72,4],[90,103,110,1]],
  mill:[[74,106,18,2],[76,108,72,4],[48,72,114,2],[72,105,114,2]],
  quarry:[[57,149,82,3]]
 })[id]||[];
 if(land.spans.length){
  land.overWater=new Uint8Array(N);
  for(const [lo,hi,mid,r] of land.spans)rect(lo,mid-r,hi-lo,r*2+1,(x,y,t)=>{
   if(a[y][x]==='.'){land.overWater[t]=1;safe[t]=1}
  });
 }
 if(pine){
  // Match the planks at Canoe Hire, with a continuous three metre approach.
  const deck=(x,y,t)=>{a[y][x]='.';safe[t]=1;surface[t]=2};
  rect(78,118,4,4,deck);rect(77,120,11,3,deck);rect(85,123,3,7,deck);
 }
 if(id==='checkpoint')customsPaving(rect,a,surface);
 if(hotel){
  zone('ice',45,90,31,17,0,'road',true,'Lantern Rink');
  rect(44,89,33,19,(i,j,t)=>{
   const u=Math.abs(i-60),v=Math.abs(j-98);
   const distance=Math.hypot(Math.max(0,u-11),Math.max(0,v-4));
   safe[t]=1;
   if(distance<=4.5)surface[t]=1;
   if(distance>3.51&&distance<=4.5&&!(u<=1&&v===8))a[j][i]='o';
   if(u===12&&v<=1)a[j][i]='o';
   if(u===14&&v===8)a[j][i]='v';
  });
 }
 if(id==='checkpoint'){
  zone('exit-lane',126,86,91,6,0,'road',true,'Outbound Lane');
  rect(126,86,92,6,(i,j,t)=>safe[t]=1);
  rect(161,47,2,42,(i,j,t)=>safe[t]=1);
 }
 if(id==='garrison'){
  rect(78,50,44,36,(_,__,i)=>surface[i]=1);
  rect(179,84,10,7,(_,__,i)=>surface[i]=1);
 }
 for(const row of p.yards)zone(...row,0,undefined,true);
 const protect=(x,y,r)=>rect(x-r,y-r,2*r+1,2*r+1,(i,j,t)=>safe[t]=1);
 const busy=new Set();
 function chamber(k,x,y,W,H){
  const cx=x+(W>>1),cy=y+(H>>1),wood=pine||hotel,wall=wood?'w':mine?'#':id==='quarry'?'s':'b';
  const code=use[k]||(k==='hotel'?'desk':k==='chapel'?'pew':'rack');
  const s=wood?'wood':code==='machine'||mine?'metal':code==='desk'?'tile':'wood';
  const more=extras[id]?.[k],above=more?[[names[more],'desk']]:upperRooms[id]?.[k]||[];
  if(mine)rect(x-3,y-3,W+6,H+6,(i,j,t)=>{if(a[j][i]==='R'){a[j][i]='.';surface[t]=4}});
  for(let z=0;z<=above.length;z++){
   const f=floors[z],job=z?above[z-1][1]:code;
   const q=zone(z?more||k+'-level-'+(z+1):k,x,y,W,H,z,s,false,z?above[z-1][0]:undefined);
   q.furnish=job;
   if(!z)buildings.push(q);
   rect(x,y,W,H,(i,j,t)=>{
    if(!z){
     if(busy.has(t))throw Error('Overlapping walls '+id+' '+k);
     busy.add(t);safe[t]=1;surface[t]=0;
    }
    const edge=i===x||j===y||i===q.x1||j===q.y1;
    f[j][i]=edge?((i===x||i===q.x1?j-y:i-x)%6===3?'g':wall):'.';
   });
   if(!z){
    for(const [i,j,dx,dy] of [[cx,y,1,0],[cx,y+H-1,1,0],[x,cy,0,1],[x+W-1,cy,0,1]]){
     const outside=[i+(i===x?-1:i===q.x1?1:0),j+(j===y?-1:j===q.y1?1:0)];
     if(a[outside[1]][outside[0]]==='!')continue;
     f[j][i]=f[j+dy][i+dx]='.';protect(i,j,2);doors.push({x:i,y:j,k});
    }
   }
   if(z){
    const offset=z%2?3:7;
    for(const [i,j] of [[x+offset,y+3],[q.x1-offset,q.y1-3]]){
     if(floors[z-1][j][i]!=='.')throw Error('Blocked stairs at '+k);
     floors[z-1][j][i]='>';f[j][i]='<';
    }
   }
   if(W>=18&&H>=12&&k!=='cinema'){
    for(let j=y+1;j<y+H-1;j++)if(![y+3,y+4,y+H-5,y+H-4,cy,cy+1].includes(j))f[j][cx-2]=wood?'w':'b';
   }
   const stock=goods[job]||'CT';
   f[y+1][x+2]=stock[0];f[y+H-2][x+W-3]=stock[1];
   f[y+1][x+W-3]=z||k===p.guard?'S':'A';
   // Physical evidence lives in named rooms. These container types match
   // the clues in the quest log even when a plan changes size.
   if(!z){
    if(['cinema','payroll','seed','comms'].includes(k))f[y+1][x+2]='F';
    if(k==='foundry')f[y+1][x+W-3]='T';
    if(k==='weather')f[y+1][x+W-3]='F';
   }
   if(k==='cinema'){
    // Screen wall at the north end. Twin side entrances, a cross aisle
    // and two rear doors remain clear around the stepped seating banks.
    for(let i=x;i<x+W;i++)f[y][i]=f[y+H-1][i]='b';
    for(const i of [x+2,x+3,x+W-4,x+W-3])f[y+H-1][i]='.';
    for(let j=y+1;j<y+H-1;j++)for(const i of [x,x+W-1])if(f[j][i]==='g')f[j][i]='b';
    for(const dy of [4,6,9,11])for(const dx of [3,10]){
     for(let i=0;i<5;i++)f[y+dy][x+dx+i]='o';
     fittings.push({kind:'pew',x:x+dx,y:y+dy,w:5,h:1,z:0,venue:'cinema'});
    }
    doors.splice(0,doors.length,...doors.filter(d=>d.k!=='cinema'||d.y!==y&&d.y!==y+H-1));
    for(const i of [x+2,x+W-4]){doors.push({x:i,y:y+H-1,k});protect(i,y+H-1,2)}
   }
   if(!z&&buildings.length%4===1)land.pantry.push([x+2,y+1]);
   if(k==='hotel'){
    if(z===0){
     zone('restaurant',x+1,y+1,22,H-2,0,'wood');zone('kitchen',x+49,y+1,22,H-2,0,'tile');zone('lobby',x+24,y+1,24,H-2,0,'tile');
    }else{
     zone('suite',x+49,y+1,22,H-2,1,'wood');
     const end=y+H;
     rect(x+3,end,W-6,3,(i,j)=>f[j][i]=i===x+3||i===x+W-4||j===end+2?'f':'.');
     for(const i of [x+10,cx,cx+1,x+W-11])f[end-1][i]='.';
     zone('hotel-balcony',x+3,end,W-6,3,1,'wood');
    }
    for(const i of [x+23,x+48])for(let j=y+1;j<y+H-1;j++)if(![y+5,y+6,y+19,y+20,cy,cy+1].includes(j))f[j][i]='w';
    f[y+2][cx+2]='F';f[y+H-3][cx+3]='C';
   }
  }
  protect(cx,cy,1);
 }
 for(const b of p.rooms)chamber(...b);
 if(id==='freight')portGrid({a,rect,safe,surface,floors,zone,doors});
 if(mine){
  const [x,y,r]=p.circle;
  rect(x-r,y-r,2*r+1,2*r+1,(i,j,t)=>{
   const v=Math.hypot(i-x,j-y);if(v>r)return;
   a[j][i]=v>=r-1&&Math.min(Math.abs(i-x),Math.abs(j-y))>3?'#':'.';safe[t]=1;surface[t]=4;
  });
  // The diagonal bypass needs its own opening in the outer ring.
  ribbon([[139,61],[146,57]],2,(i,j,t)=>{
   if(a[j][i]==='#'||a[j][i]==='R'){a[j][i]='.';safe[t]=1;surface[t]=4}
  });
  zone('turbines',x-r,y-r,r*2+1,r*2+1,0,'metal');
  zone('turbines-level-2',x-21,y-21,43,43,1,'metal',false,'Rotor Gallery');
  buildRotorGallery(floors);
  for(let i=0;i<16;i++){
   // Leave the signed diagonal clear of the southwest equipment pallet.
   const t=(i+.5)*Math.PI/8,dx=Math.round(15*Math.sin(t)),dy=Math.round(15*Math.cos(t));
   if(dx===-8&&dy===12)a[y+10][x-10]='o';
   else a[y+dy][x+dx]=i%3?'o':'T';
  }
 }
 // Quests and spawn references use the stable site ID, even with a district-specific model.
 for(const [site,[x,y]] of Object.entries(p.marks)){
  const kind=p.markKinds?.[site]??site;
  const [name,W,H,mat]=icons[site];
  marks.push({id:site,kind,x,y,w:W,h:H,mat,name,z:0});
  rect(x,y,W,H,(i,j,t)=>{if(kind!=='paddle')a[j][i]='v';safe[t]=1});
 }
 if(pine){protect(55,28,6);buildTowerDeck(def,floors)}
 if(basement){
  const ids=p.cellar.split(' '),[x,y]=p.under,g=floors[basement],W=16*ids.length;
  rect(x,y,W,18,(i,j)=>g[j][i]=i===x||j===y||i===x+W-1||j===y+17||((i-x)%16===0&&![3,4,13,14].includes(j-y))?'#':'.');
  ids.forEach((k,i)=>{
   const X=x+16*i;
   zone(k,X,y,16,18,basement,'metal');
   g[y+1][X+3]='T';g[y+15][X+11]=i?'F':'S';g[y+6][X+11]='C';
  });
  for(const n of [5,W-6,...(id==='quarry'?[32]:[])]){
   const pts=[];
   rect(x+1,y+1,W-2,16,(i,j)=>{
    const indoors=busy.has(j*w+i);
    if((safe[j*w+i]&&!indoors)||surface[j*w+i]||a[j][i]!=='.'||g[j][i]!=='.')return;
    if((id==='checkpoint'||id==='freight')&&!indoors)return;
    if(doors.some(d=>Math.hypot(i-d.x,j-d.y)<3.3)||posts.some(d=>!d.z&&Math.hypot(i-d.x,j-d.y)<3))return;
    for(let d=-2;d<=2;d++)if(a[j][i+d]!=='.'||g[j][i+d]!=='.')return;
    pts.push([i,j,Math.abs(i-x-n)+Math.abs(j-y-10)+(indoors?0:16)]);
   });
   const [i,j]=pts.sort((a,b)=>a[2]-b[2])[0];a[j][i]='<';g[j][i]='>';protect(i,j,3);
  }
 }
 function prop(type,x,y,rx,ry,high=false){
  const fits=(i,j)=>a[j]?.[i]==='.'&&!safe[j*w+i];
  for(let j=y-ry;j<=y+ry;j++)for(let i=x-rx;i<=x+rx;i++)if(!fits(i,j))return;
  rect(x-rx,y-ry,rx*2+1,ry*2+1,(i,j,t)=>{a[j][i]=high?'v':'o';safe[t]=1});
  land.props.push({x,y,rx,ry,type});
 }
 for(const [type,x,y] of p.props)prop(type,x,y,2,1,!['timber','stone'].includes(type));
 if(id==='freight')shipping(a,safe,surface,fittings,rect,w);
 if(id==='checkpoint')customsTraffic(a,safe,surface,fittings,rect,w);
 if(id==='quarry')for(let x=62;x<145;x+=9)prop('roller',x,x%2?80:84,1,0);
 const anchors=p.targets.split(' ');
 // District quest keys are retained on individual rooms. Keep the names
 // as separate pins so that both main and side missions can use the room.
 meta.targets.forEach((name,i)=>{
  const b=buildings.find(b=>b.id===anchors[i]);if(!b)throw Error(id+' unknown target '+anchors[i]);
  const x=(b.x0+b.x1)>>1,y=(b.y0+b.y1)>>1;
  land.sites.push({x,y,name,type:'shop'});
  zone('outer-'+slug(name),b.x0,b.y0,b.x1-b.x0+1,b.y1-b.y0+1,0,undefined,true,name);
 });
 const focus=zones.find(q=>q.id===p.guard);
 for(let k=0;k<4;k++){
  const x=focus.x0+2+(k%2)*(focus.x1-focus.x0-4),y=Math.floor((focus.y0+focus.y1)/2)+Math.floor(k/2)*2;
  posts.push({role:!k&&p.boss?'boss':'guard',...(!k&&p.boss?{id:p.boss}:{}),x:x+.5,y:y+.5,z:focus.z});
 }
 // The buildings a boss may be in, each with every floor above ground. The posts are for whoever only wants to know who and how many.
 def.haunts=(p.haunts||'').split(' ').filter(Boolean).map(key=>{
  const b=zones.find(q=>q.id===key&&!q.z);if(!b)throw Error(id+' unknown haunt '+key);
  const same=q=>q.x0===b.x0&&q.y0===b.y0&&q.x1===b.x1&&q.y1===b.y1&&q.z&&q.z!==basement;
  // Underground the way past is the corridor outside, so nobody stands in it.
  return {id:key,name:b.name,street:id!=='tunnels',x0:b.x0,y0:b.y0,x1:b.x1,y1:b.y1,floors:[0,...new Set(zones.filter(same).map(q=>q.z))]};
 });
 const closest=(x,y,r)=>{
  for(let n=0;n<20;n++)for(let j=y-n;j<=y+n;j++)for(let i=x-n;i<=x+n;i++){
   if(i<=r||j<=r||i>=w-r-1||j>=h-r-1)continue;
   let ok=true;rect(i-r,j-r,2*r+1,2*r+1,(u,v,t)=>{if(a[v][u]!=='.'||safe[t])ok=false});
   if(ok){protect(i,j,r);return [i,j]}
  }
  throw Error('No approach '+id+' '+x+','+y);
 };
 p.gates.forEach(([u,v],k)=>{
  const [x,y]=closest(u,v,Math.round(meta.gates[k].radius));extracts.push({...meta.gates[k],x:x+.5,y:y+.5,z:0,approach:meta.gates[k].name});
 });
 // Keep the original scattering sequence for roadside vehicles and trees.
 const reserved=[];
 p.spawns.forEach(([u,v],k)=>{
  const [x,y]=closest(u,v,2);
  const nearest=marks.slice().sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];
  spawns.push({id:id+'-'+k,name:nearest.name,mark:nearest.id,x:x+.5,y:y+.5,z:0,radius:1.05,featured:k===1});
  const side=focus.x0>x?1:-1;
  for(let d=-3;d<=3;d++)if(a[y+d]?.[x+3*side]==='.'&&!safe[(y+d)*w+x+3*side]){
   reserved.push([x+3*side,y+d]);a[y+d][x+3*side]=mine?'R':pine?'t':'s';
  }
 });
 if(id==='garrison')fortifications(def,floors,rect,safe,zone);
 roadside(id,p,land,a,safe,fittings,rand);
 const noTrees=new Uint8Array(N);
 for(const b of buildings){
  const gap=b.id==='hotel'?5:id==='checkpoint'?2:3;
  rect(b.x0-gap,b.y0-gap,b.x1-b.x0+2*gap+1,b.y1-b.y0+2*gap+1+(b.id==='hotel'?4:0),(x,y,t)=>noTrees[t]=1);
 }
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  const i=y*w+x;if(noTrees[i]||safe[i]||surface[i]||a[y][x]!=='.')continue;
  if(mine)continue;
  const edge=Math.min(x,y,w-x,h-y),grove=Math.sin(.13*x)+Math.cos(.16*y)+Math.sin(.08*(x-y));
  const scar=pine&&Math.hypot((x-104)/1.45,y-25)<18;
  const density=id==='checkpoint'?(Math.abs(x-98)<15?.24:edge<9?.13:.084):scar?.075:pine?(x>76&&x<140&&y>60&&y<100?.01:.12):hotel?.078:id==='relay'?.029:id==='freight'?(y>96?.064:y<72?.022:0):id==='quarry'?.003:.04;
  if(rand()<density*(edge<7?1.65:grove>0||scar?1.22:.46)&&a[y-1][x]!== 't'&&a[y][x-1]!=='t')a[y][x]='t';

 }
 // A trunk does not grow out of asphalt. Taken away afterwards, so that the scatter beyond stays the same.
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)
  if(a[y][x]==='t'&&land.lines.some(l=>l.kind==='road'&&offLine(l.points,x,y)<l.r))a[y][x]='.';
 // A landmark that would stand in a road is put beside it, for the same reason only now.
 for(const m of marks)if(p.beside?.[m.id]){
  const [x,y]=p.beside[m.id];
  rect(m.x,m.y,m.w,m.h,(i,j)=>a[j][i]='.');Object.assign(m,{x,y});
  rect(x,y,m.w,m.h,(i,j,t)=>{if(a[j][i]!=='.')throw Error('Occupied landmark: '+m.id);a[j][i]='v';safe[t]=1});
 }
 // Final landmark envelopes share the same dimensions in the renderer,
 // path grid and ray tests. Keep the seeded district beyond them stable.
 for(const m of marks)if(p.extensions?.[m.id]){
  const {x:x0,y:y0,w:width,h:height}=m;
  Object.assign(m,p.extensions[m.id]);
  rect(m.x,m.y,m.w,m.h,(x,y)=>{
   if(x>=x0&&x<x0+width&&y>=y0&&y<y0+height)return;
   if(a[y][x]!=='.')throw Error('Occupied landmark extension: '+m.id);
   a[y][x]='v';
  });
 }
 for(let i=0;i<w;i++)a[0][i]=a[h-1][i]='!';
 for(let j=0;j<h;j++)a[j][0]=a[j][w-1]='!';
 for(const q of zones){
  const kind=q.furnish||use[q.id],z=q.z,g=floors[z];if(q.id==='cinema'||!kind||q.openAir||kind==='log'||q.id==='turbines-level-2')continue;
  if(id==='freight'&&q.id==='depot'){
   for(const [x,y] of shed.rigs){
    rect(x,y,3,2,(i,j)=>{if(g[j][i]!=='.')throw Error('Rig in the way at '+i+','+j);g[j][i]='o'});
    fittings.push({kind,x,y,w:3,h:2,z,venue:q.id});
   }
   continue;
  }
  const wide=kind==='machine'||kind==='rack'||kind==='plant'?3:2,deep=kind==='machine'||kind==='plant'?2:1;
  for(let y=q.y0+2;y<=q.y1-2-deep;y+=deep+3)for(let x=q.x0+2;x<=q.x1-1-wide;x+=wide+3){
   let free=true;
   rect(x-1,y-1,wide+2,deep+2,(i,j)=>{if(g[j][i]!=='.')free=false});
   if(!free||posts.some(a=>a.z===z&&Math.abs(a.x-x)<wide+1&&Math.abs(a.y-y)<deep+1))continue;
   if(x<=(q.x0+q.x1)/2+1&&x+wide>=(q.x0+q.x1)/2)continue;
   rect(x,y,wide,deep,(i,j)=>g[j][i]='o');
   fittings.push({kind,x,y,w:wide,h:deep,z,venue:q.id});
  }
 }
 placeCover(def,a,reserved);
 roomPlans(def,floors);
 returnStairs(def,floors,upperRooms[id]);
 roomDetails(def,floors);
 def.floors=floors.map(g=>g.map(row=>row.join('')));
 grades(def,buildings,p);
 land.entries=doors;
 return def;
}
