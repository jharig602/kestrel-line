// Wage Office. Barred pay windows and ledgers belong on solid piers.
// Original green WAGES lettering travels with the office above them.
import {box,sides,envelope} from './blackpineJoinery.js';
import {faces,cream,disk,frost,iron} from './depotFabric.js';
import {board,hip,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';

const green='#234c43',limestone='#b7a381',brick='#8d4435',copper='#4d7268',gold='#b49151',wood='#67402e';
function pay(a,u){
  const {bits,panes}=a.model,X=a.x+u,F=a.z+a.d/2;
  box(bits,X,.229,F+.131,2.913,1.626,.183,wood);
  box(panes,X,.667,F+.266,2.637,1.027,.119,'#433f3d');
  for(let j=-6;j<=6;j++){
    const low=Math.abs(j)<=1?.977:.662;
    box(bits,X+.208*j,low,F+.329,.061,1.717-low,.069,iron);
  }
  box(bits,X,1.249,F+.358,2.731,.062,.107,gold);
  box(bits,X,.583,F+.306,2.935,.136,.574,limestone);
  box(bits,X,.667,F+.484,.642,.077,.247,gold);
  for(const k of sides)disk(bits,X+k*1.236,.41,F+.234,.136,.097,gold);
}
function cupola(model,x,y,z){
  const {bits}=model;
  box(bits,x,y-1.095,z,3.874,1.258,3.662,brick);
  box(bits,x,y+.084,z,4.24,.274,4.074,limestone);
  frost(model,x,y+.358,z,4.233,4.07,.17);
  box(bits,x,y+.297,z,3.329,2.116,3.41,green);
  for(const k of sides){
    for(let j=0;j<6;j++){
      box(bits,x+k*1.689,y+.601+.241*j,z,.129,.121,2.722,wood);
      if(k<0)box(bits,x,y+.601+.241*j,z-1.738,2.719,.12,.132,wood);
    }
    for(const s of sides)box(bits,x+1.609*k,y+.211,z+1.646*s,.244,2.312,.238,cream);
  }
  const Z=z+1.744;
  disk(bits,x,y+1.342,Z,1.948,.174,gold);
  disk(bits,x,y+1.342,Z+.091,1.708,.123,cream);
  // Fixed wage office emblem with an engraved outer ring.
  disk(bits,x,y+1.342,Z+.161,1.463,.087,green);
  box(bits,x,y+.784,Z+.219,.086,1.096,.083,gold);
  box(bits,x,y+1.561,Z+.221,1.106,.079,.088,gold);
  box(bits,x,y+.778,Z+.228,.671,.092,.09,gold);
  for(const k of sides){
    const X=x+k*.423;
    for(const s of sides)bits.limb([X,y+1.591,Z+.216],[X+s*.207,y+1.12,Z+.216],.036,cream);
    box(bits,X,y+1.089,Z+.223,.491,.086,.085,gold);
  }
  box(bits,x,y+2.376,z,3.85,.19,3.943,copper);
  box(bits,x,y+2.564,z,3.607,.161,3.68,limestone);
  frost(model,x,y+2.723,z,3.602,3.678,.155);
}
export function millWages(map,p){
  const a=envelope(p.q),{x,z,d,model}=a,{bits}=model,h=5.822,F=z+d/2;
  faces(map,p,a,h,brick,green,limestone,f=>{
    const {bays,trim,front,level,y,L}=f;
    lintel(f);
    trim(0,level?4.263:2.235,.132,L+.127,.202,.311,limestone);
    for(const {u,width,glass,door} of bays){
      if(door)continue;
      if(glass){
        for(let k=-2;k<=2;k++)trim(u+k*.224,y+1.854,.141,.215,k===0?.228:.146,.207,cream);
      }else if(front&&!level&&width>=4)pay(a,u);
      else for(const k of sides){
        const X=u+k*(width/2-.189);
        trim(X,y+.196,.125,.304,1.699,.236,limestone);
        trim(X,y+.127,.179,.368,.277,.257,cream);
        trim(X,y+1.783,.18,.372,.192,.236,cream);
      }
    }
    if(!level)return;
    trim(0,5.502,.143,L+.227,.191,.324,green);
    for(let j=-2;j<=2;j++){
      if(front&&Math.abs(j)<2)continue;
      light(model,f,L*j/5,4.655,L/5-.532,.639,3,1,green,'#5c7076');
    }
  });
  board(a,'WAGES',4.576,.412,6,.807,green);
  box(bits,x+.5,2.436,F+.664,3.967,.203,1.488,copper);
  box(bits,x+.5,2.618,F+.726,4.18,.139,1.596,limestone);
  frost(model,x+.5,2.756,F+.726,4.173,1.591,.191);
  const H=hip(a,h,.423,'#4b5254',copper);
  cupola(model,x,H,z);
  return model;
}
