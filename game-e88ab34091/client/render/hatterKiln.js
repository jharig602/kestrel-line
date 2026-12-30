// Bottle kiln. The brick mantle rises directly through the pitched clay
// roof. Banded steel straps cinch the taper. Only its open throat vents.
import {THREE,matrixAt} from './surface.js';
import {sides,box,envelope,slate} from './blackpineJoinery.js';
import {faces,iron,tin,cream,brick,can,disk,gutters} from './depotFabric.js';
import {depositGrid} from './roofDeposits.js';
const clay='#ac5837',slip='#d79565',coal='#42322d',oxide='#813923',enamel='#497873';
const pot=new THREE.SphereGeometry(.5,12,8);
function pottery(model,x,z){
  const {bits,panes}=model;
  box(bits,x,.133,z+.11,2.767,1.786,.109,coal);
  box(panes,x,.257,z+.189,2.55,1.632,.084,'#53463a');
  for(const k of sides)box(bits,x+k*1.302,.159,z+.339,.129,1.783,.414,oxide);
  for(let i=0;i<2;i++){
    const y=.289+i*.797;
    box(bits,x,y,z+.404,2.689,.086,.659,cream);
    for(let j=-2;j<=2;j++){
      const a=x+j*.458,c=[clay,slip,enamel][(j+2+2*i)%3],d=.378-.043*((j+i)%2),t=.377+.166*Math.sin(4*j+7*i)**2;
      can(bits,a,y+.124,z+.48,d*.649,.091,coal);
      bits.add(pot,matrixAt(a,y+.123+t/2,z+.48,d,t,d),c);
      can(bits,a,y+.113+t,z+.48,d*.554,.093,c);
      can(bits,a,y+.168+t,z+.48,d*.679,.048,slip);
      can(bits,a,y+.197+t,z+.48,d*.446,.013,coal);
    }
  }
}
function firingDoor(model,x,z){
  const {bits}=model;
  const r=1.073;
  disk(bits,x,1.084,z+.192,r*2,.233,coal);
  disk(bits,x,.914,z+.311,1.781,.137,iron);
  box(bits,x,.027,z+.223,r*2,1.029,.204,coal);
  box(bits,x,.033,z+.317,1.766,.992,.124,iron);
  for(let i=0;i<19;i++){
    const t=(i+.5)*Math.PI/19,u=x+1.159*Math.cos(t),y=.914+1.159*Math.sin(t);
    const end=a=>[u+Math.cos(t)*a,y+Math.sin(t)*a,z+.276];
    bits.limb(end(-.141),end(.141),.152,i%3===0?clay:slip,.228);
    disk(bits,x+.8*Math.cos(t),.914+.8*Math.sin(t),z+.396,.059,.044,tin);
  }
  for(const k of sides){
    box(bits,x+k*1.153,.049,z+.242,.285,.915,.239,brick);
    for(let i=0;i<3;i++)box(bits,x+k*.783,.227+.311*i,z+.394,.264,.157,.128,tin);
  }
  box(bits,x,.701,z+.384,1.478,.141,.136,coal);
  disk(bits,x,1.208,z+.437,.571,.124,tin);
  disk(bits,x,1.208,z+.512,.419,.094,coal);
  for(let j=-1;j<=1;j++)box(bits,x+.117*j,1.021,z+.564,.029,.366,.04,iron);
}
function mantle(model,x,z,y){
  const {bits}=model,n=24;
  const r=t=>t<.185?2.17:t>.777?.757:2.17-1.413*Math.sin((t-.185)/.592*Math.PI/2);
  for(let i=0;i<30;i++){
    const a=r(i/30),b=r((i+1)/30),v=y+.206*i;
    bits.add(new THREE.CylinderGeometry(b,a,.206,n,1,true),matrixAt(x,v+.103,z,1,1,1),i%3?brick:oxide);
    can(bits,x,v+.002,z,2*a+.028,.022,slip);
    if(i%6===3)can(bits,x,v+.031,z,2*a+.119,.104,iron);
    for(let j=0;j<n;j++){
      const t=(j+i%2*.5)*2*Math.PI/n;
      // The brick joint follows a facet of the actual taper, including
      // the half-course stagger at the midpoint of the polygon edge.
      const mid=i%2?Math.cos(Math.PI/n):1,run=(a-b)/.206;
      const length=Math.hypot(1,run),sin=Math.sin(t),cos=Math.cos(t);
      const seam=(r,h,k)=>[x+(mid*r+.005)*sin+k*.012*cos,h,z+(mid*r+.005)*cos-k*.012*sin];
      bits.quad(seam(a,v+.016,-1),seam(a,v+.016,1),seam(b,v+.199,1),seam(b,v+.199,-1),
        [sin/length,run/length,cos/length],[[0,0],[1,0],[1,1],[0,1]],new THREE.Color(slip).toArray());
    }
  }
  can(bits,x,y+6.133,z,1.936,.269,clay);
  can(bits,x,y+6.306,z,1.977,.144,cream);
  can(bits,x,y+6.376,z,1.344,.026,coal);
  model.vents.push([x,y+6.452,z]);
  depositGrid(model,8,36,true,(u,v)=>{
    const a=2*Math.PI*v,r=.655+u*.32;
    return {base:[x+r*Math.cos(a),y+6.369,z+r*Math.sin(a)],depth:.126*(.45+u*.524)};
  });
}
export function hatterKiln(map,p){
  const scene=envelope(p.q),{model,x,z,w,d}=scene,h=3.162,span=w/2+.351,run=d/2+.351;
  const {bits}=model;
  faces(map,p,scene,h,oxide,coal,slip,({trim,L,bays,front})=>{
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front){
        if(u<0)pottery(model,x+u,z+d/2);
        else firingDoor(model,x+u,z+d/2);
      }else for(let i=0;i<9;i++){
        trim(u,.212+i*.188,.09,width,.174,.102,i%3?clay:brick);
        for(let j=0;j<width;j++)trim(u+j-width/2+.214+.5*(i%2),.211+i*.188,.142,.031,.185,.036,slip);
      }
    }
    trim(0,2.242,.103,L,.117,.202,coal);
    for(let j=0;j<L;j++){
      const u=j+.5-L/2;
      trim(u,2.493,.104,.742,.275,.16,coal);
      for(let i=-2;i<=2;i++)trim(u+i*.152,2.463,.197,.043,.315,.056,tin);
    }
    trim(0,2.909,.154,L+.232,.197,.237,slip);
  });
  const pitch=.301;
  slate(model.skin,{x,z,span,run,eave:h,pitch,hip:true,tint:new THREE.Color('#ae5838').toArray()});
  depositGrid(model,44,44,false,(u,v)=>{
    const a=(2*u-1)*span,b=(2*v-1)*run;
    return {base:[x+a,h+pitch*(span-Math.max(Math.abs(a),Math.abs(b)))-.012,z+b],depth:.161+.038*Math.sin(a*6+b)};
  });
  for(const k of sides){
    box(bits,x+k*(span-.144),h-.193,z,.243,.197,run*2,coal);
    for(const s of sides)bits.limb([x+k*span,h+.034,z+s*run],[x,h+pitch*run+.043,z],.159,oxide);
  }
  mantle(model,x,z,h+.621);
  gutters(scene,span,run,h,coal);
  return model;
}
