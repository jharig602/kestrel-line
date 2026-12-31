import assert from 'node:assert/strict';
import {THREE} from '../client/render/surface.js';
import {initPeople,makePerson} from '../client/render/people.js';
import {STANCE} from '../shared/sim/actor.js';

initPeople([0]);
const scene=new THREE.Scene(), look=[7,'player','carbine-line','helm-breaker','rig-scout','bag-day',null,1,[],17];
const person=()=>makePerson(scene,look,{me:true});
const point=new THREE.Vector3();
const snapshot=p=>{
  p.root.updateMatrixWorld(true);
  return p.mesh.skeleton.bones.flatMap(b=>b.matrixWorld.toArray());
};
function compare(x,y){
  assert.equal(x.length,y.length);
  for(let i=0;i<x.length;i++)assert(Math.abs(x[i]-y[i])<1e-7,'joint matrix drift at '+i);
}
const base={x:8,y:5,z:0,id:7,aim:3.11,alive:true,perception:2,vx:3.8,vy:.62};
for(const stance of Object.values(STANCE))for(const side of [-1,1])for(const compact of [0,1]){
  const cue=Object.freeze({aim:base.aim,vx:base.vx,vy:base.vy,part:'rightThigh',stance,seed:381});
  const plan=Object.freeze({angle:-1.63,side,compact,shift:side*.17,slope:compact?.29*side:0,
    lateral:compact?.09:0,constrained:!!compact});
  const at={...base,stance,alive:false,fallCue:cue,fallPlan:plan};
  const live=person(),late=person();
  for(let i=0;i<26;i++)live.update({...base,stance,x:7+i/26,aim:.1*i,sprinting:true},1/60);
  live.kick=.81;
  let maxHeight=0;
  for(let j=0;j<125;j++){
    live.update(at,1/100,{ads:true});
    const pose=snapshot(live);
    assert(pose.every(Number.isFinite));
    assert.deepEqual(live.root.position.toArray(),[8,0,5]);
    const height=live.mesh.skeleton.bones[2].getWorldPosition(point).y;
    maxHeight=Math.max(maxHeight,height);
  }
  assert.equal(live.fall,1);
  if(stance===STANCE.PRONE)assert(maxHeight<.96,'prone actor rose to their feet');
  if(stance===STANCE.STAND)assert(maxHeight>1.4);
  const final=snapshot(live);
  // Include kit and the weapon in the contact check. Do this once per
  // plan in the test only, never by skinning the whole actor each frame.
  const position=live.mesh.geometry.attributes.position;
  let lowest=Infinity;
  for(let i=0;i<position.count;i+=17){
    live.mesh.applyBoneTransform(i,point.fromBufferAttribute(position,i)).applyMatrix4(live.mesh.matrixWorld);
    const along=(point.x-base.x)*Math.cos(plan.angle)+(point.z-base.y)*Math.sin(plan.angle);
    lowest=Math.min(lowest,point.y-along*Math.tan(plan.slope));
  }
  assert(Math.abs(lowest)<.05,'body detached from grade '+lowest);
  late.update({...at,aim:.95,settled:true,stance:STANCE.STAND},0);
  assert.equal(late.fall,1);
  compare(final,snapshot(late));
  const hip=live.mesh.skeleton.bones[0].getWorldPosition(point);
  assert(Math.abs(hip.x-base.x-plan.shift*Math.cos(plan.angle)+plan.lateral*Math.sin(plan.angle))<1e-6);
  assert(Math.abs(hip.z-base.y-plan.shift*Math.sin(plan.angle)-plan.lateral*Math.cos(plan.angle))<1e-6);
  live.update({...at,aim:-2.66},1.14);
  compare(final,snapshot(live));
  const tip=live.muzzle();
  assert(Number.isFinite(tip.length()));
  live.update({...base,stance},.016);
  assert.equal(live.fall,0);
  live.remove();late.remove();
}
const actor=person(),a={...base,stance:STANCE.STAND,alive:false,settled:true};
actor.update(a,0);
const first=snapshot(actor);
actor.update({...a,id:221},0);
assert.notDeepEqual(first,snapshot(actor));
actor.remove();
console.log('Fall stages, prone starts, slopes, both sides, stationary anchors and deterministic late arrivals passed.');
