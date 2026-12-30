// Alpine first-aid station. Two short flues flank the high hip. The
// accessible entrance has a broad, internally braced snow canopy.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {can,faces,frost,iron,tin} from './depotFabric.js';
import {board,hip,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';

const green='#365d59',white='#e0dac7',mint='#a3b7ae',brick='#994936';
function eaves(a,h){
  const {x,z,model}=a,b=model.bits,H=hip(a,h,.341,'#4d585d',green,[42,28]);
  for(const k of sides){
    const X=x+4.276*k,V=z-.928;
    box(b,X,H-1.361,V,1.074,1.988,1.222,brick);
    box(b,X,H+.467,V,1.176,.181,1.364,white);
    can(b,X,H+.819,V,.617,.419,tin);
    can(b,X,H+1.098,V,.733,.177,iron);
    model.vents.push([X,H+1.189,V]);
  }
}
export function relayAid(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,h=4.196;
  faces(map,p,a,h,white,green,mint,f=>{
    const {front,bays,L,trim}=f;
    if(front)lintel(f);
    for(const {u,width,glass,door} of bays)if(!door){
      trim(u,.037,.114,width-.021,.527,.166,green);
      trim(u,.526,.118,width-.032,.108,.173,mint);
      if(glass)trim(u,1.815,.091,1.039,.157,.229,green);
      else for(let j=1;j<width;j++)trim(u-width/2+j,.691,.091,.047,1.178,.069,mint);
    }
    trim(0,2.243,.108,L+.184,.137,.239,brick);
    for(let j=-3;j<=3;j++)if(!front||Math.abs(j)>2)
      light(model,f,j*L/7,2.758,L/7-.56,1.016,3,2,green,'#709697');
    trim(0,3.968,.134,L+.229,.118,.262,green);
    if(front)for(const k of sides){
      const U=k*5.31;
      trim(U,2.508,.134,1.411,1.395,.218,green);
      trim(U,3.026,.277,1.009,.352,.141,white);
      trim(U,2.687,.291,.354,1.014,.179,white);
    }
  });
  const F=z+d/2;
  slope(b,x+1,2.658,F+1.03,6.389,.163,2.136,-.146,green);
  box(b,x+1,2.376,F+2.079,6.414,.209,.163,white);
  for(const k of sides){
    const U=x+1+k*2.844;
    b.limb([U,2.069,F+.104],[U,2.467,F+1.972],.137,tin);
    box(b,U,2.012,F+.105,.183,.769,.269,green);
  }
  frost(model,x+1,2.746,F+1.03,6.394,2.131,.167,-.146);
  board(a,'AID   STATION',3.028,.48,7,.81,'#812f20');
  eaves(a,h);
  return model;
}
