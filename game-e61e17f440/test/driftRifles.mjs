import assert from 'node:assert/strict';
import { ITEMS, itemsWhere, fitsPart } from '../shared/items/registry.js';
import { appearance, heldWeapon } from '../client/render/weaponMesh.js';
import { fieldModel, magazineModel, finishes } from '../client/ui/fieldModels.js';
import { hardware } from '../client/render/drops.js';
import { raster } from '../client/ui/armory.js';

const bounds=faces=>[0,1,2].map(axis=>{
  const list=faces.flatMap(f=>f.pts.map(p=>p[axis]));
  return [Math.min(...list),Math.max(...list)].map(n=>+n.toFixed(5));
});
const mags={
  'carbine-talus':[[207,258],[-84,-14],[-11,11]],
  'carbine-switch':[[207,282],[-108,-14],[-11.25,11.25]],
  'rifle-signal':[[236,275],[-50,-14],[-10.8,10.8]]
};
const rifles={
  'rifle-drift':[152,.88,451,[-75,20]],
  'rifle-kestrel':[181,1,526,[-46,22]]
};
const checkMesh=mesh=>{
  mesh.computeBoundingBox();
  assert(mesh.boundingBox.min.y>=0);
  assert(mesh.index.count>0);
  for(const attr of Object.values(mesh.attributes))assert(attr.array.every(Number.isFinite));
  mesh.dispose();
};
let states=0;
const images=new Set();
for(const id of [...Object.keys(mags),...Object.keys(rifles)]){
  const def=ITEMS[id];
  const parts=itemsWhere(p=>p.type==='mod'&&fitsPart(def,p));
  const chosen=[...new Set(parts.map(p=>p.slot))].map(slot=>parts.find(p=>p.slot===slot).id);
  let bench;
  if(mags[id]){
    bench=magazineModel(ITEMS[def.magId]);
    assert.deepEqual(bounds(bench),mags[id],id);
    checkMesh(hardware(ITEMS[def.magId]));
  }else{
    const [,,span,y]=rifles[id];
    assert.equal(finishes[id][0],span);
    bench=fieldModel(appearance(id),false,false,true);
    for(const floor of [true,false])for(const studio of [true,false]){
      const empty=fieldModel(appearance(id,[],'out'),false,floor,studio);
      const z=id==='rifle-kestrel'?24:studio?17:floor?16:16.55;
      assert.deepEqual(bounds(empty),[[0,span+(studio?2.27:1)],y,[-z,z]],id);
      assert(empty.some(f=>f.material==='wood')&&empty.some(f=>f.stamp));
    }
  }
  for(const angle of [.38,-2.78]){
    const image=raster(bench,400,196,angle,.32,true);
    assert(image.some(n=>n));
    images.add(Buffer.from(image).toString('base64'));
  }
  for(const state of ['standard','extended','reserve','out']){
    const item=appearance(id,[],state);
    const mounted=fieldModel(item,false,true,true).filter(f=>f.mag);
    assert.equal(!!mounted.length,!!item.magazine);
    if(item.magazine&&(state==='standard'||rifles[id]))
      assert.deepEqual(mounted,magazineModel(ITEMS[item.magazine.id]));
    const attached=fieldModel(appearance(id,chosen,state),false,true);
    for(const part of chosen)assert(attached.some(f=>f.part===part),id+'/'+part);
    const held=fieldModel(item,false,true);
    assert(held.length<1500);
    const m={p:[],n:[],i:[],uv:[],c:[],bones:[],hang([b]){this.bones.push(b);}};
    const [grip,len,span]=rifles[id]||[finishes[id][4]==='hunter'?181:152,1,finishes[id][0]];
    const tip=heldWeapon(m,id,[],state,0,0,len);
    assert(Math.abs(tip-(.33+len*(span-grip)/span))<1e-8);
    assert.equal(m.bones.filter(b=>b===14).length,
      held.filter(f=>f.mag).reduce((n,f)=>n+f.pts.length,0));
    assert(m.bones.every(b=>b===3||b===14));
    assert(m.p.every(Number.isFinite)&&m.n.every(Number.isFinite));
    checkMesh(hardware(def,chosen,state));
    states++;
  }
}
assert.equal(images.size,10);
console.log('Drift and Kestrel rifles and three issue magazines,',states,'reload states, bounds, stocks, rig, mounts and two-sided images passed');
