// Test Pit. Core trays below a timber drilling gantry. Its two raking
// frames, cable sheave, stay rods and curb all belong to the roof cutaway.
import {box,envelope,sides} from './blackpineJoinery.js';
import {disk,faces,frost,gutters,iron,tin,sunshade} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';
import {lintel} from './millJoinery.js';

const pine='#805b3e',oak='#584235',green='#435b51',stone='#ac9873';
function testRoof(a,h){
  const {x,z,w,d,model}=a,{bits:b}=model,S=w/2+.363,R=d/2+.349,H=h+1.493;
  valleySheet(model,x,S,z-R,z,h,H,h,'#495c5a',pine,oak);
  valleySheet(model,x,S,z,z+R,H,h,h,'#637067',pine,oak);
  gutters(a,S,R,h,green);
  box(b,x,H-.054,z,S*2+.067,.149,.267,tin);
  const X=x-2.821;
  box(b,X,H-.714,z,5.224,.914,4.031,oak);
  box(b,X,H+.144,z,5.431,.192,4.164,green);
  frost(model,X,H+.34,z,5.386,4.097,.148);
  for(const k of sides){
    const V=z+k*1.264;
    for(const j of sides){
      const U=X+j*2.078;
      box(b,U,H+.326,V,.729,.38,.758,iron);
      b.limb([U,H+.478,V],[X+j*.39,H+3.683,V],.31,pine);
      b.limb([U,H+.681,V],[X-j*1.041,H+2.431,V],.115,stone);

    }
    box(b,X+k*.407,H+3.639,z,.366,.267,3.376,oak);
    box(b,X,H+3.362,V,2.061,.289,.396,stone);
    disk(b,X,H+3.531,V+k*.221,.537,.125,tin);
    disk(b,X,H+3.531,z+k*.312,1.761,.161,iron);
  }
  disk(b,X,H+3.531,z,1.473,.568,pine);
  disk(b,X,H+3.531,z,.204,3.45,iron);
  for(const k of sides)b.limb([X+k*.716,H+3.562,z],[X+k*.716,H+.325,z],.066,iron);
}
export function quarryStore(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=4.201;
  faces(map,p,a,h,pine,oak,stone,f=>{
    const {trim,front,L,bays}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      for(let j=0;j<8;j++)trim(u,.071+.227*j,.079,width-.052,.197,.092,j%3?pine:'#936648');
      for(const k of sides)trim(u+(width/2-.131)*k,.029,.146,.211,2.121,.202,oak);
    }
    if(front)for(const k of sides){
      // Sample core rack secured to the solid field beside the door.
      const U=.5+k*2.925;
      trim(U,.503,.236,2.39,1.038,.217,oak);
      for(let i=0;i<4;i++){
        trim(U,.62+i*.232,.386,2.16,.157,.196,[stone,tin,pine,green][i]);
        for(const j of sides)trim(U+j*.891,.604+i*.232,.476,.095,.183,.077,iron);
      }
    }
    trim(0,2.189,.147,L+.211,.161,.265,oak);
    for(let j=-2;j<=2;j++)if(!front||j)
      light(model,f,L*j/5,2.707,L/5-.838,.931,3,1,green,'#536266');
    trim(0,3.897,.114,L+.189,.142,.251,stone);
  });
  sunshade(model,x+.5,z+d/2,2.612,4.35,1.511,green,tin);
  board(a,'TEST  PIT',3.299,.48,3.28,.573,green);
  testRoof(a,h);
  return model;
}
