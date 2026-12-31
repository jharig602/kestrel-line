import assert from 'node:assert/strict';
import { ITEMS,itemsWhere,fitsPart } from '../shared/items/registry.js';
import { appearance,heldWeapon } from '../client/render/weaponMesh.js';
import { fieldModel,partModel,magazineModel } from '../client/ui/fieldModels.js';
import { weaponLengths } from '../client/render/people.js';
import { THREE as T } from '../client/render/surface.js';
import { hardware } from '../client/render/drops.js';
import { stowedGeometry } from '../client/render/studio.js';
import { supplyModel } from '../client/render/supplyModels.js';

const beam='fit-meadow-beam',hail='rifle-hail';
const parts={
  [beam]:[[-9,35.2],[-7.8,10],[-8.5,9.85]],
  [hail]:[[0,464.27],[-100,20],[-28.5,28.5]]
};
const pistol=[[3,48],[-110,-22],[-12.5,12.5]];
const magazines={
  'long-smg-kite':[39,[153,184],[-119,-14],[-11.25,11.25]],
  'long-rifle-cirque':[8,[236,275],[-78,-14],[-10.8,10.8]],
  'long-rifle-rampart':[21,[207,246],[-104,-14],[-10.8,10.8]],
  'long-carbine-talus':[36,[207,258],[-108,-14],[-11,11]],
  'long-rifle-ash':[5,[236,275],[-69,-14],[-10.8,10.8]],
  'long-rifle-hail':[75,[187,265],[-114,-9],[-28.5,28.5]],
  'long-carbine-rook':[27,[207,246],[-95,-14],[-11,11]],
  'long-carbine-basin':[42,[207,282],[-115,-14],[-11.25,11.25]],
  'long-pistol-brno':[26,...pistol],
  'long-pistol-union':[12,...pistol]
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
  const f=key===hail?fieldModel(appearance(key),false,false,true):d.gunId?magazineModel(d):partModel(key,true);
  assert.deepEqual(bounds(f),d.gunId?ext.slice(1):ext,key);
  const mesh=hardware(d);
  geometry(mesh);
  assert(mesh.boundingBox.min.y>=0,key);
  shapes.add(JSON.stringify(f.map(face=>face.pts)));
  if(key===beam){
    assert.strictEqual(f,supplyModel(key));originals.set(key,structuredClone(f));
    // The green emitter sits inside a clear aperture.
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
  const lens=faces.filter(f=>f.part===beam&&f.lens);
  assert.equal(lens.length,1);
  const [cy,cz,r]=lens[0].lens;
  close(r,5.8065*(d.sidearm?.77:1),d.id);
  close(cy,d.sidearm?-14:-7,d.id);
  close(cz,d.sidearm?23:26,d.id);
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
assert.equal(mounts,71);
assert.equal(stows,71);
for(const [key,value] of originals)assert.deepEqual(partModel(key),value,key+' cache changed');

// Every level of detail must retain the original envelope and reload seat.
// The full jacket and optional shoulder stock are separate from the box.
const loadout=['fit-carriage-torch','fit-sidecar-handstop',beam,'fit-spindle-prism','fit-contour-rest','fit-vesper-tube'];
for(const [floor,studio] of [[false,false],[true,false],[false,true],[true,true]]){
  const model=(parts,state)=>fieldModel(appearance(hail,parts,state),false,floor,studio);
  const bare=model([],'out');
  assert.deepEqual(bounds(bare),[[0,studio?464.27:463],[-75,20],[-17.35,17.35]]);
  assert(bare.some(f=>f.stamp));
  for(const [state,y] of [['standard',-100],['extended',-114],['reserve',-127]]){
    const loaded=model([],state);
    assert.deepEqual(loaded.filter(f=>!f.mag),bare);
    assert.deepEqual(bounds(loaded.filter(f=>f.mag)),[[187,265],[y,-12],[-28.5,28.5]]);
    const full=model(loadout,state);
    for(const k of loadout.filter(k=>ITEMS[k].slot!=='stock')){
      assert(full.some(f=>f.part===k),k);
    }
    assert.deepEqual(full.filter(f=>!f.mag),model(loadout,'out'));
    assert.deepEqual(full.filter(f=>f.mag),loaded.filter(f=>f.mag));
  }
}
for(const id of ['rifle-sleet','rifle-anvil',hail]){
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
    assert.deepEqual(bounds(mag),[x,id===hail?[-114,-12]:y,z],key);
    assert.deepEqual(faces.filter(f=>!f.mag),fieldModel(appearance(id,mods,'out'),false,floor,studio),id);
    if(id!==hail&&studio)assert.deepEqual(mag,magazineModel(d),key);
    seen++;
  }
  for(const state of ['standard','extended','reserve','out']){
    checkHeld(ITEMS[id],mods,state);
    seen++;
  }
}
assert.equal(seen,80);
console.log('Longspur, 12 individual pickups,',mounts,'mounted fittings,',stows,'stowed, held and dropped configurations and',seen,'magazine states passed');
