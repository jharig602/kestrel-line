// The same fastening details recur at the workshop and the transmitter.
// Geometry stays inside each owner's shell, including cable ties and LEDs.
import {THREE} from './surface.js';
import {box,sides} from './blackpineJoinery.js';
import {can,gutters,iron,tin} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';

const red='#ad4131',porcelain='#d9d7cb',steel='#515c66';
// The powder layer follows a planar slope. It does not need a vertex at
// every rib, and no reduction is applied to the standing seam geometry.
export function deck(a,h,offset,rise,wall,dark,pale,snowGrid=[24,7]){
  const {model,x,z,w,d}=a,S=w/2+.349,R=d/2+.337,C=z+offset,H=h+rise;
  valleySheet(model,x,S,z-R,C,h,H,h,dark,wall,steel,snowGrid);
  valleySheet(model,x,S,C,z+R,H,h,h,pale,wall,steel,snowGrid);
  gutters(a,S,R,h,steel);
  box(model.bits,x,H-.064,C,S*2+.143,.177,.279,tin);
  return H;
}

// A guyed, telescoping Yagi on a flashed curb. Match the existing red
// obstruction-light material without adding another scene light.
export function yagi(b,x,y,z){
  box(b,x,y-.73,z,1.146,.862,1.185,iron);
  can(b,x,y+.319,z,.656,.478,tin);
  for(let i=0;i<6;i++)can(b,x,y+.717+i*.628,z,.261-i*.021,.647,i%2?porcelain:red);
  for(const k of sides){
    const X=x+k*1.68;
    box(b,X,y-.734,z,.41,.818,.425,steel);
    b.limb([X,y+.081,z],[x,y+2.72,z],.045,tin);
  }
  b.limb([x,y+3.815,z-1.327],[x,y+3.815,z+1.321],.115,steel);
  for(let i=0;i<7;i++){
    const Z=z-1.164+i*.376,r=1.026-i*.084;
    b.limb([x-r,y+3.826,Z],[x+r,y+3.826,Z],.074,tin);
  }
  can(b,x,y+4.257,z,.32,.222,new THREE.Color().setRGB(5,.14,.03));
}

// True concave front, separate back skin and a closed rolled rim. The
// radial members end at the back of the pan instead of crossing the feed.
export function reflector(b,x,y,z,R,yaw,tilt,paint){
  const co=Math.cos(yaw),si=Math.sin(yaw),c=Math.cos(tilt),s=Math.sin(tilt);
  const pivot=y+R*.753;
  const pt=(u,v,w)=>[x+co*u+si*(c*w-s*v),pivot+c*v+s*w,z-si*u+co*(c*w-s*v)];
  const at=(a,r,t=0)=>pt(Math.cos(a)*r*R,Math.sin(a)*r*R,.346*r*r*R+t);
  const quad=(A,B,C,D,col)=>{
    const a=new THREE.Vector3(...A);
    const n=new THREE.Vector3(...B).sub(a).cross(new THREE.Vector3(...C).sub(a)).normalize();
    b.quad(A,B,C,D,n.toArray(),[[0,0],[1,0],[1,1],[0,1]],new THREE.Color(col).toArray());
  };
  can(b,x,y-.141,z,R*.917,1.162,steel);
  can(b,x,y+.479,z,R*.996,.179,paint);
  can(b,x,y+.683,z,R*.58,.421,tin);
  for(const k of sides)b.limb([x+k*R*.241,y+.653,z],pt(R*k*.212,-.042,-.179),.196,iron);
  b.limb(pt(0,0,-.366),pt(0,0,.103),R*.193,tin);
  for(let j=0;j<24;j++){
    const a=j*Math.PI/12,v=(j+1)*Math.PI/12;
    for(const [r,q] of [[.054,.35],[.35,.707],[.707,1]]){
      quad(at(a,r),at(a,q),at(v,q),at(v,r),j%4?'#d1d4d2':'#bdc9ce');
      quad(at(v,r,-.112),at(v,q,-.112),at(a,q,-.112),at(a,r,-.112),steel);
      if(!(j%3))b.limb(at(a,r,-.145),at(a,q,-.145),.106,tin);
    }
    quad(at(a,1),at(a,1,-.112),at(v,1,-.112),at(v,1),paint);
    if(!(j%8))b.limb(at(a,.873),pt(0,0,R*.757),.092,iron);
  }
  b.limb(pt(0,0,R*.709),pt(0,0,R*.893),R*.119,paint);
}
