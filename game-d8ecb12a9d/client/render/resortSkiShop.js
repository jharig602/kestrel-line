// The old garage is now a ski workshop. Two service bays flank the live
// doorway. Waxing bench, ski clamps and crossed poles stay on blind piers.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,iron,cream,tin,disk,sunshade} from './depotFabric.js';
import {lintel} from './millJoinery.js';
import {light,board} from './basinDetails.js';
import {gable,flue} from './resortTimber.js';

const pine='#875739',red='#983d31',black='#353534',blue='#366079',gold='#d39a47';
function ski(b,x,F,s,c){
  const u=x+.26*s;
  b.limb([x,.112,F+.317],[u,1.942,F+.317],.171,c,.078);
  b.limb([u,1.929,F+.318],[u+.061*s,2.173,F+.421],.158,c,.071);
  b.limb([x+.038*s,.372,F+.362],[u-.029*s,1.739,F+.362],.035,cream);
  for(const h of [.811,1.177]){
    box(b,x+.14*h*s,h,F+.414,.191,.168,.132,iron);
    box(b,x+.14*h*s,h+.073,F+.496,.157,.051,.053,tin);
  }
}
export function resortSkiShop(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,F=z+d/2,h=3.615;
  faces(map,p,a,h,pine,black,red,f=>{
    const {front,trim,L,bays}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      trim(u,.014,.103,width-.011,.396,.195,'#847463');
      if(width>1)for(const k of sides)trim(u+k*(width/2-.129),.08,.117,.173,2.137,.218,black);
    }
    trim(0,2.237,.083,L+.212,.117,.225,cream);
    trim(0,3.359,.115,L+.211,.163,.238,red);
    if(front)for(const s of sides)light(model,f,5.334*s,2.531,3.251,.601,4,1,black,'#627a7d');
    else light(model,f,0,2.532,L-1.252,.563,7,1,black,'#657878');
  });
  for(const y of [.262,1.442])box(b,x-5.92,y,F+.171,2.327,.151,.22,black);
  for(let j=0;j<4;j++)ski(b,x-6.812+j*.571,F,1,[red,cream,gold,blue][j]);
  const U=x+4.84;
  for(const s of sides){
    box(b,U+s*1.443,.018,F+.403,.151,.896,.392,black);
    box(b,U+s*1.199,.893,F+.471,.168,.23,.24,red);
  }
  box(b,U,.817,F+.412,3.441,.093,.732,pine);
  box(b,U,1.101,F+.437,3.526,.059,.177,blue);
  b.limb([U+1.75,1.133,F+.438],[U+1.971,1.233,F+.438],.061,blue,.176);
  for(const s of sides)b.limb([U-.69*s,1.309,F+.179],[U+.69*s,2.075,F+.179],.047,tin);
  sunshade(model,x,F,2.508,5.82,1.147,red,cream);
  board(a,'SKI  SHOP',2.761,.456,4.795,.58,red);
  const H=gable(a,h,.48,'#495960',black,pine);
  disk(b,x,h+1.195,F+.164,2.123,.123,black);
  disk(b,x,h+1.195,F+.242,1.879,.061,red);
  for(const s of sides){
    b.limb([x-.714*s,h+.838,F+.291],[x+.485*s,h+1.72,F+.291],.132,cream);
    b.limb([x+.483*s,h+1.72,F+.291],[x+.614*s,h+1.881,F+.363],.131,cream);
  }
  flue(model,x+3.131,H-1.498,z-3.614,1.581,tin,iron);
  return model;
}
