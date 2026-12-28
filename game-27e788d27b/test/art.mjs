import assert from 'node:assert/strict';
import { WEAPONS } from '../shared/items/weapons.js';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { fieldModel, finishes } from '../client/ui/fieldModels.js';
import { raster, modelKey } from '../client/ui/armory.js';
assert.deepEqual(Object.keys(finishes).sort(),Object.keys(WEAPONS).sort());
for(const id of Object.keys(WEAPONS)) {
  const gun=makeItem(id), base=modelKey(gun);
  const faces=fieldModel(gun);
  const front=raster(faces,240,100);
  assert.deepEqual(front,raster(faces,240,100));
  assert.notDeepEqual(front,raster(faces,240,100,1,.3));
  if(gun.magazine) {
    gun.magazine=null;
    assert.notEqual(base,modelKey(gun));
    assert.notDeepEqual(front,raster(fieldModel(gun),240,100));
    gun.magazine={id:itemDef(id).extendedId};
    assert.notDeepEqual(front,raster(fieldModel(gun),240,100));
  }
  gun.mods={optic:makeItem('mod-scope'),muzzle:makeItem('mod-hush'),laser:makeItem('mod-laser')};
  assert.notEqual(base,modelKey(gun));
  const model=fieldModel(gun);
  assert(model.every(face=>face.pts.flat().every(Number.isFinite)));
  for(const yaw of [-Math.PI/2,.23,Math.PI]) {
    const image=raster(model,240,100,yaw,.29);
    assert(image.some(x=>x>0));
    assert.notDeepEqual(front,image);
  }
}
console.log('Passed '+Object.keys(WEAPONS).length+' rotatable models, attachments, ejected and XL magazines.');
