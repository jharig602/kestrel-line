import assert from 'node:assert/strict';
import { ITEMS } from '../shared/items/registry.js';
import { appearance, heldWeapon } from '../client/render/weaponMesh.js';
import { fieldModel, magazineModel } from '../client/ui/fieldModels.js';
import { raster } from '../client/ui/armory.js';
import { hardware } from '../client/render/drops.js';

const id='carbine-line';
const gun=ITEMS[id];
const samples=new Set();
const body=()=>({p:[],n:[],c:[],i:[],uv:[],bones:[],hang([b]){this.bones.push(b);}});
for(const shape of ['standard','extended','drum','out']){
  const item=appearance(id,[],shape);
  const art=fieldModel(item,false,false,true);
  const held=fieldModel(item,false,true);
  assert(art.some(f=>f.stamp));
  assert(held.some(f=>f.material==='wood'));
  assert(held.some(f=>f.material==='check'));
  const m=body();
  const tip=heldWeapon(m,id,[],shape,0,0,.8);
  assert(Math.abs(tip-(.33+.8*(434-152)/434))<1e-8);
  assert.equal(m.p.length,m.bones.length*3);
  assert(m.p.every(Number.isFinite)&&m.n.every(Number.isFinite));
  assert.equal(m.bones.filter(b=>b===14).length,
    held.filter(f=>f.mag).reduce((n,f)=>n+f.pts.length,0));
  assert(m.bones.every(b=>b===14||b===3));
  assert.equal(m.bones.includes(14),shape!=='out');
  if(!item.magazine){
    assert(!art.some(f=>f.mag));
    continue;
  }
  const d=ITEMS[item.magazine.id];
  const loose=magazineModel(d);
  assert(loose.length&&loose.every(f=>f.mag));
  assert.deepEqual(fieldModel(item,false,true,true).filter(f=>f.mag),loose);
  const pixels=raster(loose,180,200,.38,.32,true);
  assert(pixels.some(p=>p));
  samples.add(Buffer.from(pixels).toString('base64'));
  for(const def of [gun,d]){
    const mesh=hardware(def,[],shape);
    mesh.computeBoundingBox();
    assert(mesh.boundingBox.min.y>=0);
    for(const attr of Object.values(mesh.attributes))assert(attr.array.every(Number.isFinite));
    mesh.dispose();
  }
}
assert.equal(samples.size,3);
const modified=body();
assert(heldWeapon(modified,id,['mod-can'],'standard',0,0,.8)>.33+.8*(434-152)/434);
const swapped=fieldModel(appearance(id,['mod-fold']));
assert(swapped.some(f=>f.part==='mod-fold'));
assert(!swapped.some(f=>f.material==='wood'&&f.pts.some(([x])=>x<130)));
console.log('Line Carbine, three distinct magazine profiles, empty state, stock, muzzle, reload and floor meshes passed');
