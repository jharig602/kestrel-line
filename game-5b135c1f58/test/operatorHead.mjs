import assert from 'node:assert/strict';
import { BONE_COUNT, shape } from '../client/render/people.js';
import { kitLook } from '../client/render/studio.js';
import { THREE } from '../client/render/surface.js';
import { newWardrobe } from '../shared/data/clothing.js';

// Distinguish the stock fittings from any lens, microphone or filter
// supplied by an inventory item by their material and finish.
const finishes = ['#925023', '#505646', '#252d2a'].map(hex => new THREE.Color(hex).toArray());
function check(items, expected) {
  const equip = Object.fromEntries(Object.entries(items).map(([slot,id]) => [slot,{id}]));
  const look = kitLook({inv:{equip}, wardrobe:newWardrobe()});
  const {arrays:a} = shape(look, true);
  const count = a.position.length / 3;
  for (const [name, width] of Object.entries({position:3, normal:3, color:3, uv:2, skinIndex:4, skinWeight:4})) {
    assert.equal(a[name].length, count*width);
    assert.ok(a[name].every(Number.isFinite),name);
  }
  assert.ok(a.index.length > 0 && a.index.length % 3 === 0 && a.index.every(x=>x<count));
  assert.ok(a.skinIndex.every(x=>x<BONE_COUNT));
  const found = [0,0,0];
  let blendedNeck = false;
  for (let i=0; i<count; i++) {
    const w = a.skinWeight, n = a.normal, j = i*3, k = i*4;
    assert.ok(Math.abs(w[k]+w[k+1]+w[k+2]+w[k+3]-1)<1e-5);
    assert.ok(Math.abs(Math.hypot(n[j],n[j+1],n[j+2])-1)<1e-5);
    if (a.position[j+1] < 1.37) continue;
    if (a.skinIndex[k]===1 && a.skinIndex[k+1]===2 && w[k]>0 && w[k+1]>0) blendedNeck = true;
    finishes.forEach((rgb,id)=>{
      if (a.uv[2*i]===[3,1,0][id] && rgb.every((v,c)=>Math.abs(a.color[j+c]-v)<1e-6)) found[id]++;
    });
  }
  assert.ok(blendedNeck);
  assert.deepEqual(found.map(Boolean), expected, JSON.stringify(items));
  return found;
}
const stock = check({},[true,true,true]);
assert.deepEqual(check({primary:'carbine-line'},[true,true,true]),stock);
check({eyes:'wear-fitter-goggles'},[false,true,true]);
check({face:'wear-sluice-mask'},[true,true,false]);
check({ears:'wear-yard-monitor'},[true,false,true]);
check({eyes:'wear-snowblind-twin', face:'wear-ash-filter', ears:'wear-yard-monitor'},[false,false,false]);
for (const helmet of ['helm-signals','helm-patrol','helm-liner']) {
  assert.deepEqual(check({helmet},[true,true,true]),stock);
}
check({helmet:'helm-signals',ears:'wear-yard-monitor'},[true,false,true]);
for (const helmet of ['helm-breaker','helm-switchyard']) check({helmet},[false,false,true]);
console.log('Passed operator head, joint weights, masks, optics, headsets and helmet substitutions');
