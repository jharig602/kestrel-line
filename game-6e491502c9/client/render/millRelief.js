// Flood Relief. A dry drop-off, glazed ward lights and a steel water
// cistern over the service side. Corner windows wrap onto the returns.
import {THREE,matrixAt} from './surface.js';
import {box,envelope,sides,eaveIce} from './blackpineJoinery.js';
import {can,faces,cream,disk,tin,iron,frost} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {flat} from './arcadeJoinery.js';
import {depositGrid} from './roofDeposits.js';
import {wedge,lintel} from './millJoinery.js';

const mint='#769a8a',green='#31554f',chalk='#dfddcb',ox='#812f20',red='#a2392c',blue='#4e6d73';
function ward(model,X,h,z){
  const {bits,panes}=model;
  box(bits,X,h-.047,z,3.136,.654,11.738,green);
  for(const s of sides){
    wedge(bits,X+s*.778,h+.401,z,1.556,11.283,h+1.066,-s*.447,0,green);
    for(let j=-3;j<=3;j++){
      const Z=z+1.624*j;
      const g=new THREE.BoxGeometry(1.798,.131,1.561);
      panes.add(g,new THREE.Matrix4().makeRotationZ(-s*.421).setPosition(X+s*.79,h+1.127,Z),blue);
      bits.limb([X,h+1.535,Z+.792],[X+1.646*s,h+.795,Z+.792],.114,chalk);
    }
    bits.limb([X,h+1.535,z-5.664],[X+1.646*s,h+.795,z-5.664],.114,chalk);
    box(bits,X+s*1.563,h+.447,z,.196,.312,11.813,mint);
  }
  box(bits,X,h+1.447,z,.147,.167,11.731,green);
  depositGrid(model,12,42,false,(u,v)=>{
    const U=2*u-1;
    return {base:[X+1.611*U,h+1.531-.723*Math.abs(U),z+11.382*(v-.5)],depth:.168+.035*U};
  });
}
function tank(model,x,h,z){
  const {bits}=model;
  for(const s of sides)for(const k of sides){
    const X=x+1.427*s,Z=z+1.395*k;
    box(bits,X,h,Z,.191,1.583,.211,iron);
    bits.limb([X,h+.062,Z],[X,h+1.54,z-1.395*k],.101,tin);
    bits.limb([X,h+.062,Z],[x-1.427*s,h+1.54,Z],.101,tin);
  }
  box(bits,x,h+1.513,z,4.279,.247,4.143,green);
  frost(model,x,h+1.753,z,4.277,4.139,.157);
  can(bits,x,h+3.096,z,3.851,2.714,mint);
  for(let j=0;j<5;j++)can(bits,x,h+1.836+j*.628,z,3.939,.119,iron);
  bits.add(new THREE.CylinderGeometry(.143,2.151,.794,24),matrixAt(x,h+4.794,z,1,1,1),green);
  can(bits,x,h+5.238,z,.527,.241,tin);
  depositGrid(model,11,32,true,(u,v)=>{
    const r=.193+1.93*u,t=v*Math.PI*2;
    return {base:[x+r*Math.cos(t),h+5.211-.389*r,z+r*Math.sin(t)],depth:.167+.033*Math.sin(t)};
  });
  can(bits,x+2.021,h+1.639,z,.226,3.283,tin);
  box(bits,x+1.873,h+3.166,z,.563,.219,.235,tin);
}
export function millRelief(map,p){
  const a=envelope(p.q),{x,z,w,d,model}=a,{bits}=model,F=z+d/2,h=5.773;
  faces(map,p,a,h,'#aaa896',green,chalk,f=>{
    const {trim,L,level,bays,y,front}=f;
    lintel(f);
    trim(0,level?4.263:2.237,.131,L,.175,.245,green);
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      for(let i=0;i<width;i++){
        const U=u-width/2+i+.5;
        trim(U,y+.219,.079,.981,.621,.104,mint);
        trim(U,y+.858,.081,.981,1.013,.114,chalk);
      }
      if(front&&!level&&width>=4){
        disk(bits,x+u,1.054,F+.193,1.513,.178,green);
        disk(bits,x+u,1.054,F+.314,1.373,.129,cream);
        trim(u,.506,.414,.357,1.089,.156,red);
        trim(u,.874,.417,1.099,.368,.168,red);
      }
    }
    if(!level)return;
    trim(0,5.539,.151,L+.223,.197,.309,mint);
    for(let i=-3;i<=3;i++){
      if(front&&Math.abs(i)<2)continue;
      light(model,f,i*L/7,4.623,L/7-.287,.729,3,1,green,blue);
    }
  });
  board(a,'RELIEF  STATION',4.593,.443,8.316,.788,ox);
  box(bits,x+.5,2.422,F+.951,8.571,.241,2.026,green);
  box(bits,x+.5,2.643,F+.966,8.723,.162,2.162,chalk);
  box(bits,x+.5,2.547,F+2.047,8.718,.128,.107,red);
  frost(model,x+.5,2.805,F+.966,8.719,2.16,.205);
  flat({...a,h},'#879191',green);
  eaveIce(bits,x,z,w/2+.077,d/2+.097,h+.147);
  for(let j=0;j<3;j++)ward(model,x-7.396+j*4.319,h,z);
  tank(model,x+7.125,h,z-3.13);
  box(bits,x+7.125,h+.031,z+3.312,4.841,1.141,4.936,green);
  box(bits,x+7.125,h+1.107,z+3.312,5.161,.228,5.298,tin);
  frost(model,x+7.125,h+1.331,z+3.312,5.158,5.295,.174);
  for(let j=-3;j<=3;j++)box(bits,x+7.125+j*.578,h+.161,z+5.803,.366,.779,.087,iron);
  return model;
}
