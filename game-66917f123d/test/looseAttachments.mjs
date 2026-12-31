import assert from 'node:assert/strict';
import {ITEMS} from '../shared/items/registry.js';
import {THREE} from '../client/render/surface.js';
import {hardware,dropSpan,droppedItem,releaseDrops,narrowFloorSpans} from '../client/render/drops.js';
import {finishes,partModel} from '../client/ui/fieldModels.js';
import {meshFaces} from '../client/render/weaponMesh.js';

let count=0;
const ref=ITEMS['carbine-line'],unit=dropSpan(Math.max(ref.w,ref.h))/finishes[ref.id][0];
for(const item of Object.values(ITEMS)){
  if(item.type!=='mod')continue;
  const m={p:[],c:[],uv:[],n:[],i:[]};
  meshFaces(m,partModel(item.id,true),(x,y,z)=>[x,z,-y]);
  const dims=box=>box.getSize(new THREE.Vector3()).toArray().sort((a,b)=>a-b);
  const before=dims(new THREE.Box3().setFromArray(m.p));
  const geo=hardware(item);
  geo.computeBoundingBox();
  const after=dims(geo.boundingBox);
  assert(Math.abs(geo.boundingBox.min.y-.015)<1e-5,item.id);
  for(let i=0;i<3;i++){
    // Some narrow parts lie a little larger on the floor, in proportion all the same.
    assert(Math.abs(before[i]*Math.max(unit,.14/before[2],(narrowFloorSpans[item.id]??0)/before[2])-after[i])<1e-5,item.id+' distorted');
  }
  if(['mod-reflex','mod-can','mod-scope','mod-brake'].includes(item.id))console.log(item.id,after[2]);
  count++;geo.dispose();
}
assert(count>=96);
const item=ITEMS['mod-reflex'],a=droppedItem(item,null,0),b=droppedItem(item,null,.35);
assert(a.castShadow&&a.receiveShadow&&b.castShadow&&b.receiveShadow);
assert.equal(a.geometry,b.geometry);
assert.equal(b.rotation.y,.35);
a.material.dispose();b.material.dispose();releaseDrops();
console.log(count,'loose attachments match the reference drawing scale and visibility floor');
