import assert from 'node:assert/strict';
import { ITEMS, fitsPart, itemsWhere } from '../shared/items/registry.js';
import { fieldModel, magazineModel, finishes } from '../client/ui/fieldModels.js';
import { raster } from '../client/ui/armory.js';
import { appearance, heldWeapon } from '../client/render/weaponMesh.js';
import { hardware } from '../client/render/drops.js';

const arms=[
  ['carbine-marker',152,.82],['smg-cutter',98,.5],['shotgun-drover',181,.92],
  ['pistol-mk3',22,.24],['smg-rattle',98,.52]
];
const pictures=new Set();
const body=()=>({p:[],n:[],uv:[],c:[],i:[],bones:[],hang([b]){this.bones.push(b);}});
let variants=0;
for(const [id,grip,length] of arms){
  const def=ITEMS[id],span=finishes[id][0];
  const parts=itemsWhere(p=>p.type==='mod'&&fitsPart(def,p));
  const slots=[...new Set(parts.map(p=>p.slot))];
  const chosen=slots.map(slot=>parts.find(p=>p.slot===slot).id);
  const base=fieldModel(appearance(id),false,true);
  assert(base.length<1500);
  const x=base.flatMap(f=>f.pts.map(p=>p[0]));
  assert(Math.abs(Math.max(...x)-span)<.01,id);
  const image=raster(fieldModel(appearance(id),false,false,true),480,212,.38,.32,true);
  assert(image.some(v=>v));
  pictures.add(Buffer.from(image).toString('base64'));
  for(const shape of def.magId?['standard','extended','reserve','out']:['out']){
    const item=appearance(id,[],shape),held=fieldModel(item,false,true);
    const drop=fieldModel(item,false,true,true);
    assert(held.some(f=>f.stamp));
    assert.equal(held.some(f=>f.mag),!!item.magazine);
    if(item.magazine){
      const mag=ITEMS[item.magazine.id];
      const loose=magazineModel(mag);
      assert(loose.length&&loose.every(f=>f.mag));
      assert.deepEqual(drop.filter(f=>f.mag),loose);
    }
    const m=body();
    const tip=heldWeapon(m,id,[],shape,0,0,length);
    assert(Math.abs(tip-(.33+length*(span-grip)/span))<1e-8);
    assert.equal(m.p.length,m.bones.length*3);
    assert(m.p.every(Number.isFinite)&&m.n.every(Number.isFinite));
    assert.equal(m.bones.filter(b=>b===14).length,
      held.filter(f=>f.mag).reduce((n,f)=>n+f.pts.length,0));
    assert(m.bones.every(b=>b===14||b===3));
    const attached=fieldModel(appearance(id,chosen,shape),false,true);
    for(const part of chosen)assert(attached.some(f=>f.part===part),id+'/'+part);
    const mesh=hardware(def,chosen,shape);
    mesh.computeBoundingBox();
    assert(mesh.boundingBox.min.y>=0);
    for(const attr of Object.values(mesh.attributes))assert(attr.array.every(Number.isFinite));
    mesh.dispose();
    variants++;
  }
}
assert.equal(pictures.size,5);
console.log('Five field weapons,',variants,'magazine and empty states, rig lengths, attached parts, loose forms, dropped and held meshes passed');
