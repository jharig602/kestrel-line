import assert from 'node:assert/strict';
import {patrolItem,wearPatrol,fieldEquipment} from '../client/render/patrolKit.js';
import {equipmentIds} from '../client/render/equipment.js';
import {dropSpan,hardware,droppedItem,releaseDrops} from '../client/render/drops.js';
import {shape,BONE_COUNT} from '../client/render/people.js';
import {kitLook} from '../client/render/studio.js';
import {newWardrobe} from '../shared/data/clothing.js';
import {ITEMS} from '../shared/items/registry.js';
import {Builder,THREE} from '../client/render/surface.js';

const gear={helmet:'helm-signals',backpack:'bag-day',body:'rig-scout'};
const pieces=Object.values(gear);
assert.deepEqual(Object.keys(ITEMS).filter(patrolItem).sort(),pieces.slice().sort());
const worn=new Map();
function shaderText(material) {
  const shader={...THREE.ShaderLib.standard,uniforms:{}};
  material.onBeforeCompile(shader);
  return shader;
}
// The Rivet Pot is now fitted equipment. Use a non-apparel control.
const control=droppedItem(ITEMS['carbine-line'],0,0).material;
assert.ok(!shaderText(control).fragmentShader.includes('vPatrol'));
const key=control.customProgramCacheKey();
control.dispose();
// The older panel equipment must retain its shader until individually
// rebuilt. Check both paths while the remaining list shrinks.
for(const id of equipmentIds){
  const material=droppedItem(ITEMS[id],0,0).material;
  assert.equal(shaderText(material).fragmentShader.includes('vPatrol'),fieldEquipment(id),id);
  material.dispose();
}
for (const id of pieces) {
  const item=ITEMS[id],geo=hardware(item);
  geo.computeBoundingBox();
  const {min,max}=geo.boundingBox,{position,normal,uv,color}=geo.attributes;
  assert.ok(Math.abs(min.y-.015)<1e-6 && max.y<=.376);
  const span=Math.max(max.x-min.x,max.z-min.z);
  assert.ok(span>.45 && span<=dropSpan(Math.max(item.w,item.h)));
  assert.equal(position.count,color.count);
  assert.equal(position.count,uv.count);
  assert.ok(geo.index.array.every(i=>i<position.count));
  assert.ok(geo.index.count>0 && geo.index.count%3===0);
  const finishes=new Set();
  for (let j=0;j<position.count;j++){
    finishes.add(uv.getX(j));
    assert.ok(Math.abs(Math.hypot(normal.getX(j),normal.getY(j),normal.getZ(j))-1)<1e-5);
  }
  assert.ok(finishes.size>=3);
  for(const attr of Object.values(geo.attributes))assert.ok(attr.array.every(Number.isFinite));
  const first=droppedItem(item,0,.4),next=droppedItem(item,0,.8);
  assert.ok(first.castShadow && first.receiveShadow);
  assert.equal(first.geometry,next.geometry);
  assert.equal(first.material.map,null);
  const shader=shaderText(first.material);
  assert.notEqual(first.material.customProgramCacheKey(),key);
  assert.equal(first.material.customProgramCacheKey(),next.material.customProgramCacheKey());
  assert.ok(shader.vertexShader.includes('vPatrol=position'));
  assert.ok(shader.fragmentShader.includes('vec3 q=vPatrol'));
  assert.ok(uv.array.some((v,j)=>j%2===1 && v>.8),'exposed binding');
  assert.ok(uv.array.some((v,j)=>j%2===1 && v<.2),'protected panel');
  assert.equal(first.geometry.attributes.position.count,position.count);
  first.material.dispose();next.material.dispose();geo.dispose();

  const b=new Builder(),bone=id===gear.helmet?2:1;
  let vertices=0;
  b.hang=([a])=>{assert.equal(a,bone);vertices++;};
  wearPatrol(b,id,bone,true);
  assert.equal(vertices,b.p.length/3);
  assert.ok(b.i.every(i=>i<vertices));
  assert.ok(b.p.every(Number.isFinite));
  assert.ok(b.n.every(Number.isFinite));
  worn.set(id,{bone,vertices});
  console.log(id,position.count,geo.index.count/3,'floor vertices and triangles,',vertices,b.i.length/3,'worn');
}
releaseDrops();
for(const me of [true,false]){
  const equip=Object.fromEntries(Object.entries(gear).map(([k,id])=>[k,{id}]));
  const look=kitLook({inv:{equip:{...equip,primary:{id:'carbine-line'}}},wardrobe:newWardrobe()});
  if(!me)look[1]='guard';
  const {arrays:a}=shape(look,me);
  for(const attr of Object.values(a))assert.ok(attr.every(Number.isFinite));
  assert.ok(a.index.every(i=>i<a.position.length/3));
  assert.ok(a.skinIndex.every(i=>i<BONE_COUNT));
  for(const bone of [1,2]){
    const expected=Array.from(worn.values()).filter(g=>g.bone===bone).reduce((n,g)=>n+g.vertices,0);
    assert.ok(a.skinIndex.filter((v,j)=>j%4===0 && v===bone).length>=expected);
  }
}
console.log('Patrol kit passed. Three distinct physical pickups and two complete worn loadouts.');
