// Ferry Post. Letter banks flank a covered dispatch hatch. The
// telegraph line enters at the side of the raised sorting room.
import {box,sides,envelope,slope,eaveIce} from './blackpineJoinery.js';
import {faces,can,disk,cream,tin,iron,frost} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {flat} from './arcadeJoinery.js';
import {lintel,wedge} from './millJoinery.js';
const blue='#34526b',post='#a02e23',teak='#885334',zinc='#72828a',brass='#b78d4a';
function letters({x,z,d,model},u){
  const {bits}=model,X=x+u,F=z+d/2;
  box(bits,X,.179,F+.181,3.616,1.621,.278,teak);
  for(let j=-2;j<=2;j++)for(let i=0;i<3;i++){
    const A=X+j*.676,h=.238+i*.498;
    box(bits,A,h,F+.346,.646,.466,.074,i===2?post:blue);
    box(bits,A,h+.29,F+.395,.463,.069,.041,iron);
    box(bits,A,h+.169,F+.401,.246,.082,.046,cream);
    disk(bits,A+.229,h+.115,F+.411,.089,.074,brass);
  }
  box(bits,X,1.747,F+.267,3.733,.127,.549,blue);
}
function wire(model,x,h,z){
  const {bits}=model;
  for(const k of sides){
    const X=x+k*7.625;
    box(bits,X,h-.025,z,.249,3.803,.231,teak);
    for(const j of [0,1]){
      const y=h+2.484+j*.811;
      box(bits,X,y,z,.166,.161,3.194,teak);
      for(const i of [-1,1]){
        const v=z+i*1.228;
        can(bits,X,y+.271,v,.132,.34,cream);
        can(bits,X,y+.304,v,.239,.128,blue);
        if(k===1)continue;
        const pt=r=>[X+r*15.25,y+.43-2.74*r*(1-r),v];
        for(let l=0;l<12;l++)bits.limb(pt(l/12),pt((l+1)/12),.033,iron);
      }
    }
    for(const s of sides)bits.limb([X,h+2.173,z],[X+s*1.018,h+.048,z+.527],.064,tin);
  }
}
export function millFerry(map,p){
  const a=envelope(p.q),{x,z,w,d,model}=a,{bits}=model,F=z+d/2,h=4.468;
  faces(map,p,a,h,'#ceb996',blue,teak,f=>{
    const {front,L,bays,trim}=f;
    lintel(f);
    trim(0,2.245,.14,L,.185,.231,blue);
    trim(0,4.083,.127,L,.192,.264,post);
    for(const {u,door,glass,width} of bays){
      if(door||glass)continue;
      if(front&&width>=4)letters(a,u);
      else{
        for(let j=0;j<width;j++){
          const p=u-width/2+.5+j;
          trim(p,.194,.094,.967,1.662,.116,teak);
          trim(p,.264,.173,.803,1.498,.076,cream);
        }
        if(front&&u===3.5){
          trim(u,.167,.253,1.193,1.561,.148,post);
          trim(u,1.345,.361,.888,.124,.082,iron);
          trim(u,.628,.351,.584,.524,.092,cream);
          trim(u,.319,.363,.746,.128,.097,iron);
        }
      }
    }
    for(let j=-2;j<=2;j++){
      if(front&&Math.abs(j)<2)continue;
      light(model,f,L*j/5,2.752,L/5-.673,1.099,4,2,blue,'#435d6c');
    }
  });
  board(a,'FERRY POST',3.097,.443,7.861,.864,post);
  slope(bits,x+1,2.633,F+.744,6.176,.156,1.609,-.179,blue);
  frost(model,x+1,2.711,F+.744,6.17,1.604,.131,-.179);
  box(bits,x+1,2.371,F+1.525,6.247,.217,.13,cream);
  flat({...a,h},zinc,blue);
  eaveIce(bits,x,z,w/2+.065,d/2+.097,h+.126);
  wire(model,x,h,z-4.915);
  const Z=z+1.113;
  box(bits,x,h+.021,Z,12.956,1.133,6.662,teak);
  for(const s of sides){
    box(model.panes,x,h+1.087,Z+3.147*s,12.411,1.012,.231,'#415765');
    for(let j=-7;j<=7;j++)box(bits,x+j*.902,h+1.069,Z+3.187*s,.124,1.106,.259,cream);
    box(bits,x+6.273*s,h+1.027,Z,.341,1.14,6.595,teak);
    for(const k of sides)wedge(bits,x+6.288*k,h+2.006,Z+s*1.638,.335,3.277,h+2.686,0,-s*.336,blue);
    slope(bits,x,h+2.659,Z+s*1.786,13.527,.156,3.582,-.336*s,blue);
    frost(model,x,h+2.737,Z+s*1.786,13.516,3.573,.217,-.336*s);
    for(let i=-6;i<=6;i++)slope(bits,x+i*1.077,h+2.756,Z+s*1.786,.061,.047,3.578,-.336*s,tin);
  }
  box(bits,x,h+3.227,Z,13.601,.203,.322,post);
  return model;
}
