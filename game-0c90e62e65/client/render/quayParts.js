// Fabrication and spare parts store behind the eastern wharf. Raised
// duct runs link two rooftop extractors to the welding bays below.
import {box,slope,sides,envelope} from './blackpineJoinery.js';
import {faces,disk,can,frost,gutters,iron,tin,cream} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';

const brick='#80412b',umber='#603721',steel='#48646c',ochre='#d49635';
function rack(a,{trim},u){
  const {x,z,d,model}=a;
  trim(u,.208,.137,4.595,1.537,.202,iron);
  for(let j=0;j<3;j++){
    const Y=.233+.469*j;
    trim(u,Y,.267,4.589,.09,.298,steel);
    for(let k=-3;k<=3;k++){
      const X=x+u+k*.592,Z=z+d/2+.302;
      disk(model.bits,X,Y+.273,Z,.334,.194,j+k===0?ochre:tin);
      disk(model.bits,X,Y+.273,Z+.106,.217,.071,iron);
      disk(model.bits,X,Y+.273,Z+.155,.121,.048,k%3?umber:steel);
    }
  }
  for(const k of sides)trim(u+k*2.247,.118,.311,.127,1.69,.155,ochre);
  trim(u,1.723,.236,4.732,.167,.407,steel);
}
function extractor(model,x,y,z){
  const {bits}=model;
  box(bits,x,y-.46,z,2.729,1.286,2.914,iron);
  box(bits,x,y+.764,z,3.083,.188,3.236,steel);
  frost(model,x,y+.951,z,3.079,3.22,.175);
  can(bits,x,y+1.472,z,2.389,1.187,iron);
  for(let i=0;i<5;i++)can(bits,x,y+1.123+i*.219,z,2.643,.071,tin);
  can(bits,x,y+2.114,z,2.789,.207,ochre);
  can(bits,x,y+2.226,z,2.38,.096,iron);
  model.vents.push([x,y+2.382,z]);
}
export function quayParts(map,p){
  const a=envelope(p.q),{x,z,d,w,model}=a,{bits}=model,h=4.958,F=z+d/2;
  faces(map,p,a,h,brick,steel,'#ad9877',f=>{
    const {trim,bays,L,front}=f;
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front&&width>4)rack(a,f,u);
      else for(let i=0;i<width;i++){
        trim(u-width/2+i+.5,.211,.072,.946,1.65,.094,umber);
        trim(u-width/2+i+.5,.316,.128,.778,1.447,.064,brick);
      }
    }
    trim(0,1.981,.109,L,.196,.204,steel);
    trim(0,4.641,.135,L+.117,.225,.326,steel);
    trim(0,4.54,.137,L+.142,.091,.244,ochre);
    const n=Math.round(L/3);
    for(let i=0;i<n;i++){
      const u=(i+.5-n/2)*L/n;
      if(front&&Math.abs(u)<4.499)continue;
      light(model,f,u,2.527,L/n-.489,1.829,4,3,steel,'#4e6468');
    }
  });
  board(a,'PARTS DEPOT',3.042,.444,7.981,1.134,steel);
  slope(bits,x+.5,2.511,F+.782,6.454,.165,1.716,-.158,steel);
  frost(model,x+.5,2.597,F+.782,6.439,1.706,.145,-.158);
  box(bits,x+.5,2.193,F+1.609,6.618,.225,.184,ochre);
  for(const k of sides)bits.limb([x+.5+2.901*k,2.381,F+1.511],[x+.5+2.901*k,2.923,F+.173],.081,iron);
  const span=w/2+.333,run=d/2+.342,R=z-2.032;
  // Steep north slope, narrow ridge walk and the wide extraction deck.
  valleySheet(model,x,span,z-run,R,h,h+2.378,h,steel,brick,iron);
  valleySheet(model,x,span,R,z+run,h+2.378,h,h,'#798688',brick,iron);
  box(bits,x,h+2.267,R,w+.783,.227,.352,tin);
  box(bits,x,h+2.412,R,17.312,.163,1.471,iron);
  frost(model,x,h+2.574,R,17.311,1.466,.139);
  for(const k of sides){
    for(let j=-6;j<=6;j++)box(bits,x+j*1.409,h+2.527,R+k*.691,.069,1.031,.069,tin);
    for(const v of [3.015,3.49])box(bits,x,h+v,R+k*.691,17.239,.066,.076,ochre);
    const X=x+6.066*k;
    extractor(model,X,h+1.303,z+2.541);
    // The intake hood flares over the raised north glazing.
    for(let j=-2;j<=2;j++){
      const U=x+k*(5.224+j*1.849);
      slope(bits,U,h+1.241,z-4.933,1.807,.141,3.978,.409,iron);
      slope(model.panes,U,h+1.354,z-4.933,1.646,.073,3.894,.409,'#567a84');
      for(const v of [-1,0,1])box(bits,U,h+1.357+.532*v,z-4.933+v*1.303,1.753,.094,.095,steel);
      frost(model,U,h+1.396,z-4.933,1.792,3.916,.201,.409);
    }
  }
  box(bits,x,h+1.646,z+2.522,12.019,.986,1.103,tin);
  frost(model,x,h+2.631,z+2.522,12,1.081,.182);
  for(let i=-4;i<=4;i++){
    box(bits,x+i*1.114,h+1.612,z+2.52,.094,1.064,1.197,iron);
    if(i%2===0)box(bits,x+i*1.114,h+1.053,z+2.517,.194,.609,.822,steel);
  }
  gutters(a,span,run,h,steel);
  return model;
}
