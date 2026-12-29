// West motor pool. A row of south-facing clerestory lights, hooded extract
// and raised exhaust duct. Bi-fold service gates stay inside the solid bays.
import {THREE,matrixAt} from './surface.js';
import {box,sides,envelope,slope} from './blackpineJoinery.js';
import {faces,iron,cream,tin,glass,brick,disk,can,frost,gutters} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
const red='#b43d2a',blue='#31565a',seal='#1c2328',spruce='#255154',stone='#bda379';
function leaves({trim,beam},u,w){
  trim(u,.031,.182,w,2.403,.229,iron);
  for(const k of sides){
    const mid=u+k*w/4,h=w/4-.081;
    trim(mid,.119,.297,h*2,2.17,.154,blue);
    for(let i=0;i<5;i++)trim(mid+(.4*i-.8)*h,.127,.379,.042,2.142,.057,spruce);
    for(const y of [.164,1.394,2.171])trim(mid,y,.396,h*2,.111,.135,tin);
    beam([mid-k*h,.261,.404],[mid+k*h,1.408,.404],.097,tin);
    for(const s of sides){
      trim(mid+h*.477*s,1.535,.401,h*.811,.521,.11,glass);
      trim(mid+h*.927*s,.194,.407,.09,2.078,.094,tin);
    }
    trim(u+k*.15,.899,.454,.088,.319,.124,cream);
    trim(u+k*(w/2+.069),.156,.241,.162,2.273,.368,stone);
  }
  trim(u,2.354,.274,w+.384,.234,.411,red);
  trim(u,2.562,.361,w+.47,.108,.738,iron);
}
function extraction(model,x,z,y,rise){
  const {bits}=model,tube=new THREE.CylinderGeometry(.268,.268,1,16);
  slope(bits,x,y+.021,z,2.732,.152,1.879,rise,iron);
  box(bits,x,y-.191,z,2.482,1.27,1.543,blue);
  for(const s of sides)for(let j=0;j<8;j++)
    slope(bits,x,y+.069+j*.109,z+s*.793,2.216,.049,.15,s*-.45,tin);
  box(bits,x,y+1.015,z,2.704,.158,1.756,cream);
  frost(model,x,y+1.171,z,2.704,1.756,.13);
  can(bits,x,y+1.481,z,.726,.809,tin);
  for(let j=0;j<4;j++)can(bits,x,y+1.635+j*.192,z,1.019,.089,iron);
  can(bits,x,y+2.254,z,1.196,.195,tin);
  model.vents.push([x,y+2.391,z]);
  const pipe=(u,len,r,c)=>bits.add(tube,new THREE.Matrix4().makeRotationZ(Math.PI/2)
    .scale(new THREE.Vector3(r,len,r)).setPosition(x+u,y+.622,z),c);
  pipe(6.247,10.202,1,tin);
  for(let j=2;j<12;j++){
    pipe(j,.143,1.183,iron);
    if(j%3===0)box(bits,x+j,y-.088,z,.163,.661,.212,iron);
  }
  const u=x+11.314;
  can(bits,u,y+.311,z,.74,1.061,seal);
  can(bits,u,y+.896,z,.796,.158,red);
  slope(bits,u,y+.034,z,1.35,.154,1.249,rise,iron);
}
export function depotGarage(map,p){
  const scene=envelope(p.q),{x,z,w,d,model}=scene;
  const {bits,panes}=model,edge=z+d/2,h=3.461,span=w/2+.331,run=d/2+.481,rise=1.974/(run+1.711);
  faces(map,p,scene,h,brick,spruce,stone,face=>{
    const {trim,bays,front,L}=face;
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front&&width>=4)leaves(face,u,width-.43);
      else{
        for(const k of sides)trim(u+k*(width/2-.128),.097,.109,.183,1.847,.147,blue);
        for(let j=0;j<7;j++)trim(u,.221+j*.238,.076,width-.294,.036,.056,stone);
      }
    }
    for(let i=0;i<L;i++)trim(i+.5-L/2,2.384,.089,.751,.481,.139,spruce);
    trim(0,3.041,.148,L+.176,.291,.274,stone);
    trim(0,3.276,.158,L+.211,.088,.292,red);
  });
  box(bits,x,2.644,edge+.325,7.091,.889,.531,cream);
  model.sign=['GARAGE',x,2.718,edge+.674,6.94,.69,'#912516'];
  const tyre=new THREE.TorusGeometry(.431,.146,10,28);
  for(const s of sides){
    const u=x+s*7.986;
    bits.add(tyre,matrixAt(u,1.146,edge+.268,1,1,1),seal);
    disk(bits,u,1.146,edge+.283,.73,.135,tin);
    disk(bits,u,1.146,edge+.368,.368,.152,iron);
    for(let i=0;i<6;i++)disk(bits,u+.262*Math.sin(i*Math.PI/3),1.146+.262*Math.cos(i*Math.PI/3),
      edge+.364,.114,.045,iron);
  }
  const v=z+1.711;
  valleySheet(model,x,span,z-run,v,h,h+1.974,h,'#596d73',blue,red);
  valleySheet(model,x,span,v,z+run,h+.712,h,h,'#77848b',blue,red);
  box(panes,x,h+.661,v,2*span-.336,1.225,.129,glass);
  for(let i=-9;i<=9;i++){
    box(bits,x+i,h+.59,v+.111,.108,1.329,.138,blue);
    if(i<9)bits.limb([x+i,h+.72,v+.174],[x+i+1,h+1.826,v+.174],.052,iron);
  }
  box(bits,x,h+1.223,v+.132,span*2,.071,.142,cream);
  box(bits,x,h+1.854,v+.112,span*2+.079,.116,.479,red);
  box(bits,x,h+.656,v+.069,span*2,.171,.32,seal);
  extraction(model,x-5.658,z-2.379,h+(run-2.379)*rise,rise);
  gutters(scene,span,run,h,blue);
  return model;
}
