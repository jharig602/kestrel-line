import assert from 'node:assert/strict';
import {ITEMS} from '../shared/items/registry.js';
import {recoveredIds,recoveredModel} from '../client/ui/recoveredArt.js';
import {artwork} from '../client/ui/lootArt.js';
import {raster} from '../client/ui/armory.js';

const unique=new Set();
for(const id of recoveredIds){
  assert(ITEMS[id]&&artwork.has(id),id);
  const faces=recoveredModel(id);
  assert(faces?.length>40,id);
  for(const f of faces)assert(f.pts.flat().every(Number.isFinite),id);
  const rgba=raster(faces,42,42,.22,.27,true);
  assert(rgba.filter((v,i)=>i%4===3&&v).length>180,id);
  const image=Buffer.from(rgba).toString('base64');
  assert(!unique.has(image),id);
  unique.add(image);
}
assert.equal(unique.size,20);
assert.equal(recoveredModel('unknown'),null);
console.log('20 unique inventory miniatures passed at normal cell size.');
