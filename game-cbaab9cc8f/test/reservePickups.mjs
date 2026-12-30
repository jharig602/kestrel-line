import assert from 'node:assert/strict';
import {ITEMS} from '../shared/items/registry.js';
import {reservePickup} from '../client/render/reservePickups.js';
import {provisionPickup} from '../client/render/provisionPickups.js';
import {recordPickup} from '../client/render/recordPickups.js';
import {raster} from '../client/ui/armory.js';
import {hardware,droppedItem,releaseDrops} from '../client/render/drops.js';
import {THREE} from '../client/render/surface.js';

const spans={'doc-roll':.37,'doc-photo':.34,'doc-tape':.32,
  'doc-manifest':.38,'doc-order':.36,'45-ball':.31,
  'l-crypto':.34,'l-brandy':.38,'l-coffee':.35,'l-spool':.39,
  '556-ball':.34,'l-feast':.43,'l-chowder':.31,'l-jerky':.34,
  'l-trailmix':.32,'l-juice':.37,'l-broth':.31,'l-oats':.32,
  'l-peaches':.33,'l-pinetea':.33,'l-crystal':.29,'doc-ledger':.37,
  'l-doge':.26,'545-hp':.33,'l-torch':.41,'l-flare':.37,
  '9mm-steel':.31,'l-goldbar':.34,'545-ap':.33,'762-ap':.36};
for(const id of ['constructor','l-watch','med-tin','12g-fire','762-trace','']){
  assert.equal(reservePickup(id),null);assert.equal(provisionPickup(id),null);assert.equal(recordPickup(id),null);
}
const profiles=new Set(),tiny=new Map();
for(const [id,expected] of Object.entries(spans)){
  const d=ITEMS[id];assert.equal(d.id,id);
  const faces=reservePickup(id)||provisionPickup(id)||recordPickup(id);
  assert.deepEqual(reservePickup(id)||provisionPickup(id)||recordPickup(id),faces);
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
  assert(count>=100&&count<=1300,id);
  for(const {array} of Object.values(geo.attributes))assert(array.every(Number.isFinite));
  geo.computeBoundingBox();
  const size=geo.boundingBox.getSize(new THREE.Vector3());
  assert(Math.abs(Math.max(size.x,size.z)-expected)<1e-5,id);
  assert(Math.abs(geo.boundingBox.min.y-.015)<1e-5 && size.y>(id==='doc-photo'?.018:.035) && size.y<.34,id);
  profiles.add([size.x,size.y,size.z].map(v=>v.toFixed(3)).join(','));
  const read=i=>new THREE.Vector3().fromBufferAttribute(position,geo.index.getX(i));
  for(let i=0;i<geo.index.count;i+=3){
    const a=read(i),p=read(i+1),q=read(i+2);
    const n=new THREE.Vector3().fromBufferAttribute(normal,geo.index.getX(i));
    const cross=p.sub(a).cross(q.sub(a));
    assert(Math.abs(n.length()-1)<1e-5 && cross.dot(n)>1e-10,id+' triangle '+i/3);
  }
  // Real floor routing should reuse a single mesh and never request
  // the legacy alpha-cutout texture, even for the gold and money types.
  const a=droppedItem(d,null,.3),b=droppedItem(d,null,-.56);
  assert(a.castShadow&&a.receiveShadow&&a.userData.sharedDrop);
  assert.equal(a.geometry,b.geometry);
  assert.equal(a.material.map,null);
  assert.deepEqual(a.geometry.attributes.position.array,position.array);
  a.material.dispose();b.material.dispose();geo.dispose();

  // A single stray highlight does not count as a second design.
  const tile=raster(faces,18,18,0,-.49,true);
  assert(tile.filter((n,i)=>i%4===3&&n).length>45,id);
  for(const [other,old] of tiny){
    let pixels=0;
    for(let i=0;i<tile.length;i+=4){
      if(Math.max(...[0,1,2,3].map(c=>Math.abs(tile[i+c]-old[i+c])))>50)pixels++;
    }
    assert(pixels>=12,id+' too close to '+other+' at 18px');
  }
  tiny.set(id,tile);
  console.log(id,count,'triangles');
}
releaseDrops();
// Only the two 5.45 loads share an outer envelope.
assert.equal(profiles.size,29);
assert.equal(tiny.size,30);
