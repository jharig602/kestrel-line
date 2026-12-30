import assert from 'node:assert/strict';
import {ITEMS} from '../shared/items/registry.js';
import {compatibleWear} from '../shared/items/inventory.js';
import {STANCE} from '../shared/sim/actor.js';
import {THREE} from '../client/render/surface.js';
import {makePerson,initPeople,BONE_COUNT,forgetPeople} from '../client/render/people.js';

const sets=['wear-lampwick-mono','wear-snowblind-twin','wear-starling-array'];
const helmets=Object.values(ITEMS).filter(d=>d.type==='helmet'&&compatibleWear({helmet:d},'eyes',ITEMS[sets[0]])).map(d=>d.id);
assert(helmets.includes('helm-breaker')&&helmets.includes('helm-brakeman'));
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(32,844/390,5,120);
initPeople([0]);
function project(point,zoom){
  const d=36*zoom;
  camera.position.set(0,d*Math.sin(.953),d*Math.cos(.953));
  camera.lookAt(0,0,0);
  camera.updateMatrixWorld();
  const v=point.clone().project(camera);
  return new THREE.Vector2(v.x*422,v.y*195);
}
for(const [i,helmet] of [null,...helmets].entries()){
  const id=sets[i%sets.length];
  const look=[3,'player','carbine-line',helmet,null,null,null,1,[],14,null,null,[null,null,id,null,null]];
  const p=makePerson(scene,look,{me:true}),mesh=p.mesh;
  const {position,skinIndex,uv}=mesh.geometry.attributes;
  const head=mesh.skeleton.bones[2],joint=mesh.skeleton.bones[BONE_COUNT];
  assert.equal(joint.parent,head);
  let lens;
  for(let j=0;j<position.count;j++){
    if(skinIndex.getX(j)===BONE_COUNT&&uv.getX(j)===3)lens=j;
    // The static face strap and shell must both leave the pupils clear.
    if(skinIndex.getX(j)!==2)continue;
    const x=position.getX(j),y=position.getY(j),z=Math.abs(position.getZ(j));
    assert(!(x>.12&&Math.abs(y-1.574)<.01&&Math.abs(z-.035)<.017),helmet+' blocked eye');
  }
  assert(lens);
  const frame=(stance,nvg,dt=.12)=>{
    p.update({x:0,y:0,z:0,stance,vx:0,vy:0,aim:0,alive:true,nvg},dt);
    scene.updateMatrixWorld(true);
    mesh.skeleton.update();
    assert(mesh.skeleton.boneMatrices.every(Number.isFinite));
    const point=mesh.applyBoneTransform(lens,new THREE.Vector3().fromBufferAttribute(position,lens));
    return mesh.localToWorld(point);
  };
  for(const pose of [STANCE.STAND,STANCE.CROUCH,STANCE.PRONE]){
    frame(pose,true,1.5);
    const down=frame(pose,true);
    assert.equal(joint.rotation.z,0);
    const radius=down.distanceTo(joint.getWorldPosition(new THREE.Vector3()));
    frame(pose,false);
    assert(Math.abs(joint.rotation.z-Math.PI/4)<1e-6);
    const up=frame(pose,undefined);
    assert.equal(joint.rotation.z,Math.PI/2);
    const travel=up.distanceTo(joint.getWorldPosition(new THREE.Vector3()));
    assert(Math.abs(radius-travel)<.003,'rigid flip');
    for(const zoom of [.72,1.2]){
      const delta=project(up,zoom).distanceTo(project(down,zoom));
      assert(delta>1,helmet+' '+pose+' '+zoom+' movement '+delta);
    }
    frame(pose,true,.06);
    frame(pose,false,.03);
    assert(joint.rotation.z<Math.PI/2&&joint.rotation.z>Math.PI/4,'continuous reversal');
  }
  p.remove();
}
forgetPeople();
console.log('Night-vision eye clearance and flip travel passed with bare head and '+helmets.length+' open helmets, three stances, both zoom limits.');
