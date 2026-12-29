import assert from 'node:assert/strict';
import {ITEMS} from '../shared/items/registry.js';
import {THREE} from '../client/render/surface.js';
import {hardware,dropSpan,droppedItem,releaseDrops} from '../client/render/drops.js';
import {finishes,magazineModel} from '../client/ui/fieldModels.js';
import {meshFaces} from '../client/render/weaponMesh.js';

let count=0;
const sizes=new Map();
for(const d of Object.values(ITEMS)){
  if(d.type!=='magazine')continue;
  const model=hardware(d);
  assert.ok(model,d.id);
  model.computeBoundingBox();
  const size=model.boundingBox.getSize(new THREE.Vector3());
  const span=Math.max(size.x,size.z);
  assert.ok(span>=.15999&&span<=.32001,d.id);
  assert.ok(Math.abs(model.boundingBox.min.y-.015)<.00001);
  const gun=ITEMS[d.gunId];
  assert.ok(span<dropSpan(Math.max(gun.w,gun.h))*.45,d.id);
  // Constrain the scale in all three axes, preserving even the thickness.
  const m={p:[],c:[],uv:[],n:[],i:[]};
  meshFaces(m,magazineModel(d),(x,y,z)=>[x,z,-y]);
  const before=new THREE.Box3().setFromArray(m.p).getSize(new THREE.Vector3());
  const ratio=size.divide(before);
  assert.ok(Math.abs(ratio.y-ratio.x)<1e-6&&Math.abs(ratio.z-ratio.x)<1e-6,d.id);
  if(d.gunId==='carbine-line'){
    const expected=dropSpan(Math.max(gun.w,gun.h))/finishes[gun.id][0];
    assert.ok(Math.abs(ratio.x-expected)<.00002);
  }
  model.dispose();
  sizes.set(d.id,span);
  count++;
}
assert.ok(count>=135);
assert.ok(sizes.get('mag-carbine-line')<sizes.get('long-carbine-line'));
assert.ok(sizes.get('long-carbine-line')<sizes.get('reserve-carbine-line'));
const fixture=ITEMS['mag-carbine-line'];
const a=droppedItem(fixture,null,0),b=droppedItem(fixture,null,.35);
assert.ok(a.castShadow&&a.receiveShadow&&b.castShadow&&b.receiveShadow);
assert.equal(a.geometry,b.geometry);
assert.equal(b.rotation.y,.35);
a.material.dispose();b.material.dispose();releaseDrops();
console.log('Loose magazines',count,'Line lengths in metres',Array.from(sizes.entries()).filter(([id])=>id.endsWith('-carbine-line')));
