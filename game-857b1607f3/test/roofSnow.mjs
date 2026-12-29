import assert from 'node:assert/strict';
import {roofSnowIndices,buildings,roof} from '../client/render/roofs.js';
import {loadMap} from '../shared/world/maps/index.js';

for(const id of ['resort','relay']){
  const m=loadMap(id),plan=buildings(m),counts=Array(101).fill(0);
  for(const section of plan.list){
    const {bits}=roof(m,section,plan.which);
    if(!bits.frozen)continue;
    const {frozen,iceRanges:ranges}=bits;
    const ends=new Set([0,...ranges.map(r=>r.end)]);
    assert.equal(roofSnowIndices(ranges,0),0);
    assert.equal(roofSnowIndices(ranges,1),frozen.length);
    let last=0;
    for(let i=0;i<=100;i++){
      const n=roofSnowIndices(ranges,i/100);
      assert.ok(n>=last&&ends.has(n)&&n%3===0);
      counts[i]+=n;last=n;
    }
  }
  const stages=new Set(counts).size;
  assert.ok(stages>10);
  console.log(id,stages,'stages of roof cover');
}
