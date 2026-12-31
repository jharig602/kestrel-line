import assert from 'node:assert/strict';
import { ITEMS,itemsWhere,fitsPart } from '../shared/items/registry.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { appearance,heldWeapon } from '../client/render/weaponMesh.js';
import { fieldModel,finishes,partModel,magazineModel } from '../client/ui/fieldModels.js';
import { weaponLengths,fittedArmLayout,BONE_COUNT } from '../client/render/people.js';
import { THREE as T } from '../client/render/surface.js';
import { makeHands } from '../client/render/hands.js';
import { hardware } from '../client/render/drops.js';
import { stowedGeometry } from '../client/render/studio.js';
import { supplyModel } from '../client/render/supplyModels.js';

const round=x=>+x.toFixed(5);
const bounds=faces=>[0,1,2].map(k=>{
  const v=faces.flatMap(f=>f.pts.map(p=>p[k]));
  return [Math.min(...v),Math.max(...v)].map(round);
});
const geometry=(geo,drop)=>{
  geo.computeBoundingBox();
  assert(geo.index.count>0);
  for(const a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite));
  if(drop)assert(geo.boundingBox.min.y>=0);
  const size=geo.boundingBox.getSize(new T.Vector3());
  assert(size.x>0&&size.y>0&&size.z>0);
  geo.dispose();
  return size;
};
const parts={
  'mod-hollow':[[-.12,86.21],[-15,15],[-15,15]],
  'fit-cabin-pad':[[-1,133],[-51,2],[-13,15.5]],
  'fit-forge-handguard':[[0,73],[-20,5.5],[-12,14.5]],
  'fit-stove-can':[[0,55],[-12,12],[-12,12]],
  'fit-spool-suppressor':[[0,86],[-14,14],[-14,14]],
  'fit-pylon-stock':[[-1,133],[-40,2],[-13,15.5]],
  'fit-pinecone-hush':[[0,74],[-15,15],[-15,15]],
  'fit-ledger-dot':[[-15.5,33.5],[-4.5,29.4],[-11.5,13.5]],
  'fit-parade-reflex':[[-8.5,26.5],[-4.5,35],[-16.5,16.5]],
  'fit-tailboard-stock':[[-1,133],[-44.28098,2],[-13,15.5]],
  'fit-bluebell-pointer':[[-9,27.2],[-6.9,10],[-8.5,8.95]]
};
const known=new Map(),silhouettes=new Set();
for(const [id,extent] of Object.entries(parts)){
  const item=ITEMS[id];
  for(const studio of [true,false])assert.deepEqual(bounds(partModel(id,studio)),extent,id);
  const loose=partModel(id);
  if(item.lineSupply)assert.strictEqual(loose,supplyModel(id));
  known.set(id,structuredClone(loose));
  silhouettes.add(JSON.stringify(loose.map(f=>f.pts)));
  geometry(hardware(item),true);
}
assert.equal(silhouettes.size,11);
const sets=[
  ['mod-hollow','fit-ledger-dot','fit-bluebell-pointer','fit-forge-handguard','fit-cabin-pad'],
  ['fit-stove-can','fit-parade-reflex','fit-pylon-stock'],
  ['fit-spool-suppressor','fit-tailboard-stock'],
  ['fit-pinecone-hush']
];
let mounts=0;
for(const gun of itemsWhere(d=>d.type==='weapon')){
  const {id,sidearm}=gun;
  for(const keys of sets){
    const mods=keys.filter(k=>fitsPart(gun,ITEMS[k]));
    const faces=fieldModel(appearance(id,mods),false,true);
    for(const part of mods){
      const mounted=faces.filter(f=>f.part===part),slot=ITEMS[part].slot;
      assert(mounted.length>25,part+' on '+id);
      const limits=bounds(mounted);
      if(slot==='muzzle'){
        const end=finishes[id][0]-2+parts[part][0][1]*(sidearm?.83:1);
        assert.equal(limits[0][1],round(end));
      }else if(slot==='stock'){
        assert(!sidearm);
        if(part==='fit-tailboard-stock')assert.equal(mounted.length,known.get(part).length,id+' changed the rib count');
        const kind=finishes[id][4],x=['wire','compact'].includes(kind)?79:['pump','double','hunter'].includes(kind)?162:133;
        assert.deepEqual(limits[0],[-1,x+1]);
      }else if(slot==='optic'||slot==='laser'){
        const lenses=mounted.filter(f=>f.lens);
        assert.equal(lenses.length,slot==='optic'?2:1);
        assert(lenses.every(f=>f.lens.every(Number.isFinite)));
        assert(lenses.every(f=>f.lens[1]===(slot==='optic'?0:sidearm?23:26)));
      }
      mounts++;
    }
    const size=geometry(stowedGeometry({id,slot:sidearm?'sidearm':'secondary',mods,magazine:gun.magId}));
    assert(size.x<weaponLengths[id]+.25&&size.y<.25&&size.z<.46,id);
  }
}
assert.equal(mounts,669);
for(const [id,original] of known)assert.deepEqual(partModel(id),original,id+' transformed cached faces');
const boar='shotgun-boar',breaker='rifle-breakwater',mag=ITEMS[breaker].magId;
assert.equal(WEAPONS[boar].magSize,9);
assert.equal(WEAPONS[breaker].magSize,26);
const loose=magazineModel(ITEMS[mag]);
assert.deepEqual(bounds(loose),[[207,258],[-94,-14],[-10.8,10.8]]);
for(const floor of [false,true])for(const studio of [false,true]){
  const frame=fieldModel(appearance(boar),false,floor,studio),z=studio?17:floor?16:16.55;
  assert.deepEqual(bounds(frame),[[0,studio?537.27:536],[-75,17],[-z,z]]);
  assert(frame.some(f=>f.stamp)&&!frame.some(f=>f.mag));
  const full=fieldModel(appearance(breaker),false,floor,studio);
  assert.deepEqual(full.filter(f=>!f.mag),fieldModel(appearance(breaker,[],'out'),false,floor,studio));
  assert.deepEqual(bounds(full.filter(f=>f.mag)),bounds(loose));
  if(studio)assert.deepEqual(full.filter(f=>f.mag),loose);
}
geometry(hardware(ITEMS[boar]),true);geometry(hardware(ITEMS[mag]),true);
for(const [id,grip,length] of [[boar,181,1.049],[breaker,152,.96]]){
  assert.equal(weaponLengths[id],length);
  for(const state of id===boar?['out']:['standard','out','extended','reserve']){
    const actor={p:[],n:[],i:[],uv:[],c:[],bones:[],hang([bone]){this.bones.push(bone);}};
    const tip=heldWeapon(actor,id,sets[0],state,0,0,length);
    const span=finishes[id][0];
    assert(Math.abs(tip-(.33+(span-2+86.21-grip)*length/span))<1e-6);
    assert(actor.p.every(Number.isFinite)&&actor.n.every(Number.isFinite));
    assert.equal(actor.bones.includes(14),state!=='out');
  }
  const bones=Array.from({length:BONE_COUNT},()=>new T.Bone());
  const pose=makeHands(bones,fittedArmLayout(id)),material=new T.MeshStandardMaterial();
  const p={look:[1,'pmc',id],tools:[],age:0,prone:0,crouch:0};
  for(const t of [0,.27,.42,.77,1]){
    bones[3].position.set(0,.2,0);bones[3].rotation.set(0,0,0);
    pose(p,{kind:id===boar?'shell':'reload',t},material);
    assert(bones.every(b=>[...b.position.toArray(),...b.quaternion.toArray()].every(Number.isFinite)));
    const draw=bones[14].position.length();
    if(id===breaker&&t===.42)assert(draw>.1);
    if(id===boar||t===0||t===1)assert(draw<1e-7);
  }
  material.dispose();
}
console.log('Hollow, 13 pickups, five live magazine and shell states, 596 fitted examples, 240 stowed sets and cache identity checks passed');
