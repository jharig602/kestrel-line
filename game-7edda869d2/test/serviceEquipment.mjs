import {bastionItem} from '../client/render/bastionEquipment.js';
import {yardItem} from '../client/render/yardEquipment.js';
import {driftItem} from '../client/render/driftEquipment.js';
import {porcelainItem} from '../client/render/porcelainEquipment.js';
import {skyItem} from '../client/render/skyEquipment.js';
import {quiverItem} from '../client/render/quiverEquipment.js';
import {gantryItem} from '../client/render/gantryEquipment.js';
import {quarterItem} from '../client/render/quarterEquipment.js';
import {operatorLook} from '../client/operatorLook.js';
import assert from 'node:assert/strict';
import {Builder} from '../client/render/surface.js';
import {droppedItem,dropSpan,releaseDrops} from '../client/render/drops.js';
import {wearPatrol,fieldEquipment,patrolItem} from '../client/render/patrolKit.js';
import {serviceItem} from '../client/render/serviceEquipment.js';
import {lineItem} from '../client/render/lineEquipment.js';
import {kitLook} from '../client/render/studio.js';
import {shape,BONE_COUNT} from '../client/render/people.js';
import {newWardrobe} from '../shared/data/clothing.js';
import {ITEMS} from '../shared/items/registry.js';

const service={'rig-linesman':['body',.77], 'bag-sling':['backpack',.673], 'helm-breaker':['helmet',.57]};
assert.deepEqual(Object.keys(ITEMS).filter(serviceItem).sort(),Object.keys(service).sort());
for (const id in ITEMS)assert.equal(fieldEquipment(id),patrolItem(id)||serviceItem(id)||lineItem(id)||quarterItem(id)||gantryItem(id)||quiverItem(id)||skyItem(id)||porcelainItem(id)||driftItem(id)||yardItem(id)||bastionItem(id),id);
function bind(id,armoured){
  const mesh=new Builder(),bone=id==='helm-breaker'?2:1;
  let count=0;
  mesh.hang=([k])=>{assert.equal(k,bone);count++;};
  wearPatrol(mesh,id,bone,armoured);
  assert.equal(mesh.p.length,3*count);
  assert.equal(mesh.uv.length,2*count);
  assert.equal(mesh.c.length,3*count);
  assert.ok(mesh.i.every(i=>i<count));
  assert.ok(mesh.p.every(Number.isFinite));
  for(let k=0;k<mesh.n.length;k+=3)assert.ok(Math.abs(Math.hypot(mesh.n[k],mesh.n[k+1],mesh.n[k+2])-1)<1e-5);
  assert.equal(mesh.uv.some((x,k)=>k%2===0&&x===3),id==='helm-breaker');
  return mesh;
}
const equipped={};
for(const [id,[slot,limit]] of Object.entries(service)){
  const item=ITEMS[id],drop=droppedItem(item,0,.9),copy=droppedItem(item,0,-.4);
  assert.equal(drop.geometry,copy.geometry);
  assert.ok(drop.castShadow&&drop.receiveShadow);
  assert.equal(drop.material.map,null);
  const g=drop.geometry,{normal:n,uv}=g.attributes;
  g.computeBoundingBox();
  const {min,max}=g.boundingBox,span=Math.max(max.x-min.x,max.z-min.z);
  assert.ok(span>.45&&span<=limit+.001&&span<=dropSpan(Math.max(item.w,item.h)));
  assert.ok(Math.abs(min.y-.015)<1e-6&&max.y<=.376);
  for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite));
  assert.ok(g.index.array.every(i=>i<n.count));
  const kinds=new Set();
  for(let i=0;i<n.count;i++){
    kinds.add(uv.getX(i));
    assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<1e-5);
  }
  assert.ok(kinds.size>=3);
  const worn=bind(id,true);
  if(slot==='backpack'){
    const loose=bind(id,false);
    const back=m=>Math.min(...m.p.filter((_,j)=>j%3===0));
    assert.ok(back(worn)<back(loose)-.04,'armored pack must clear back plate');
  }
  if(slot==='body')assert.ok(Math.min(...worn.p.filter((_,j)=>j%3===1))<.9,'stomach protection');
  equipped[slot]={id};
  console.log(id,n.count,g.index.count/3,'ground',worn.p.length/3,worn.i.length/3,'worn');
  drop.material.dispose();copy.material.dispose();
}
releaseDrops();
// The Post Sling replaces the generic chest strap on unarmoured locals.
// Unarmoured scavengers retain the harness. Contractors use their own clothing.
const hasHarness=(equip,role='scav')=>{
  const look=operatorLook(1,role,{wardrobe:newWardrobe()},equip,null);
  const p=shape(look,true).arrays.position;
  for(let i=0;i<p.length;i+=3)
    if(Math.hypot(p[i]+.028,p[i+1]-1.421,p[i+2]+.142)<.0001)return true;
  return false;
};
// Since the faction art, the player's own Weasel has the same body as the others, without the strap.
assert.equal(hasHarness({}),false);
assert.equal(hasHarness({},'pmc'),false);
assert.equal(hasHarness({backpack:equipped.backpack}),false);
for(const [id,me] of [['carbine-line',true],['smg-cutter',true],['smg-rattle',true],['carbine-line',false]]){
  const primary={id},wardrobe=newWardrobe();
  const dressed=kitLook({inv:{equip:{primary,...equipped}},wardrobe});
  const basic=kitLook({inv:{equip:{primary}},wardrobe});
  if(!me)dressed[1]=basic[1]='guard';
  const result=shape(dressed,me),raw=shape(basic,me);
  assert.equal(result.tip,raw.tip);
  const a=result.arrays;
  assert.ok(a.skinIndex.every(i=>i<BONE_COUNT));
  for(const attr of Object.values(a))assert.ok(attr.every(Number.isFinite));
  // Avoid changing glove, forearm, weapon or magazine placement.
  if(me){
    const held=m=>m.arrays.position.filter((x,j)=>{
      const k=m.arrays.skinIndex[Math.floor(j/3)*4];
      return k===3||k>=10;
    });
    assert.deepEqual(held(result),held(raw));
  }
}
console.log('Passed service equipment bounds, lighting, fitting, arm placement and wear.');
