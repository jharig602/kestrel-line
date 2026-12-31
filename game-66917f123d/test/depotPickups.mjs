import assert from 'node:assert/strict';
import { ITEMS } from '../shared/items/registry.js';
import { depotPickup } from '../client/render/depotPickups.js';
import { meshFaces } from '../client/render/weaponMesh.js';
import { Builder, THREE } from '../client/render/surface.js';

const ids=['545-standard','12g-buck','9mm-ball','762-standard','l-seal','l-fuse','l-battery','l-wires'];
const silhouettes=new Set();
assert.equal(depotPickup('unknown'),null);
for(const id of ids){
  assert.equal(ITEMS[id].id,id);
  const faces=depotPickup(id), b=new Builder();
  assert.deepEqual(depotPickup(id),faces);
  assert(faces.every(f=>f.pts.length>=3&&Number.isInteger(f.color)&&f.color>=0&&f.color<=0xffffff));
  if(id==='l-battery'){
    // Flat decals are single sided. A reversed fan still has consistent
    // normals but disappears under the pickup renderer’s back-face cull.
    const bolt=faces.filter(f=>f.color===0xe8ac48);
    assert.equal(bolt.length,2);
    for(const {pts} of bolt){
      const [a,u,v]=pts.map(p=>new THREE.Vector3(...p));
      assert(u.sub(a).cross(v.sub(a)).z>0,'lightning faces the viewer');
    }
    const bottom=c=>Math.min(...faces.filter(f=>f.color===c).flatMap(f=>f.pts.map(p=>p[1])));
    assert(bottom(0x364048)<bottom(0xe1ab37)-.5,'base covers the shell without z-fighting');
  }
  meshFaces(b,faces,(x,y,z)=>[x,z,-y],false,3,id,false);
  const triangles=b.i.length/3;
  assert(triangles>100&&triangles<1300,id);
  for(const data of [b.p,b.n,b.c,b.uv])assert(data.every(Number.isFinite),id);
  const point=i=>new THREE.Vector3().fromArray(b.p,3*b.i[i]);
  for(let i=0;i<b.i.length;i+=3){
    const n=new THREE.Vector3().fromArray(b.n,3*b.i[i]);
    assert(Math.abs(n.length()-1)<1e-6,id);
    const p=point(i),cross=point(i+1).sub(p).cross(point(i+2).sub(p));
    assert(cross.length()>.001,id+' zero area');
    assert(cross.dot(n)>0,id+' inconsistent winding');
  }
  const bounds=new THREE.Box3().setFromArray(b.p), size=bounds.getSize(new THREE.Vector3());
  assert(bounds.getCenter(new THREE.Vector3()).length()<1e-6,id);
  const span=Math.max(size.x,size.z);
  assert(span>=98&&span<=103&&size.y>=10&&size.y<=.55*span,id);
  silhouettes.add([size.x,size.z].join(','));
  console.log(id,triangles,'triangles');
}
assert.equal(silhouettes.size,ids.length);
