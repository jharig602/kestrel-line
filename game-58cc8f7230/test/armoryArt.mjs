import assert from 'node:assert/strict';
import { fieldModel, partModel, finishes } from '../client/ui/fieldModels.js';
import { profiles } from '../client/render/weaponArt.js';
import { raster } from '../client/ui/armory.js';
import { hardware } from '../client/render/drops.js';
import { shape } from '../client/render/people.js';
import { kitLook } from '../client/render/studio.js';
import { makeItem } from '../shared/items/registry.js';

const parts = [
  ['muzzle','mod-talon','carbine-talus','carbine-summit'],
  ['grip','mod-skate','smg-shrew','smg-swift'],
  ['muzzle','mod-willow','shotgun-alder','shotgun-weir'],
  ['optic','mod-watch','rifle-cirque','rifle-spire'],
  ['grip','mod-trestle','rifle-sleet','rifle-anvil'],
];
const images = new Set();
function check(faces,id) {
  assert.ok(faces.length>0 && faces.length<1900,id);
  assert.ok(faces.every(f=>Number.isFinite(f.color)&&f.pts.flat().every(Number.isFinite)),id);
  const a=raster(faces,224,96,.17,.32);
  assert.ok(a.some(v=>v),id);
  assert.notDeepEqual(a,raster(faces,224,96,-2.9,-.42),id);
  images.add(Buffer.from(a).toString('base64'));
  return a;
}
for (const [slot,part,...pair] of parts) {
  check(partModel(part),part);
  for (const id of pair) {
    const item={id,mods:{[slot]:{id:part}}};
    const a=check(fieldModel(item),id);
    assert.notDeepEqual(a,raster(fieldModel({id}),224,96,.17,.32),id);
    const geo=hardware({type:'weapon',id,w:5});
    assert.ok(geo.attributes.position.array.every(Number.isFinite));
    assert.ok(geo.attributes.normal.array.every(Number.isFinite));
    geo.dispose();
    if (finishes[id]) assert.deepEqual(finishes[id],profiles[id]);
  }
}
assert.equal(images.size,15);
for(const id of Object.keys(finishes)) {
  const primary=makeItem(id);
  for(const [slot,part,...pair] of parts)if(pair.includes(id))primary.mods[slot]=makeItem(part);
  const {arrays:a,tip}=shape(kitLook({inv:{equip:{primary}}}),true);
  assert.ok(tip>0 && Number.isFinite(tip),id);
  assert.ok(a.position.every(Number.isFinite),id);
  assert.equal(a.position.length/3*4,a.skinIndex.length);
  assert.ok(a.index.every(k=>k<a.position.length/3),id);
}
console.log('10 distinct weapon variants, 5 specialist parts and '+Object.keys(finishes).length+' equipped models passed.');
