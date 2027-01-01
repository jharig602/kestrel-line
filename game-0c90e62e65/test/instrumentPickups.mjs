import assert from 'node:assert/strict';
import {ITEMS} from '../shared/items/registry.js';
import {instrumentPickup} from '../client/render/instrumentPickups.js';
import {hardware} from '../client/render/drops.js';
import {THREE} from '../client/render/surface.js';

const spans={'l-radio':.43,'l-meter':.39,'l-valve':.27,'g-flash':.32,'57-ball':.33,'l-micro':.46};
for(const id of ['constructor','l-watch','med-tin',''])assert.equal(instrumentPickup(id),null);
const profiles=new Set();
for(const [id,expected] of Object.entries(spans)){
  const d=ITEMS[id];assert.equal(d.id,id);
  const faces=instrumentPickup(id);
  assert.deepEqual(instrumentPickup(id),faces);
  assert(faces.every(f=>f.pts.length>=3&&Number.isInteger(f.color)&&f.color>=0&&f.color<=0xffffff));
  const points=faces.flatMap(f=>f.pts);
  for(let i=0;i<3;i++){
    const values=points.map(p=>p[i]);
    assert(Math.abs(Math.min(...values)+Math.max(...values))<1e-5,id+' centred');
  }

  // Exercise the registered floor conversion, including the individual
  // size, base lift and the absence of a second bevel around ink strokes.
  const geo=hardware(d),{position,normal}=geo.attributes;
  const count=geo.index.count/3;
  assert.equal(count,faces.reduce((sum,f)=>sum+f.pts.length-2,0));
  assert(count>=100&&count<=(id.startsWith('g-')?2600:1300),id);
  for(const {array} of Object.values(geo.attributes))assert(array.every(Number.isFinite));
  geo.computeBoundingBox();
  const size=geo.boundingBox.getSize(new THREE.Vector3());
  assert(Math.abs(Math.max(size.x,size.z)-expected)<1e-5,id);
  assert(Math.abs(geo.boundingBox.min.y-.015)<1e-5 && size.y>.06 && size.y<.2,id);
  profiles.add([size.x,size.y,size.z].map(v=>v.toFixed(3)).join(','));
  const read=i=>new THREE.Vector3().fromBufferAttribute(position,geo.index.getX(i));
  for(let i=0;i<geo.index.count;i+=3){
    const a=read(i),p=read(i+1),q=read(i+2);
    const n=new THREE.Vector3().fromBufferAttribute(normal,geo.index.getX(i));
    const cross=p.sub(a).cross(q.sub(a));
    assert(Math.abs(n.length()-1)<1e-5 && cross.dot(n)>1e-10,id+' triangle '+i/3);
  }
  geo.dispose();
  console.log(id,count,'triangles');
}
assert.equal(profiles.size,6);
