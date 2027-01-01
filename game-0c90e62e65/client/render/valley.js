// The signed perimeter remains the gameplay boundary. Everything farther out
// is a low-detail, continuous valley with two routes out to the rail port.
import {THREE} from './surface.js';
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
export function horizon(b,wild,village=b){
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
    // The near 39 metres belong to the textured, graded country mesh.
    if(i<36){
      if(i%16===0&&i)for(const t of side){
        const z=roadZ(x)+5.43*t;
        village.box(x,-.14,z,.12,1.15,.14,'#ddd9c6');
        village.box(x,.74,z,.13,.18,.15,'#273338');
        village.box(x,.79,z,.14,.08,.16,'#edad42');
      }
      continue;
    }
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
 // Small masonry cottages above North Road. The near row uses the
 // district's weathered prop material, including snow on upward faces.
 for(let i=0;i<6;i++)for(let j=0;j<2;j++){
   if(i===3&&!j)continue;
   const x=19+i*13.3+4*hash(j,i),z=-6-j*13-4*hash(i,j);
   cottage(village,x,top(x,z),z,i+3*j);
   wild.tree(x+6,z+2,top(x+6,z+2),j>0);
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

function cottage(b,x,a,z,variant){
 const roof=['#884436','#514844','#975e49','#60636b'][variant%4];
 const plaster=['#c6b895','#bdac8c','#c4beb0'][variant%3];
 const trim='#584939',tin='#565d5d',pale='#dbd2b9',brick='#824939';
 const box=(u,v,d,w,h,l,c)=>b.box(x+u,a+v,z+d,w,h,l,c);
 box(0,-2,0,9,6.46,6,plaster);
 box(0,-1.73,0,9.14,2.18,6.14,'#72695d');
 box(0,.45,0,9.18,.11,6.18,'#9e9481');
 for(let i=0;i<10;i++)box(0,4.45+i*.17,0,8.94,.18,5.98-i*.59,plaster);
 const ridge=6.25;
 for(const s of side){
   const m=new THREE.Matrix4();
   m.makeRotationX(s*.493).scale(new THREE.Vector3(10,.19,4.12)).setPosition(x,a+5.285,z+s*1.77);
   b.add(new THREE.BoxGeometry(),m,roof);
   box(0,4.28,s*3.55,10.05,.17,.16,trim);
   box(0,4.22,s*3.65,10.05,.11,.13,tin);
   for(let i=-7;i<=7;i++){
     const u=x+i*.696;
     b.limb([u,a+4.39,z+s*3.61],[u,a+ridge+.105,z],.048,'#624b41');
   }
   for(const q of side){
     box(q*4.33,-.45,s*3.09,.12,4.73,.12,tin);
     box(q*4.33,4.15,s*3.34,.12,.1,.56,tin);
     for(const v of [.85,2.96])box(q*4.33,v,s*3.09,.165,.055,.17,'#322d28');
     const u=q*2.62;
     box(u,1.2,s*3.04,1.42,1.78,.14,trim);
     box(u,1.29,s*3.13,1.22,1.57,.055,'#283b42');
     box(u,2.22,s*3.16,1.17,.59,.024,'#53656a');
     box(u,1.26,s*3.19,.065,1.61,.066,pale);
     box(u,2.17,s*3.19,1.26,.074,.065,pale);
     box(u,1.12,s*3.14,1.65,.11,.4,'#afa598');
     for(const t of side)box(u+.91*t,1.24,s*3.07,.34,1.7,.12,variant%2?'#4b5a53':'#704735');
   }
 }
 box(0,ridge,0,10.08,.18,.26,tin);
 box(2.14,5.5,1,.63,1.64,.71,brick);
 box(2.14,5.91,1,.79,.16,.87,tin);
 box(2.14,7.09,1,.81,.14,.86,'#bbb19f');
 for(const t of side)box(2.14+t*.16,7.23,1,.24,.23,.26,'#493d38');
 box(0,.28,3.09,1.46,2.5,.18,trim);
 box(0,.31,3.19,1.19,2.29,.08,'#3a514e');
 box(0,1.88,3.25,.84,.49,.05,'#223033');
 box(.42,1.35,3.27,.14,.065,.11,'#c99e59');
 box(0,2.87,3.58,2.14,.16,1.45,tin);
 for(const t of side)b.limb([x+t*.84,a+2.19,z+3.11],[x+t*.84,a+2.88,z+4.1],.091,trim);
 for(let i=0;i<4;i++)box(0,-2,3.46+i*.33,1.84,2.3-i*.16,.39,'#968e80');
}
