// Ski Annex. Waxing benches and exterior ski cradles fit between the
// occupied windows. The gable carries a glazed loft and a zinc ridge flue.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,iron,tin,sunshade} from './depotFabric.js';
import {lintel} from './millJoinery.js';
import {light,board} from './basinDetails.js';
import {gable,flue} from './resortTimber.js';

const fir='#325448',larch='#a97445',oak='#5d3828',cream='#eadbbb',red='#a63429';
function cradle(b,x,z,k){
  for(const h of [.19,1.476])box(b,x,h,z+.169,1.72,.132,.237,oak);
  for(const j of sides){
    const X=x+j*.227,U=X+k*.317,C=j===k?cream:red;
    b.limb([X,.206,z+.33],[U,2.077,z+.33],.152,C,.088);
    b.limb([U,2.063,z+.33],[U+.036*k,2.279,z+.416],.149,C,.087);
    for(const h of [.769,1.117])box(b,X+k*(h-.17)*.17,h,z+.414,.189,.157,.128,iron);
  }
}
export function resortAnnex(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=3.659,F=z+d/2;
  faces(map,p,a,h,larch,oak,fir,f=>{
    const {front,trim,L,bays}=f;
    if(front)lintel(f);
    for(const {u,width,glass,door} of bays)if(!door&&!glass){
      trim(u,.031,.101,width-.026,.461,.144,'#817668');
      if(width>1.4)for(const s of sides)trim(u+s*(width/2-.164),.212,.109,.183,2.142,.218,oak);
    }
    trim(0,2.232,.089,L+.026,.129,.228,fir);
    trim(0,3.374,.107,L+.212,.164,.214,oak);
    if(!front)light(model,f,0,2.612,5.11,.521,5,1,fir,'#577071');
  });
  for(const k of sides)cradle(model.bits,x+k*4.837,F,k);
  sunshade(model,x,F,2.496,5.986,1.217,fir,cream);
  board(a,'SKI  ANNEX',2.729,.481,5.072,.54,fir);
  const H=gable(a,h,.487,'#465856',oak,larch);
  for(let i=-2;i<=2;i++){
    const t=1.75-.317*Math.abs(i),X=x+i*.821;
    box(model.panes,X,h+.237,F+.146,.723,t,.127,'#526668');
    box(model.bits,X-.407,h+.167,F+.207,.077,t+.202,.152,cream);
  }
  box(model.bits,x,h+.116,F+.192,4.536,.128,.25,oak);
  flue(model,x-2.177,H-1.061,z-3.991,1.39,tin,iron);
  return model;
}
