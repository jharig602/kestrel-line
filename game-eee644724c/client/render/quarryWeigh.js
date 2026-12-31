// Blasting Store. Deep concrete returns, high grilles and projecting fire
// walls around a low, two-pitch standing seam roof with lightning protection.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,frost,gutters,iron,tin} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';
import {lintel} from './millJoinery.js';

const ochre='#c39039',slate='#424d51',sand='#998874',red='#813c2e';
function bunkerRoof(a,h){
  const {model,x,z,w,d}=a,{bits:b}=model,S=w/2+.343,R=d/2+.361,H=h+.791,C=z+.687;
  valleySheet(model,x,S,z-R,C,h,H,h,'#656459',sand,slate);
  valleySheet(model,x,S,C,z+R,H,h,h,'#716e60',sand,slate);
  gutters(a,S,R,h,slate);
  box(b,x,H-.051,C,2*S+.037,.176,.277,tin);
  for(const k of sides){
    const U=x+k*(w/2-.353);
    box(b,U,h-.213,z,.66,1.478,d+.403,sand);
    box(b,U,H+.421,z,.819,.185,d+.612,slate);
    frost(model,U,H+.608,z,.777,d+.587,.153);
    const X=x+k*6.47,V=z-3.464;
    box(b,X,h+.249,V,1.441,.746,1.556,slate);
    box(b,X,h+.912,V,1.594,.16,1.737,tin);
    b.limb([X,h+1.012,V],[X,h+3.401,V],.117,iron);
    for(const j of sides)b.limb([X+j*.571,h+1.018,V+j*.572],[X,h+2.314,V],.054,tin);
    b.limb([X,h+3.284,V],[x,h+2.947,V],.044,tin);
    box(b,X,h+1.052,V,.414,.277,.414,red);
  }
}
export function quarryWeigh(map,p){
  const a=envelope(p.q),{model}=a,h=4.183;
  faces(map,p,a,h,sand,slate,ochre,f=>{
    const {trim,front,L,bays}=f;
    if(front)lintel(f);
    for(const {u,width,glass,door} of bays)if(!glass&&!door){
      trim(u,.052,.101,width-.049,.398,.182,slate);
      for(let j=0;j<width-1;j+=2){
        const U=u-width/2+j+.479;
        trim(U,.039,.202,.531,2.489,.452,'#aea18d');
        trim(U,.021,.274,.658,.562,.559,slate);
        trim(U,2.462,.236,.689,.153,.501,slate);
        if(front)for(let i=0;i<3;i++)trim(U,.659+i*.268,.449,.394,.12,.111,ochre);
      }
    }
    if(front)for(const U of [-3.01,3.997]){
      const pts=[[U,1.87,.51],[U+.583,1.278,.51],[U,.686,.51],[U-.583,1.278,.51]];
      trim(U,.649,.31,1.273,1.264,.401,iron);
      for(let i=0;i<4;i++)f.beam(pts[i],pts[(i+1)%4],.089,ochre);
      trim(U,1.161,.536,.111,.494,.063,ochre);
      trim(U,.941,.536,.126,.126,.069,ochre);
    }
    trim(0,2.286,.11,L+.18,.176,.229,red);
    for(let j=-2;j<=2;j++)if(!front||Math.abs(j)===2){
      const u=L*j/5;
      light(model,f,u,2.81,L/5-.754,.691,3,1,slate,'#495a5a');
      for(const k of [0,1,2])trim(u,2.907+k*.212,.287,L/5-.768,.061,.177,tin);
    }
    trim(0,3.915,.121,L+.178,.116,.26,slate);
  });
  board(a,'BLASTING  STORE',2.702,.674,7.125,.891,red);
  bunkerRoof(a,h);
  return model;
}
