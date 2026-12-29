import assert from 'node:assert/strict';
import {equipmentIds,equipmentModel,equipmentView,hasEquipment} from '../client/render/equipment.js';
import {shape} from '../client/render/people.js';
import {raster} from '../client/ui/armory.js';
import {hardware,dropSpan} from '../client/render/drops.js';
import {outfit} from '../shared/items/outfit.js';
import {ITEMS} from '../shared/items/registry.js';

const slots={rig:'body',helm:'helmet',bag:'backpack'};
const sets=Object.keys(slots).map(k=>equipmentIds.filter(id=>id.startsWith(k+'-')));
assert.deepEqual(sets.map(a=>a.length),[10,10,10]);
assert.equal(equipmentModel('helm-patrol'),null);
assert(!hasEquipment('bag-courier'));
assert.deepEqual([...equipmentIds].sort(),outfit.map(d=>d.id).sort());
const silhouettes=new Set();
for(const id of equipmentIds){
  const type=slots[id.split('-')[0]], faces=equipmentModel(id);
  const d=ITEMS[id];
  assert.equal(d.type,type);
  assert(faces.every(f=>f.pts.length>=3&&f.pts.flat().every(Number.isFinite)&&Number.isInteger(f.color)),id);
  for(const cell of [28,42]){
    const scale=d.w*d.h<=2?3:2;
    const w=cell*d.w*scale,h=cell*d.h*scale,rgba=raster(faces,w,h,...equipmentView(id),true);
    const mask=rgba.filter((_,i)=>i%4===3);
    assert(mask.some(v=>v),id);
    assert(!mask.some((v,i)=>v&&(i<w||i>=w*(h-1)||i%w===0||i%w===w-1)),id);
  }
  const mask=raster(faces,144,144,...equipmentView(id)).filter((_,i)=>i%4===3);
  silhouettes.add(Buffer.from(mask).toString('base64'));
  const geom=hardware(d);geom.computeBoundingBox();
  const {min,max}=geom.boundingBox;
  assert(min.y>0 && max.y>min.y,id);
  const span=Math.max(max.x-min.x,max.z-min.z);
  assert(span>.3 && span<=dropSpan(Math.max(d.w,d.h))+.001,id);
  assert(max.y<.65,id);
  assert(geom.attributes.normal.array.every(Number.isFinite));
  geom.dispose();
}
assert.equal(silhouettes.size,30);
const [rigs,helms,bags]=sets;
for(let i=0;i<10;i++)for(const me of [true,false]){
  const ids=[helms[i],rigs[i],bags[i]];
  const {arrays:a}=shape([1,me?'player':'contractor','carbine-line',...ids,null,1,[],8],me);
  const n=a.position.length/3;
  assert.equal(a.skinWeight.length,n*4);
  assert.equal(a.skinIndex.length,n*4);
  assert.equal(a.uv.length,n*2);
  assert(a.index.every(j=>j<n));
  for(const k of ['position','normal','color','skinWeight'])assert(a[k].every(Number.isFinite),k);
  for(const [bone,items] of [[2,[ids[0]]],[1,ids.slice(1)]]){
    const required=items.flatMap(equipmentModel).reduce((v,f)=>v+f.pts.length,0);
    assert(a.skinIndex.filter((j,k)=>k%4===0&&j===bone).length>=required,ids.join(' '));
  }
}
console.log('30 silhouettes, 60 icon fits, 30 pickups and 20 character loadouts passed.');
