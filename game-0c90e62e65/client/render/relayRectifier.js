// Converter Hall. Ceramic bushings on ribbed transformer cabinets and
// insulated rooftop bus bars carried by three bolted support frames.
import {box,envelope,sides} from './blackpineJoinery.js';
import {can,faces,iron,tin} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {deck} from './relayHardware.js';

const slate='#4e5963',cement='#a7a293',copper='#b07146',porcelain='#c2d2bf',red='#954232';
function grid(a,h){
  const {model,x,z}=a,b=model.bits,H=deck(a,h,-.791,.941,cement,'#5c6267','#747a7a',[30,6]);
  for(const k of [-1,0,1]){
    const X=x+k*9.162;
    box(b,X,H-.681,z,4.927,1.682,6.815,slate);
    for(let j=-4;j<=4;j++)box(b,X+j*.487,H-.027,z+3.424,.176,.931,.346,tin);
    box(b,X,H+.911,z,5.137,.221,6.891,iron);
    for(const s of sides){
      const Z=z+s*2.228;
      can(b,X,H+1.821,Z,.476,1.481,slate);
      for(let j=0;j<5;j++)can(b,X,H+1.292+j*.238,Z,.851,.117,porcelain);
      box(b,X,H+2.461,Z,.773,.324,.716,copper);
      box(b,X+1.763,H+1.119,Z,.192,2.341,.211,iron);
      b.limb([X+1.763,H+3.325,Z],[X+1.763,H+1.192,z-s*1.914],.118,tin);
    }
    box(b,X+1.763,H+3.347,z,.321,.177,5.173,red);
  }
  for(const k of sides){
    const Z=z+2.228*k;
    box(b,x,H+2.558,Z,23.692,.147,.195,copper);
    box(b,x,H+2.753,Z,23.692,.119,.151,tin);
  }
}
export function relayRectifier(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,h=5.286;
  faces(map,p,a,h,cement,iron,tin,f=>{
    const {front,bays,L,trim}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      trim(u,.048,.092,width-.031,.439,.168,slate);
      if(width>2)for(const k of sides)trim(u+k*(width/2-.228),.039,.104,.264,2.031,.205,slate);
    }
    trim(0,2.265,.118,L+.181,.191,.245,red);
    const n=L>20?7:5;
    for(let i=0;i<n;i++){
      const U=L*((i+.5)/n-.5);
      if(front&&Math.abs(U)<5)continue;
      light(model,f,U,2.866,L/n-.329,1.832,4,2,slate,'#59747a');
    }
    trim(0,4.962,.133,L+.248,.144,.265,slate);
  });
  const F=z+d/2;
  for(const U of [x-2.527,x+3.985]){
    box(b,U,.397,F+.223,2.941,1.466,.364,slate);
    for(let i=-3;i<=3;i++)box(b,U+i*.341,.549,F+.498,.177,1.107,.259,tin);
    box(b,U,1.707,F+.554,2.811,.129,.224,copper);
  }
  board(a,'CONVERTER  HALL',3.328,.472,9.118,1.026,red);
  grid(a,h);
  return model;
}
