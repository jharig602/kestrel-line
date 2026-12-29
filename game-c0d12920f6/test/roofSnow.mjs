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

// The architecture pass can replace the underlying roof. Check what the
// level renderer actually receives, including custom Alpine gables.
const {sections,elevation}=await import('../client/render/architecture.js');
const {mapIds}=await import('../shared/world/maps/index.js');
let lodges=0;
for(const id of mapIds()){
  const map=loadMap(id),plan=buildings(map);
  for(const part of sections(map,plan)){
    const shell=elevation(map,part,roof(map,part,plan.which));
    const name=part.q?.id;
    const chalet=id==='resort'&&(name==='hotel'||name?.startsWith('chalet-'));
    for(const b of [shell.skin,shell.bits,shell.facade,shell.panes]){
      if(!b?.frozen)continue;
      const ranges=b.iceRanges;
      assert.ok(ranges?.length,id+' '+name);
      assert.equal(roofSnowIndices(ranges,0),0);
      assert.equal(roofSnowIndices(ranges,1),b.frozen.length);
      assert.ok(b.frozen.every(i=>i>=0&&i<b.p.length/3));
      for(const [i,r] of ranges.entries()){
        assert.ok(r.threshold>0&&r.threshold<=1&&r.end%3===0);
        if(i)assert.ok(r.threshold>=ranges[i-1].threshold&&r.end>ranges[i-1].end);
      }
      if(chalet){
        assert.ok(ranges.length>10);
        lodges++;
      }
    }
  }
}
assert.ok(lodges>0);
console.log('Seasonal ranges on final building meshes including',lodges,'alpine lodge roofs');
