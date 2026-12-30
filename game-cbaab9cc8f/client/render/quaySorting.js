// Parcel sorting line. Closed transfer chutes occupy the solid outer
// bays. Four sloping catchments drain toward the square roof lantern.
import {THREE} from './surface.js';
import {box,envelope,sides,eaveIce,slope} from './blackpineJoinery.js';
import {faces,disk,frost,iron,tin,cream} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {depositGrid} from './roofDeposits.js';

const slate='#3d535e',grey='#758087',zinc='#99a5a2',orange='#b34923',navy='#2e3d49';
function chute(a,f,u,k){
  const {trim,beam}=f,{x,z,d,model}=a,{bits}=model,F=z+d/2;
  trim(u,.267,.129,2.514,1.464,.199,navy);
  for(let j=0;j<9;j++)trim(u,.656+j*.111,.241,2.191,.093,.072,grey);
  for(const s of sides){
    trim(u+s*1.193,.22,.249,.167,1.561,.127,orange);
    for(let i=0;i<4;i++)beam([u+1.13*s,.333+i*.296,.352],[u+1.258*s,.469+i*.296,.352],.071,iron);
    beam([u+s*.512,.336,.103],[u+s*.512,.595,.461],.088,tin);
    disk(bits,x+u+s*.873,1.453,F+.337,.166,.078,k>0?orange:cream);
  }
  trim(u,.554,.291,2.384,.133,.521,tin);
  trim(u,.598,.544,2.297,.078,.057,iron);
}
function catchment(a,h){
  const {x,z,w,model}=a,{skin,bits}=model,span=w/2+.293;
  model.steel=true;
  const base=(u,v)=>h-.272+.255*Math.max(0,Math.abs(u)-2.46,Math.abs(v)-2.46);
  const point=(u,v,up=0)=>[x+u,base(u,v)+up,z+v];
  const flat=2.46,tint=new THREE.Color(grey).toArray();
  box(skin,x,h-.363,z,flat*2+.156,.099,flat*2+.156,grey);
  for(const s of sides)for(const turn of [false,true]){
    // The trapezoids meet along four diagonal valleys.
    const corner=(r,j)=>turn?point(s*r,r*j):point(r*j,s*r);
    for(let i=0;i<12;i++){
      const a=i/6-1,b=(i+1)/6-1,flip=turn?s<0:s>0;
      const p=corner(span,a),q=corner(span,b),r=corner(flat,b),t=corner(flat,a);
      const poly=flip?[p,q,r,t]:[q,p,t,r];
      const V=i=>new THREE.Vector3(...poly[i]);
      const normal=V(1).sub(V(0)).cross(V(2).sub(V(0))).normalize();
      const edgeUV=poly.map(([X,Y,Z])=>[Math.min(3,span-Math.max(Math.abs(X-x),Math.abs(Z-z))),0]);
      skin.quad(...poly,normal.toArray(),edgeUV,tint);
      bits.limb(p,t,.094,slate);
    }
    const edge=turn?[x+s*span,z]:[x,z+s*span],length=span*2+.163;
    box(bits,edge[0],h-.106,edge[1],turn?.151:length,1.013,turn?length:.151,slate);
    box(bits,edge[0],h+.856,edge[1],turn?.229:length,.137,turn?length:.227,zinc);
  }
  depositGrid(model,52,52,false,(u,v)=>{
    const X=(2*u-1)*span,Z=(2*v-1)*span;
    return {base:point(X,Z,-.019),depth:.257-.07*Math.max(Math.abs(2*u-1),Math.abs(2*v-1))};
  });
  // Clear storey and the projecting corners of its pyramidal cap.
  box(bits,x,h-.347,z,5.147,1.105,5.157,orange);
  box(model.panes,x,h+.692,z,4.998,1.26,4.998,'#60818a');
  for(const k of sides){
    for(let j=-3;j<=3;j++){
      box(bits,x+j*.839,h+.677,z+k*2.524,.086,1.291,.109,cream);
      box(bits,x+k*2.524,h+.677,z+j*.839,.109,1.291,.086,cream);
    }
    box(bits,x,h+1.326,z+k*2.528,5.138,.074,.115,tin);
    box(bits,x+k*2.528,h+1.326,z,.115,.074,5.138,tin);
    for(const s of sides)bits.limb([x+k*2.813,h+1.977,z+s*2.813],[x,h+3.282,z],.126,slate);
  }
  const cap=new THREE.CylinderGeometry(.124,3.982,1.29,4);
  bits.add(cap,new THREE.Matrix4().makeRotationY(Math.PI/4).setPosition(x,h+2.574,z),navy);
  depositGrid(model,24,24,false,(u,v)=>{
    const A=2*u-1,B=2*v-1;
    return {base:[x+2.807*A,h+3.232-1.318*Math.max(Math.abs(A),Math.abs(B)),z+2.807*B],depth:.18+.045*A};
  });
  eaveIce(bits,x,z,span,span+.061,h+.862);
}
export function quaySorting(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=4.461,F=z+d/2;
  faces(map,p,a,h,'#9a7561',slate,tin,f=>{
    const {trim,L,front}=f;
    trim(0,1.998,.133,L,.199,.247,slate);
    trim(0,4.082,.176,L,.183,.329,orange);
    if(front){
      for(const s of sides){
        chute(a,f,5*s,s);
        light(model,f,5*s,2.513,2.713,1.216,3,2,navy,'#576373');
      }
    }else for(let j=-2;j<=2;j++)light(model,f,j*2.512,2.475,2.247,1.269,3,3,slate,'#70838a');
  });
  board(a,'SORTING HALL',2.973,.444,6.507,.896,slate);
  slope(model.bits,x+.5,2.445,F+.712,5.728,.176,1.621,-.122,slate);
  frost(model,x+.5,2.537,F+.712,5.711,1.609,.159,-.122);
  box(model.bits,x+.5,2.18,F+1.467,5.799,.227,.141,orange);
  catchment(a,h);
  return model;
}
