import assert from 'node:assert/strict';
import { ITEMS } from '../shared/items/registry.js';
import { Builder, THREE } from '../client/render/surface.js';
import { meshFaces } from '../client/render/weaponMesh.js';
import { toolPickup } from '../client/render/toolPickups.js';

assert.equal(toolPickup('l-motor'),null);
assert.equal(toolPickup('constructor'),null);

for(const id of ['l-tape','l-screws','l-hose','l-pliers']){
  assert.equal(ITEMS[id].id,id);
  const faces=toolPickup(id);
  assert(faces.every(f=>Number.isInteger(f.color)&&f.color>=0&&f.color<=0xffffff));
  assert.deepEqual(faces,toolPickup(id));
  const b=new Builder();
  meshFaces(b,faces,(x,y,z)=>[x,z,-y],false,3,id,false);
  for(const field of [b.p,b.n,b.c,b.uv])assert(field.every(Number.isFinite));
  const triangles=b.i.length/3;
  assert(triangles>100&&triangles<1300,id);
  const bounds=new THREE.Box3().setFromArray(b.p),size=bounds.getSize(new THREE.Vector3());
  assert(bounds.getCenter(new THREE.Vector3()).length()<1e-5);
  const span=Math.max(size.x,size.z);
  assert(span>=98&&span<=102&&size.y>10&&size.y<50,id);
  const vertex=index=>new THREE.Vector3().fromArray(b.p,b.i[index]*3);
  const normal=new THREE.Vector3(),cross=new THREE.Vector3(),hit=new THREE.Vector3();
  // Downward rays hit the bed of the open carton. The tape and fuel line
  // must leave a real aperture, including on either side of the centre.
  const probes=[-5,0,5].map(x=>new THREE.Ray(new THREE.Vector3(x,100,0),new THREE.Vector3(0,-1,0)));
  const hits=new Set();
  for(let i=0;i<b.i.length;i+=3){
    const a=vertex(i),u=vertex(i+1),v=vertex(i+2);
    normal.fromArray(b.n,b.i[i]*3);
    assert(Math.abs(normal.length()-1)<1e-6,id);
    for(const ray of probes)if(ray.intersectTriangle(a,u,v,true,hit))hits.add(ray);
    cross.crossVectors(u.sub(a),v.sub(a));
    assert(cross.length()>.001&&cross.dot(normal)>0,id+' wound nonzero triangle');
  }
  if(id==='l-tape'||id==='l-hose')assert.equal(hits.size,0,id);
  if(id==='l-screws')assert.equal(hits.size,probes.length);
  console.log(id,triangles,'triangles',size.toArray().map(Math.round));
}
