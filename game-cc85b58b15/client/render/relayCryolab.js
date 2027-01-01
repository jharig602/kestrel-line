// Cryogenics. Insulated skin and twin inspection ports. A manifold links
// the roof vessels, set behind a pair of separately housed vent risers.
import {box,envelope,sides} from './blackpineJoinery.js';
import {can,disk,faces,frost,iron,tin} from './depotFabric.js';
import {bolt} from './relayBolts.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {deck} from './relayHardware.js';

const blue='#365972',frosted='#a8baba',teal='#508086',enamel='#d1d7cf';
function coldRoof(a,h){
  const {model,x,z}=a,b=model.bits,H=deck(a,h,.391,.798,frosted,'#526b77','#75888b',[18,6]);
  box(b,x,H-.563,z,10.318,.719,4.077,blue);
  box(b,x,H+.094,z,10.484,.181,4.216,tin);
  frost(model,x,H+.276,z,10.39,4.168,.151);
  for(const j of [-1,0,1]){
    const X=x+j*3.334;
    can(b,X,H+1.721,z,2.677,2.914,enamel);
    for(const dy of [.564,2.787])can(b,X,H+dy,z,2.779,.197,teal);
    can(b,X,H+3.249,z,2.361,.176,tin);
    can(b,X,H+3.414,z,1.761,.163,frosted);
    can(b,X,H+3.694,z,.753,.502,blue);
    box(b,X,H+1.173,z+1.337,.491,.831,.132,blue);
    box(b,X,H+1.746,z+1.426,.341,.122,.081,enamel);
    b.limb([X,H+3.853,z],[X,H+3.853,z-2.254],.211,tin);
    b.limb([X,H+3.853,z-2.254],[X,H+.992,z-2.254],.224,tin);
  }
  box(b,x,H+.888,z-2.254,12.936,.231,.248,teal);
  for(const s of sides){
    const U=x+s*6.287;
    can(b,U,H+.481,z-2.254,.874,1.933,blue);
    can(b,U,H+1.878,z-2.254,.596,1.041,tin);
    can(b,U,H+2.381,z-2.254,.887,.185,iron);
    model.vents.push([U,H+2.488,z-2.254]);
  }
}
export function relayCryolab(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,h=4.615;
  faces(map,p,a,h,frosted,blue,tin,f=>{
    const {front,trim,L,bays}=f;
    if(front)lintel(f);
    for(const {u,width,glass,door} of bays)if(!door&&!glass){
      trim(u,.047,.113,width-.038,.503,.16,blue);
      for(let j=0;j<width;j++)trim(u-width/2+j+.503,.593,.116,.934,1.292,.117,enamel);
    }
    trim(0,2.248,.149,L+.283,.201,.299,teal);
    for(let i=-2;i<=2;i++)if(!front||Math.abs(i)>1)
      light(model,f,i*L/5,2.826,L/5-.237,1.224,3,2,blue,'#639298');
    trim(0,4.282,.144,L+.198,.131,.283,blue);
  });
  const F=z+d/2;
  for(const s of sides){
    const U=x+.5+2.24*s;
    box(b,U,.396,F+.241,1.607,1.487,.263,blue);
    disk(b,U,1.154,F+.414,1.276,.218,tin);
    disk(model.panes,U,1.154,F+.539,.941,.089,'#427080');
    for(let i=0;i<6;i++){
      const t=i*Math.PI/3;
      bolt(b,U+.558*Math.cos(t),1.154+.558*Math.sin(t),F+.547,.091,.093,iron);
    }
  }
  board(a,'CRYOGENICS',2.893,.459,6.886,.936,blue);
  coldRoof(a,h);
  return model;
}
