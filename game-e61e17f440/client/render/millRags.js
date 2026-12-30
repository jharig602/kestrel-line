// Rag Warehouse. North-facing glazed sawteeth light the grading tables.
// The closed pickup hatches hold strapped bales beside the live entrance.
import {box,sides,slope,envelope} from './blackpineJoinery.js';
import {faces,cream,disk,tin,iron,gutters,frost} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';

const brick='#7b4331',sand='#bb9474',blue='#476169',red='#91412a',lead='#636c69';
function textile(f,u){
  const {trim}=f;
  trim(u,.162,.132,4.272,1.699,.188,iron);
  for(const k of sides){
    trim(u+2.064*k,.132,.282,.157,1.764,.409,blue);
    for(let j=0;j<2;j++){
      const X=u+.981*k,Y=.255+j*.748;
      trim(X,Y,.311,1.836,.722,.42,j===0?sand:'#aa765c');
      for(let i=1;i<5;i++)trim(X,Y+.137*i,.534,1.784,.081,.068,i%2?'#99624c':'#bd9577');
      for(const s of sides)trim(X+s*.526,Y,.461,.092,.733,.273,iron);
      trim(X-.187,Y+.163,.578,.391,.294,.041,cream);
    }
  }
  trim(u,.167,.314,4.224,.101,.631,blue);
}
function daylight(a,h){
  const {x,z,w,d,model}=a,{bits,panes}=model,span=w/2+.364,run=d/2+.363;
  const D=run/2;
  for(let j=0;j<4;j++){
    const A=z-run+j*D,B=A+1.046,C=A+D,H=h+2.078;
    valleySheet(model,x,span,A,B,h,H,h,blue,brick,iron);
    valleySheet(model,x,span,B,C,H,h,h,j%2?lead:'#746e64',brick,red);
    box(bits,x,H-.069,B,span*2+.177,.184,.23,tin);
    const rise=(H-h)/(B-A);
    for(let i=-5;i<=5;i++){
      const X=x+i*2.021,Y=(H+h)/2,Z=(A+B)/2;
      slope(bits,X,Y+.079,Z,1.994,.144,.914,rise,iron);
      slope(panes,X,Y+.25,Z,1.854,.113,.862,rise,'#577684');
      slope(bits,X,Y+.387,Z,.081,.079,.866,rise,tin);
      frost(model,X,Y+.39,Z,1.941,.831,.117,rise);
    }
  }
  gutters(a,span,run,h,blue);
}
export function millRags(map,p){
  const a=envelope(p.q),{x,z,d,model}=a,{bits}=model,h=5.477,F=z+d/2;
  faces(map,p,a,h,brick,blue,sand,f=>{
    const {trim,front,bays,L}=f;
    lintel(f);
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front&&width===5)textile(f,u);
      else for(let j=0;j<width;j++){
        const U=u-width/2+.5+j;
        trim(U,.152,.097,.936,1.701,.117,red);
        trim(U,.267,.161,.714,1.463,.086,brick);
      }
    }
    trim(0,2.28,.111,L,.196,.214,blue);
    trim(0,5.069,.137,L+.198,.251,.311,sand);
    const n=L>20?7:5;
    for(let j=0;j<n;j++){
      const U=L*((j+.5)/n-.5);
      if(front&&Math.abs(U)<4)continue;
      if(front&&j===5){
        trim(7,2.573,.117,3.029,2.417,.163,red);
        for(let k=-1;k<=1;k++)trim(7+k*.934,2.643,.194,.212,2.231,.203,sand);
        continue;
      }
      light(model,f,U,2.874,L/n-.667,1.791,4,3,iron,'#526771');
      for(const k of sides)trim(U+k*(L/n-.322)/2,2.451,.103,.221,2.625,.211,red);
    }
  });
  board(a,'RAG WAREHOUSE',3.151,.447,8.409,1.076,blue);
  daylight(a,h);
  const X=x+7;
  box(bits,X,4.742,F+.788,.287,.343,2.731,brick);
  box(bits,X,4.337,F+.123,3.71,.307,.328,iron);
  for(const s of sides){
    bits.limb([X+1.597*s,4.581,F+.196],[X,4.912,F+1.931],.155,blue);
    box(bits,X,4.176,F+1.938+s*.109,.082,.722,.078,iron);
  }
  disk(bits,X,4.131,F+1.923,.507,.274,iron);
  disk(bits,X,4.131,F+2.084,.343,.117,tin);
  disk(bits,X,4.131,F+2.166,.127,.084,iron);
  return model;
}
