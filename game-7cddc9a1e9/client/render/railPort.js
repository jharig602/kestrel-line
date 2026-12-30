import {moorings} from "./quayside.js";
import {THREE,matrixAt} from './surface.js';
import {plating} from './dockNine.js';
const steel='#858c8a',iron='#393736',black='#1d2223',white='#eee4ce',red='#a02d1c',rust='#81452c',yellow='#efa329',blue='#225378',glass='#1d3641',side=[-1,1];
const tank=new THREE.CylinderGeometry(.5,.5,1,16).rotateZ(Math.PI/2),wheel=new THREE.CylinderGeometry(.5,.5,1,16).rotateX(Math.PI/2);
const lump=new THREE.DodecahedronGeometry(1);
import {refit,monument} from './specimen.js';
export function cargo(b,f){
 const {kind:k,w,h}=f,X=f.x+w/2,Z=f.y+h/2,T=w<h,L=T?h:w;
 const box=(x,y,z,W,H,D,c)=>b.box(X+(T?z:x),y,Z+(T?x:z),T?D:W,H,T?W:D,c);
 if(k==='iso'){
  for(let j=0;j<f.stack;j++){
   const y=j*2.62,c=['#903b20','#b14329','#2d6673','#d0842a','#325172','#963220','#977858'][(f.x+f.y*3+j*4)%7];
   box(0,y,0,L-.13,2.55,2.56,c);
   for(const s of side){
    for(let m=0;m<2;m++)box(0,y+2.41*m,s*1.28,L,.15,.12,iron);
    for(let m=0;m<19;m++)box((m-9)*(L-.44)/18,y+.15,s*1.3,.126,2.26,.095,c);
    for(let m=-1;m<=1;m++)box(s*(L/2-.04),y+.1,m*.96,.1,2.36,.08,steel);
    box(-1.8,y+1.66,s*1.36,1.27,.41,.045,white);
   }
   box(0,y+2.55,0,L-.1,.062,2.55,c);
   for(let m=0;m<15;m++)box((m-7)*(L-.72)/14,y+2.62,0,.12,.055,2.49,c);
  }return;
 }
 if(k==='bones'){
  // The unfinished hull is solid below the rib cage. Close its empty
  // corners with a steel assembly bed and blocks inside the reserved yard.
  b.box(X,0,Z,w-.04,.48,h-.04,iron);
  for(const s of side){
   b.box(X+s*(w/2-.12),.47,Z,.21,.38,h-.05,rust);
   for(let j=-9;j<=9;j+=2)b.box(X+s*(w/2-.12),.85,Z+j,.22,.04,.72,yellow);
  }
  for(let j=0;j<11;j++){
   const z=Z-9+j*1.8,r=4.63-.21*Math.max(0,j-5)**2*.65;
   for(const s of side){
    b.limb([X,1.16,z],[X+s*r,1.85,z],.22,rust);
    b.limb([X+s*r,1.85,z],[X+s*r,5.54-Math.sin(j),z],.23,rust);
    b.box(X+3*s,0,z,1.2,1.16,1.2,iron);
    if(j<7)b.box(X+4.52*s,1.61,z,.22,1.43,1.81,rust);
   }
  }
  b.box(X,1,Z,1.36,.54,19,rust);
  return;
 }
 if(k==='coal'){
  for(let j=0;j<10;j++)b.add(lump,matrixAt(X+1.42*Math.sin(j*17),.77,Z+Math.cos(j*11),1.26,1.77+.51*Math.sin(j),1.13,j),j%2?'#353335':'#222127');
  return;
 }
 if(k==='wheels'){
  for(let i=-2;i<=2;i++)for(const s of side){
   b.add(tank,matrixAt(X+.73*i,.89,Z+s*.71,.25,1.77,1.77),rust);
   b.add(tank,matrixAt(X+.73*i,.89,Z+s*.71,.31,1.45,1.45),black);
  }return;
 }
 if(k==='quayCrane')return harborCrane(b,X,Z);
 box(0,.59,0,L-.09,.41,2.7,iron);
 for(const s of side)for(const t of side)for(const i of [0,1])b.add(T?tank:wheel,matrixAt(X+(T?t*1.01:s*(L*.42-i)),.52,Z+(T?s*(L*.42-i):t*1.01),T?.28:1,1,T?1:.28),black);
 if(k==='tanker'){
  b.add(tank,matrixAt(X,2.29,Z,7.94,2.61,2.61),white);
  for(const s of side)b.add(tank,matrixAt(X+2.64*s,2.29,Z,.29,2.69,2.69),rust);
  box(0,3.56,0,1,.32,.91,iron);
 }else if(k==='loco'||k==='shunter'){
  const enamel=k==='shunter'?red:X<200?'#bc7529':X<216?'#335262':'#6e3831';
  box(0,1,0,L-.51,1.56,2.69,enamel);
  box(-1.4,2.56,0,3,1.16,2.7,enamel);
  box(-1.4,2.75,0,3.09,.67,2.77,glass);
  box(-1.4,3.72,0,3.4,.19,2.93,steel);
  box(0,1.47,0,L-.46,.27,2.76,white);
  for(let j=0;j<6;j++)box(.71+.39*j,1.95,0,.15,.49,2.73,black);
 }else{
  const c=k==='flat'?blue:k==='hopper'?rust:'#813124';
  box(0,.97,0,L-.32,1.84,2.62,c);
  box(0,2.8,0,L-.59,.057,2.31,k==='hopper'?black:iron);
  for(let i=-6;i<=6;i++)box(i*.69,1,0,.12,1.89,2.71,c);
  for(const s of side)box(0,2.87,1.31*s,L-.29,.09,.11,steel);
 }
}
export function railPort(b,map){
 railNetwork(b,map);portEdge(b);
 {const start=b.p.length;b.profile=monument.shunter;cargo(b,{x:91,y:78,w:6,h:2,kind:'shunter'});refit(b,start,b.profile);b.profile=null;}
}
function trawler(b,x,z,accent,rot){
 const c=Math.cos(rot),s=Math.sin(rot);
 const p=(u,h,v)=>[x+u*c+v*s,h,z+v*c-u*s];
 const box=(u,h,v,W,H,D,C)=>b.box(...p(u,h,v),W,H,D,C,rot);
 const slices=[[-7.2,1.32],[-5.7,1.87],[3.6,1.87],[6.4,1.05],[7.77,.08]];
 for(const t of side){
  for(let i=1;i<slices.length;i++){
   const [a,A]=slices[i-1],[d,D]=slices[i];
   const u=(h,k=1)=>p(a,h,A*t*k),v=(h,k=1)=>p(d,h,D*t*k);
   plating(b,u(-.5,.83),v(-.5,.83),v(.91),u(.91),accent);
   plating(b,u(.89),v(.89),p(d,.89,0),p(a,.89,0),'#80624a');
   b.limb(u(.91),v(.91),.16,white);
   b.limb(u(1.42),v(1.42),.052,white);
   b.limb(u(.91),u(1.42),.058,white);
  }
  for(let i=-5;i<=3;i+=2)box(i,.22,t*1.88,.55,.69,.24,black);
  b.limb(p(-5.6,.93,t*1.56),p(-5.6,4.18,t*1.23),.14,steel);
  b.limb(p(-5.6,4.16,t*1.23),p(1.1,6.45,0),.036,black);
 }
 box(-5.6,4.1,0,.14,.14,2.61,steel);
 box(-7.2,-.39,0,.16,1.28,2.61,accent);
 box(1.48,.91,0,4.23,1.44,2.96,white);
 box(1.55,2.37,0,3.62,1.26,2.7,white);
 box(1.68,2.53,0,3.49,.76,2.84,glass);
 for(let j=0;j<4;j++)box(j,2.53,0,.09,.79,2.89,white);
 box(1.56,3.61,0,4.14,.18,3.2,accent);
 box(.96,3.79,0,.11,3.67,.12,white);
 for(let j=0;j<2;j++)box(.96,5+j,0,.11,.1,2.27-.81*j,white);
 box(-1,.9,.74,.52,2.62,.44,iron);
 box(-3,.9,0,2,.69,2.1,blue);
}
function harborCrane(b,x,z){
 const orange='#e2811d',peach='#b95a12';
 for(const s of side){
  b.box(x+s*2.5,0,z,.98,.57,2.97,iron);
  b.box(x+s*2.5,.57,z,.86,.53,2.94,peach);
  for(let i=-2;i<=2;i++)b.box(x+s*2.5,1.11,z+i*.55,.9,.035,.22,i%2?black:yellow);
 }
 for(const t of side)for(const s of side){
   const u=x+s*2.44;
   b.box(u,0,z+t*1.06,1.17,1.11,.84,iron);
   b.limb([u,1,z+t*1.06],[x+s*1.91,10,z+t*2.4],.52,orange);
   b.limb([u,1,z+t*1.06],[x-s*1.91,10,z+t*2.4],.22,orange);
   b.limb([x+s*1.91,10,z+t*2.4],[x+s*1.34,22,z],.42,orange);
 }
 b.box(x,9.9,z,6.5,1.09,7,peach);
 for(const s of side){
  const a=i=>[x+s*1.18,11+i*.39,z+7-i*1.57],d=i=>[a(i)[0],a(i)[1]+1.69,a(i)[2]];
  for(let i=0;i<20;i++){
   b.limb(a(i),a(i+1),.24,orange);
   b.limb(d(i),d(i+1),.26,orange);
   b.limb(a(i),d(i+1),.16,orange);
   b.limb(a(i),d(i),.14,orange);
   b.box(x,a(i)[1],a(i)[2],2.42,.16,.15,orange);
  }
  for(const j of [0,12,20])b.limb([x+s*1.34,22,z],d(j),.095,black);
  b.limb(a(14),[x+s,5,z-15],.06,black);
 }
 b.box(x,5,z-15,3.64,.56,1.87,yellow);
 b.box(x,11,z+6,5.98,3.22,3.55,white);
 b.box(x,12,z+6,6.12,1.18,3.68,glass);
 b.box(x,14.22,z+6,6.38,.26,3.86,steel);
}
function railNetwork(b,map){
 // The outer yards share the approach angles of the four main lines.
 function track(points,sleepers=true){
  for(let j=1;j<points.length;j++){
   let [x,z]=points[j-1],[X,Z]=points[j];
   const l=Math.hypot(X-x,Z-z),u=(X-x)/l,v=(Z-z)/l;
   const p=(d,h,o)=>[x+u*d-v*o,h,z+v*d+u*o];
   for(const t of side)b.limb(p(0,.145,t*.82),p(l,.145,t*.82),.129,'#918678');
   if(sleepers)for(let i=.41;i<l;i+=1.14)b.limb(p(i,.045,-1.46),p(i,.045,1.46),.21,i%3<1?'#503423':'#392f29',.12);
  }
 }
 for(const {points} of map.land.lines.filter(a=>a.kind==='rail')){
  const V=points.map(([x,z])=>[x+.5,z+.5]);
  track([[-61,V[0][1]-9],...V,[318,V.at(-1)[1]+10]]);
 }
 for(const [a,z,c] of [[3,66,59],[49,74,84],[110,89,142],[155,80,201],[191,77,231]]){
  track([[a,z],[a+12,z+1],[c-9,z+4],[c,z+5]],false);
 }
 for(const x of [196,212,228]){
  track([[x-16,87],[x-6,93],[x-1,98],[x,103]]);
  track([[x,129],[x,143],[x+(x-212)/3,154],[x+(x-212)/2,176]]);
 }
 // Pedestrian crossing. The matching stair cells are in the two abutments.
 for(const s of side){
  const x=143.5+1.5*s;
  for(const z of [71.5,96.5]){
   b.box(143.5+2*s,0,z,.49,4.46,.54,iron);
   b.limb([143.5+2*s,.71,z],[x,4.45,z+2.4],.24,steel);
   b.limb([143.5+2*s,.71,z],[x,4.45,z-2.4],.24,steel);
   b.box(143.5,4.08,z,4.54,.34,.49,steel);
  }
  b.box(x,4.08,84.5,.16,.42,30,iron);
  for(let i=0;i<24;i++){
   b.limb([x,4.43,69.5+i*1.25],[x,5.62,70.75+i*1.25],.11,steel);
   b.box(x,4.4,69.5+i*1.25,.13,1.31,.14,steel);
  }
  b.box(x,5.62,84.5,.14,.14,30,white);
  for(const a of side){
   const at=(n,h)=>[x,h,84.5+a*(15+n)];
   b.limb(at(0,4.39),at(7.2,.09),.26,iron);
   b.limb(at(0,5.61),at(7.2,1.22),.125,steel);
   for(let i=0;i<8;i++)b.limb(at(i,4.35-.6*i),at(i,5.57-.6*i),.086,steel);
  }
 }
}
// The aerial view draws the actual open-air landing lengths. In play,
// deckGeometry and stairFlight already supply these treads and landings.
export function bridgeTop(b){
 b.box(143.5,4.31,84.5,2.99,.18,27,steel);
 for(const t of side){
  b.box(143.5,2.08,84.5+t*17.5,2.99,.16,2,steel);
  for(let i=0;i<12;i++){
   b.box(143.5,2.25+i*.1875,84.5+t*(16.375-i*.25),2.99,.185,.247,steel);
   for(const u of side)b.box(143.5+u*.99,i*.1875,84.5+t*(21.375-i*.25),.98,.185,.247,steel);
  }
 }
}
function portEdge(b){
 moorings(b);
 for(const [x,z,w,d] of [[40,11,86,.47],[83,32.5,.5,43],[120,54,73,.47],[159,33,.47,41],[171,11,25,.47],[246,11,52,.47],[123.5,31,61,.49],[151,42,.4,23],[116,42,.4,23]]){
  b.box(x,-1.45,z,w,1.48,d,'#817362');
  const flip=w<d,n=Math.floor(Math.max(w,d)/4);
  for(let i=0;i<n;i++){
   const u=x+(!flip?i*4-w*.5+.5:0),v=z+(flip?i*4-d*.5+.5:0);
   b.box(u,-.52,v,.52,.92,.57,i%2?black:yellow);
   b.box(u,.4,v,.68,.13,.69,iron);
  }
 }
 for(const [x,z,c,r] of [[105,49,red,.17],[95,40,blue,1.54],[130,48,blue,.12],[143,40,red,1.56],[87,30,blue,1.57],[129,-3,'#82452d',.47],[48,-23,blue,-.1],[247,-21,red,.34],[-28,-14,red,0]])trawler(b,x,z,c,r);
 {const start=b.p.length;b.profile=monument.gantry;harborCrane(b,31,13.5);refit(b,start,b.profile);b.profile=null;}
 // Distant working waterfront and sea marks, outside the raid perimeter.
 for(let j=0;j<13;j++){
   const x=j*26-27;
   b.box(x,-.31,-46+7*Math.sin(j),1,.75,1,j%2?red:blue);
   b.box(x,.44,-46+7*Math.sin(j),.18,1.62,.18,white);
 }
 for(const s of side){
  for(let j=0;j<6;j++){
   const x=128+s*(149+15*(j%2)),z=22+j*7;
   b.box(x,-.5,z,13,4+j%3,6.13,j%2?rust:blue);b.box(x,3.5+j%3,z,13.2,.17,6.28,iron);
   for(let i=0;i<5;i++)b.box(x-5+2.5*i,1.34,z,1,1.26,6.2,glass);
  }
  harborCrane(b,128+s*164,14);
 }
}
