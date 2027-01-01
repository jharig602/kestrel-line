// Verify actual skinned-rig support points, including wrapped aim headings.
import assert from 'node:assert/strict';
import {THREE} from '../client/render/surface.js';
import {initPeople,makePerson} from '../client/render/people.js';
import {STANCE} from '../shared/sim/actor.js';

initPeople([0]);
const who=makePerson(new THREE.Scene(),[3,'player','carbine-line',null,null,null,null,1,[],17],{me:true});
const bones=who.mesh.skeleton.bones;
const at={x:3,y:2,z:0,aim:3.05,vx:0,vy:0,stance:STANCE.STAND,alive:true,perception:2};
const heel=k=>new THREE.Vector3(-.078,-.055,0).applyMatrix4(bones[k].matrixWorld);
const toe=k=>new THREE.Vector3(.172,-.055,0).applyMatrix4(bones[k].matrixWorld);
const feet=()=>[heel(6),toe(6),heel(9),toe(9)];
const dt=1/120;
function update(ads=false,delta=dt){
  who.update(at,delta,{ads});
  who.root.updateMatrixWorld(true);
  const axis=new THREE.Vector3(1,0,0).transformDirection(bones[3].matrixWorld);
  assert(axis.dot(new THREE.Vector3(Math.cos(at.aim),0,Math.sin(at.aim)))>.99999,'steady sightline');
  assert.deepEqual(who.root.position.toArray(),[at.x,0,at.y]);
}
for(let i=0;i<120;i++)update();
const anchors=feet(),phase=who.walk;
let drift=0,maxShift=0,shouldered=0,drop=0,peakSpeed=0;
const start=bones[0].position.y;
for(let i=0;i<1800;i++){
  const ads=i>=900;
  at.stance=i>=250&&i<635?STANCE.CROUCH:STANCE.STAND;
  // Look across the seam at +/- pi without stepping.
  const yaw=3.05+.206*Math.sin(i*dt);
  at.aim=Math.atan2(Math.sin(yaw),Math.cos(yaw));
  const previous=bones[0].position.y;
  update(ads);
  peakSpeed=Math.max(peakSpeed,Math.abs(bones[0].position.y-previous)/dt);
  for(const [j,point] of feet().entries())drift=Math.max(drift,point.distanceTo(anchors[j]),Math.abs(point.y));
  const pelvis=bones[0].position;
  drop=Math.max(drop,start-pelvis.y);
  if(!ads)maxShift=Math.max(maxShift,Math.abs(pelvis.z));
  if(i>1000)shouldered=Math.max(shouldered,Math.abs(pelvis.z));
}
let lead=0,trail=0;
at.aim=-2.74;
for(let i=0;i<70;i++){
  const prior=feet();
  update(true);
  const next=feet();
  lead=Math.max(lead,next[0].y);
  trail=Math.max(trail,next[2].y);
  assert(Math.min(Math.abs(next[0].y),Math.abs(next[2].y))<.001,'both boots airborne');
  for(let j=0;j<4;j++){
    if(Math.abs(prior[j].y)<.001&&Math.abs(next[j].y)<.001)
      drift=Math.max(drift,prior[j].distanceTo(next[j]));
  }
}
console.log({drift,maxShift,shouldered,drop,lead,trail,peakSpeed});
assert.equal(who.walk,phase);
assert(drift<.001,'foot moved while planted');
assert(maxShift>.025&&maxShift<.05&&shouldered<maxShift*.4);
assert(peakSpeed<1.8);
assert(drop>.29&&drop<.34);
assert(lead>.045&&trail>.045);
// Reverse the crouch before it finishes at different render rates. Aim
// and both soles must stay stable between updates.
for(const hz of [30,60,120]){
  const fixed=feet();
  let prior=bones[0].position.y;
  for(let i=0;i<hz;i++){
    at.stance=i<hz*.16?STANCE.CROUCH:STANCE.STAND;
    update(true,1/hz);
    const height=bones[0].position.y;
    assert(Math.abs(height-prior)*hz<1.8,'vertical snap at '+hz+' Hz');
    for(const [j,point] of feet().entries())assert(point.distanceTo(fixed[j])<.001);
    prior=height;
  }
}
who.remove();
