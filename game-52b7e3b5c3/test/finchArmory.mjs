import assert from 'node:assert/strict';
import {ITEMS,itemsWhere,fitsPart} from '../shared/items/registry.js';
import {fieldModel,partModel,magazineModel} from '../client/ui/fieldModels.js';
import {appearance,heldWeapon} from '../client/render/weaponMesh.js';
import {hardware,droppedItem,releaseDrops} from '../client/render/drops.js';
import {stowedGeometry} from '../client/render/studio.js';
import {weaponLengths} from '../client/render/people.js';
import {THREE as T} from '../client/render/surface.js';

const size={
  'reserve-pistol-fjord':[[3,48],[-128,-22],[-12.5,12.5]],
  'reserve-rifle-hail':[[187,265],[-127,-9],[-28.5,28.5]],
  'reserve-pistol-volna':[[3,48],[-128,-22],[-12.5,12.5]],
  'reserve-rifle-ash':[[236,275],[-87,-14],[-10.8,10.8]],
  'mod-finch':[[-7,43],[-35,2],[-13.4,13.4]],
  'reserve-carbine-basin':[[197,283],[-110.71,-14],[-29.6,29.6]],
  'reserve-pistol-brno':[[3,48],[-128,-22],[-12.5,12.5]],
  'rifle-breakwater':[[0,495.27],[-94,20],[-17,17]],
  'reserve-pistol-jade':[[3,48],[-128,-22],[-12.5,12.5]],
  'reserve-pistol-mk3':[[3,48],[-128,-22],[-12.5,12.5]],
  'fit-atlas-brace':[[-1,133],[-49.591538,13],[-16,16]],
  'reserve-smg-spur':[[115.5,201.5],[-108.88,-14],[-29.6,29.6]],
};
const bounds=faces=>[0,1,2].map(i=>{
  const axis=faces.flatMap(f=>f.pts.map(p=>p[i]));
  return [Math.min(...axis),Math.max(...axis)].map(x=>+x.toFixed(6));
});
function dimensions(g){
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  g.computeBoundingBox();
  const v=g.boundingBox.getSize(new T.Vector3());
  assert(v.x>0&&v.y>0&&v.z>0&&g.index.count>0);
  g.dispose();return v;
}
const shapes=new Set();
for(const [id,extent] of Object.entries(size)){
  const d=ITEMS[id],f=d.type==='mod'?partModel(id,true):d.gunId?magazineModel(d):fieldModel(appearance(id),false,false,true);
  assert.deepEqual(bounds(f),extent,id);
  assert(f.length>100&&f.length<3900);
  const mesh=hardware(d);dimensions(mesh);
  assert(mesh.boundingBox.min.y>=0,id);
  const pickup=droppedItem(d,null,.18);
  assert(pickup.castShadow&&pickup.receiveShadow,id);
  pickup.material.dispose();releaseDrops();
  shapes.add(JSON.stringify(f.map(a=>a.pts)));
  if(d.gunId){
    const item=appearance(d.gunId,[],'reserve');
    assert.equal(item.magazine.id,id);
    const seated=fieldModel(item,false,true,true).filter(f=>f.mag);
    // Hail hides just the top lips inside the attached field box.
    if(d.gunId==='rifle-hail'){
      assert.deepEqual(f.slice(-seated.length),seated);
      assert(f.length>seated.length);
      assert(f.slice(0,-seated.length).every(q=>q.pts.every(p=>p[1]>=-15.1)));
    }else assert.deepEqual(seated,f,id);
    assert(f.every(f=>!f.part&&f.mag));
  }
}
assert.equal(shapes.size,12);
const brace='fit-atlas-brace',palm='mod-finch',rifle='rifle-breakwater';
const hosts=new Set([rifle,...Object.keys(size).map(key=>ITEMS[key].gunId).filter(Boolean)]);
assert.equal(hosts.size,10);
let held=0,mounts=0,states=0,stowedPistols=0;
for(const d of itemsWhere(g=>g.type==='weapon')){
  const id=d.id,mods=[brace,palm].filter(k=>fitsPart(d,ITEMS[k]));
  if(!mods.length&&!hosts.has(id))continue;
  const state=d.reserveId?'reserve':'standard',input=appearance(id,mods,state);
  const faces=fieldModel(input,false,true);
  const actor={p:[],n:[],i:[],uv:[],c:[],bones:[],hang([b]){this.bones.push(b);}};
  const end=heldWeapon(actor,id,mods,state,0,0,weaponLengths[id]);
  assert(end>0&&actor.p.every(Number.isFinite)&&actor.n.every(Number.isFinite));
  assert(actor.i.every(i=>i>=0&&3*i<actor.p.length));
  assert.equal(actor.bones.includes(14),Boolean(d.magId),id);
  assert.equal(actor.bones.filter(b=>b===14).length,faces.filter(f=>f.mag).reduce((n,f)=>n+f.pts.length,0));
  assert.equal(actor.bones.length,faces.reduce((n,f)=>n+f.pts.length,0));
  const drop=hardware(d,mods,state);dimensions(drop);
  assert(drop.boundingBox.min.y>=0,id);
  const stowed=dimensions(stowedGeometry({id,slot:d.sidearm?'sidearm':'secondary',mods,magazine:input.magazine?.id}));
  assert(stowed.x<weaponLengths[id]+.28&&stowed.y<.25&&stowed.z<.51,id);
  if(d.sidearm){
    assert(stowed.x<weaponLengths[id]+.04&&stowed.y<.075&&stowed.z<.3,id+' stowed reserve');
    stowedPistols++;
  }
  held++;
  for(const k of mods){
    const part=faces.filter(f=>f.part===k);
    assert(part.length>48&&part.every(f=>!f.mag),id+' '+k);
    if(k===brace){
      const b=bounds(part);
      assert(b[0][0]===-1&&[80,134,163].includes(b[0][1]));
      assert.deepEqual(b[2],[-16,16]);
      assert(b[1][0]>=-50&&b[1][0]<=-49&&b[1][1]===13);
    }
    mounts++;
  }
}
assert.equal(mounts,52); // six more on the guns of v2.44
assert.equal(stowedPistols,5);
assert.equal(held,55);
for(const [floor,studio] of [[false,false],[true,false],[false,true],[true,true]]){
  for(const id of hosts){
    const model=(mods,shape)=>fieldModel(appearance(id,mods,shape),false,floor,studio);
    const bare=model([],'out');
    if(id===rifle){
      assert.deepEqual(bounds(bare),[[0,studio?495.27:493],[-75,20],[-17,17]]);
      assert(bare.some(f=>f.stamp));
      assert(bare.length<2900);
    }
    const parts=['fit-sulfur-laser','mod-reflex',id==='smg-spur'?palm:'mod-wedge',brace,'mod-reed'];
    const deck=parts.filter(k=>fitsPart(ITEMS[id],ITEMS[k]));
    for(const shape of ['standard','extended','reserve','out']){
      const loaded=model([],shape),mag=loaded.filter(f=>f.mag);
      assert.deepEqual(loaded.filter(f=>!f.mag),bare);
      if(shape==='out')assert(!mag.length);
      else assert(mag.length);
      if(shape==='reserve'&&id!==rifle){
        if(id==='rifle-hail')assert.deepEqual(bounds(mag),[[187,265],[-127,-12],[-28.5,28.5]]);
        else assert.deepEqual(bounds(mag),size[ITEMS[id].reserveId],id);
      }
      const mounted=model(deck,shape);
      assert.deepEqual(mounted.filter(f=>f.mag),mag);
      assert.deepEqual(mounted.filter(f=>!f.mag),model(deck,'out'));
      for(const key of deck)assert(mounted.some(f=>f.part===key),key);
      states++;
    }
  }
}
assert.equal(states,160);
console.log('Finch 12 pickups and shadows,',mounts,'mounts,',held,'equipped, dropped and stowed sets,',stowedPistols,'reserve sidearms and',states,'reload states passed');
