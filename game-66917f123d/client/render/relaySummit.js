// Polar Telescope. The dome and telescope are separate landmarks. Follow
// the actual instrument centre, which is offset from the rectangular hall.
import {THREE} from './surface.js';
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,gutters,iron,tin} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {depositGrid} from './roofDeposits.js';

const silver='#9eaaaf',slate='#464e5a',blue='#385676',copper='#ad6b43';
function collar(a,scope,h){
  const {model,x,z,w,d}=a,{bits:b,skin}=model,S=w/2+.36,R=d/2+.36,H=h+.719;
  const X=scope.x+scope.w/2,Z=scope.y+scope.h/2;
  const corners=[[x+S,z-R],[x+S,z+R],[x-S,z+R],[x-S,z-R]];
  const rays=[];
  for(let i=0;i<4;i++){
    const [u,v]=corners[i],[s,t]=corners[(i+1)%4];
    for(let j=0;j<16;j++){
      const dx=u+(s-u)*j/16-X,dz=v+(t-v)*j/16-Z;
      const L=Math.hypot(dx,dz);
      rays.push([dx/L,dz/L,L]);
    }
  }
  const N=rays.length;
  // Mate the flashing to the 6.5 m dome below its curved spring line.
  // Keep both the deck and the powder mesh out of the telescope aperture.
  const point=(i,t,dy=0)=>{
    const [dx,dz,L]=rays[i%N],r=5.958+(L-5.958)*t;
    return [X+dx*r,H+(h-H)*t+dy,Z+dz*r];
  };
  model.steel=true;
  for(let i=0;i<N;i++){
    const colour=new THREE.Color(i%3?'#62707d':'#677785').toArray();
    for(let j=0;j<3;j++){
      const low=j/3,high=(j+1)/3;
      const A=point(i,low),B=point(i+1,low),C=point(i+1,high),D=point(i,high);
      const a=new THREE.Vector3(...A);
      const n=new THREE.Vector3(...B).sub(a).cross(new THREE.Vector3(...D).sub(a)).normalize();
      skin.quad(A,B,C,D,n.toArray(),[[3-j,0],[3-j,0],[2-j,0],[2-j,0]],colour);
    }
    if(!(i%2))b.limb(point(i,.019,.03),point(i,1,.03),.078,tin);
    b.limb(point(i,.053,.076),point(i+1,.053,.076),.165,slate);
    if(!(i%4))b.limb(point(i,.088,.089),point(i,.121,.098),.142,copper);
  }
  for(const k of sides)box(b,x+k*S,h-.159,z,.161,.193,R*2+.111,slate);
  gutters(a,S,R,h,slate);
  depositGrid(model,8,N,true,(u,v)=>({
    base:point(Math.round(v*N),u,-.028),
    depth:.156+.021*Math.sin(17*u+27*v)+.071*(1-u)**3
  }));
  // Follow the existing dome ribs. Leave the two omitted longitude bays
  // clear all year, including at maximum pack.
  depositGrid(model,11,42,false,(u,v)=>{
    const elevation=.018+1.082*u,azimuth=(9.12+27.76*v)*Math.PI/15;
    const r=6.474*Math.sin(elevation);
    return {base:[X+r*Math.cos(azimuth),2.3+6.474*Math.cos(elevation),Z+r*Math.sin(azimuth)],
      depth:.254*Math.cos(elevation)**2+.032};
  });
}
export function relaySummit(map,p){
  const a=envelope(p.q),{model}=a,h=3.794;
  faces(map,p,a,h,silver,slate,tin,f=>{
    const {front,bays,L,trim}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      trim(u,.041,.098,width-.033,.442,.168,blue);
      if(width>=2)for(const k of sides){
        const U=u+k*(width/2-.316);
        trim(U,.147,.109,.317,2.048,.214,slate);
        trim(U,1.648,.204,.321,.16,.089,copper);
      }
    }
    trim(0,2.213,.134,L+.194,.142,.274,blue);
    for(let j=-3;j<=3;j++)if(!front||Math.abs(j)>1)
      light(model,f,L*j/7,2.613,L/7-.429,.722,3,1,slate,'#577189');
    trim(0,3.563,.102,L+.226,.116,.239,tin);
  });
  board(a,'POLAR  TELESCOPE',2.613,.457,8.272,.747,blue);
  collar(a,map.marks.find(m=>m.kind==='scope'),h);
  return model;
}
