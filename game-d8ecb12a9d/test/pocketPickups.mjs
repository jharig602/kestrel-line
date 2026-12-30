import assert from 'node:assert/strict';
import { ITEMS } from '../shared/items/registry.js';
import { Builder, THREE } from '../client/render/surface.js';
import { meshFaces } from '../client/render/weaponMesh.js';
import { pocketPickup } from '../client/render/pocketPickups.js';

const openings={'l-chain':[0,0],'l-whistle':[-41,-1],keyring:[0,-26]};
const sizes=new Set();
assert.equal(pocketPickup('cash'),null);
assert.equal(pocketPickup('unknown'),null);
for(const id of ['usd','eur','l-chain','l-whistle','l-icon','keyring']){
  assert.equal(ITEMS[id].id,id);
  const faces=pocketPickup(id);
  assert.deepEqual(pocketPickup(id),faces);
  assert(faces.every(f=>f.pts.length>=3&&Number.isInteger(f.color)&&f.color>=0&&f.color<=0xffffff));
  const b=new Builder();
  meshFaces(b,faces,(x,y,z)=>[x,z,-y],false,3,id,false);
  for(const data of [b.p,b.n,b.c,b.uv])assert(data.every(Number.isFinite),id);
  const bounds=new THREE.Box3().setFromArray(b.p),size=bounds.getSize(new THREE.Vector3());
  assert(bounds.getCenter(new THREE.Vector3()).length()<1e-5,id);
  assert(Math.abs(Math.max(size.x,size.z)-100)<1e-5 && size.y>10 && size.y<30,id);
  sizes.add(size.toArray().map(Math.round).join('x'));
  const [x,z]=openings[id]||[0,0];
  const probe=new THREE.Ray(new THREE.Vector3(x,100,z),new THREE.Vector3(0,-1,0));
  const hit=new THREE.Vector3(),n=new THREE.Vector3();
  const vertex=i=>new THREE.Vector3().fromArray(b.p,3*b.i[i]);
  let pierced=false;
  for(let i=0;i<b.i.length;i+=3){
    const a=vertex(i),u=vertex(i+1),v=vertex(i+2);
    if(probe.intersectTriangle(a,u,v,false,hit))pierced=true;
    n.fromArray(b.n,3*b.i[i]);
    assert(Math.abs(n.length()-1)<1e-6,id);
    const cross=u.sub(a).cross(v.sub(a));
    assert(cross.length()>.001&&cross.dot(n)>0,id+' fan area and winding');
  }
  assert.equal(pierced,!Object.hasOwn(openings,id),id+' aperture');
  assert(b.i.length/3<1300&&b.i.length/3>100,id);
  console.log(id,b.i.length/3,'triangles');
}
assert.equal(sizes.size,6);
