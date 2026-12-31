import assert from 'node:assert/strict';
import {THREE as T} from '../client/render/surface.js';
import {initPeople,makePerson} from '../client/render/people.js';
import {registerHit,reactToHit} from '../client/render/hitResponse.js';
import {EVENT} from '../shared/net/protocol.js';
import {PARTS} from '../shared/items/body.js';
import {STANCE} from '../shared/sim/actor.js';

initPeople([0]);
const scene=new T.Scene(),look=[3,'player','carbine-line','helm-signals','rig-scout','bag-line',null,1,[],3];
const person=()=>makePerson(scene,look,{me:true});
const model=person(),control=person();
const bones=model.mesh.skeleton.bones,[hips,chest,head,gun]=bones;
const rig={bones,hips,chest,head,gun,legs:[bones.slice(4,7),bones.slice(7,10)]};
const actor={x:8,y:9,z:0,aim:1.11,vx:0,vy:0,stance:STANCE.STAND,alive:true,perception:2};
const shot=(part,damage=55,dir=actor.aim)=>({kind:EVENT.HIT,part:PARTS.indexOf(part),dir,damage});
// Give the overlay its own event identity, so this exercises the real
// skinned model exactly once both before and after the event hook is wired.
const state=Object.create(model);
const position=(p,i)=>p.mesh.skeleton.bones[i].getWorldPosition(new T.Vector3());
const delta=i=>position(model,i).distanceTo(position(control,i));
const compare=i=>{
  const x=bones[i].matrixWorld.elements,y=control.mesh.skeleton.bones[i].matrixWorld.elements;
  for(let j=0;j<16;j++)assert(Math.abs(x[j]-y[j])<1e-10,'moved bone '+i+' matrix element '+j);
};
function pose(dt=1/60,a=actor,hurtLeg=0,speed=Math.hypot(a.vx,a.vy)){
  model.update(a,dt,{ads:true});control.update(a,dt,{ads:true});
  reactToHit(state,{...a,hurtLeg},dt,rig,speed);
  model.root.updateMatrixWorld(true);control.root.updateMatrixWorld(true);
  for(const i of [0,3,6,9,14])compare(i);
  assert(model.muzzle().distanceTo(control.muzzle())<1e-10);
  assert(bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)));
}
const restored=()=>bones.forEach((_,i)=>compare(i));
// Compare the deformed meshes themselves at fully weighted points.
const {skinIndex,skinWeight,position:points}=model.mesh.geometry.attributes;
const vertices=new Map();
for(let i=0;i<points.count;i++)if(skinWeight.getX(i)===1)vertices.set(skinIndex.getX(i),i);
const vertex=(p,j)=>{
  const i=vertices.get(j);
  assert(Number.isInteger(i),'missing skinned vertex for '+j);
  return p.mesh.applyBoneTransform(i,new T.Vector3().fromBufferAttribute(points,i)).applyMatrix4(p.mesh.matrixWorld);
};
const drift=j=>vertex(model,j).distanceTo(vertex(control,j));
for(let i=0;i<35;i++)pose();
for(const part of PARTS){
  registerHit(state,shot(part));pose(.048);
  assert(delta(2)>.01,part);
  for(const i of [3,6,9])assert(drift(i)<1e-9,part+' shifted gun or boot');
  if(part==='head')assert(drift(2)>.01);
  if(/Thigh|Calf|Foot/.test(part)){
    const left=part.startsWith('left');
    assert(delta(left?8:5)>.004,part+' knee');
    compare(left?5:8);
  }
  if(/Arm|Shoulder|Hand|Forearm/.test(part)){
    const left=part.startsWith('left');
    const hand=left?13:11;
    const wrist=new T.Vector3(...model.armBind[left?1:0][2]);wrist.y-=1;
    const grip=p=>wrist.clone().applyMatrix4(p.mesh.skeleton.bones[hand].matrixWorld);
    assert(grip(model).distanceTo(grip(control))<1e-9,part+' grip slipped');
  }
  for(let i=0;i<22;i++)pose();
  restored();
}
function strike(e){
  registerHit(state,e);pose(.048);
  const d=position(model,2).sub(position(control,2));
  for(let i=0;i<22;i++)pose();
  restored();return d;
}
// At the same elapsed time, neither the frame rate nor lighter pellets
// in the same packet should change the chest impulse.
function sample(steps,pellets){
  registerHit(state,shot('thorax'));
  for(let i=0;i<pellets;i++)registerHit(state,shot('rightHand',7));
  for(let i=0;i<steps;i++)pose(.1/steps);
  const offset=chest.rotation.z-control.mesh.skeleton.bones[1].rotation.z;
  pose(.3);restored();
  return offset;
}
assert(Math.abs(sample(3,0)-sample(12,9))<1e-10);
const normal=strike(shot('thorax'));
const behind=strike(shot('thorax',55,actor.aim+Math.PI));
assert(normal.dot(behind)<0,'direction relative to aim');
assert(strike({...shot('thorax'),blocked:true}).length()<normal.length()*.5);
assert(strike(shot('thorax',5)).length()<normal.length()*.6);
for(const invalid of [{kind:EVENT.SHOT,part:0},{...shot('head'),killed:true},shot('unknown')]){
  registerHit(state,invalid);pose();restored();
}
for(const patch of [{stance:STANCE.PRONE},{gesture:{kind:'reload',t:.45}},{gesture:{kind:'take',t:.5}},
  {perception:1},{climb:{dx:1,dy:0,height:.1,t:.4}},{alive:false}]){
  registerHit(state,shot('leftCalf'));pose(.05,{...actor,...patch},1,2.5);restored();
  pose();restored();
}
for(let i=0;i<60;i++)pose();
for(const side of [-1,1])for(const speed of [1.5,4.7]){
  let swing=0,dip=0;
  const a={...actor,vx:speed,stance:speed<2?STANCE.CROUCH:STANCE.STAND};
  for(let i=0;i<160;i++){
    a.x+=speed/90;pose(1/90,a,side);
    compare(side>0?8:5);
    swing=Math.max(swing,delta(side>0?5:8));
    dip=Math.max(dip,position(control,1).y-position(model,1).y);
  }
  assert(swing>.025&&dip>.014,'asymmetric gait');
  pose(1/90,a);restored();
}
console.log('18 hit locations, exact muzzle and boot transforms, gait, suppression and full recovery passed');
