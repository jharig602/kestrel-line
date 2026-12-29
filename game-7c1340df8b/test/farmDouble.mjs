import assert from 'node:assert/strict';
import { ITEMS, fitsPart, itemsWhere } from '../shared/items/registry.js';
import { appearance, heldWeapon } from '../client/render/weaponMesh.js';
import { fieldModel, magazineModel, finishes } from '../client/ui/fieldModels.js';
import { hardware } from '../client/render/drops.js';
import { raster } from '../client/ui/armory.js';

// Preserve the pre-rebuild extents in the illustration's local coordinates.
const rows=[
  ['carbine-summit',152,.959,[[207,282],[-96,-14],[-11.25,11.25]]],
  ['smg-swift',98,.684,[[146,176],[-105,-14],[-11,11]]],
  ['shotgun-farm',181,.86,null],
  ['smg-pipit',98,.45,[[146,176],[-76,-14],[-10.8,10.8]]],
  ['rifle-cirque',181,1.112,[[236,275],[-54,-14],[-10.8,10.8]]]
];
const bounds=faces=>[0,1,2].map(k=>{
  const arr=faces.flatMap(f=>f.pts.map(v=>v[k]));
  return [Math.min(...arr),Math.max(...arr)].map(x=>+x.toFixed(6));
});
function verifyMesh(mesh){
  mesh.computeBoundingBox();
  assert(mesh.boundingBox.min.y>=0&&mesh.index.count>0);
  for(const a of Object.values(mesh.attributes))assert(a.array.every(Number.isFinite));
  mesh.dispose();
}
let states=0;
const images=new Set();
for(const [id,grip,len,magBounds] of rows){
  const def=ITEMS[id], span=finishes[id][0];
  const parts=itemsWhere(p=>p.type==='mod'&&fitsPart(def,p));
  const full=[...new Set(parts.map(p=>p.slot))].map(slot=>parts.find(p=>p.slot===slot).id);
  const loose=magBounds?magazineModel(ITEMS[def.magId]):fieldModel(appearance(id),false,false,true);
  for(const angle of [.38,-2.61]){
    const img=raster(loose,420,212,angle,.31,true);
    assert(img.some(n=>n));
    images.add(Buffer.from(img).toString('base64'));
  }
  verifyMesh(hardware(magBounds?ITEMS[def.magId]:def));
  for(const floor of [true,false])for(const studio of [true,false]){
    const faces=fieldModel(appearance(id),false,floor,studio);
    if(magBounds){
      const inserted=faces.filter(f=>f.mag);
      assert.deepEqual(bounds(inserted),magBounds,id);
      if(studio)assert.deepEqual(inserted,loose,id);
    }else{
      const half=studio?17:floor?16:16.55;
      assert.deepEqual(bounds(faces),[[0,studio?484.27:483],[-47,17],[-half,half]]);
      assert(!faces.some(f=>f.mag));
      assert(faces.some(f=>f.material==='wood')&&faces.some(f=>f.stamp));
      for(const y of [0,-13])
        assert(faces.some(f=>f.round?.[0]===y&&f.pts.some(p=>p[0]>=482)),id);
    }
  }
  for(const state of magBounds?['standard','extended','reserve','out']:['out']){
    const armed=fieldModel(appearance(id,full,state),false,true);
    for(const mod of full)assert(armed.some(f=>f.part===mod),id+'/'+mod);
    verifyMesh(hardware(def,full,state));
    const held=fieldModel(appearance(id,[],state),false,true);
    assert(held.length<1500);
    const m={p:[],n:[],i:[],uv:[],c:[],bones:[],hang([b]){this.bones.push(b);}};
    const tip=heldWeapon(m,id,[],state,0,0,len);
    assert(Math.abs(tip-(.33+len*(span-grip)/span))<1e-8);
    assert.equal(m.bones.includes(14),state!=='out');
    assert.equal(m.bones.filter(b=>b===14).length,
      held.filter(f=>f.mag).reduce((n,f)=>n+f.pts.length,0));
    assert(m.bones.every(b=>b===3||b===14));
    assert(m.p.every(Number.isFinite)&&m.n.every(Number.isFinite));
    states++;
  }
}
assert.equal(images.size,10);
console.log('Farm Double and four magazines,',states,'rig states, paired bores, bounds, attachments, loose and installed forms passed');
