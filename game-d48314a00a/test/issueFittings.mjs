import assert from 'node:assert/strict';
import { ITEMS, itemsWhere, fitsPart } from '../shared/items/registry.js';
import { fieldModel, magazineModel, partModel } from '../client/ui/fieldModels.js';
import { appearance } from '../client/render/weaponMesh.js';
import { hardware } from '../client/render/drops.js';
import { raster } from '../client/ui/armory.js';

// Before-rebuild art bounds. The pickup span, well and rig must not drift.
const bounds={
  'mag-carbine-marker':[[207,256.394174],[-87.800804,-16],[-10.5,10.5]],
  'mag-smg-cutter':[[153,187.22441],[-101.073804,-16],[-10.5,10.5]],
  'mag-rifle-drift':[[207,282],[-103,-14],[-11.25,11.25]],
  'mag-rifle-kestrel':[[236,275],[-54,-14],[-10.8,10.8]],
  'mod-reflex':[[-22,22],[-.4,38],[-15,15]]
};
const extent=(f,i)=>{
  const p=f.flatMap(s=>s.pts).map(v=>v[i]);
  return [Math.min(...p),Math.max(...p)];
};
const shots=new Set();
for(const [id,target] of Object.entries(bounds)){
  const d=ITEMS[id];
  const loose=d.gunId?magazineModel(d):partModel(id,true);
  for(let axis=0;axis<3;axis++)extent(loose,axis).forEach((v,k)=>{
    assert(Math.abs(v-target[axis][k])<1e-6,id);
  });
  assert(loose.every(f=>Number.isFinite(f.color)&&f.pts.flat().every(Number.isFinite)));
  if(d.gunId){
    assert(loose.every(f=>f.mag));
    for(const floor of [true,false]){
      const fitted=fieldModel(appearance(d.gunId),false,floor,true);
      assert.deepEqual(fitted.filter(f=>f.mag),loose,id);
    }
    assert(!fieldModel(appearance(d.gunId,[],'out')).some(f=>f.mag));
    for(const shape of ['extended','reserve']){
      const other=appearance(d.gunId,[],shape);
      assert(other.magazine.id!==id);
      const mag=fieldModel(other,false,true,true).filter(f=>f.mag);
      assert(mag.length&&!mag.some(f=>f.part));
      assert.notEqual(extent(mag,1)[0],target[1][0]);
    }
  }else{
    assert.equal(loose.filter(f=>f.lens).length,2);
    assert(loose.every(f=>f.part===id&&!f.mag));
  }
  const art=raster(loose,228,228,.65,.35,true);
  assert(art.some(v=>v));
  shots.add(Buffer.from(art).toString('base64'));
  const mesh=hardware(d);
  mesh.computeBoundingBox();
  assert(mesh.boundingBox.min.y>=0);
  for(const a of Object.values(mesh.attributes))assert(a.array.every(Number.isFinite));
  mesh.dispose();
}
assert.equal(shots.size,5);
const guns=itemsWhere(d=>d.type==='weapon'&&fitsPart(d,ITEMS['mod-reflex']));
for(const d of guns){
  const gun=appearance(d.id,['mod-reflex']);
  const optic=fieldModel(gun,false,true).filter(f=>f.part==='mod-reflex');
  const [lo,hi]=extent(optic,0);
  const factor=d.sidearm?.68:1;
  assert(Math.abs(hi-lo-44*factor)<1e-6,d.id);
  assert.equal(optic.filter(f=>f.lens).length,2);
  for(const {lens} of optic)if(lens)assert(Math.abs(lens[2]-13.85*factor)<1e-6);
}
console.log('Five fitting bounds, seated and loose forms, reload states, two-sided glass and',guns.length,'compatible weapons passed');
