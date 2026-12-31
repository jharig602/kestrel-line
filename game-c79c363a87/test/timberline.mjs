import assert from 'node:assert/strict';
import { loadMap, mapIds } from '../shared/world/maps/index.js';
import { thawed } from '../shared/world/day.js';
import { Builder } from '../client/render/surface.js';
import { buildings, roof } from '../client/render/roofs.js';
import { landmark } from '../client/render/marks.js';
import { Wild } from '../client/render/wild.js';
import { shape } from '../client/render/people.js';
import { kitLook } from '../client/render/studio.js';
import { makeItem } from '../shared/items/registry.js';
import { materialArray } from '../client/render/materials.js';

const fleet=new Set(['lorry','bus','coach','ambulance','groomer','dumper','skidder','loco']);
const valid=(b,label)=>{
  assert.ok(b.p.length && b.p.every(Number.isFinite),label);
  assert.equal(b.c.length,b.p.length,label);
  assert.equal(b.n.length,b.p.length,label);
  assert.equal(b.uv.length*3,b.p.length*2,label);
  assert.ok(b.i.length && b.i.every(i=>i>=0 && i*3<b.p.length),label);
};
let roofs=0;
for (const id of mapIds()){
  const map=loadMap(id);
  for(const m of map.marks) if(fleet.has(m.kind)){
    const b=new Builder();
    landmark(b,{...m,x:0,y:0},!thawed(map));
    valid(b,m.kind);
    for(let i=0;i<b.p.length;i+=3){
      const x=b.p[i],z=b.p[i+2];
      assert.ok(x>=-.001 && x<=m.w+.001 && z>=-.001 && z<=m.h+.001,m.kind+' outside footprint');
    }
    fleet.delete(m.kind);
  }
  if (map.light==='dark')continue;
  const {list,which}=buildings(map);
  for(const house of list) {
    const {skin,bits}=roof(map,house,which);
    valid(skin,id+' roof');
    valid(bits,id+' fittings');
    roofs++;
  }
}
assert.equal(fleet.size,0);
assert.ok(roofs>0);
for (const dry of [true,false]) {
  const wild=new Wild(dry);
  for(const kind of ['fir','birch'])for(let i=0;i<16;i++)wild.add(kind,i,2,0);
  for(const {geo,kind} of wild.beds.values()){
    assert.ok(geo.attributes.position.array.every(Number.isFinite),kind);
    assert.ok(geo.index.count/3<1900,kind+' instance cost');
  }
}
for(const id of ['helm-liner','helm-patrol','helm-signals','helm-breaker']){
  const equip={helmet:makeItem(id),primary:makeItem('carbine-line'),body:makeItem('rig-canvas')};
  const {arrays:a}=shape(kitLook({inv:{equip}}),true);
  assert.equal(a.skinIndex.length,a.position.length/3*4);
  assert.equal(a.skinWeight.length,a.skinIndex.length);
  assert.ok(a.position.every(Number.isFinite));
  assert.ok(a.uv.some((v,i)=>i%2===0 && v===3),'reflective lenses');
}
const atlas=materialArray();
assert.equal(atlas.image.depth,27);
for(let i=11;i<15;i++)assert.ok(atlas.image.data.subarray(i*512*512*4,(i+1)*512*512*4).some(v=>v>0), "fallback layer "+i);
console.log('Checked eight vehicle footprints, '+roofs+' cutaway roofs, seasonal instances, four helmet rigs and offline terrain.');
