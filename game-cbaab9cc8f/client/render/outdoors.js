import {serviceSites} from './serviceSites.js';
import {yardDetails} from './yardDetails.js';
import {quarryWorks} from './quarryWorks.js';
import {batteryBank} from './utilityFixtures.js';
import {terrainProp} from './outcrops.js';
import {graniteLedge} from './graniteLedge.js';
import {coachwork} from './coachwork.js';
import {THREE,matrixAt} from './surface.js';
import {site} from './sites.js';
const pair=[-1,1],white='#f3f3e9',red='#be2022',black='#293039';
const glow=new THREE.Color().setRGB(5,6,6);
const cylinder=new THREE.CylinderGeometry(.5,.5,1,14);


// Closed, low polygon bags bulge at the centre and pinch at the seams.
function makeSack(){
 const points=[],uv=[],indices=[];
 const outline=[[-.69,1],[-1,.475],[-1,-.442],[-.693,-1],[.693,-1],[1,-.442],[1,.475],[.69,1]];
 for(const x of [-1,-.813,.813,1])for(const [y,z] of outline){
   points.push(x,y*(Math.abs(x)===1?.36:1),z*(Math.abs(x)===1?.84:1));
   uv.push(x*.5+.5,.5+z*.5);
 }
 for(let j=0;j<8;j++){
   const n=(j+1)%8;
   for(let i=0;i<24;i+=8)indices.push(i+j,i+n,i+j+8,i+n,i+n+8,i+j+8);
   if(j>=1&&j<7)indices.push(0,j+1,j,24,j+24,j+25);
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
 g.setIndex(indices);g.computeVertexNormals();
 return g;
}
const sack=makeSack();
const fill=new THREE.DodecahedronGeometry(1);
function spoil(b,f){
 // Keep the toe of the pile in the old recess beside the bucket. The
 // low bed closes gaps under the overlapping, irregular clods of soil.
 const seed=(f.x+f.y*7)%13;
 const earth=['#946747','#674737','#7a5540','#aa7852'];
 b.box(1.77,0,-.93,3.38,.198,1.03,'#66472e');
 for(let j=0;j<7;j++){
   const x=.422+j*.45,a=j*3.73+seed;
   const h=.4+.275*Math.sin(j*.48)+.112*Math.cos(a);
   b.add(fill,matrixAt(x,.131+h,-.92+.036*Math.sin(a),j===0||j===6?.345:.66,h,.497,.19*Math.cos(a)),earth[(j+seed)%4]);
   for(const t of pair){
     const r=.171+.061*Math.cos(a+t);
     b.add(fill,matrixAt(x+.095*t,.15+r,-.934+.337*t,.307,r,.175,.08*Math.sin(a)),earth[(j+2+t+seed)%4]);
   }
 }
}
export function equipment(b,f,id){
 if(f.kind==='pickup'||f.kind==='saloon')return coachwork(b,f);
 const begin=b.p.length,{kind,turn,rev}=f,w=turn?f.h:f.w,h=turn?f.w:f.h;
 const breaker=kind==='excavator'&&(f.x+f.y)%2===1;
 if(kind==='stone'){
  graniteLedge(b,f);
 }else if(kind==='deadfall'||kind==='snowdrift'){
  terrainProp(b,f,id);
 }else if(kind==='blocks'||kind==='jacks'){
  quarryWorks(b,f,w,h);
 }else if(kind==='battery'){
  batteryBank(b,f);
 }else if(kind==='pallet'){
  for(let i=-1;i<=1;i++)b.box(i*.8,0,0,.14,.14,1.79,'#624632');
  for(let i=-3;i<=3;i++)b.box(0,.14,i*.26,1.92,.065,.22,'#a27d4c');
  for(const s of pair)for(const q of pair)b.box(.45*s,.22,.42*q,.86,.72,.79,'#ab875f');
  for(const s of pair)b.box(.6*s,.16,0,.066,.8,1.77,'#484532');
 }else if(kind==='drums'){
  for(const s of pair){
   b.add(cylinder,matrixAt(.44*s,.46,0,.76,.92,.76),s<0?'#a94b28':'#33737a');
   for(const a of [.12,.58,.9])b.add(cylinder,matrixAt(.44*s,a,0,.79,.053,.79),'#474747');
  }
 }else site(b,{kind,x:-w/2,y:-h/2,w,h,breaker});
 yardDetails(b,kind,f,breaker);
 serviceSites(b,kind);
 // A portable mixer only occupies the middle of a four-metre work bay.
 // Fill each reserved end with wrapped bags of aggregate and pallet slats.
 if(kind==='mixer')for(const s of pair){
   b.box(1.41*s,0,0,1.09,.16,1.92,'#6f5136');
   for(let j=0;j<6;j++)for(const t of pair){
    const a=Math.sin(j*7.382+s*11+t*2+f.x);
    b.add(sack,matrixAt(1.41*s+.004*a,.28+j*.24,.463*t,.535,.12,.452,.008*a),j%2?'#bea986':'#cbbb98');
   }
   for(const t of pair)b.box(1.41*s,1.605,.52*t,1.08,.03,.082,'#465354');
 }
 if(kind==='excavator')spoil(b,f);
 // Local models rotate together with their collision rectangle.
 const angle=(turn?Math.PI/2:0)+(rev?Math.PI:0),c=Math.cos(angle),s=Math.sin(angle);
 let rx=.01,rz=.01;
 for(let i=begin;i<b.p.length;i+=3){rx=Math.max(rx,Math.abs(b.p[i]));rz=Math.max(rz,Math.abs(b.p[i+2]))}
 const k=Math.min(1,w*.499/rx,h*.499/rz);
 for(let i=begin;i<b.p.length;i+=3){
  const x=b.p[i],z=b.p[i+2],a=b.n[i],d=b.n[i+2];
  b.p[i]=f.x+f.w/2+k*(x*c-z*s);b.p[i+2]=f.y+f.h/2+k*(z*c+x*s);
  b.n[i]=a*c-d*s;b.n[i+2]=d*c+a*s;
 }
}

export function lanternRink(b){
 const x=60.5,z=98.5;
 function panel(a,c){
  let [u,v]=a,[i,j]=c;
  if(v===j&&Math.abs(v)===8){
    if(u>=-1&&i<=1)return;
    if(i===-1)i=-1.5;
    if(u===1)u=1.5;
  }
  const wide=Math.hypot(i-u,j-v)+.016;
  const angle=-Math.atan2(j-v,i-u);
  for(const [h,t,color] of [[0,.19,'#e2a324'],[.19,.81,white],[1,.12,'#a52a25']])
   b.box(x+(u+i)/2,h,z+(v+j)/2,wide,t,.124,color,angle);
 }
 for(const s of pair){
  for(let i=-11;i<11;i++)panel([i,s*8],[i+1,s*8]);
  for(let j=-4;j<4;j++)panel([s*15,j],[s*15,j+1]);
  for(const t of pair){
   const arc=i=>[s*(11+4*Math.cos(i*Math.PI/24)),t*(4+4*Math.sin(i*Math.PI/24))];
   for(let k=0;k<12;k++)panel(arc(k),arc(k+1));
   const X=x+s*14,Z=z+t*8;
   b.box(X,0,Z,.15,6.2,.15,black);
   b.box(X-1.1*s,6.05,Z,2.4,.16,.12,black);
   for(let k=1;k<4;k++){
    b.box(X-k*.62*s,5.64,Z,.56,.55,.25,black);
    b.box(X-k*.62*s,5.59,Z-t*.13,.47,.39,.17,glow);
   }
  }
  // The only open cells are the centre three on each long side.
  // Park the hinged leaves flush against the south boards.
  const gate=x+s*1.62;
  b.box(gate,0,z+8,.167,1.22,.186,black);
  for(const h of [.18,.89])b.box(gate,h,z+8.092,.176,.198,.132,'#a7b1b3');
  b.box(gate+s*.72,.08,z+8.162,1.428,.932,.099,'#244656');
  for(const h of [.081,1.007])b.box(gate+s*.72,h,z+8.162,1.458,.079,.133,white);
  for(let j=0;j<2;j++)b.limb([gate+s*(.37+j*.517),.31,z+8.22],[gate+s*(.66+j*.517),.81,z+8.22],.079,white);
  const X=x+11.55*s;
  for(const t of pair){
   b.box(X,0,z+1.21*t,.08,1.28,.08,red);
   b.limb([X,1.25,z+1.21*t],[X+.78*s,.1,z+1.21*t],.07,red);
  }
  b.box(X,1.22,z,.09,.09,2.48,red);
  for(let k=-9;k<=9;k++)b.limb([X,1.24,z+k*.13],[X+.79*s,.065,z+k*.13],.023,white);
  for(let k=0;k<8;k++)b.box(X+.78*s*(1-k/8),k*.15,z,.024,.024,2.4,white);
 }
}
export function icePaint(g,P){
 g.save();g.scale(P,P);g.translate(60.5,98.5);
 g.beginPath();g.roundRect(-15,-8,30,16,4);g.clip();
 g.fillStyle='#cde6f0';g.fillRect(-15,-8,30,16);
 const ring=(x,y,r,c,t)=>{g.strokeStyle=c;g.lineWidth=t;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke()};
 for(const x of [-5,0,5]){g.fillStyle=x?'#3876ac':red;g.fillRect(x-.088,-8,.176,16)}
 ring(0,0,2.36,'#346995',.12);
 for(const s of pair){
  g.fillStyle=red;g.fillRect(11.56*s,-8,.062,16);
  for(const t of pair){ring(s*8.95,t*4.2,1.88,red,.085);ring(s*8.95,t*4.2,.145,red,.22)}
 }
 for(let i=0;i<760;i++){
  const u=15*Math.sin(i*432.167),v=8*Math.cos(i*18.105);
  g.strokeStyle=i%2?'#fff9':'#769ab734';g.lineWidth=.022;g.beginPath();g.moveTo(u,v);g.lineTo(u+Math.cos(i)*2,v+Math.sin(i)*1.25);g.stroke();
 }
 g.restore();
}
export function exitBoard(b,mesh,skin,disposables){
 const cv=document.createElement('canvas');cv.width=512;cv.height=120;
 const g=cv.getContext('2d');g.fillStyle='#0c6544';g.fillRect(0,0,512,120);g.lineWidth=4;g.strokeStyle='#fff';g.strokeRect(5,5,502,110);
 g.font='bold 74px sans-serif';g.fillStyle='white';g.fillText('EXIT',36,86);g.fillRect(273,53,153,14);
 g.beginPath();g.moveTo(409,21);g.lineTo(476,60);g.lineTo(409,99);g.fill();
 const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;disposables.push(tex);
 const face=new b.constructor();
 for(const [x,z] of [[161,85.7],[208,85.7],[234,72.8]]){
  for(const s of pair)b.box(x+2.5*s,0,z,.15,3.44,.15,'#899691');
  b.box(x,2.1,z,6.2,1.48,.21,black);
  face.quad([x-3,2.15,z+.12],[x+3,2.15,z+.12],[x+3,3.55,z+.12],[x-3,3.55,z+.12],[0,0,1],[[0,0],[1,0],[1,1],[0,1]],[1,1,1]);
 }
 mesh(face,skin({map:tex,emissiveMap:tex,emissive:0xffffff,emissiveIntensity:.6}),{cast:false});
}
