// The low magazine is built as a set of precast cells with a continuous
// lightning conductor on ceramic saddles and protected ventilation hoods.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,can,cream,tin,iron,gutters,frost} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';
import {lintel} from './millJoinery.js';
const ash='#8b8371',oxide='#8a301d',deep='#33332b',yellow='#e4a438',olive='#656241';
function magazineCap(a,h){
  const {x,z,w,d,model}=a,{bits:b}=model,s=w/2+.33,r=d/2+.33,H=h+.51;
  for(const k of sides){
    const back=k<0;
    valleySheet(model,x,s,back?z-r:z,back?z:z+r,back?h:H,back?H:h,h,olive,ash,deep);
    for(let j=-2;j<=2;j++){
      const X=x+j*4.652;
      b.limb([X,H+.062,z],[X,h+.062,z+k*r],.135,tin);
      can(b,X,h+.407,z+k*(r-.45),.166,.721,cream);
      if(Math.abs(j)===2)can(b,X,h+1.111,z+k*(r-.45),.054,2.12,deep);
    }
    const ends=[-9.304,9.304].map(u=>[x+u,h+.776,z+k*(r-.45)]);
    b.limb(...ends,.058,deep);
    for(const j of sides){
      const X=x+k*8.219,Z=z+j*2.951;
      box(b,X,h+.179,Z,2.739,.289,1.752,deep);
      box(b,X,h+.446,Z,2.345,.528,1.32,iron);
      for(let i=0;i<4;i++)box(b,X,h+.467+i*.139,Z,2.513,.069,1.529,tin);
      box(b,X,h+1.011,Z,2.784,.16,1.781,oxide);
      frost(model,X,h+1.164,Z,2.777,1.773,.149);
    }
  }
  box(b,x,H-.056,z,w+.75,.174,.267,tin);
  gutters(a,s,r,h,iron);
}
export function quarryVault(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,{bits:b}=model,h=3.956,F=z+d/2;
  faces(map,p,a,h,ash,deep,iron,f=>{
    lintel(f);
    const {bays,front,L,trim}=f;
    for(const {u,width,glass,door} of bays)if(!door&&!glass){
      trim(u,.169,.082,width-.066,1.672,.117,'#726e5e');
      const n=Math.ceil(width/2.8);
      for(let i=0;i<n;i++){
        const U=u+width*((i+.5)/n-.5);
        if(f.turn&&Math.abs(U-(f.side<0?2:-1))<.39)continue;
        trim(U,.018,.15,.394,3.568,.355,ash);
        trim(U,.029,.243,.512,.568,.362,deep);
        for(const y of [.96,1.681,2.952])trim(U,y,.341,.096,.09,.038,iron);
      }
    }
    trim(0,2.267,.114,L+.153,.177,.264,oxide);
    trim(0,3.581,.128,L+.268,.244,.373,deep);
    for(const k of sides){
      const U=k*L*.34;
      light(model,f,U,2.71,L*.22,.486,6,1,deep,'#60706c');
      if(front){
        trim(k*5.36,2.6,.387,.93,.757,.094,oxide);
        f.beam([k*5.36-.278,2.73,.45],[k*5.36+.278,3.23,.45],.153,yellow);
        f.beam([k*5.36+.278,2.73,.45],[k*5.36-.278,3.23,.45],.153,yellow);
      }
    }
  });
  board(a,'POWDER  VAULT',2.67,.536,8.73,.759,oxide);
  for(const k of sides){
    box(b,x+1+k*1.411,.008,F+.682,.373,2.398,1.513,ash);
    box(b,x+1+k*1.411,.765,F+1.445,.366,.483,.058,yellow);
  }
  box(b,x+1,2.356,F+.685,3.693,.177,1.758,iron);
  frost(model,x+1,2.529,F+.685,3.681,1.743,.174);
  magazineCap(a,h);
  return model;
}
