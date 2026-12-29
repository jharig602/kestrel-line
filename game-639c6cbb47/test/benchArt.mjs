import assert from 'node:assert/strict';
import { itemsWhere, makeItem, fitsPart } from '../shared/items/registry.js';
import { partModel, fieldModel } from '../client/ui/fieldModels.js';
import { raster } from '../client/ui/armory.js';
const models=new Set();
let count=0;
for (const part of itemsWhere(d=>d.type==='mod')) {
  const faces=partModel(part.id);
  assert(faces.length && faces.every(f=>f.pts.flat().every(Number.isFinite)),part.id);
  const icon=raster(faces,128,94,.62,.32);
  assert(icon.some(x=>x),part.id);
  models.add(Buffer.from(icon).toString('base64'));
  for(const d of itemsWhere(d=>d.type==='weapon' && fitsPart(d,part))) {
    const gun=makeItem(d.id);
    gun.mods[part.slot]=makeItem(part.id);
    const f=fieldModel(gun);
    assert(f.every(t=>t.pts.flat().every(Number.isFinite)));
    count++;
  }
}
assert.equal(models.size,itemsWhere(d=>d.type==='mod').length);
console.log(models.size,'distinct part models,',count,'gun and part combinations.');
