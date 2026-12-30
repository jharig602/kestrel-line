import assert from 'node:assert/strict';
import { ITEMS,itemsWhere,fitsPart } from '../shared/items/registry.js';
import { appearance,heldWeapon } from '../client/render/weaponMesh.js';
import { fieldModel,partModel,magazineModel } from '../client/ui/fieldModels.js';
import { weaponLengths } from '../client/render/people.js';
import { THREE as T } from '../client/render/surface.js';
import { hardware } from '../client/render/drops.js';
import { stowedGeometry } from '../client/render/studio.js';
import { supplyModel } from '../client/render/supplyModels.js';

const light='fit-carriage-torch',stop='fit-sidecar-handstop';
const parts={
  [light]:[[-9,45.2],[-12.45,12.45],[-12.45,14.5]],
  [stop]:[[0,29],[-27.36806,5.5],[-11.5,14.5]]
};
const pistol=[[3,48],[-110,-22],[-12.5,12.5]];
const magazines={
  'long-smg-shrew':[38,[146,176],[-103,-14],[-11,11]],
  'long-smg-tug':[54,[153,184],[-129,-14],[-11.25,11.25]],
  'long-rifle-pike':[12,[236,275],[-73,-14],[-10.8,10.8]],
  'long-pistol-crane':[24,...pistol],
  'long-pistol-volna':[14,...pistol],
  'long-rifle-spire':[12,[207,246],[-89,-14],[-10.8,10.8]],
  'long-rifle-anvil':[90,[187,265],[-117,-9],[-28.5,28.5]],
  'long-carbine-summit':[48,[207,282],[-120,-14],[-11.25,11.25]],
  'long-pistol-adler':[18,...pistol],
  'long-pistol-gilt':[11,...pistol]
};
const fit=d=>[light,stop].filter(k=>fitsPart(d,ITEMS[k]));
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
  const f=d.gunId?magazineModel(d):partModel(key,true);
  assert.deepEqual(bounds(f),d.gunId?ext.slice(1):ext,key);
  const mesh=hardware(d);
  geometry(mesh);
  assert(mesh.boundingBox.min.y>=0,key);
  shapes.add(JSON.stringify(f.map(face=>face.pts)));
  if(!d.gunId){
    assert.strictEqual(f,supplyModel(key));originals.set(key,structuredClone(f));
    // The reflector sits inside a clear aperture.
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
  const mods=fit(d),state=d.extendedId?'extended':'standard';
  const faces=checkHeld(d,mods,state);
  const lens=faces.filter(f=>f.part===light&&f.lens);
  assert.equal(lens.length,1);
  const [cy,cz,r]=lens[0].lens;
  close(r,9.48*(d.sidearm?.77:1),d.id);
  close(cy,d.sidearm?-14:-7,d.id);
  close(cz,d.sidearm?-23:-26,d.id);
  for(const p of lens[0].pts)close(Math.hypot(p[1]-cy,p[2]-cz),r,d.id);
  for(const key of mods){
    const set=faces.filter(f=>f.part===key);
    assert(set.length>100&&set.every(f=>!f.mag),d.id+' '+key);
    mounts++;
  }
  const geo=hardware(d,mods,state);
  geometry(geo);
  assert(geo.boundingBox.min.y>=0,d.id);
  const size=geometry(stowedGeometry({id:d.id,slot:d.sidearm?'sidearm':'secondary',mods,magazine:d.extendedId||d.magId}));
  assert(size.x<weaponLengths[d.id]+.25&&size.y<.25&&size.z<.49,d.id);
  stows++;
}
assert.equal(mounts,117);
assert.equal(stows,67);
for(const [key,value] of originals)assert.deepEqual(partModel(key),value,key+' cache changed');

// Both the handstop and the light need to clear the leading edge of
// a heavy belt box. Preserve the original light and clamp mounts.
for(const id of ['rifle-sleet','rifle-anvil','rifle-hail']){
  for(const state of ['standard','extended','reserve']){
    const faces=fieldModel(appearance(id,[light,stop],state),false,true,true);
    const pts=k=>faces.filter(f=>f.part===k).flatMap(f=>f.pts);
    const mag=faces.filter(f=>f.mag).flatMap(f=>f.pts);
    assert(mag.every(p=>p[0]<=265+1e-6&&p[1]<=-12));
    for(const [x,y] of pts(light))if(x<=265.81)assert(y>-11.5,id+' switch');
    for(const [x,y] of pts(stop))if(x<266.5)assert(y>-19.6,id+' upper clamp');
    assert(mag.filter(p=>p[0]>265-1e-6).every(p=>p[1]<=-19.7),id+' recessed box');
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
    assert.deepEqual(bounds(mag),[x,id==='rifle-anvil'?[-117,-12]:y,z],key);
    assert.deepEqual(faces.filter(f=>!f.mag),fieldModel(appearance(id,mods,'out'),false,floor,studio),id);
    if(id!=='rifle-anvil'&&studio)assert.deepEqual(mag,magazineModel(d),key);
    seen++;
  }
  for(const state of ['standard','extended','reserve','out']){
    checkHeld(ITEMS[id],mods,state);
    seen++;
  }
}
assert.equal(seen,80);
console.log('Carriage, 12 individual pickups,',mounts,'mounted fittings,',stows,'stowed, held and dropped configurations and',seen,'magazine states passed');
