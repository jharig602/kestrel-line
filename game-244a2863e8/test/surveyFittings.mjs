import assert from 'node:assert/strict';
import { ITEMS, itemsWhere, fitsPart } from '../shared/items/registry.js';
import { appearance } from '../client/render/weaponMesh.js';
import { fieldModel, partModel, magazineModel, finishes } from '../client/ui/fieldModels.js';
import { hardware } from '../client/render/drops.js';
import { raster } from '../client/ui/armory.js';

const envelopes={
  'mod-can':[[-.12,90.21],[-15,15],[-15,15]],
  'mag-pistol-mk3':[[4,47],[-95,-22],[-12.5,12.5]],
  'mag-smg-rattle':[[153,182],[-103,-16],[-9.6,9.6]],
  'mod-scope':[[-75.04,74.73],[-.4,43],[-17,17]],
  'mod-brake':[[-.12,36.21],[-11.45,11.45],[-11.45,11.45]]
};
const range=(f,i)=>{
  const a=f.flatMap(t=>t.pts).map(p=>p[i]);
  return [Math.min(...a),Math.max(...a)];
};
const equal=(a,b,id)=>assert(Math.abs(a-b)<1e-6,id+' '+a+' vs '+b);
const images=new Set();
let fits=0;
for(const [id,target] of Object.entries(envelopes)){
  const def=ITEMS[id];
  const loose=def.gunId?magazineModel(def):partModel(id,true);
  assert(loose.every(f=>Number.isFinite(f.color)&&f.pts.flat().every(Number.isFinite)));
  target.forEach((pair,i)=>range(loose,i).forEach((v,j)=>equal(v,pair[j],id)));
  const pixels=raster(loose,270,184,.79,.34,true);
  assert(pixels.some(v=>v));
  images.add(Buffer.from(pixels).toString('base64'));
  const mesh=hardware(def);
  mesh.computeBoundingBox();
  assert(mesh.boundingBox.min.y>=0);
  for(const a of Object.values(mesh.attributes))assert(a.array.every(Number.isFinite));
  mesh.dispose();
  if(def.gunId){
    const gun=def.gunId;
    assert(loose.every(f=>f.mag));
    for(const floor of [true,false])
      assert.deepEqual(fieldModel(appearance(gun),false,floor,true).filter(f=>f.mag),loose);
    assert(!fieldModel(appearance(gun,[],'out'),false,true).some(f=>f.mag));
    for(const state of ['extended','reserve']){
      const item=appearance(gun,[],state);
      assert(item.magazine.id!==id);
      const mag=fieldModel(item,false,true,true).filter(f=>f.mag);
      assert(mag.length&&range(mag,1)[0]<target[1][0]);
    }
    continue;
  }
  assert(loose.every(f=>f.part===id&&!f.mag));
  for(const gun of itemsWhere(d=>d.type==='weapon'&&fitsPart(d,def))){
    const item=appearance(gun.id,[id]);
    const optic=def.slot==='optic';
    const scale=gun.sidearm?(optic?.68:.83):1;
    const part=fieldModel(item,false,true).filter(f=>f.part===id);
    const [a,b]=range(part,0);
    if(optic){
      equal(b-a,scale*(74.73+73.3),gun.id);
      const glass=part.filter(f=>f.lens);
      assert.equal(glass.length,2);
      equal(glass[0].lens[2],11.3*scale,gun.id);
      equal(glass[1].lens[2],14.6*scale,gun.id);
    }else{
      const origin=finishes[gun.id][0]-2;
      equal(a,origin+target[0][0]*scale,gun.id);
      equal(b,origin+target[0][1]*scale,gun.id);
    }
    fits++;
  }
}
assert.equal(images.size,5);
console.log('Five survey fittings, original size envelopes, reload states, both lens centers and',fits,'mounts passed');
