import assert from 'node:assert/strict';
import { ITEMS } from '../shared/items/registry.js';
import { Builder, THREE } from '../client/render/surface.js';
import { meshFaces } from '../client/render/weaponMesh.js';
import { yardPickup } from '../client/render/yardPickups.js';

const ids=['l-wrench','l-drill','l-repairkit','l-circuit','l-motor','g-smoke','g-frag','20g-buck','12g-slug'];
const dimensions=new Set();
assert.equal(yardPickup('12g-buck'),null);
assert.equal(yardPickup('unknown'),null);
for(const id of ids){
  assert.equal(ITEMS[id].id,id);
  const faces=yardPickup(id),b=new Builder();
  assert.deepEqual(yardPickup(id),faces);
  assert(faces.every(f=>Number.isInteger(f.color)&&f.color>=0&&f.color<=0xffffff));
  meshFaces(b,faces,(x,y,z)=>[x,z,-y],false,3,id,false);
  const triangles=b.i.length/3;
  assert(triangles>100&&triangles<1300,id);
  for(const data of [b.p,b.n,b.c,b.uv])assert(data.every(Number.isFinite));
  const bounds=new THREE.Box3().setFromArray(b.p), size=bounds.getSize(new THREE.Vector3());
  assert(bounds.getCenter(new THREE.Vector3()).length()<1e-5,id);
  assert(Math.abs(Math.max(size.x,size.z)-100)<1e-5 && size.y>10 && size.y<57,id);
  dimensions.add(size.toArray().map(Math.round).join('x'));
  const vertex=i=>new THREE.Vector3().fromArray(b.p,b.i[i]*3);
  const eye=new THREE.Ray(new THREE.Vector3(0,100,40),new THREE.Vector3(0,-1,0));
  for(let i=0;i<b.i.length;i+=3){
    const a=vertex(i),u=vertex(i+1),v=vertex(i+2);
    const n=new THREE.Vector3().fromArray(b.n,b.i[i]*3);
    assert(Math.abs(n.length()-1)<1e-6,id);
    if(id==='l-wrench')assert.equal(eye.intersectTriangle(a,u,v,false,new THREE.Vector3()),null);
    const normal=u.sub(a).cross(v.sub(a));
    assert(normal.length()>.001 && normal.dot(n)>0,id+' winding and area');
  }
  console.log(id,triangles,'triangles');
}
assert.equal(dimensions.size,ids.length);
