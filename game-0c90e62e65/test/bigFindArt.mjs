import assert from 'node:assert/strict';
import {bigFindIds,bigFindModel} from '../client/render/bigFindModels.js';
import {supplyModel,supplyView} from '../client/render/supplyModels.js';
import {ITEMS} from '../shared/items/registry.js';
import {BIG_FINDS} from '../shared/items/bigFinds.js';
import {raster} from '../client/ui/armory.js';
import {hardware,droppedItem,releaseDrops} from '../client/render/drops.js';
import {THREE} from '../client/render/surface.js';

assert.deepEqual(bigFindIds,BIG_FINDS.map(r=>r[0]));
for(const id of ['safe-arms-0','safe-armour-6','constructor','safe-unknown-1',''])assert.equal(bigFindModel(id),null);
const safes=Object.keys(ITEMS).filter(id=>id.startsWith('safe-'));
assert.equal(safes.length,10);
const small=new Map(),sizes={};
for(const id of [...bigFindIds,...safes]){
 const d=ITEMS[id],faces=bigFindModel(id);
 assert(faces.length>54&&faces.length<1700,id);
 assert.equal(faces,bigFindModel(id));
 assert.equal(faces,supplyModel(id));
 const points=faces.flatMap(f=>f.pts);
 assert(points.every(p=>p.length===3&&p.every(Number.isFinite)),id);
 for(const f of faces){
   assert(Number.isInteger(f.color)&&f.color>=0&&f.color<=0xffffff,id);
   assert(f.pts.length>=3,id);
   const p=f.pts.map(q=>new THREE.Vector3(...q));
   const n=p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();
   for(let i=2;i<p.length;i++){
     const normal=p[i-1].clone().sub(p[0]).cross(p[i].clone().sub(p[0]));
     assert(normal.dot(n)>1e-6,id+' face '+faces.indexOf(f));
   }
 }
 const pix=raster(faces,48,48,...supplyView(d),true);
 const area=pix.filter((c,i)=>i%4===3&&c).length;
 assert(area>198,id+' icon too narrow');
 for(const [other,tile] of small){
   let delta=0;
   for(let j=0;j<tile.length;j+=4){
     if(Math.max(...[0,1,2,3].map(c=>Math.abs(tile[j+c]-pix[j+c])))>45)delta++;
   }
   assert(delta>56,id+' vs '+other);
 }
 small.set(id,pix);
 if(d.big){
   const mesh=droppedItem(d,null,.3),geo=hardware(d);
   assert(mesh.castShadow&&mesh.receiveShadow,id);
   assert.equal(mesh.material.map,null);
   const p=geo.attributes.position;
   assert.deepEqual(mesh.geometry.attributes.position.array,p.array);
   for(const {array} of Object.values(geo.attributes))assert(array.every(Number.isFinite),id);
   assert(geo.index.array.every(i=>i<p.count),id);
   geo.computeBoundingBox();
   assert(Math.abs(geo.boundingBox.min.y-.015)<1e-5,id);
   assert(geo.boundingBox.max.y<=.316,id);
   geo.dispose();mesh.material.dispose();
 }else{
   assert(d.built,id);
   const family=id.split('-')[1],level=Number(id.slice(-1));
   const size=new THREE.Box3().setFromPoints(points.map(p=>new THREE.Vector3(...p))).getSize(new THREE.Vector3());
   const old=sizes[family];
   if(old)assert(size.x>old.x&&size.y>old.y&&size.z>old.z,id);
   if(level===5)assert(faces.filter(f=>f.color===0xe8b84e).length>8,id);
   sizes[family]=size;
 }
 console.log(id,faces.length,area);
}
releaseDrops();
assert.equal(small.size,24);
