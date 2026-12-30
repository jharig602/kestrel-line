// Antenna Workshop. Bench equipment behind high wired glass and a folded
// alignment jig on the front. The test reflector faces south-west.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,disk,frost,iron,tin} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {deck,reflector,yagi} from './relayHardware.js';

const red='#a64736',blue='#3d5466',lime='#b6b4a6';
function alignmentBench(a,h){
  const {model,x,z}=a,b=model.bits,H=deck(a,h,-1.189,.944,lime,blue,'#6d7880');
  const U=x-3.146;
  box(b,U,H-.598,z,5.665,.817,5.927,blue);
  box(b,U,H+.156,z,5.801,.186,6.091,tin);
  frost(model,U,H+.353,z,5.771,6.043,.159);
  reflector(b,U,H+.362,z,2.54,-.452,.69,red);
  yagi(b,x+6.209,H-.088,z-3.27);
  for(const k of sides){
    const X=x+3.84+k*1.26,V=z+2.44;
    box(b,X,H-.856,V,1.813,1.39,3.246,blue);
    for(let j=-2;j<=2;j++)box(b,X,H+.089+j*.149,V+1.657,1.593,.079,.156,tin);
    box(b,X,H+.519,V,1.94,.161,3.367,iron);
    frost(model,X,H+.687,V,1.92,3.342,.159);
  }
}
export function relayAerial(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=4.283;
  faces(map,p,a,h,lime,blue,tin,f=>{
    const {front,bays,L,trim}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      trim(u,.021,.102,width-.027,.444,.165,blue);
      for(let j=0;j<width;j++)trim(u-width/2+j+.147,.073,.112,.079,1.831,.089,tin);
    }
    trim(0,2.281,.109,L+.182,.184,.237,red);
    for(let j=-2;j<=2;j++)if(!front||Math.abs(j)===2)
      light(model,f,L*j/5,2.784,L/5-.384,1.037,4,2,blue,'#607983');
    trim(0,4.01,.118,L+.29,.121,.266,blue);
  });
  const F=z+d/2,b=model.bits;
  for(const k of sides){
    const X=x+k*3.237;
    box(b,X,.633,F+.216,2.73,.94,.283,blue);
    for(let i=-3;i<=3;i++)box(b,X+i*.319,.769,F+.411,.069,.628-.063*i,.09,tin);
    box(b,X,1.001,F+.458,2.581,.109,.137,red);
    disk(b,X+1.117,1.061,F+.557,.341,.103,iron);
  }
  board(a,'ANTENNA   WORKS',2.806,.48,9,.86,'#293844');
  alignmentBench(a,h);
  return model;
}
