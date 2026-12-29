import assert from 'node:assert/strict';
import { itemsWhere, makeItem, fitsPart } from '../shared/items/registry.js';
import { fieldModel, partModel } from '../client/ui/fieldModels.js';
import { raster } from '../client/ui/armory.js';

const guns=itemsWhere(d=>d.type==='weapon'),parts=itemsWhere(d=>d.type==='mod');
function inspect(mesh,id){
  assert(mesh.length && mesh.every(face=>face.pts.flat().every(Number.isFinite)),id);
  const a=raster(mesh,210,94,-.37,.32,true);
  assert(a.some(x=>x>0),id);
  assert.notDeepEqual(a,raster(mesh,210,94,2.77,.32,true),id);
}
for(const {id} of guns){
  const gun=makeItem(id);
  for(const part of parts) if(fitsPart(gun,part) && !gun.mods[part.slot])gun.mods[part.slot]=makeItem(part.id);
  const real=structuredClone(gun);
  inspect(fieldModel(gun,false,false,true),id);
  assert.deepEqual(gun,real,id);
}
for(const {id} of parts)inspect(partModel(id,true),id);
console.log('Bench front and reverse views passed for',guns.length,'weapons and',parts.length,'attachments.');
