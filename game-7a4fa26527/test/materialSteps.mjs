import assert from 'node:assert/strict';
import {materialSteps, materialArray} from '../client/render/materials.js';
import {prepareSteps} from '../client/render/entry.js';

// A canceled first load must leave no incomplete texture in the shared cache.
let active=true, tick=0;
const clock=()=>tick+=13;
const abandoned=await prepareSteps(materialSteps(),()=>active,()=>{},async()=>{active=false;},clock);
assert.equal(abandoned,null);
const stages=new Set();
let turns=0;
const texture=await prepareSteps(materialSteps(),()=>true,label=>stages.add(label),async()=>{turns++;},clock);
assert.ok(turns>100);
assert.ok(stages.has('Shaping stone')&&stages.has('Weathering surfaces'));
assert.equal(texture.image.width,512);
assert.equal(texture.image.height,512);
assert.equal(texture.image.depth,27);
assert.equal(texture.image.data.length,512*512*4*27);
for(let k=0;k<12;k++){
  const offset=k*512*512*4;
  assert.ok(texture.image.data.subarray(offset,offset+512*512*4).some(v=>v!==0));
}
assert.equal(materialArray(),texture);
const warm=materialSteps().next();
assert.equal(warm.done,true);
assert.equal(warm.value,texture);
console.log('Canceled and resumed material preparation passed with',turns,'yield points and a cached second load.');
