import {kit15Models} from '../client/render/kit15.js';
import {stores15Models} from '../client/render/stores15.js';
import {works15Models} from '../client/render/works15.js';
import {field15Models} from '../client/render/field15.js';
import {retailPickup} from '../client/render/retailPickups.js';
import assert from 'node:assert/strict';
import {ITEMS} from '../shared/items/registry.js';
import {raster} from '../client/ui/armory.js';
import {hardware,droppedItem,releaseDrops} from '../client/render/drops.js';
import {THREE} from '../client/render/surface.js';

// Compare silhouettes across work groups too. Colliding ids would otherwise
// silently replace an earlier model in the floor renderer.
const batches=[kit15Models,stores15Models,works15Models,field15Models];
for(const group of batches)assert.equal(Object.keys(group).length,24);
const catalog=Object.assign({},...batches);
const model=id=>retailPickup(catalog,id);
const spans=Object.fromEntries(Object.entries(catalog).map(([id,[span]])=>[id,span]));
assert.equal(Object.keys(spans).length,96);
for(const id of ['constructor','l-watch','med-tin','12g-fire','762-trace',''])assert.equal(model(id),null);
const profiles=new Set(),tiny=new Map();
for(const [id,expected] of Object.entries(spans)){
  const d=ITEMS[id];assert.equal(d.id,id);
  const faces=model(id);
  assert.deepEqual(model(id),faces);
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
  assert(Math.abs(geo.boundingBox.min.y-.015)<1e-5 && size.y>.03 && size.y<.34,id);
  // Require support under both axes near floor height. A presentation
  // tilt meant for a portrait can make a loose item balance on one edge.
  for(const axis of [0,2]){
    const contact=[];
    for(let i=0;i<position.count;i++)if(position.getY(i)<.030){
      contact.push(position.getComponent(i,axis));
    }
    assert(Math.min(...contact)<=.02&&Math.max(...contact)>=-.02,id+' tilted clear of the floor');
  }
  profiles.add([size.x,size.y,size.z].map(v=>v.toFixed(3)).join(','));
  const read=i=>new THREE.Vector3().fromBufferAttribute(position,geo.index.getX(i));
  for(let i=0;i<geo.index.count;i+=3){
    const a=read(i),p=read(i+1),q=read(i+2);
    const n=new THREE.Vector3().fromBufferAttribute(normal,geo.index.getX(i));
    const cross=p.sub(a).cross(q.sub(a));
    assert(Math.abs(n.length()-1)<1e-5 && cross.dot(n)>1e-10,id+' triangle '+i/3);
  }
  // Real floor routing should reuse a single mesh and never request
  // the legacy alpha-cutout texture on a second drop of the same item.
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
assert.equal(profiles.size,96);
assert.equal(tiny.size,96);
