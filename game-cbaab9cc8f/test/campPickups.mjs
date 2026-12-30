import assert from 'node:assert/strict';
import {ITEMS} from '../shared/items/registry.js';
import {campPickup} from '../client/render/campPickups.js';
import {Builder,THREE} from '../client/render/surface.js';
import {meshFaces} from '../client/render/weaponMesh.js';

const names={'med-pills':'Painkillers','l-tin':'Tinned Stew','l-antibiotic':'Antibiotics',
  'l-powder':'Powder Tin','med-field':'Field Kit','l-flask':'Vacuum Flask',
  'l-cocoa':'Cocoa Ration','med-dressings':'Pressure Dressings','med-mend':'Bothy Kit','med-pouch':'Walker Pouch'};
for(const id of ['med-tin','l-brush','constructor','__proto__',''])assert.equal(campPickup(id),null);
const footprints=new Set();
for(const [id,name] of Object.entries(names)){
  assert.equal(ITEMS[id].name,name);
  const faces=campPickup(id);
  assert.deepEqual(faces,campPickup(id));
  for(const f of faces){
    assert(f.pts.length>=3 && f.pts.flat().every(Number.isFinite),id);
    assert(Number.isInteger(f.color)&&f.color>=0&&f.color<=0xffffff);
  }
  const builder=new Builder();
  meshFaces(builder,faces,(x,y,z)=>[x,z,-y],false,3,id,false);
  const geometry=builder.build();
  geometry.computeBoundingBox();
  const {position,normal}=geometry.attributes,indices=geometry.index.array;
  const size=geometry.boundingBox.getSize(new THREE.Vector3()),width=Math.max(size.x,size.z);
  assert(width>=96&&width<=104&&size.y>=12&&size.y<width*.76,id);
  assert(geometry.boundingBox.getCenter(new THREE.Vector3()).length()<5,id);
  footprints.add(size.toArray().join(','));
  assert(indices.length/3<1300,id);
  const at=i=>new THREE.Vector3().fromBufferAttribute(position,indices[i]);
  for(let i=0;i<indices.length;i+=3){
    const v=at(i),cross=at(i+1).sub(v).cross(at(i+2).sub(v));
    assert(cross.lengthSq()>1e-7,id+' degenerate '+i/3);
    cross.normalize();
    for(let j=0;j<3;j++){
      const n=new THREE.Vector3().fromBufferAttribute(normal,indices[i+j]);
      assert(Math.abs(n.length()-1)<1e-5,id+' non-unit normal');
      assert(cross.dot(n)>.9,id+' reversed normal '+i/3);
    }
  }
  console.log(name,indices.length/3,'triangles');
  geometry.dispose();
}
assert.equal(footprints.size,10);
