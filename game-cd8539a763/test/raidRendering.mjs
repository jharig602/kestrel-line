import assert from 'node:assert/strict';
import { Builder, THREE, sectorMeshes } from '../client/render/surface.js';
import { dropSpan,hardware } from '../client/render/drops.js';
import { gearModels } from '../client/render/gear14.js';
import { container } from '../client/render/containers.js';
import { ITEMS } from '../shared/items/registry.js';
import { supply } from '../client/render/supplies.js';

const b=new Builder(), kinds=['safe','medbox','cabinet','ammobox','toolbox','locker','crate'];
for(let i=0;i<130;i++)container(b,{x:i*1.4,y:i%3,kind:kinds[i%7]},.3*i);
const sectors=sectorMeshes(b);
assert(sectors.length>2);
const p=new THREE.Vector3();
let indices=0;
for(const g of sectors) {
  assert.equal(g.attributes.position,sectors[0].attributes.position);
  for(const v of g.index.array){
    p.fromBufferAttribute(g.attributes.position,v);
    assert(g.boundingBox.containsPoint(p));
    assert(g.boundingSphere.distanceToPoint(p)<.0001);
  }
  indices+=g.index.count;
}
assert.equal(indices,b.i.length);
for(const g of sectors)g.dispose();
const g=new Proxy({createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]||(()=>{})});
for(const d of Object.values(ITEMS)){
  assert.equal(supply(g,d,128,128),d.id==='l-clean' || ['ammo','magazine'].includes(d.type),d.id);
  if(!['weapon','mod','drone'].includes(d.type))continue;
  const mesh=hardware(d);
  mesh.computeBoundingBox();
  const size=mesh.boundingBox.getSize(new THREE.Vector3());
  if(d.type==='mod'){
    const span=Math.max(size.x,size.z);
    assert(span>=.13999 && span<dropSpan(Math.max(d.w,d.h)) && size.y<=.16001,d.id);
  }else assert(Math.abs(Math.max(size.x,size.z)-(gearModels[d.id]?.[0]??dropSpan(Math.max(d.w,d.h))))<.001,d.id);
  assert(mesh.boundingBox.min.y>=0,d.id);
  mesh.dispose();
}
console.log('All supply painters, ground hardware bounds, container geometry and sector indices passed.');
