import assert from 'node:assert/strict';
import { WEAPONS } from '../shared/items/weapons.js';
import { ITEMS, itemsWhere, fitsPart } from '../shared/items/registry.js';
import { appearance, heldWeapon } from '../client/render/weaponMesh.js';
import { fieldModel, finishes, magazineModel } from '../client/ui/fieldModels.js';
import { fittedArmLayout, weaponLengths, BONE_COUNT } from '../client/render/people.js';
import { THREE as T } from '../client/render/surface.js';
import { makeHands } from '../client/render/hands.js';
import { hardware } from '../client/render/drops.js';

// Original art coordinates at each level of detail and rear hand anchors.
const entries=[
  ['pistol-volna',22,.213,[[3,48],[-96,-22],[-12.5,12.5]],[[-10,144.4],[-91,18]]],
  ['shotgun-stub',22,.339,null,[[-10,228],[-81,17]]],
  ['carbine-switch',152,.82,[[207,282],[-108,-14],[-11.25,11.25]],[[0,411],[-75,35.88]]],
  ['carbine-rime',181,.86,[[236,275],[-58,-14],[-10.8,10.8]]],
  ['rifle-sleet',152,.929,[[187,265],[-91,-12],[-28.5,28.5]]]
];
const bounds=faces=>[0,1,2].map(axis=>{
  const p=faces.flatMap(f=>f.pts.map(v=>v[axis]));
  return [Math.min(...p),Math.max(...p)].map(n=>+n.toFixed(6));
});
let states=0;
for(const [id,grip,length,magSize,bodySize] of entries){
  const def=ITEMS[id], span=finishes[id][0], single=id==='shotgun-stub';
  assert.equal(length,weaponLengths[id]);
  for(const floor of [true,false])for(const studio of [true,false]){
    const issued=fieldModel(appearance(id),false,floor,studio);
    const mag=issued.filter(f=>f.mag), frame=issued.filter(f=>!f.mag);
    const empty=fieldModel(appearance(id,[],'out'),false,floor,studio);
    assert.deepEqual(frame,empty,id+' moving geometry');
    if(bodySize){
      const carbine=id==='carbine-switch';
      const half=single?18:carbine?(studio?17:floor?16:16.55):(studio?16.57:14.9);
      const span=carbine&&studio?[0,412.27]:bodySize[0];
      assert.deepEqual(bounds(frame),[span,bodySize[1],[-half,half]]);
      assert(frame.some(f=>f.stamp));
    }
    if(single){
      assert.equal(mag.length,0);
      assert.equal(WEAPONS[id].magSize,1);
      assert(frame.some(f=>f.round?.[2]===9.57&&f.pts.some(([x])=>Math.abs(x-228)<1e-6)));
    }else{
      assert.deepEqual(bounds(mag),magSize);
      if(studio){
        const loose=magazineModel(ITEMS[def.magId]);
        if(id==='rifle-sleet'){
          // The top lip is hidden when seated. All installed faces must
          // still be on the loose Sleet and no generic box may overlap.
          assert.deepEqual(bounds(loose),[[187,265],[-91,-9],[-28.5,28.5]]);
          const visible=new Set(loose.map(f=>JSON.stringify(f)));
          assert(mag.every(f=>visible.has(JSON.stringify(f))));
        }else assert.deepEqual(mag,loose);
      }
    }
  }
  const mods=itemsWhere(p=>p.type==='mod'&&fitsPart(def,p));
  if(bodySize)for(const mod of mods.filter(p=>p.slot==='muzzle')){
    const built=fieldModel(appearance(id,[mod.id]),false,true);
    const socket=bounds(built.filter(f=>f.part===mod.id))[0][0];
    const barrel=bounds(built.filter(f=>!f.part&&f.round?.[0]===0))[0][1];
    assert(barrel>=socket,id+' gap at '+mod.id);
  }
  const parts=[...new Set(mods.map(p=>p.slot))].map(slot=>mods.find(p=>p.slot===slot).id);
  for(const state of single?['out']:['standard','extended','reserve','out']){
    const configured=fieldModel(appearance(id,parts,state),false,true);
    for(const part of parts)assert(configured.some(f=>f.part===part),id+'/'+part);
    const body={p:[],n:[],i:[],uv:[],c:[],bones:[],hang([b]){this.bones.push(b);}};
    const tip=heldWeapon(body,id,[],state,0,0,length);
    assert(Math.abs(tip-(.33+(span-grip)*length/span))<1e-8);
    assert(body.p.every(Number.isFinite)&&body.n.every(Number.isFinite));
    const moving=fieldModel(appearance(id,[],state),false,true).filter(f=>f.mag);
    assert.equal(body.bones.filter(b=>b===14).length,moving.reduce((s,f)=>s+f.pts.length,0));
    assert.equal(body.bones.includes(14),state!=='out');
    assert(body.bones.every(b=>b===3||b===14));
    states++;
  }
  const drop=hardware(bodySize?def:ITEMS[def.magId]);
  drop.computeBoundingBox();
  assert(drop.boundingBox.min.y>=0&&drop.index.count>0);
  for(const a of Object.values(drop.attributes))assert(a.array.every(Number.isFinite));
  drop.dispose();

  const bones=Array.from({length:BONE_COUNT},()=>new T.Bone());
  const pose=makeHands(bones,fittedArmLayout(id)), material=new T.MeshStandardMaterial();
  const p={look:[1,'pmc',id],tools:[],age:0,prone:0,crouch:0};
  for(const t of [0,.28,.42,.76,1]){
    bones[3].position.set(0,.2,0);bones[3].rotation.set(0,0,0);
    pose(p,{kind:single?'shell':'reload',t},material);
    const draw=bones[14].position.length();
    assert(bones.every(b=>[...b.position.toArray(),...b.quaternion.toArray()].every(Number.isFinite)));
    if(t===.42&&!single)assert(draw>.1);
    if(single||t===0||t===1)assert(draw<1e-7);
  }
  material.dispose();
}
console.log('Volna, Stub, Switchback, Rime and Sleet,',states,'states, fitted parts, magazine and shell reloads passed');
