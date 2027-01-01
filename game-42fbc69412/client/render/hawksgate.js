import {THREE as T,matrixAt} from './surface.js';
import {gates,ramparts,bastions} from '../../shared/world/maps/fortifications.js';
const stone='#938778',cap='#bfad90',base='#57544c',plaster='#c9b69b',oxide='#743b34',roof='#374749',dark='#262b29',gold='#c6924c';
const rock=new T.DodecahedronGeometry(.5,1),drum=new T.CylinderGeometry(.47,.5,1,12);
const sides=[-1,1];
// The concrete core lives on the walking grid. Course joints, parapets,
// bronze gate numbers and roof lanterns share the cutaway structure batch with the gates.
export function customsWall(b){
 for(const [x,z,w,d] of ramparts){
  const cross=d>w,L=Math.max(w,d);
  const box=(i,y,v,a,h,t,c)=>b.box(x+w/2+(cross?v:i),y,z+d/2+(cross?i:v),cross?t:a,h,cross?a:t,c);
  box(0,1.898,0,L,.26,2.06,stone);
  box(0,2.154,0,L,.083,2.13,cap);
  for(const s of sides){
   box(0,0,s,L,.29,.14,base);
   for(let j=0;j<3;j++)box(0,.66+j*.43,s*1.004,L,.026,.021,base);
   for(let i=2;i<L-1;i+=5.5){
    const u=i-L/2;
    box(u,.03,s*1.045,.46,2.16,.24,stone);
    box(u,2.135,s,.59,.12,.41,cap);
   }
  }
  // Keep the playable west parapet flush with the upper deck.
  for(let i=1;i<L;i+=2.2){
   if(x===26&&cross&&z+i>=38&&z+i<99)continue;
   box(i-L/2,2.215,0,1.27,.29,1.94,stone);
   box(i-L/2,2.5,0,1.32,.06,2,cap);
  }
 }
 function pier(X,Z,high){
  const H=high?3.65:2.72;
  b.box(X,1.9,Z,4,H-1.9,4,plaster);
  b.box(X,H-.19,Z,4.21,.19,4.21,oxide);
  for(const s of sides){
   for(const t of sides)b.box(X+s*1.83,0,Z+t*1.83,.38,H,.38,stone);
   for(const i of [-1,0,1]){
    b.box(X+i,H-.99,Z+s*2,.18,.62,.06,dark);
    b.box(X+s*2,H-.99,Z+i,.06,.62,.18,dark);
   }
  }
  for(let j=0;j<5;j++)b.box(X,H+.132*j,Z,4.43-.54*j,.147,4.43-.54*j,roof);
  b.box(X,H+.67,Z,1.85,.078,1.85,oxide);
  if(high){
   b.box(X,H+.73,Z,.08,1.95,.08,dark);
   b.box(X+.56,H+1.72,Z,1.06,.76,.045,oxide);
   b.box(X+.26,H+1.72,Z,.105,.76,.062,cap);
  }
 }
 for(const [x,z] of bastions)pier(x+2,z+2,true);
 for(const [index,[x,z,turn]] of gates.entries()){
  const box=(u,y,v,w,h,d,c)=>b.box(x+(turn?v:u),y,z+(turn?u:v),turn?d:w,h,turn?w:d,c);
  for(const s of sides){
   pier(x+(turn?0:6.5*s),z+(turn?6.5*s:0),false);
   for(const t of sides){
    box(s*4.73,0,t*2,.44,2.62,.18,oxide);
    box(s*5.28,1.41,t*2.05,.36,.59,.23,dark);
    box(s*5.28,1.5,t*2.07,.255,.38,.24,'#ffcc80');
   }
  }
  // The west gate is the underside of a walkable patrol gallery.
  const y=x===27?2.03:3.14;
  box(0,y,0,9.1,.2,1.74,roof);
  for(const s of sides){
   box(0,y-.02,s*.86,9.04,.24,.18,oxide);
   if(x===27)continue;
   for(let i=0;i<4;i++)box(s*(4.4-i*.16),y-.78+i*.19,0,.22,.82-i*.19,1.54,stone);
   box(0,y+.19,s*.65,4.46,.54,.25,oxide);
   for(let i=0;i<=index;i++)box((i-index/2)*.32,y+.24,s*.79,.13,.42,.045,gold);
   box(0,y+.74,0,4.78,.085,1.87,cap);
  }
 }
}
export function gateLight(add){
 for(const [x,z,turn] of gates)for(const s of sides)for(const t of sides)
  add(x+(turn?t*2.33:s*5.28),z+(turn?s*5.28:t*2.33),[1,.61,.26],6,.79,{mark:true,up:1.7});
}

// Perched, hooked beak in profile. Broad folded primaries flare away
// from the shoulders, with a separate fan tail above the survey globe.
export function bronzeHawk(b,m){
 const x=m.x+m.w/2,z=m.y+m.h/2;
 const body='#445b50',patina='#698072',edge='#927542';
 const solid=(u,y,v,w,h,d,c,geo=rock)=>b.add(geo,matrixAt(x+u,y,z+v,w,h,d),c,.21);
 const rod=(p,q,r,c,r2)=>b.limb([p[0]+x,p[1],p[2]+z],[q[0]+x,q[1],q[2]+z],r,c,r2);
 for(const [h,W,H,c] of [[0,2.99,.28,base],[.28,2.8,.22,cap],[.5,2.4,.18,base],[.68,2.15,1.32,stone],[2,2.47,.23,cap]])
  b.box(x,h,z,W,H,W,c);
 for(const s of sides){
  b.box(x+s*2.51,0,z,.49,.095,.32,dark);
  b.box(x+s*2.51,.095,z,.39,.026,.22,'#ffdfa0');
  b.box(x,.97,z+s*1.08,1.51,.72,.06,dark);
  for(let i=-2;i<3;i++)b.box(x,1.29+i*.096,z+s*1.118,1.08-.13*Math.abs(i),.023,.015,gold);
 }
 solid(0,2.34,0,1.35,.23,1.35,edge,drum);
 solid(0,2.78,0,1.23,1.12,1.23,body);
 for(const s of sides){
  rod([s*.22,3.12,.12],[s*.22,3.86,0],.14,edge);
  for(let k=-1;k<=1;k++)rod([s*.22,3.3,.01],[s*.22+k*.105,3.19,.41],.056,gold,.021);
  rod([s*.25,4.17,0],[s*1.22,4.57,-.18],.55,body,.36);
  rod([s*1.12,4.57,-.18],[s*1.85,4.49,-.46],.36,body,.22);
  for(let k=0;k<10;k++){
   const t=k/9;
   rod([s*(.39+1.27*t),4.28+.27*t,-.12-.24*t],[s*(.74+2.14*t),3.91+.85*t,-1.32+.45*t],.32,k%2?body:patina,.045);
  }
 }
 for(let i=-2;i<=2;i++)rod([0,3.8,-.21],[i*.18,3.41,-1.17],.17,patina,.11);
 solid(0,3.99,0,.99,1.54,1.02,body);
 for(let i=0;i<6;i++){
  const a=.17+.27*i;
  rod([-.57*Math.cos(a),2.78+.56*Math.sin(a),.1],[.57*Math.cos(a),2.78+.56*Math.sin(a),.1],.018,edge);
 }
 for(const s of sides)for(let j=0;j<3;j++)
  rod([s*.045,4.37-.19*j,.423],[s*.28,4.49-.17*j,.299],.055,patina,.016);
 solid(.09,4.68,.2,.83,.8,.86,patina);
 solid(.37,4.64,.49,.44,.24,.41,edge);
 rod([.52,4.65,.58],[.57,4.43,.6],.145,gold,.039);
 solid(.405,4.79,.365,.105,.096,.098,dark);
}
