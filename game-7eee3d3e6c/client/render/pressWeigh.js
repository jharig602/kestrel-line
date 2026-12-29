// The Weigh Office is separate from the inspection hall. A calibrated
// balance beam, paired witness dials and a raised observation bay face out.
import {box,sides,envelope,brass,slope} from './blackpineJoinery.js';
import {faces,cream,glass,iron,tin,can,disk,gutters,frost} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
const ochre='#c18735',blue='#2c4c62',navy='#233541',red='#a24331',concrete='#aaa398';
function balance(model,x,z){
  const {bits}=model;
  box(bits,x,.061,z+.141,3.748,1.902,.199,blue);
  box(bits,x,.256,z+.287,3.41,1.524,.178,navy);
  for(const k of sides){
    const a=x+k*1.316;
    box(bits,a,.197,z+.407,.131,1.575,.149,cream);
    bits.limb([a-k*.419,.433,z+.409],[a,.836,z+.409],.099,ochre);
    disk(bits,a,1.369,z+.538,.579,.117,brass);
    disk(bits,a,1.369,z+.619,.449,.089,cream);
    bits.limb([a,1.369,z+.678],[a+k*.096,1.529,z+.678],.047,red);
  }
  for(const k of sides){
    const h=1.147+k*.25;
    box(bits,x,h,z+.496,2.054,.087,.114,tin);
    for(let j=-8;j<=8;j++)box(bits,x+j*.112,h+.057,z+.558,.02,j%4?.064:.136,.036,cream);
    box(bits,x+k*.391,h-.084,z+.551,.183,.216,.174,ochre);
    disk(bits,x+k*.391,h-.011,z+.644,.089,.049,iron);
  }
  box(bits,x,.423,z+.541,2.527,.237,.331,iron);
  for(let i=-4;i<=4;i++){
    const a=x+i*.239;
    box(bits,a,.464,z+.728,.194,.169,.081,cream);
    box(bits,a,.538,z+.771,.083,.021,.039,navy);
  }
}
function lookout({model,x,z},h){
  const {bits,panes}=model;
  box(bits,x,h-.579,z,5.284,.958,3.176,navy);
  box(panes,x,h+.31,z,5.106,1.349,3.113,glass);
  for(const s of sides){
    const v=z+s*1.584;
    box(bits,x,h+.346,v,5.438,.146,.188,ochre);
    box(bits,x,h+1.166,v,5.362,.076,.114,tin);
    for(let i=-3;i<=3;i++)box(bits,x+i*.848,h+.405,v,.097,1.214,.12,navy);
    for(let j=-1;j<=1;j++)box(bits,x+s*2.576,h+.399,z+j*.861,.132,1.297,.127,navy);
    box(bits,x+s*2.577,h+.387,z,.192,.145,3.169,ochre);
  }
  box(bits,x,h+1.598,z,5.712,.163,3.671,navy);
  box(bits,x,h+1.754,z,5.806,.085,3.772,tin);
  frost(model,x,h+1.845,z,5.803,3.758,.157);
  // Cross braced flagstaff with two raised vanes.
  const u=x+1.841;
  can(bits,u,h+1.974,z,.473,.338,navy);
  can(bits,u,h+2.862,z,.086,1.975,iron);
  for(const k of sides){
    bits.limb([u+k*.613,h+1.816,z],[u,h+2.594,z],.053,iron);
    box(bits,u+k*.316,h+3.114+k*.282,z,.657,.331,.081,k<0?ochre:red);
    box(bits,u+k*.316,h+3.232+k*.282,z,.646,.084,.116,cream);
  }
}
export function pressWeigh(map,p){
  const scene=envelope(p.q),{model,x,z,w,d}=scene,h=3.493,edge=z+d/2;
  const {bits,panes}=model;
  faces(map,p,scene,h,concrete,navy,ochre,({trim,L,bays,front})=>{
    for(const {u,width,glass:opening,door} of bays){
      if(door||opening)continue;
      if(front&&u===4.5)balance(model,x+u,edge);
      else if(front&&u===-2){
        trim(u,.103,.123,2.683,1.837,.204,navy);
        box(panes,x+u,.891,edge+.237,2.411,.847,.116,glass);
        trim(u,.746,.411,2.877,.137,.831,ochre);
        for(let i=-1;i<=1;i++)trim(u+i*.799,.882,.327,.061,.874,.084,tin);
        for(let j=0;j<5;j++)trim(u,.224+j*.091,.219,2.138,.049,.118,iron);
      }else{
        for(let j=0;j<width*3;j++)trim(u-width/2+(j+.5)/3,.211,.099,.308,1.732,.132,j%4?blue:navy);
        trim(u,.498,.182,width,.195,.089,ochre);
      }
    }
    for(let j=0;j<L;j++){
      const u=j+.5-L/2;
      trim(u,2.171,.096,.879,.956,.141,blue);
      for(let k=0;k<3;k++)trim(u,2.38+k*.227,.184,.716,.092,.132,tin);
    }
    trim(0,1.949,.146,L+.372,.171,.241,ochre);
    trim(0,3.206,.156,L+.247,.211,.224,iron);
  });
  const span=w/2+.331,run=d/2+.396,ridge=z-1.478;
  valleySheet(model,x,span,z-run,ridge,h,h+1.467,h,'#66798b',navy,blue);
  valleySheet(model,x,span,ridge,z+run,h+1.467,h,h,'#5f7882',navy,blue);
  box(bits,x,h+1.423,ridge,span*2+.096,.112,.254,tin);
  lookout({model,x:x+.441,z:ridge},h+1.387);
  for(const k of sides){
    const u=x+.514+3.062*k;
    slope(bits,u,2.348,edge+.61,4.579,.102,1.243,-.214,blue);
    box(bits,u,2.054,edge+1.188,4.638,.201,.155,ochre);
    for(const s of sides)bits.limb([u+s*1.752,2.881,edge+.131],[u+s*1.752,2.239,edge+1.093],.092,navy);
    frost(model,u,2.397,edge+.61,4.577,1.242,.141,-.214);
  }
  gutters(scene,span,run,h,iron);
  return model;
}
