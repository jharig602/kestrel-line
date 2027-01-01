import assert from 'node:assert/strict';
import { ITEMS, fitsPart, itemsWhere } from '../shared/items/registry.js';
import { fieldModel, finishes, magazineModel } from '../client/ui/fieldModels.js';
import { appearance, heldWeapon } from '../client/render/weaponMesh.js';
import { raster } from '../client/ui/armory.js';
import { hardware } from '../client/render/drops.js';
import { THREE as T } from '../client/render/surface.js';
import { makeHands } from '../client/render/hands.js';
import { fittedArmLayout, BONE_COUNT } from '../client/render/people.js';

// Illustration extents of the five original pickup models, including toes.
const models=[
  ['carbine-rook',152,.711,[[207,246],[-71,-14],[-11,11]]],
  ['smg-kite',98,.590,[[153,184],[-95,-14],[-11.25,11.25]]],
  ['rifle-rampart',152,.970,[[207,246],[-80,-14],[-10.8,10.8]]],
  ['pistol-union',22,.264,[[3,48],[-96,-22],[-12.5,12.5]]],
  ['pistol-zarya',22,.241,[[3,48],[-96,-22],[-12.5,12.5]]]
];
const extent=faces=>[0,1,2].map(k=>{
  const arr=faces.flatMap(f=>f.pts.map(p=>p[k]));
  return [Math.min(...arr),Math.max(...arr)].map(x=>+x.toFixed(6));
});
const images=new Set();
let states=0;
for(const [id,grip,length,box] of models){
  const def=ITEMS[id], mag=ITEMS[def.magId], span=finishes[id][0];
  const loose=magazineModel(mag), drop=hardware(mag);
  drop.computeBoundingBox();
  assert(drop.boundingBox.min.y>=0&&drop.index.count>0);
  for(const a of Object.values(drop.attributes))assert(a.array.every(Number.isFinite));
  drop.dispose();
  assert(loose.length&&loose.every(f=>f.mag));
  assert.deepEqual(extent(loose),box);
  for(const yaw of [.48,-2.61]){
    const pixels=raster(loose,296,230,yaw,.21,true);
    assert(pixels.some(n=>n));
    images.add(Buffer.from(pixels).toString('base64'));
  }
  const mods=itemsWhere(p=>p.type==='mod'&&fitsPart(def,p));
  const full=[...new Set(mods.map(p=>p.slot))].map(slot=>mods.find(p=>p.slot===slot).id);
  for(const floor of [true,false])for(const studio of [true,false]){
    const model=fieldModel(appearance(id,full),false,floor,studio);
    const fitted=model.filter(f=>f.mag);
    // Ensure the generic sidearm base and stripe never draw over the issue model.
    if(studio)assert.deepEqual(fitted,loose);
    assert.deepEqual(extent(fitted),box);
    for(const mod of full)assert(model.some(f=>f.part===mod));
    const empty=fieldModel(appearance(id,full,'out'),false,floor,studio);
    assert.deepEqual(model.filter(f=>!f.mag),empty,id);
  }
  for(const state of ['standard','extended','reserve','out']){
    const held=fieldModel(appearance(id,[],state),false,true);
    const m={p:[],n:[],i:[],uv:[],c:[],bones:[],hang([b]){this.bones.push(b);}};
    const tip=heldWeapon(m,id,[],state,0,0,length);
    assert(Math.abs(tip-(.33+length*(span-grip)/span))<1e-8);
    assert.equal(m.bones.includes(14),state!=='out');
    assert.equal(m.bones.filter(b=>b===14).length,
      held.filter(f=>f.mag).reduce((n,f)=>n+f.pts.length,0));
    assert(m.bones.every(b=>b===3||b===14));
    assert(m.p.every(Number.isFinite)&&m.n.every(Number.isFinite));
    states++;
  }
  // The actual reload action must withdraw the issue mesh and return it
  // to its seat without leaving the floorplate behind on the weapon bone.
  const bones=Array.from({length:BONE_COUNT},()=>new T.Bone());
  const pose=makeHands(bones,fittedArmLayout(id));
  const p={look:[1,'pmc',id],tools:[],age:0,prone:0,crouch:0};
  for(const t of [0,.28,.42,.82,1]){
    bones[3].position.set(0,.2,0);bones[3].rotation.set(0,0,0);
    pose(p,{kind:'reload',t});
    const draw=bones[14].position.length();
    assert(Number.isFinite(draw));
    if(t===.42)assert(draw>.1);
    if(t===0||t===1)assert(draw<1e-7);
  }
}
assert.equal(images.size,10);
console.log('Five individual magazines, both flanks, exact fitted and loose bounds,',states,'weapon states and timed reload bones passed');
