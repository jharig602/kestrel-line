// Pump Exchange. The pipework bypasses the corner glass and the lift
// shafts carry two pressure vessels above the transfer floor.
import {THREE,matrixAt} from './surface.js';
import {box,envelope,sides,eaveIce} from './blackpineJoinery.js';
import {faces,can,disk,tin,frost,iron} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {flat} from './arcadeJoinery.js';
import {lintel} from './millJoinery.js';
import {depositGrid} from './roofDeposits.js';

const aqua='#30716b',zinc='#738889',rust='#91452a',stone='#b5ae9b',yellow='#d59a38';
const barrel=new THREE.CylinderGeometry(.5,.5,1,16);
function pipe(b,a,c,d,tint){
  const A=new THREE.Vector3(...a),v=new THREE.Vector3(...c).sub(A),length=v.length();
  const center=A.addScaledVector(v,.5),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
  b.add(barrel,new THREE.Matrix4().compose(center,q,new THREE.Vector3(d,length,d)),tint);
}
function manifold(model,x,F){
  const b=model.bits,V=F+.372;
  box(b,x,.151,F+.138,3.411,1.616,.182,iron);
  for(const s of sides){
    const X=x+1.274*s;
    pipe(b,[X,.154,V],[X,1.717,V],.36,aqua);
    for(const y of [.267,1.358])can(b,X,y,V,.474,.091,tin);
    pipe(b,[X,1.713,V],[X,1.713,F+.146],.364,aqua);
    disk(b,X,1.722,V,.476,.134,yellow);
  }
  for(const y of [.611,1.214]){
    pipe(b,[x-1.306,y,V],[x+1.306,y,V],.271,aqua);
    for(const j of [-1,1]){
      const X=x+.589*j;
      pipe(b,[X-.043,y,V],[X+.043,y,V],.446,tin);
      for(const k of sides)disk(b,X,y+.148*k,V+.183,.063,.124,iron);
    }
  }
  disk(b,x,.913,V,.982,.409,rust);
  disk(b,x,.913,V+.218,.819,.169,iron);
  for(let j=0;j<8;j++){
    const t=j*Math.PI/4;
    b.limb([x,.913,V+.314],[x+.314*Math.sin(t),.913+.314*Math.cos(t),V+.314],.078,yellow);
  }
  disk(b,x,.913,V+.351,.196,.077,tin);
}
function vessel(model,x,h,z){
  const {bits}=model;
  box(bits,x,h+.016,z,4.527,.432,4.718,iron);
  frost(model,x,h+.445,z,4.515,4.709,.193);
  can(bits,x,h+1.967,z,4.112,3.188,aqua);
  for(let i=0;i<5;i++)can(bits,x,h+.548+i*.729,z,4.225,.132,tin);
  const cap=new THREE.SphereGeometry(2.056,24,8,0,Math.PI*2,0,Math.PI/2);
  bits.add(cap,matrixAt(x,h+3.512,z,1,.559,1),zinc);
  depositGrid(model,12,36,true,(u,v)=>{
    const t=.156+u*1.32,r=2.035*Math.sin(t),a=Math.PI*2*v;
    return {base:[x+r*Math.cos(a),h+3.489+1.139*Math.cos(t),z+r*Math.sin(a)],depth:.195-.113*u*u};
  });
  can(bits,x,h+4.797,z,.982,.485,iron);
  can(bits,x,h+5.037,z,1.218,.153,yellow);
  can(bits,x,h+5.114,z,.826,.081,iron);
  model.vents.push([x,h+5.19,z]);
}
export function millPumps(map,p){
  const a=envelope(p.q),{model,x,z,w,d}=a,h=5.197,F=z+d/2,{bits}=model;
  faces(map,p,a,h,'#9d7b5c',aqua,stone,f=>{
    lintel(f);
    const {front,trim,bays,L}=f;
    for(const {u,width,glass,door} of bays){
      if(door||glass)continue;
      if(front&&width>=4)manifold(model,x+u,F);
      else for(let j=0;j<width;j++){
        const U=u-width/2+j+.5;
        trim(U,.214,.091,.962,1.538,.098,zinc);
        trim(U,.279,.156,.674,1.391,.077,stone);
      }
    }
    trim(0,2.223,.137,L,.184,.25,aqua);
    trim(0,4.839,.164,L+.195,.226,.312,zinc);
    trim(0,4.729,.158,L+.198,.103,.308,yellow);
    for(let j=-3;j<=3;j++){
      if(front&&Math.abs(j)<2)continue;
      light(model,f,j*L/7,2.713,L/7-.472,1.756,4,3,aqua,'#5b7377');
    }
  });
  board(a,'PUMP EXCHANGE',3.183,.437,7.703,1.041,aqua);
  box(bits,x+.5,2.411,F+.653,4.111,.235,1.423,iron);
  box(bits,x+.5,2.543,F+1.333,4.212,.146,.113,yellow);
  frost(model,x+.5,2.645,F+.653,4.104,1.421,.142);
  flat({...a,h},'#6f7a75',aqua);
  eaveIce(bits,x,z,w/2+.106,d/2+.111,h+.175);
  const Z=z-2.667;
  for(const s of sides){
    const X=x+s*5.173;
    vessel(model,X,h,Z);
    for(const k of sides){
      const U=X+.738*k,V=z+4.46+k*.559;
      pipe(bits,[U,h+1.417,Z+1.142],[U,h+1.417,V],.642,s<0?aqua:rust);
      can(bits,U,h+.759,V,.644,1.413,s<0?aqua:rust);
      can(bits,U,h+.219,V,1.042,.31,iron);
      for(let j=0;j<3;j++){
        const v=z+.087+j*1.337;
        disk(bits,U,h+1.417,v,.795,.136,tin);
        box(bits,U,h+.044,v,.201,1.156,.185,iron);
      }
    }
    box(bits,X,h+.18,z+4.62,3.202,.58,2.181,iron);
    frost(model,X,h+.757,z+4.62,3.194,2.171,.177);
  }
  pipe(bits,[x-4.137,h+2.441,Z],[x+4.137,h+2.441,Z],.562,zinc);
  for(let j=-2;j<=2;j++){
    const X=x+j*1.193;
    pipe(bits,[X-.064,h+2.441,Z],[X+.064,h+2.441,Z],.731,yellow);
    if(j%2)box(bits,X,h,Z,.162,2.286,.164,iron);
  }
  return model;
}
