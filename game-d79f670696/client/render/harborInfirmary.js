// Port Infirmary. Daylight panels over the treatment area. A separate
// air plant keeps the exhaust apart from the fresh air intake.
import {box,envelope,eaveIce,sides,slope} from './blackpineJoinery.js';
import {faces,can,frost,iron,tin,cream} from './depotFabric.js';
import {flat} from './arcadeJoinery.js';
import {board,light} from './basinDetails.js';
const panel='#b2c2bd',teal='#236458',white='#e6ebe2',steel='#7b9192',glass='#547681';
function crest(f,u){
  const {trim}=f;
  trim(u,3.022,.217,2.274,2.274,.237,teal);
  trim(u,3.329,.344,.526,1.627,.135,white);
  trim(u,3.887,.349,1.627,.526,.137,white);
}
export function harborInfirmary(map,p){
  const a=envelope(p.q),{model,x,z,w,d}=a,h=5.596,F=z+d/2,{bits}=model;
  faces(map,p,a,h,panel,teal,steel,f=>{
    const {trim,L,front,bays}=f;
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      for(let j=0;j<width;j++){
        const v=u+j+.5-width/2;
        trim(v,.176,.086,.969,1.731,.089,white);
        trim(v,.336,.136,.978,.27,.064,teal);
      }
    }
    trim(0,2.023,.157,L,.136,.248,teal);
    trim(0,5.332,.133,L+.152,.186,.317,teal);
    if(front){
      for(const s of sides){
        crest(f,s*5.954);
        light(model,f,s*3.103,3.929,2.789,1.017,4,2,steel,'#4f7678');
      }
      light(model,f,0,3.929,2.871,1.017,4,2,steel,'#4f7678');
    }else for(let j=-2;j<=2;j++)
      light(model,f,j*2.885,2.661,2.516,2.158,3,3,steel,'#4f7678');
  });
  board(a,'PORT INFIRMARY',2.927,.493,8.121,.748,teal);
  box(bits,x+.5,2.282,F+1.063,6.633,.182,2.238,teal);
  box(bits,x+.5,2.46,F+1.072,6.731,.093,2.292,white);
  frost(model,x+.5,2.553,F+1.073,6.734,2.292,.185);
  for(const s of sides)bits.limb([x+.5+s*2.966,2.324,F+2.039],[x+.5+s*2.966,2.886,F+.131],.084,iron);
  flat({...a,h},'#81938f',steel);
  eaveIce(bits,x,z,w/2+.144,d/2+.084,h+.01);
  // Three frosted glass banks sloping away from the ward windows.
  for(const j of [-1,0,1]){
    const X=x+j*4.346,Z=z+3.243;
    box(bits,X,h+.033,Z,3.866,.627,5.627,steel);
    for(const s of sides){
      const U=Z+s*1.416;
      slope(bits,X,h+1.028,U,4.015,.159,2.873,-s*.274,teal);
      for(let k=-2;k<=2;k++)slope(model.panes,X+k*.774,h+1.144,U,.717,.078,2.711,-s*.274,glass);
      for(let i=-1;i<=1;i++)box(bits,X,h+1.152-i*s*.246,U+i*.898,3.979,.097,.086,white);
      frost(model,X,h+1.187,U,3.98,2.837,.173,-s*.274);
    }
    box(bits,X,h+1.455,Z,4.063,.169,.195,steel);
  }
  box(bits,x,h+.286,z-3.526,10.929,.87,1.035,tin);
  for(let j=-3;j<=3;j++)box(bits,x+j*1.166,h+.198,z-3.526,.132,1.046,1.224,iron);
  frost(model,x,h+1.156,z-3.526,10.817,1.027,.142);
  for(const s of sides){
    const X=x+s*4.913,Z=z-3.868;
    box(bits,X,h+.085,Z,3.127,1.661,3.882,teal);
    for(let i=0;i<6;i++)box(bits,X,h+.405+i*.197,Z+1.973,2.82,.127,.161,steel);
    box(bits,X,h+1.704,Z,3.254,.126,4.121,cream);
    frost(model,X,h+1.83,Z,3.241,4.11,.142);
    if(s>0){
      can(bits,X,h+2.417,Z,1.213,1.315,tin);
      can(bits,X,h+3.115,Z,1.589,.232,iron);
      can(bits,X,h+3.241,Z,1.016,.049,'#22353a');
      model.vents.push([X,h+3.338,Z]);
    }else{
      can(bits,X,h+2.078,Z,2.504,.546,iron);
      for(let i=0;i<7;i++)bits.box(X,h+2.34,Z,2.327,.073,.079,tin,i*Math.PI/7);
      can(bits,X,h+2.426,Z,.651,.252,steel);
    }
  }
  return model;
}
