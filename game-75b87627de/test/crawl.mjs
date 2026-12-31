// Measure the actual skinned rig, not just its clock. An interpolated
// opponent can be moving with zero velocity, or held with a stale velocity.
import assert from 'node:assert/strict';
import { THREE } from '../client/render/surface.js';
import { initPeople, makePerson } from '../client/render/people.js';
import { STANCE } from '../shared/sim/actor.js';

initPeople([0,1]);
const scene=new THREE.Scene();
const rig=makePerson(scene,[1,'player','pistol-mk3',null,null,null,null,2,[],3],{me:true});
const bones=rig.mesh.skeleton.bones;
const base={x:0,y:0,z:0,vx:0,vy:0,aim:0,stance:STANCE.PRONE,alive:true,perception:2};
function pose(values,dt) {
  rig.update({...base,...values},dt);
  rig.root.updateMatrixWorld(true);
}
function palm() {
  const [x,y,z]=rig.armBind[1][2];
  return new THREE.Vector3(x,y-1,z).applyMatrix4(bones[13].matrixWorld);
}
const knee=i=>bones[i].getWorldPosition(new THREE.Vector3()).y;
const close=(a,b,eps=1e-6)=>assert(Math.abs(a-b)<eps,JSON.stringify({a,b}));
for(const [rate,speed] of [[30,.11],[60,.33],[120,.6]]) {
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1],[.6,.8]]) {
    pose({},1);
    let anchor, highest=0, first=false, second=false;
    const dt=1/rate;
    for(let i=1;i<=Math.floor(1.42*rate/speed);i++){
      const metres=i*speed*dt;
      pose({x:metres*dx,y:metres*dy,...(rate===60?{fallen:true,vx:speed*dx,vy:speed*dy}:{vx:0,vy:0})},dt);
      const error=rig.crawl.phase-metres/.34;
      close(error,2*Math.round(error/2),1e-5);
      if(metres>.38 && metres<.54) {
        const hand=palm();
        anchor??=hand;
        assert(hand.distanceTo(anchor)<.002,'planted palm slipped');
        assert(hand.y<.06,'palm floats');
      }
      if(metres>.54&&metres<.68)highest=Math.max(highest,palm().y);
      if(metres>.34&&knee(5)<knee(8)-.05)first=true;
      if(metres>.34&&knee(8)<knee(5)-.05)second=true;
    }
    assert(first&&second&&highest>.14,'knees alternate and palm clears ground');
  }
}
pose({},1);
for(let i=1;i<=45;i++)pose({x:i*.005,vx:.3},1/60);
const held=rig.crawl.phase;
for(let i=0;i<60;i++)pose({x:.225,vx:.3},1/60);
close(held,rig.crawl.phase);
assert(rig.crawl.amount<.001 && palm().y>.2,'release the arm when held');
pose({x:7},1/60);close(rig.crawl.phase,0);
pose({x:7.01},1/60);assert(rig.crawl.phase>0);
pose({x:7.02,z:1},1/60);close(rig.crawl.phase,0);
for(const state of [{stance:STANCE.STAND},{alive:false},{perception:1}]) {
  pose({},1);pose({x:.01},1/60);pose({x:.02,...state},1/60);
  assert(!rig.crawl.ready && !rig.crawl.amount);
}

// Inspect the skinned soles through a full push. At least one boot
// supports the weight, the recovering knee folds outside the ankle.
const mesh=rig.mesh, {position,skinIndex}=mesh.geometry.attributes;
const soles=[6,9].map(id=>{
  const indices=[];
  for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===id)indices.push(i);
  return indices;
});
const pt=new THREE.Vector3();
pose({},1);
for(let i=1;i<=68;i++){
  pose({x:i*.01,vx:.3},1/30);
  const ground=soles.map(indices=>indices.reduce((min,index)=>{
    pt.fromBufferAttribute(position,index);
    return Math.min(min,mesh.applyBoneTransform(index,pt).applyMatrix4(mesh.matrixWorld).y);
  },Infinity));
  assert(Math.min(...ground)>-.018 && Math.min(...ground)<.025 && Math.max(...ground)<.095,'boot height');
  if(i===17 || i===51){
    const kneeId=i===17?5:8;
    const outward=id=>Math.abs(bones[id].getWorldPosition(pt).z);
    assert(outward(kneeId)>outward(kneeId+1)+.10,'knee folds outside the boot');
  }
}
pose({stance:STANCE.STAND},1);
assert.equal(bones[5].rotation.x,0);
assert.equal(bones[8].rotation.x,0);
console.log('Crawl distance, knee fold, sole height, planted hand, held snapshots and resets passed.');
