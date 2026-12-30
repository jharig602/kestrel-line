import assert from 'node:assert/strict';
import { ITEMS,itemsWhere,fitsPart } from '../shared/items/registry.js';
import { appearance,heldWeapon } from '../client/render/weaponMesh.js';
import { fieldModel,partModel,magazineModel } from '../client/ui/fieldModels.js';
import { weaponLengths } from '../client/render/people.js';
import { THREE as T } from '../client/render/surface.js';
import { hardware,droppedItem,releaseDrops } from '../client/render/drops.js';
import { stowedGeometry } from '../client/render/studio.js';
import { supplyModel } from '../client/render/supplyModels.js';

const beam='mod-laser',registrar='rifle-registrar';
const parts={
  'fit-crossbar-grip':[[0,39.5],[-52.5,5.5],[-12,14.5]],
  'fit-herringbone-wrap':[[0,68],[-20,5.5],[-12,14.5]],
  'fit-crown-brake':[[0,39],[-13,13],[-13,13]],
  'fit-foundry-barrel-kit':[[0,67],[-10,10],[-10,10]],
  [beam]:[[0,42.73],[-10,13],[-11.8,11.8]],
  [registrar]:[[0,523.27],[-75,20],[-17,17]]
};
const pistol=[[3,48],[-110,-22],[-12.5,12.5]];
const magazines={
  'long-pistol-zarya':[12,...pistol], 'long-pistol-mk3':[23,...pistol],
  'long-pistol-jade':[15,...pistol], 'long-pistol-fjord':[18,...pistol],
  'long-smg-swift':[60,[146,176],[-129,-14],[-11,11]],
  'long-smg-spur':[33,[153,184],[-112,-14],[-11.25,11.25]]
};
const fit=d=>[beam].filter(k=>fitsPart(d,ITEMS[k]));
const close=(a,b,id)=>assert(Math.abs(a-b)<1e-6,id+' '+a+' vs '+b);
const bounds=faces=>[0,1,2].map(k=>{
  const array=faces.flatMap(f=>f.pts.map(p=>p[k]));
  return [Math.min(...array),Math.max(...array)].map(n=>+n.toFixed(5));
});
function geometry(geo){
  for(const attr of Object.values(geo.attributes))assert(attr.array.every(Number.isFinite));
  geo.computeBoundingBox();
  const size=geo.boundingBox.getSize(new T.Vector3());
  assert(size.x>0&&size.y>0&&size.z>0);
  assert(geo.index.count);
  geo.dispose();
  return size;
}
const shapes=new Set(),originals=new Map();
for(const [key,ext] of Object.entries({...parts,...magazines})){
  const d=ITEMS[key];
  const f=key===registrar?fieldModel(appearance(key),false,false,true):d.gunId?magazineModel(d):partModel(key,true);
  assert.deepEqual(bounds(f),d.gunId?ext.slice(1):ext,key);
  const mesh=hardware(d);
  geometry(mesh);
  assert(mesh.boundingBox.min.y>=0,key);
  shapes.add(JSON.stringify(f.map(face=>face.pts)));
  const pickup=droppedItem(d,null,.15);
  assert(pickup.castShadow&&pickup.receiveShadow,key);
  pickup.material.dispose();releaseDrops();
  if(d.lineSupply){
    assert.strictEqual(f,supplyModel(key));originals.set(key,structuredClone(f));
  }
  if(key===beam){
    assert.equal(f.filter(p=>p.lens).length,1);
    // The red emitter sits inside a clear aperture.
    for(const lens of f.filter(v=>v.lens)){
      const [cy,cz,r]=lens.lens,x=lens.pts[0][0];
      for(const point of f.flatMap(v=>v.pts)){
        if(x>0?point[0]<x-1e-5:point[0]>x+1e-5)continue;
        assert(Math.hypot(point[1]-cy,point[2]-cz)>=r-1e-5,key+' blocked lens');
      }
    }
  }
}
assert.equal(shapes.size,12);
function checkHeld(d,mods,state){
  const faces=fieldModel(appearance(d.id,mods,state),false,true);
  const actor={p:[],n:[],i:[],uv:[],c:[],bones:[],hang([b]){this.bones.push(b);}};
  const end=heldWeapon(actor,d.id,mods,state,0,0,weaponLengths[d.id]);
  assert(end>0&&actor.p.every(Number.isFinite)&&actor.n.every(Number.isFinite));
  assert(actor.i.every(i=>i>=0&&3*i<actor.p.length));
  assert.equal(actor.bones.includes(14),Boolean(d.magId)&&state!=='out',d.id);
  assert.equal(actor.bones.filter(b=>b===14).length,faces.filter(f=>f.mag).reduce((n,f)=>n+f.pts.length,0));
  assert.equal(actor.bones.length,faces.reduce((n,f)=>n+f.pts.length,0));
  return faces;
}
let mounts=0,stows=0;
for(const d of itemsWhere(o=>o.type==='weapon')){
 for(const [muzzle,grip] of [['fit-foundry-barrel-kit','fit-crossbar-grip'],['fit-crown-brake','fit-herringbone-wrap']]){
  const mods=[muzzle,grip,beam].filter(k=>fitsPart(d,ITEMS[k])),state=d.extendedId?'extended':'standard';
  const faces=checkHeld(d,mods,state);
  const lens=faces.filter(f=>f.part===beam&&f.lens);
  assert.equal(lens.length,1);
  const [cy,cz,r]=lens[0].lens;
  close(r,7.29*(d.sidearm?.77:1),d.id);
  close(cy,d.sidearm?-14:-7,d.id);
  close(cz,d.sidearm?23:26,d.id);
  for(const p of lens[0].pts)close(Math.hypot(p[1]-cy,p[2]-cz),r,d.id);
  for(const key of mods){
    const set=faces.filter(f=>f.part===key);
    assert(set.length>100&&set.every(f=>!f.mag),d.id+' '+key);
    if(key!==beam||muzzle==='fit-crown-brake')mounts++;
  }
  const geo=hardware(d,mods,state);
  geometry(geo);
  assert(geo.boundingBox.min.y>=0,d.id);
  const size=geometry(stowedGeometry({id:d.id,slot:d.sidearm?'sidearm':'secondary',mods,magazine:d.extendedId||d.magId}));
  assert(size.x<weaponLengths[d.id]+.25&&size.y<.25&&size.z<.49,d.id);
  stows++;
 }
}
assert.equal(mounts,268);
assert.equal(stows,120);
for(const [key,value] of originals)assert.deepEqual(partModel(key),value,key+' cache changed');

// Every level of detail must retain the original envelope and reload seat.
// The walnut stock and optional shoulder stock are separate from the box.
const loadout=['fit-carriage-torch','fit-crossbar-grip',beam,'fit-spindle-prism','fit-contour-rest','fit-foundry-barrel-kit'];
for(const [floor,studio] of [[false,false],[true,false],[false,true],[true,true]]){
  const model=(parts,state)=>fieldModel(appearance(registrar,parts,state),false,floor,studio);
  const bare=model([],'out');
  assert.deepEqual(bounds(bare),[[0,studio?523.27:522],[-75,20],[studio?-17:floor?-16:-16.55,studio?17:floor?16:16.55]]);
  assert(bare.some(f=>f.stamp));
  for(const [state,y] of [['standard',-67],['extended',-91],['reserve',-109]]){
    const loaded=model([],state);
    assert.deepEqual(loaded.filter(f=>!f.mag),bare);
    assert.deepEqual(bounds(loaded.filter(f=>f.mag)),[[207,246],[y,-14],[-10.8,10.8]]);
    const full=model(loadout,state);
    for(const k of loadout.filter(k=>ITEMS[k].slot!=='stock')){
      assert(full.some(f=>f.part===k),k);
    }
    assert.deepEqual(full.filter(f=>!f.mag),model(loadout,'out'));
    assert.deepEqual(full.filter(f=>f.mag),loaded.filter(f=>f.mag));
  }
}
for(const id of ['rifle-sleet','rifle-anvil','rifle-hail']){
  for(const state of ['standard','extended','reserve']){
    const faces=fieldModel(appearance(id,[beam],state),false,true,true);
    const mag=faces.filter(f=>f.mag).flatMap(f=>f.pts);
    assert(mag.every(p=>p[0]<=265+1e-6&&p[1]<=-12));
    for(const f of faces.filter(f=>f.part===beam)){
      for(const [x,y] of f.pts)if(x<265.81)assert(y>-11.5,id+' beam tail');
    }
  }
}
let seen=0;
for(const [key,[capacity,x,y,z]] of Object.entries(magazines)){
  const d=ITEMS[key],id=d.gunId,mods=fit(ITEMS[id]);
  assert.equal(ITEMS[id].extendedId,key);
  assert.equal(d.capacity,capacity);
  for(const [floor,studio] of [[false,false],[true,false],[false,true],[true,true]]){
    const faces=fieldModel(appearance(id,mods,'extended'),false,floor,studio);
    const mag=faces.filter(f=>f.mag);
    assert.deepEqual(bounds(mag),[x,y,z],key);
    assert.deepEqual(faces.filter(f=>!f.mag),fieldModel(appearance(id,mods,'out'),false,floor,studio),id);
    if(studio)assert.deepEqual(mag,magazineModel(d),key);
    seen++;
  }
  for(const state of ['standard','extended','reserve','out']){
    checkHeld(ITEMS[id],mods,state);
    seen++;
  }
}
assert.equal(seen,48);
console.log('Stamp, 12 individual pickups with shadows,',mounts,'mounted fittings,',stows,'stowed, held and dropped configurations and',seen,'magazine states passed');
