// Snowcat Shed. Spare drive sprockets, reinforced service lintel and a
// segmented half-round roof light over the vehicle maintenance lane.
import {THREE} from './surface.js';
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {can,disk,faces,iron,tin} from './depotFabric.js';
import {bolt} from './relayBolts.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {deck} from './relayHardware.js';
import {depositGrid} from './roofDeposits.js';

const red='#9d4632',steel='#45545c',concrete='#999987',safety='#ce8b2c';
const cap=new THREE.CircleGeometry(1,12,0,Math.PI);
function hangarRoof(a,h){
  const {model,x,z}=a,b=model.bits,H=deck(a,h,-.369,1.18,concrete,steel,'#5a6c72',[20,6]);
  const V=z-.369,Y=H+.427,R=2.148;
  box(b,x,H-.584,V,14.06,1.089,4.29,steel);
  for(const k of sides){
    const M=new THREE.Matrix4().makeRotationY(k*Math.PI/2).scale(new THREE.Vector3(R,R,1)).setPosition(x+7.008*k,Y,V);
    b.add(cap,M,steel);
    const U=x+8.509*k;
    can(b,U,H+.131,V-1.334,1.467,1.286,iron);
    can(b,U,H+1.403,V-1.334,.94,1.68,tin);
    can(b,U,H+2.023,V-1.334,1.036,.206,red);
    can(b,U,H+2.294,V-1.334,1.169,.173,steel);
    model.vents.push([U,H+2.397,V-1.334]);
  }
  const at=t=>[Y+R*Math.cos(t),V+R*Math.sin(t)];
  for(let i=-6;i<6;i++){
    const a=i*Math.PI/12,c=(i+1)*Math.PI/12;
    const [y1,z1]=at(a),[y2,z2]=at(c);
    slope(model.panes,x,(y1+y2)/2,(z1+z2)/2,13.943,.084,z2-z1,(y2-y1)/(z2-z1),'#678997');
    for(let j=-3;j<=3;j++)b.limb([x+j*2.324,y1,z1],[x+j*2.324,y2,z2],.116,steel);
    if(i%2===0)box(b,x,y1-.059,z1,14.081,.128,.114,tin);
  }
  depositGrid(model,24,16,false,(u,v)=>{
    const t=2.573*(v-.5),[y,z]=at(t);
    return {base:[x+13.923*(u-.5),y,z],depth:.212*Math.cos(t)**2+.026};
  });
}
export function relayMotor(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,h=5.617;
  faces(map,p,a,h,concrete,iron,tin,f=>{
    const {front,bays,L,trim}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!glass&&!door){
      trim(u,.033,.117,width-.027,.482,.183,steel);
      for(let j=0;j<width;j++)trim(u-width/2+.344+j,.517,.094,.13,1.436,.162,tin);
    }
    trim(0,2.218,.13,L+.217,.277,.299,red);
    for(let j=-2;j<=2;j++)if(!front||Math.abs(j)===2)
      light(model,f,L*j/5,3.039,L/5-.412,1.929,4,2,steel,'#597779');
    if(front)for(const k of sides){
      const U=.5+1.318*k;
      trim(U,1.933,.154,.332,1.034,.329,steel);
      trim(U,2.46,.327,.324,.179,.102,safety);
    }
    trim(0,5.216,.137,L+.177,.191,.281,steel);
  });
  const F=z+d/2;
  for(const k of sides){
    const U=x+(k<0?-3.489:2.984);
    disk(b,U,1.137,F+.224,1.427,.248,iron);
    disk(b,U,1.137,F+.391,1.173,.14,safety);
    disk(b,U,1.137,F+.51,.462,.176,steel);
    for(let j=0;j<8;j++){
      const t=j*Math.PI/4,pt=r=>[U+r*Math.cos(t),1.137+r*Math.sin(t),F+.316];
      b.limb(pt(.637),pt(.838),.189,steel);
      bolt(b,U+.393*Math.cos(t),1.137+.393*Math.sin(t),F+.476,.145,.083,iron);
    }
  }
  board(a,'SNOWCAT  SHED',3.241,.491,7.498,1.042,red);
  hangarRoof(a,h);
  return model;
}
