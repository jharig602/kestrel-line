// The signed perimeter remains the gameplay boundary. Everything farther out
// is a low-detail, continuous valley with two routes out to the rail port.
import {THREE,matrixAt} from './surface.js';
const hash=(x,z)=>{const a=Math.sin(x*127.1+z*311.7)*43758.5453;return a-Math.floor(a)};
const clamp=t=>Math.min(1,Math.max(0,t)),S=t=>clamp(t)**2*(3-2*clamp(t));
const dist=(x,z)=>Math.max(0,-x,x-240,-z,z-144);
export const stream=z=>z<3?112+Math.sin(-z*.052)*9:94-Math.sin((z-144)*.054)*12;
export const roadZ=x=>72.5+Math.sin(Math.max(-x,x-240,0)*.016)*12;
export const lineZ=x=>18.5+(x-240)*.138;
export function valleyHeight(x,z){
 const d=dist(x,z);
 const tracks=x>239?Math.abs(z-lineZ(x)):1e3;
 const lateral=x<1||x>239?Math.abs(z-roadZ(x)):1e3;
 const far=S((d-70)/190),r=Math.sin(x*.029+z*.016)*Math.sin(z*.026)+.25*Math.sin(z*.062-x*.031)+.08*Math.cos(x*.112+z*.1);
 const H=S(d/16)*(2.64+1.12*r)+S((d-29)/98)*(6.1+3.22*r)+far*(25+14*r+3*Math.sin(x*.073+z*.04));
 const gorge=z<0||z>=144?S((Math.abs(x-stream(z))-5)/(d*.44+7)):1;
 return H*gorge*S((lateral-5.7)/(9+.31*d))*S((tracks-3.6)/(8+.36*d));
}
export function leaveClear(x,z){
 return ((x<1||x>=239)&&Math.abs(z-roadZ(x))<7.1)||(x>=239&&Math.abs(z-lineZ(x))<4.7)||
   (z<0&&x>15&&x<93&&z>-27)||(x>255&&z>78&&z<121);
}
const rgb=c=>new THREE.Color(c).toArray();
const side=[-1,1];
export function horizon(b,wild){
 const top=(x,z)=>valleyHeight(x,z)-.018;
 const box=(x,z,w,d,h,c)=>b.box(x,top(x,z)-2,z,w,h+2,d,c);
 
 const terrain=(x,z)=>[x,top(x,z)-.052,z];
 // Stepped resolution farther from the player, with shared border coordinates.
 const hill=(x,z,U,V,c)=>{
   const p=terrain(x,z),a=terrain(x,V),q=terrain(U,V),d=terrain(U,z);
   const n=new THREE.Vector3(p[1]-d[1],U-x,p[1]-a[1]).normalize().toArray();
   b.quad(a,q,d,p,n,Array(4).fill([.5,.5]),rgb(c));
 };
 for(let z=-291;z<435;z+=6)for(let x=-291;x<531;x+=6){
   const u=x+3,v=z+3;
   if(dist(u,v)<38)continue;
   const r=hash(x,z);
   const forest=Math.sin(u*.026+v*.071)+Math.sin(v*.042-u*.034)>-.5;
   const field=(u>249&&v>78&&v<125)||(v<-38&&u>146&&u<214)||(u>86&&u<152&&v>=182);
   const wet=(v<0||v>144)&&Math.abs(u-stream(v))<5;
   hill(x,z,x+6,z+6,wet?'#35534c':field?'#b49b5d':forest?'#526037':'#78844e');
   if(!wet&&!field&&!leaveClear(u,v)&&forest&&dist(u,v)<142&&r<.75)wild.tree(u+1.5-r*4,v+2-4*hash(z,x),top(u,v)-.4,true);
 }
 for(const s of side){
  for(let i=0;i<212;i+=4){
    const x=s>0?239+i:-3-i;
    const P=(q,z,h)=>[q,h,roadZ(q)+z];
    for(const [z,h,w,c] of [[0,-.055,10.2,'#44464a'],[-4.5,.08,.1,'#e5ddc6'],[4.5,.08,.1,'#e5ddc6'],[0,.09,.11,'#ded9c2']]){
      const x1=x+(!z&&h>0?2:4);
      b.quad(P(x,z+w/2,h+.073),P(x1,z+w/2,h+.073),P(x1,z-w/2,h+.073),P(x,z-w/2,h+.073),[0,1,0],Array(4).fill([.5,.5]),rgb(c));
    }
    if(i%16===0)for(const t of side)b.box(x,0,roadZ(x)+5.43*t,.12,1.19,.14,'#efead3');
  }
 }
 for(let x=239;x<423;x++){
    b.box(x,-.17,lineZ(x),1.11,.19,3.4,'#6d6554',-.137);
    b.box(x,.018,lineZ(x),.29,.13,2.85,'#493629',-.137);
    for(const s of side)b.box(x,.15,lineZ(x)+s*.81,1.09,.09,.105,'#8b8b86',-.137);
 }
 // Beyond the south fence the fields wrap around the hill, with tractor tracks.
 for(let i=0;i<59;i++){
   const x=131+2.42*i;
   for(let z=159;z<201;z+=4){
    const p=(v,w)=>[x+.25*(v-160)+w,top(x+.25*(v-160)+w,v)+.21,v];
    b.quad(p(z,-1.18),p(z+4,-1.18),p(z+4,1.18),p(z,1.18),[0,1,0],Array(4).fill([.5,.5]),rgb(i%6?'#af934e':'#78613a'));
   }
 }
 const tile=['#8c4431','#534740','#9f6451','#60636b'],white='#ccb899';
 for(let i=0;i<6;i++)for(let j=0;j<2;j++){
   const x=19+i*13.3+4*hash(j,i),z=-6-j*13-4*hash(i,j);
   if(i===3&&!j)continue;
   box(x,z,9,6,4.46,white);
   for(const s of side){
    const col=tile[(i+3*j)%4],H=top(x,z)+5.285;
    const m=new THREE.Matrix4().makeRotationX(s*.493).scale(new THREE.Vector3(10,.24,4.12)).setPosition(x,H,z+s*1.77);
    b.add(new THREE.BoxGeometry(),m,col);
    b.box(x,top(x,z)+4.35,z,8.92,.56,4.65,col);
    if(s>0)b.box(x+2.2,H,z+.71,.61,1.67,.69,'#803e2f');
    for(let m=-1;m<=1;m++)b.box(x+m*2.77,top(x,z)+1.91,z+3.06*s,1,1.5,.12,'#35332b');
   }
   wild.tree(x+6,z+2,top(x+6,z+2),true);
   if(i%2||j)wild.tree(x-3,z-6,top(x-3,z-6),true);
 }
 // Freight Yard skyline down the railway, with container stacks and rail cranes.
 for(let i=0;i<4;i++){
  const x=289+i*24,z=lineZ(x)-16-7*(i%2),h=top(x,z),col='#be5a23';
  for(const t of side)for(const s of side)b.limb([x+5*t,h-3,z+s*3],[x+1.63*t,h+18,z+s],.84,col);
  b.box(x,h+17,z,6,3.86,5,col);b.box(x,h+21,z,.42,7,.55,col);
  b.limb([x-9,h+21,z],[x+22,h+24,z],.98,col,1.52);
  b.limb([x,h+28,z],[x+20,h+24,z],.15,'#393c38');
  b.limb([x,h+28,z],[x-8,h+21,z],.19,'#393c38');
  b.box(x+16,h+8,z,.11,15,.13,'#222221');
  for(let j=0;j<6;j++)box(x+j*3.1,z+9,2.8,8,2.48+2.15*(j%3),['#954a33','#384d5d','#a98147'][j%3]);
 }
}
