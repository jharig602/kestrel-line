import assert from 'node:assert/strict';
import {frontierProfiles,magazineHost} from '../client/render/frontierKit.js';
import {fieldModel,magazineModel} from '../client/ui/fieldModels.js';
import {raster} from '../client/ui/armory.js';
import {ITEMS} from '../shared/items/registry.js';
const guns=Object.keys(frontierProfiles);
assert.equal(guns.length,11);
const images=new Set();
function inspect(faces){
 assert(faces.length>20);
 for(const {pts,color} of faces){
   assert(pts.length>=3&&pts.flat().every(Number.isFinite)&&Number.isInteger(color));
   const [a,b,c]=pts,u=b.map((p,j)=>p-a[j]),v=c.map((p,j)=>p-a[j]);
   const n=u.map((q,j)=>q*v[(j+1)%3]-v[j]*u[(j+1)%3]);
   assert(Math.hypot(...n)>1e-6);
 }
}
function portrait(faces,w,h){
 const pixels=raster(faces,w,h,.27,.21,true);
 assert(pixels.filter((p,i)=>i%4===3&&p).length>w*h*.04);
 const key=Buffer.from(pixels).toString('base64');
 assert(!images.has(key));images.add(key);
}
for(const id of guns){
 const empty=fieldModel({id,magazine:null});
 inspect(empty);assert(!empty.some(f=>f.mag));
 portrait(fieldModel({id},false,false,true),190,92);
 const gun=ITEMS[id];
 for(const p of ['mag','long','reserve']){
   const mag=gun?.[{mag:'magId',long:'extendedId',reserve:'reserveId'}[p]]||p+'-'+id;
   const def=ITEMS[mag]||{id:mag,gunId:id};
   if(!ITEMS[mag])assert.equal(magazineHost(mag),id);
   const separate=magazineModel(def);
   inspect(separate);assert(separate.every(f=>f.mag));
   portrait(separate,72,72);
   const installed=fieldModel({id,magazine:def},false,true,true);
   assert.deepEqual(installed.filter(f=>f.mag),separate);
   assert.deepEqual(fieldModel({id,magazine:def}).filter(f=>!f.mag),empty);
 }
 const optic=fieldModel({id,mods:{optic:{id:'mod-reflex'}}});
 inspect(optic);
 console.log(id,empty.length,'body faces');
}
assert.equal(images.size,44);
console.log('Eleven weapon profiles, 33 magazine variants, separate reload faces and unique portraits passed');
