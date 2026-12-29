// The game owns all of the actual windows and doors. Work in local metres
// around those apertures, including the upper two occupied floors of Flats.
import {THREE,FLOOR_H,matrixAt} from './surface.js';
import {sides,wall,openings,box,eaveIce,slope} from './blackpineJoinery.js';
import {depositGrid} from './roofDeposits.js';

export const tin='#929a9b',iron='#353d42',cream='#d4c5aa',glass='#506171',brick='#a05a3b';
const drum=new THREE.CylinderGeometry(.5,.5,1,16);
export const can=(b,x,y,z,r,d,c)=>b.add(drum,matrixAt(x,y,z,r,d,r),c);
export const disk=(b,x,y,z,d,t,c)=>b.add(drum,new THREE.Matrix4().makeRotationX(Math.PI/2)
  .scale(new THREE.Vector3(d,t,d)).setPosition(x,y,z),c);
export function frost(model,x,y,z,w,d,amount,rise=0){
  depositGrid(model,Math.max(4,Math.ceil(w*3)),Math.max(4,Math.ceil(d*3)),false,(u,v)=>{
    const a=(u-.5)*w,b=(v-.5)*d;
    return {base:[x+a,y-.014+b*rise,z+b],depth:amount*(.93+.09*Math.cos(6*a-5*b))};
  });
}
export function faces(map,{q,count},{x,z,w,d,model},h,colour,frame,sill,decorate){
  const {facade}=model;
  for(const turn of [false,true])for(const side of sides){
    const L=turn?d:w,front=!turn&&side===1;
    const face=wall(model,turn,side,x+(turn?side*w/2:0),z+(turn?0:side*d/2));
    const {trim,fill}=face;
    for(let level=0;level<count;level++){
      const y=level*FLOOR_H,top=level+1===count?h:y+FLOOR_H;
      const floor=level?{w:map.w,floors:[map.floors[level]]}:map;
      const bays=openings(floor,q,turn,side);
      for(const [i,{u,width,door,glass:window}] of bays.entries()){
        if(door){
          for(const k of sides){
            const shared=bays[i+k]?.glass;
            trim(u+k*(width/2+(shared?0:.075)),y+.017,.099,shared?.068:.128,1.919,.188,frame);
          }
          trim(u,y+1.913,.123,width+.28,.102,.227,sill);
          continue;
        }
        fill(facade,u,y+.001,.012,width,window?.742:1.931,.101,colour);
        trim(u,y+.009,.087,width,.161,.149,sill);
        if(window){
          for(const k of sides){
            if(!bays[i+k]||bays[i+k].door)continue;
            trim(u+k*(width/2+.063),y+.682,.102,.129,1.232,.159,frame);
          }
          trim(u,y+.681,.12,width,.096,.232,sill);
          trim(u,y+1.821,.091,width,.11,.186,frame);
        }
      }
      fill(facade,0,y+1.92,-.004,L,top-y-1.919,.146,colour);
      decorate({...face,L,front,bays,y,top,level});
    }
  }
}
export function gutters({model,x,z},span,run,h,c){
  const {bits}=model;
  for(const s of sides){
    const v=z+s*run;
    box(bits,x,h-.182,v-s*.139,span*2,.188,.337,c);
    box(bits,x,h-.141,v+s*.052,span*2+.097,.142,.098,tin);
    box(bits,x,h-.153,v+s*.012,span*2+.071,.068,.196,iron);
  }
  eaveIce(bits,x,z,span,run+.074,h-.123);
}
export function sunshade(model,x,z,y,w,d,c,cap){
  const {bits}=model;
  slope(bits,x,y,z+d/2,w,.102,d,-.159,c);
  box(bits,x,y-d*.08-.117,z+d,w+.047,.173,.123,cap);
  for(const s of sides){
    const a=x+s*(w/2-.22);
    bits.limb([a,y+.068,z+d-.069],[a,y+.61,z+.117],.057,iron);
    box(bits,a,y+.547,z+.111,.139,.149,.211,cap);
  }
  frost(model,x,y+.052,z+d/2,w,d,.116,-.159);
}
