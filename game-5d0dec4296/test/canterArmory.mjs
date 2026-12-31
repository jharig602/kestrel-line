import assert from 'node:assert/strict';
import { ITEMS,itemsWhere,fitsPart } from '../shared/items/registry.js';
import { appearance,heldWeapon } from '../client/render/weaponMesh.js';
import { fieldModel,finishes,partModel,magazineModel } from '../client/ui/fieldModels.js';
import { weaponLengths } from '../client/render/people.js';
import { THREE as T } from '../client/render/surface.js';
import { hardware } from '../client/render/drops.js';
import { stowedGeometry } from '../client/render/studio.js';
import { supplyModel } from '../client/render/supplyModels.js';

const parts={
  'fit-signal-red-dot':[[-9,31.2],[-7.35,10],[-8.5,9.4]],
  'fit-canter-rail':[[0,58],[-32.66854,5.5],[-12,14.5]],
  'fit-night-ferry-can':[[0,111],[-16,16],[-16,16]],
  'fit-contour-rest':[[-1,133],[-48.21706,10.5],[-13,15.5]],
  'fit-tackle-fold':[[-1,133],[-37,4],[-13,15.5]],
  'fit-slope-magnifier':[[-21,41.25],[-4.5,37.6],[-15,15]],
  'fit-spindle-prism':[[-21,39],[-4.5,36.36],[-14,14]],
  'fit-vesper-tube':[[0,100],[-13,13],[-13,13]]
};
const optics={
  'fit-signal-red-dot':[5.451],
  'fit-slope-magnifier':[9.24,11.85],
  'fit-spindle-prism':[8.43,11.06]
};
const magazines={
  'long-rifle-breakwater':[39,[207,258],[-118,-14],[-10.8,10.8]],
  'long-carbine-slate':[38,[207,246],[-105,-14],[-10.8,10.8]],
  'long-rifle-sleet':[66,[187,265],[-105,-9],[-28.5,28.5]],
  'long-smg-dart':[30,[146,176],[-94,-14],[-10.8,10.8]]
};
const groups=[
  ['fit-canter-rail','fit-signal-red-dot','fit-slope-magnifier','fit-contour-rest','fit-night-ferry-can'],
  ['fit-spindle-prism','fit-tackle-fold','fit-vesper-tube']
];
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
    // Check the clear ring at the face of both panes and the diode.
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
let mounts=0,stows=0;
for(const d of itemsWhere(o=>o.type==='weapon')){
  const [length,,,,kind]=finishes[d.id];
  const x=['compact','wire'].includes(kind)?79:['hunter','pump','double'].includes(kind)?162:133;
  for(const group of groups){
    const mods=group.filter(k=>fitsPart(d,ITEMS[k]));
    const faces=fieldModel(appearance(d.id,mods),false,true);
    for(const key of mods){
      const slot=ITEMS[key].slot;
      const fitted=faces.filter(f=>f.part===key);
      assert(fitted.length>50&&fitted.every(f=>!f.mag),d.id+' '+key);
      const scale=d.sidearm?(slot==='optic'?.68:slot==='muzzle'?.83:.77):1;
      const lens=fitted.filter(f=>f.lens);
      assert.equal(lens.length,optics[key]?.length||0);
      for(const [j,f] of lens.entries()){
        const [cy,cz,r]=f.lens;
        close(r,optics[key][j]*scale,key);
        close(cz,slot==='laser'?(d.sidearm?23:26):0,key);
        for(const p of f.pts)close(Math.hypot(p[1]-cy,p[2]-cz),r,key);
      }
      if(slot==='muzzle')close(bounds(fitted)[0][1],length-2+parts[key][0][1]*scale,key);
      if(slot==='stock'){
        assert.deepEqual(bounds(fitted)[0],[-1,x+1]);
        if(key==='fit-contour-rest'){
          const run=x*.451-12;
          close(bounds(fitted)[1][0],+Math.min(-48,-43-6*run/Math.hypot(run,27)).toFixed(5),d.id);
        }
      }
      mounts++;
    }
    const size=geometry(stowedGeometry({id:d.id,slot:d.sidearm?'sidearm':'secondary',mods,magazine:d.magId}));
    assert(size.x<weaponLengths[d.id]+.33&&size.y<.25&&size.z<.49,d.id);
    stows++;
  }
}
assert.equal(mounts,517);assert.equal(stows,142);
for(const [key,value] of originals)assert.deepEqual(partModel(key),value,key+' cache changed');
// The lower clamp clears the projecting belt boxes. Its upper lip retains
// the exact factory hardpoint and the outside dimensions of the loose rail.
for(const host of ['rifle-sleet','rifle-anvil','rifle-hail']){
  for(const shape of ['standard','extended','reserve']){
    const model=fieldModel(appearance(host,['fit-canter-rail'],shape),false,false,true);
    const mag=model.filter(f=>f.mag).flatMap(f=>f.pts);
    assert(mag.every(p=>p[0]<=265+1e-6));
    for(const face of model.filter(f=>f.part==='fit-canter-rail')){
      for(const [x,y] of face.pts)if(x<266.5)assert(y>-19.6,host+' upper clamp');
    }
    assert(mag.filter(p=>p[0]>265-1e-6).every(p=>p[1]<=-19.7),host+' recessed box');
  }
}
let seen=0;
for(const [key,[capacity,x,y,z]] of Object.entries(magazines)){
  const d=ITEMS[key],id=d.gunId;
  assert.equal(ITEMS[id].extendedId,key);
  assert.equal(d.capacity,capacity);
  for(const [floor,studio] of [[false,false],[true,false],[false,true],[true,true]]){
    const faces=fieldModel(appearance(id,groups[0],'extended'),false,floor,studio);
    const mag=faces.filter(f=>f.mag);
    assert.deepEqual(bounds(mag),[x,id==='rifle-sleet'?[-105,-12]:y,z],key);
    assert.deepEqual(faces.filter(f=>!f.mag),fieldModel(appearance(id,groups[0],'out'),false,floor,studio),id);
    if(id!=='rifle-sleet'&&studio)assert.deepEqual(mag,magazineModel(d),key);
    seen++;
  }
  for(const state of ['standard','extended','reserve','out']){
    const faces=fieldModel(appearance(id,groups[0],state),false,true);
    const actor={p:[],n:[],i:[],uv:[],c:[],bones:[],hang([b]){this.bones.push(b);}};
    const end=heldWeapon(actor,id,groups[0],state,0,0,weaponLengths[id]);
    assert(end>0&&actor.p.every(Number.isFinite)&&actor.n.every(Number.isFinite));
    assert.equal(actor.bones.includes(14),state!=='out');
    assert.equal(actor.bones.filter(b=>b===14).length,faces.filter(f=>f.mag).reduce((n,f)=>n+f.pts.length,0));
    seen++;
  }
}
console.log('Canter, 12 individual pickups,',mounts,'installed parts,',stows,'stowed configurations and',seen,'magazine states passed');
