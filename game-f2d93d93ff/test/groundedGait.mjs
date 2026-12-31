// Measure the live raid rig, including the actual skinned soles in world space.
import assert from 'node:assert/strict';
import { initPeople, makePerson, BONE_COUNT } from '../client/render/people.js';
import { THREE } from '../client/render/surface.js';
import { STANCE } from '../shared/sim/actor.js';

initPeople([0]);
const person = makePerson(new THREE.Scene(), [1,'player','carbine-line',null,null,null,null,2,[],3], {me:true});
const mesh = person.mesh, bones = mesh.skeleton.bones;
const frame = (overrides={}, dt=1/60) => {
  person.update({x:0,y:0,z:0,vx:0,vy:0,aim:0,stance:STANCE.STAND,alive:true,perception:2,...overrides}, dt);
  person.root.updateMatrixWorld(true);
};
const at = id => bones[id].getWorldPosition(new THREE.Vector3());
const {position,skinIndex} = mesh.geometry.attributes;
const indices = [6,9].map(foot=>{
  const vertices = [];
  for(let i=0;i<position.count;i++) if(skinIndex.getX(i)===foot) vertices.push(i);
  assert(vertices.length);
  return vertices;
});
const pt = new THREE.Vector3();
function sole(k) {
  let lowest = Infinity;
  for(const i of indices[k]) {
    pt.fromBufferAttribute(position,i);
    mesh.applyBoneTransform(i,pt).applyMatrix4(mesh.matrixWorld);
    lowest = Math.min(lowest,pt.y);
  }
  return lowest;
}

// Small aim changes, even across the angular wrap, should not move boots.
frame({aim:Math.PI-.1});
const start = [at(6),at(9)];
frame({aim:-Math.PI+.1});
assert(at(6).distanceTo(start[0])<.001 && at(9).distanceTo(start[1])<.001);
const raised = new Set();
for(let i=0;i<26;i++){
  frame({aim:-Math.PI+.45});
  const r = at(6), l = at(9);
  assert(Math.min(r.y,l.y)<.075, 'always one supporting leg during the turn');
  if(r.y>.1) {
    raised.add(6);
    assert(l.distanceTo(start[1])<.015, 'trailing boot stays planted');
    assert(Math.abs(at(0).z)>.012,'weight shifts over the supporting leg');
  }
  if(l.y>.1) raised.add(9);
}
assert.deepEqual([...raised],[6,9]);
assert(at(6).distanceTo(start[0])>.07 && at(9).distanceTo(start[1])>.07);
for(const stance of [STANCE.STAND,STANCE.CROUCH,STANCE.PRONE]){
  frame({stance},4);
  assert(at(6).z - at(9).z>.25, 'boots must remain separated');
  for(const foot of [0,1]) assert(Math.abs(sole(foot))<.018, 'idle sole rests on the ground');
}
for(const direction of [1,-1]) for(let i=0;i<16;i++) {
  person.walk=i*Math.PI/8;
  frame({stance:STANCE.PRONE,vy:.6*direction},.0001);
  const a=sole(0), b=sole(1);
  assert(Math.min(a,b)>-.015 && Math.min(a,b)<.025 && Math.max(a,b)<.1, 'sideways crawl stays low');
  assert(at(6).z>.15 && at(9).z<-.15);
}
// Walking forwards or backwards, the supporting ankle should stay still
// through mid-stance, while the other boot has room to clear the ground.
for(const vx of [2.6,-2.6]){
  const frames=[];
  frame({vx},3);
  person.walk=Math.PI/2 - Math.sign(vx)*.35;
  for(let i=0;i<6;i++){
    frame({vx,x:i*vx/60},i===0 ? 0 : 1/60);
    frames.push(at(6).x);
    assert(Math.abs(sole(0))<.02 && sole(1)>.04);
  }
  assert(Math.max(...frames)-Math.min(...frames)<.02, 'support boot slides under 2 cm');
}
assert.equal(mesh.skeleton.bones.length,BONE_COUNT);
assert.equal(mesh,person.mesh);
console.log('Grounded gait, turn pivots, weight transfer, crouch and lateral crawl passed');
