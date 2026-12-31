import assert from 'node:assert/strict';
import {ITEMS} from '../shared/items/registry.js';
import {trailPickup} from '../client/render/trailPickups.js';
import {meshFaces} from '../client/render/weaponMesh.js';
import {Builder,THREE} from '../client/render/surface.js';

for(const id of ['unknown','l-clean','toString'])assert.equal(trailPickup(id),null);
for(const id of ['l-water','l-watch','l-rusks','l-soap','l-matches','l-mittens','wallet','cash']){
  assert.equal(ITEMS[id].id,id);
  const faces=trailPickup(id);
  assert.deepEqual(faces,trailPickup(id));
  assert.ok(new Set(faces.map(f=>f.color)).size>=5);
  const b=new Builder();
  meshFaces(b,faces,(x,y,z)=>[x,z,-y],false,3,id,false);
  const geo=b.build(),{position,normal}=geo.attributes;
  for(const a of Object.values(geo.attributes))assert.ok(a.array.every(Number.isFinite),id);
  assert.ok(geo.index.count/3<=1300,id+' budget');
  geo.computeBoundingBox();
  const size=geo.boundingBox.getSize(new THREE.Vector3());
  const center=geo.boundingBox.getCenter(new THREE.Vector3());
  assert.ok(Math.max(size.x,size.z)>=95&&Math.max(size.x,size.z)<=105,id+' planar span');
  assert.ok(Math.max(Math.abs(center.x),Math.abs(center.z))<3,id+' centering');
  assert.ok(size.y>8&&size.y<40,id+' thickness');
  for(let i=0;i<geo.index.count;i+=3){
    const [a,c,d]=[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(position,geo.index.getX(i+j)));
    const n=c.sub(a).cross(d.sub(a));
    assert.ok(n.length()>.0001,id+' collapsed face '+i/3);
    const normalAt=new THREE.Vector3().fromBufferAttribute(normal,geo.index.getX(i));
    assert.ok(Math.abs(normalAt.length()-1)<.00001,id+' invalid normal');
    // The shared rounded-box bevel uses one normal across its two mildly skew triangles.
    assert.ok(n.normalize().dot(normalAt)>.9,id+' winding '+i/3);
  }
  console.log(id,geo.index.count/3,'triangles');
}
