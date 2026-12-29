// Exercise the skinned local character including combinations with older
// wardrobe items, replacement footwear and different forearm targets.
import assert from 'node:assert/strict';
import {shape, makePerson, BONE_COUNT} from '../client/render/people.js';
import {kitLook} from '../client/render/studio.js';
import {THREE as T} from '../client/render/surface.js';
import {newWardrobe} from '../shared/data/clothing.js';
import {STANCE} from '../shared/sim/actor.js';

function check(on={},items={primary:'carbine-line'},dye={}) {
  const wardrobe=newWardrobe();
  Object.assign(wardrobe.on,on);
  Object.assign(wardrobe.dye,dye);
  const equip=Object.fromEntries(Object.entries(items).map(([k,id])=>[k,{id}]));
  const look=kitLook({inv:{equip},wardrobe});
  const {arrays:a,tip}=shape(look,true);
  const count=a.position.length/3;
  for(const [name,n] of Object.entries({position:3,normal:3,color:3,uv:2,skinWeight:4,skinIndex:4})){
    assert.equal(a[name].length,n*count);
    assert.ok(a[name].every(Number.isFinite),name);
  }
  assert.ok(a.index.length%3===0 && a.index.every(i=>i<count));
  assert.ok(a.skinIndex.every(i=>i<BONE_COUNT));
  const joints=new Set();
  for(let i=0;i<count;i++){
    const j=i*4,k=i*3,w=a.skinWeight,n=a.normal;
    assert.ok(Math.abs(w[j]+w[j+1]+w[j+2]+w[j+3]-1)<1e-5);
    assert.ok(Math.abs(Math.hypot(n[k],n[k+1],n[k+2])-1)<1e-5);
    if(w[j]>0)joints.add(a.skinIndex[j]);
  }
  for(const id of [0,1,2,4,5,6,7,8,9,10,11,12,13])assert.ok(joints.has(id),'missing bone '+id);
  return {look,a,tip};
}
const issue=check();
const dyed=check({},undefined,{legs:'dye-snow',coat:'dye-sand'});
assert.deepEqual(dyed.a.position,issue.a.position);
assert.notDeepEqual(dyed.a.color,issue.a.color);
for(const on of [{coat:'coat-parka'},{legs:'legs-cargo'},{feet:'feet-mountain'},{feet:'feet-felt',legs:'legs-freight'}]){
  const variant=check(on);
  assert.equal(variant.tip,issue.tip);
  assert.notDeepEqual(variant.a.position,issue.a.position);
}
check({},{});
check({},{sidearm:'pistol-zarya',feet:'wear-canvas-walkers',hands:'wear-cable-mitts'});
check({},{primary:'rifle-kestrel',helmet:'helm-signals',body:'rig-scout',backpack:'bag-day'});

const scene=new T.Scene(),studio=new T.MeshStandardMaterial();
const person=makePerson(scene,issue.look,{me:true,studio});
assert.ok(person.mesh.isSkinnedMesh && person.mesh.castShadow && person.mesh.receiveShadow);
assert.equal(person.root.children.filter(c=>c.isSkinnedMesh).length,1);
const vertex=new T.Vector3();
for(const [stance,vx] of [[STANCE.STAND,0],[STANCE.STAND,4],[STANCE.CROUCH,1],[STANCE.PRONE,0]]){
  for(let i=0;i<9;i++)person.update({x:0,y:0,z:0,vx,vy:0,aim:.9,stance,alive:true},.05);
  scene.updateMatrixWorld(true);
  for(let j=0;j<person.mesh.geometry.attributes.position.count;j++){
    person.mesh.getVertexPosition(j,vertex);
    assert.ok(Number.isFinite(vertex.lengthSq()) && vertex.lengthSq()<12,'vertex outside actor');
  }
}
person.remove();
studio.dispose();
console.log('Passed issue clothing, dye, separate replacements, gear and four skinned poses',
  issue.a.position.length/3,'vertices',issue.a.index.length/3,'triangles');
