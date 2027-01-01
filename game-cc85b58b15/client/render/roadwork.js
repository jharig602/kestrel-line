import {hasRoomDetails} from '../../shared/world/maps/roomPlans.js';
import {quarryShoulders,wheelWear} from './shoulders.js';
import {laneWear} from './laneWear.js';
import {clipRoads,roadLayout,roadKnots} from './roadLayout.js';
import {trailFinish} from './trailFinish.js';

// Shared by the survey and the ground texture. Keep bend radii inside the
// cleared corridor. Lay all the edges before filling the intersecting lanes.
function curve(points,r){
 const path=new Path2D();
 path.moveTo(...points[0]);
 for(let j=1;j<points.length-1;j++){
  const [x,y]=points[j],near=([u,v])=>{
   const t=Math.min(.4,r/Math.max(.01,Math.hypot(u-x,v-y)));
   return [x+(u-x)*t,y+(v-y)*t];
  };
  path.lineTo(...near(points[j-1]));
  path.quadraticCurveTo(x,y,...near(points[j+1]));
 }
 path.lineTo(...points.at(-1));
 return path;
}
// Approach and highway are one continuous alignment, even at the old
// boundary. Taper changing widths over the bend instead of stacking caps.
export function alignments(lines) {
 const roads=lines.filter(l=>l.kind==='road'&&!l.approach);
 const feeders=lines.filter(l=>l.kind==='road'&&l.approach);
 const used=new Set();
 const paths=roads.map(line=>{
   const [x,y]=line.points[0];
   const entry=feeders.find(f=>!used.has(f)&&f.points.at(-1)[0]===x&&f.points.at(-1)[1]===y);
   if(!entry)return line;
   used.add(entry);
   return {...line,approach:true,from:entry.r,join:entry.points.length-1,
     points:[...entry.points.slice(0,-1),...line.points]};
 });
 return [...paths,...lines.filter(l=>l.kind!=='road'||(l.approach&&!used.has(l)))];
}

export function roadPaint(g,map,P,chart=false){

 g.save();g.scale(P,P);g.save();clipRoads(g,map);g.translate(.5,.5);g.lineJoin='round';
 const ice=['relay','resort'].includes(map.id),lanes=[],rails=[],drives=[];
 const stroke=(path,w,color,dash=[],cap='round')=>{
  g.lineWidth=w;g.lineCap=cap;g.strokeStyle=color;g.setLineDash(dash);g.stroke(path);
 };
 for(const {points,r,kind,approach} of (chart?roadLayout(map):alignments(roadLayout(map)))){
  if(kind==='water'||kind==='alcove')continue;
  const path=curve(points,kind==='gallery'?1.5:kind==='trail'?3:6);
  const entry={path,points,r,kind,approach};
  if(kind==='rail')rails.push(entry);
  else if(kind==='trail'||kind==='drive')drives.push(entry);
  else lanes.push(entry);
 }
 // Keep gravel below the asphalt at T junctions. Cut the same lane
 // envelopes from the service paths, on both ground and survey.
 const roads=lanes.filter(l=>l.kind!=='gallery');
 // A drive stroke stays inside its control hull expanded by 2.85 m
 // (the maximum wash radius). Leave extra room for raster filtering.
 // Avoid stacking full-map clip masks for streets far from every trail.
 const driveBounds=drives.map(({points})=>{
   const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
   return [Math.min(...xs)-3.25,Math.min(...ys)-3.25,Math.max(...xs)+3.25,Math.max(...ys)+3.25];
 });
 function exclude(l){
   for(const other of roads){
     if(l===other)continue;
     for(let j=1;j<other.points.length;j++){
       const [a,b]=other.points[j-1],[x,y]=other.points[j];
       const R=other.r-.3;
       if(!l&&!driveBounds.some(([left,top,right,bottom])=>
         Math.min(a,x)-R<=right&&Math.max(a,x)+R>=left&&Math.min(b,y)-R<=bottom&&Math.max(b,y)+R>=top))continue;
       const cut=new Path2D();cut.rect(-2,-2,map.w+4,map.h+4);
       const edge=Math.atan2(y-b,x-a);
       cut.moveTo(a+R*Math.cos(edge+Math.PI/2),b+R*Math.sin(edge+Math.PI/2));
       cut.arc(a,b,R,edge+Math.PI/2,edge+Math.PI*1.5);
       cut.arc(x,y,R,edge-Math.PI/2,edge+Math.PI/2);cut.closePath();
       g.clip(cut,'evenodd');
     }
   }
 }
 g.save();exclude(null);
 // Fade into churned ground at the end of a drive. A hard round
 // cap is particularly conspicuous in snow or pale gravel.
 for(const {path,points,kind,r} of drives){
   const [x,y]=points.at(-1),[a,b]=points.at(-2);
   const n=Math.hypot(a-x,b-y)||1;
   function wash(width,colour){
     const grad=g.createLinearGradient(x,y,x+4*(a-x)/n,y+4*(b-y)/n);
     grad.addColorStop(0,colour.slice(0,7)+'00');
     grad.addColorStop(1,colour);
     // Closed loops have no dead end. A single end-plane gradient on a
     // loop would erase the far leg wherever it doubles back.
     const closed=x===points[0][0]&&y===points[0][1];
     const scale=Math.min(1,(r+.36)/2.85);
     stroke(path,width*scale,chart||closed?colour:grad);
   }
   wash(5.7,ice?'#4d647733':'#44321e3a');
   wash(4.8,ice?'#78868e68':'#59463565');
   wash(3.95,ice?'#ccd3d598':'#aa916c8c');
   wash(2.55,'#41312857');wash(1.4,ice?'#d6dcdd75':'#b6a37c7b');
   if(!chart && kind==='trail')trailFinish(g,points,r,ice);
 }
 g.restore();
 if(hasRoomDetails(map.id)&&!chart&&map.id==='blackpine'){
   for(const [x,y,R] of [[215,77,4.2],[197,28,2.7],[197,39,2.7]]){
     const gravel=g.createRadialGradient(x,y,0,x,y,R);
     gravel.addColorStop(0,'#80694ce2');gravel.addColorStop(.62,'#978361b4');gravel.addColorStop(1,'#67533e00');
     g.fillStyle=gravel;g.fillRect(x-R,y-R,2*R,2*R);
     for(let i=1;i<110;i++){
       const a=2.4*i,r=R*Math.sqrt(i/110);
       g.fillStyle=i%3?'#36281c4a':'#e4d4ae77';
       g.fillRect(x+r*Math.cos(a),y+r*Math.sin(a),.06+i%7*.023,.083);
     }
   }
 }
 // Keep actual asphalt, aggregate and shoulders from the ground shader.
 // A translucent full-width road painted on top flattens all three.
 if(!chart){
   laneWear(g,roadLayout(map),map.id);
   if(map.id==='quarry'&&map.floors)quarryShoulders(g,map);
   if(map.floors&&(map.id==='mill'||map.id==='blackpine')){
     for(const line of roadLayout(map))if(line.kind==='road'||line.kind==='trail'){
       wheelWear(g,line,ribbon(line,true));
     }
   }
   for(const {path,r,kind} of lanes)if(kind==='gallery'){
     stroke(path,2*r-.18,'#14232838');
     stroke(path,2*r-.61,'#8c9c9921');
   }
   g.restore();g.restore();return;
 }
 for(const {path,r,approach} of roads)stroke(path,r*2+.55,ice?'#dae5eaa2':'#84766278',[],approach?'butt':'round');
 for(const {path,r,approach} of roads)stroke(path,r*2-.86,'#60635f',[],approach?'butt':'round');
 // Break up striping at junctions, including T junctions and crossings.
 for(const l of lanes){
  const {path,r,kind}=l;
  if(kind==='gallery'){
   stroke(path,.6,'#3d372fa0');stroke(path,.32,'#ffca72cf',[2,2],'butt');continue;
  }
  if(kind==='runway'){
   stroke(path,10,'#ede8d3ac',[.72,24],'butt');
   stroke(path,.6,'#f3ead5',[6,4],'butt');continue;
  }
  g.save();
  exclude(l);
  g.lineDashOffset=l.approach?3:0;
  if(map.id!=='freight')stroke(path,.36,'#ebd8a0bb',[2.9,4.1],'butt');
  g.restore();
 }
 g.restore();g.translate(.5,.5);g.lineJoin='round';
 for(const {path} of rails){
  stroke(path,4.1,'#554d40d6');stroke(path,3.32,'#30251f',[.44,.7],'butt');
  stroke(path,2.22,'#b7ab99');stroke(path,1.66,'#3a332c');
  stroke(path,1.45,'#574f44',[.44,.7],'butt');
 }
 g.restore();
}

// Flatten each bend once. Offsetting the same sampled centreline keeps
// edge paint, wheel tracks and centre dashes together through turns.
function ribbon(line,adjust){
 const knots=roadKnots(line);
 const normals=knots.map(([x,y],i)=>{
   const [a,b]=knots[i-1]||[x,y],[c,d]=knots[i+1]||[x,y];
   const l=Math.hypot(c-a,d-b)||1;
   return [(b-d)/l,(c-a)/l];
 });
 return (width,offset,tyre=false)=>{
   const p=new Path2D();
   knots.forEach(([x,y,r],i)=>{
     const s=width*r+offset*(adjust&&tyre?Math.min(1,r/2.9):1);
     p.lineTo(x+s*normals[i][0],y+s*normals[i][1]);
   });
   return p;
 };
}

const cache=new WeakMap();
function prepare(map){
 const lines=alignments(roadLayout(map)).filter(l=>l.kind!=='water'&&l.kind!=='alcove');
 return lines.map(l=>{
   const {points,r,kind}=l,paths=ribbon(l,hasRoomDetails(map.id)),xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
   let bed;
   if(l.neck){
     const knots=roadKnots(l);
     bed=new Path2D();
     for(const s of [-1,1]){
       for(let j=0;j<knots.length;j++){
         const i=s<0?j:knots.length-1-j;
         const [x,y,r]=knots[i],[a,b]=knots[i-1]||knots[i],[u,v]=knots[i+1]||knots[i];
         const d=s*(r-.19)/(Math.hypot(u-a,v-b)||1);
         bed.lineTo(x+d*(b-v),y+d*(u-a));
       }
     }
     bed.closePath();
   }
   const sides=[-1,1].map(s=>({
     bank:paths(s,-.13*s),edge:paths(s,-.73*s),gutter:paths(s,-.49*s),
     wheels:kind==='road'?[paths(.5*s,-.81,true),paths(.5*s,.81,true)]:[paths(0,.86*s)]
   }));
   return {...l,sides,bed,axis:paths(0,0),box:[Math.min(...xs)-r-2,Math.min(...ys)-r-2,Math.max(...xs)+r+2,Math.max(...ys)+r+2]};
 });
}

// A flared head and rounded curb return replace the pile of square end
// caps on snowy roads. The open side faces the approach. Coordinates here
// and in the survey are cell centres before the half-metre translation.
const turningHeads={
  garrison:[184,87,3.35,Math.PI/2],
  relay:[10,144,3.74,Math.PI],
  resort:[188,95,4.15,.128]
};
function turningHead(g,[x,y,r,angle]){
  g.save();g.translate(x,y);g.rotate(angle);
  g.beginPath();g.arc(0,0,r,0,Math.PI*2);
  g.fillStyle='#42464dd9';g.fill();
  g.lineCap='round';
  for(const [radius,width,colour,dash] of [
    [r+.23,.78,'#8398adba',[]],[r+.28,.43,'#d4e1e9b5',[]],
    [r-.25,.32,'#212730b9',[]],[r-.53,.14,'#f8e6bcbf',[1.35,.1]],
    [r-1.43,.32,'#15181b71',[]],[r-2.75,.23,'#21232965',[]]
  ]){
    g.beginPath();g.arc(0,0,radius,-2.17,2.17);
    g.lineWidth=width;g.strokeStyle=colour;g.setLineDash(dash);g.stroke();
  }
  g.setLineDash([]);
  g.fillStyle='#1e282f';g.fillRect(r-.85,-.69,.4,1.38);
  g.fillStyle='#8996a1';
  for(let j=0;j<7;j++)g.fillRect(r-.83,-.62+j*.19,.37,.063);
  g.restore();
}

export function roadLines(g,map,bounds){
 const {land}=map;
 if(!cache.has(land))cache.set(land,prepare(map));
 const lines=cache.get(land).filter(({box:b})=>!bounds||b[2]>=bounds[0]&&b[3]>=bounds[1]&&b[0]<=bounds[2]&&b[1]<=bounds[3]);
 const winter=map.id==='resort'||map.id==='relay';
 const head=hasRoomDetails(map.id)&&turningHeads[map.id];
 const stroke=(path,w,color,dash=[])=>{
   g.lineWidth=w;g.strokeStyle=color;g.setLineDash(dash);g.stroke(path);
 };
 g.save();g.translate(.5,.5);g.lineJoin='round';g.lineCap='butt';
 // Keep rails continuous through industrial sheds. Gallery, road and
 // trail strokes use a single building clip, outside the per-line loop.
 for(const railPass of [false,true]){
 g.save();
 if(!railPass){g.translate(-.5,-.5);clipRoads(g,map);g.translate(.5,.5)}
 for(const l of lines){
   const {kind,axis,sides,r}=l;
   if((kind==='rail')!==railPass)continue;
   if(kind==='rail'){
     // Stagger ballast shoulders and timber ageing along the same axis.
     // The wear pattern repeats every seven ties, including across chunks.
     stroke(axis,3.69,'#58493660',[1.21,.43,2.87,.67]);
     stroke(axis,3.5,'#30271e85');
     stroke(axis,2.69,'#1e1a1788',[.31,.43]);
     stroke(axis,2.56,'#412e21eb',[.25,.49]);
     stroke(axis,2.53,'#94795c94',[.17,1.31,.17,3.53]);
     for(const {wheels:[p]} of sides){
       stroke(p,.436,'#211e1bc9',[.232,.508]);
       stroke(p,.32,'#826044',[.14,.6]);
       stroke(p,.24,'#1e1916');stroke(p,.145,'#a8693e');stroke(p,.061,'#d3cfbc');
     }
     continue;
   }
   if(kind==='gallery'){
     stroke(axis,.41,'#161e24ad');stroke(axis,.22,'#ffc76cc9',[2,2]);
     continue;
   }
   if(kind==='runway'){
     stroke(axis,10,'#ede8d3ac',[.72,24]);stroke(axis,.6,'#f3ead5',[6,4]);continue;
   }
   g.save();
   // Mask only intersecting stretches. Don't clip a side stripe at a
   // district boundary where the original and extended roads now join.
   for(const other of lines){
     if(other===l||other.kind!=='road')continue;
     for(let j=1;j<other.points.length;j++){
       const [x,y]=other.points[j-1],[u,v]=other.points[j],R=other.r+.13;
       const [a,b,c,d]=bounds||l.box;
       if(Math.max(x,u)+R<a||Math.max(y,v)+R<b||Math.min(x,u)-R>c||Math.min(y,v)-R>d)continue;
       const angle=Math.atan2(v-y,u-x),cut=new Path2D();
       cut.rect(a-2,b-2,c-a+4,d-b+4);
       cut.moveTo(x-R*Math.sin(angle),y+R*Math.cos(angle));
       cut.arc(x,y,R,angle+Math.PI/2,angle+Math.PI*1.5);
       cut.arc(u,v,R,angle-Math.PI/2,angle+Math.PI/2);cut.closePath();
       g.clip(cut,'evenodd');
     }
   }
   const paved=kind==='road';
   const ploughed=map.id==='resort'&&paved;
   if(head&&paved){
     const [x,y,r]=head;
     g.beginPath();g.rect(-2,-2,map.w+4,map.h+4);
     g.moveTo(x+r,y);g.arc(x,y,r,0,Math.PI*2);g.clip('evenodd');
   }
   if(hasRoomDetails(map.id)&&map.id==='blackpine'&&!paved){
     // Tyres churn the common turnout into a single bed of loose gravel.
     // Leave the darker pair of compacted ruts on the approach only.
     g.beginPath();g.rect(-2,-2,map.w+4,map.h+4);
     for(const [x,y,R] of [[215,77,3.25],[197,28,1.85],[197,39,1.85]]){
       g.moveTo(x+R,y);g.arc(x,y,R,0,2*Math.PI);
     }
     g.clip('evenodd');
   }
   if(ploughed){
     if(l.bed){g.fillStyle='#13171b59';g.fill(l.bed)}
     else stroke(axis,2*r-.38,'#13171b59');
     // The rink loop returns to its own approach. Mask the converging
     // banks and edge stripes where the plough crosses that junction.
     const [x,y]=l.points.at(-1);
     if(l.points.slice(1,-1).some(([u,v])=>u===x&&v===y)){
       const cut=new Path2D();
       cut.rect(-2,-2,map.w+4,map.h+4);
       cut.moveTo(x+r+1.5,y);cut.arc(x,y,r+1.5,0,Math.PI*2);
       g.clip(cut,'evenodd');
     }
   }
   for(const {bank,edge,gutter,wheels} of sides){
     if(ploughed){
       stroke(bank,1.65,'#aac6e485');
       stroke(bank,.71,'#d7e9ff8f');
       stroke(gutter,.74,'#8198ae69');
       for(const p of wheels)stroke(p,.61,'#131615a2');
     }
     for(const p of wheels){
       stroke(p,.36,paved?'#11192130':winter?'#34465c63':'#251d145d');
       stroke(p,.22,paved?'#11151b2b':'#281f1747',[.072,.063]);
     }
     if(!paved)continue;
     stroke(gutter,.22,'#1717144a',[.75,.09,1.61,.19]);
     stroke(edge,.147,'#f7edc899',[3.75,.036,1.9,.025,.42,.07]);
     stroke(edge,.08,'#fff6de49',[.34,.17,1.34,.84]);
   }
   if(paved&&map.id!=='freight'){
     if(l.neck){
       const [x,y,,flat]=l.neck,R=flat+3;
       g.beginPath();g.rect(-2,-2,map.w+4,map.h+4);
       g.moveTo(x+R,y);g.arc(x,y,R,0,Math.PI*2);g.clip('evenodd');
     }
     stroke(axis,.195,'#ffe59ebd',[2.85,3.65]);
     stroke(axis,.102,'#f6e9be79',[1.96,.05,.84,3.65]);
     if(l.approach){
       const [[x,y],[a,b]]=l.points;
       g.translate(x,y);g.rotate(Math.atan2(b-y,a-x));
       g.fillStyle='#eee1bbbc';g.fillRect(3,.24,.26,(l.from||r)-1.17);
     }
   }
   g.restore();
 }
 if(head&&!railPass)turningHead(g,head);
 if(hasRoomDetails(map.id)&&!railPass&&map.id==='resort'){
   // Yield teeth facing inbound drivers, a flush passenger loading edge
   // north of the east drive and a short crossing to Skate Hire.
   g.save();g.setLineDash([]);g.fillStyle='#f6e6c4bf';
   for(let i=0;i<5;i++){
     const x=98.54+i*.56;
     g.beginPath();g.moveTo(x,96.5);g.lineTo(x+.4,96.5);g.lineTo(x+.2,97.23);g.fill();
   }
   g.translate(179.7,93.9);g.rotate(.128);
   g.fillStyle='#bdc6c794';g.fillRect(-5,-4.2,10,1.24);
   for(let i=0;i<10;i++){
     g.fillStyle=i%2?'#d3a74c':'#4d4d4a';g.fillRect(i-5,-3.35,1,.25);
   }
   g.fillStyle='#f0e8cea4';
   for(let i=0;i<6;i++)g.fillRect(.1,-2.5+i*.92,2.12,.4);
   g.restore();
 }
 g.restore();
 }
 g.restore();
}
