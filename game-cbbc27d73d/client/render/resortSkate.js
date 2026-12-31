// Skate Hire. White rental boots and their steel runners sit in the
// blue service cabinets. The glazed strip faces down the long pitch.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {board,light} from './basinDetails.js';
import {faces,frost,tin,cream,sunshade} from './depotFabric.js';
import {lintel} from './millJoinery.js';
import {deck} from './relayHardware.js';

const blue='#326780',navy='#223d50',red='#b44730',white='#e2dfd1';
function racks(b,x,z,sign){
  box(b,x,.144,z+.104,2.12,1.824,.13,navy);
  for(const k of sides)box(b,x+k*1.018,.121,z+.231,.096,1.925,.338,blue);
  for(let i=0;i<3;i++){
    const h=.186+i*.599;
    box(b,x,h,z+.272,2.113,.072,.406,cream);
    if(i===2)continue;
    for(const k of sides){
      const u=x+.46*k,c=i?red:white;
      box(b,u,h+.167,z+.275,.593,.149,.184,c);
      box(b,u-sign*.172,h+.261,z+.265,.249,.268,.203,c);
      box(b,u-sign*.172,h+.454,z+.265,.258,.063,.218,navy);
      for(const j of sides)box(b,u+.177*j,h+.109,z+.277,.057,.083,.085,tin);
      box(b,u,h+.074,z+.277,.645,.043,.069,tin);
      b.limb([u+sign*.306,h+.093,z+.277],[u+sign*.355,h+.15,z+.277],.034,tin);
    }
  }
  box(b,x,1.555,z+.201,1.812,.22,.106,red);
  for(let i=-2;i<=2;i++)box(b,x+i*.31,1.621,z+.269,.146,.078,.046,cream);
  box(b,x,1.89,z+.239,2.242,.152,.435,blue);
}
export function resortSkate(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,{bits}=model,h=3.549,F=z+d/2;
  faces(map,p,a,h,'#9faeb0',navy,blue,f=>{
    const {front,trim,L,bays}=f;
    if(front)lintel(f);
    for(const {u,width,glass,door} of bays)if(!door&&!glass){
      trim(u,.084,.109,width-.021,.423,.138,blue);
      if(width>1)for(const s of sides)trim(u+s*(width/2-.172),.04,.119,.13,2.187,.179,navy);
    }
    trim(0,2.234,.092,L+.244,.103,.167,red);
    trim(0,3.248,.139,L+.247,.149,.192,navy);
    if(!front)light(model,f,0,2.494,L-1.34,.541,7,1,navy,'#5791a4');
  });
  for(const s of sides)racks(bits,x+s*5.233,F,s);
  board(a,'SKATE  HIRE',2.638,.481,5.59,.524,navy);
  sunshade(model,x,F,2.395,6.724,1.077,blue,white);
  const rise=2.277,H=deck(a,h,-2.026,rise,blue,'#2c4e68','#45758a',[21,8]);
  const pitch=-rise/(d/2+.337+2.026),Z=z+.952,Y=H+pitch*2.978;
  slope(bits,x,Y+.103,Z,10.866,.192,1.934,pitch,navy);
  slope(model.panes,x,Y+.208,Z,10.6,.094,1.738,pitch,'#75a3ab');
  for(let i=-4;i<=4;i++)slope(bits,x+i*1.29,Y+.282,Z,.078,.072,1.86,pitch,white);
  for(const s of sides)slope(bits,x,Y+.273+pitch*.889*s,Z+.889*s,10.737,.081,.099,pitch,tin);
  frost(model,x,Y+.29,Z,10.722,1.832,.158,pitch);
  return model;
}
