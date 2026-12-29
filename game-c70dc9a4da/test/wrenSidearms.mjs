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
const sidearmMag=[[3,48],[-96,-22],[-12.5,12.5]];
const entries=[
  ['pistol-volna',22,.213,sidearmMag],
  ['smg-spur',98,.641,[[153,184],[-88,-14],[-11.25,11.25]]],
  ['revolver-wren',22,.206,null,[[-10,138],[-75,27]]],
  ['pistol-union',22,.264,sidearmMag,[[-10,178.4],[-91,18]]],
  ['pistol-zarya',22,.241,sidearmMag,[[-5,163.4],[-91,18]]]
];
const bounds=faces=>[0,1,2].map(axis=>{
  const p=faces.flatMap(f=>f.pts.map(v=>v[axis]));
  return [Math.min(...p),Math.max(...p)].map(n=>+n.toFixed(6));
});
let states=0;
for(const [id,grip,length,magSize,bodySize] of entries){
  const def=ITEMS[id], span=finishes[id][0], wheel=id==='revolver-wren';
  assert.equal(length,weaponLengths[id]);
  for(const floor of [true,false])for(const studio of [true,false]){
    const issued=fieldModel(appearance(id),false,floor,studio);
    const mag=issued.filter(f=>f.mag), frame=issued.filter(f=>!f.mag);
    const empty=fieldModel(appearance(id,[],'out'),false,floor,studio);
    assert.deepEqual(frame,empty,id+' moving geometry');
    if(bodySize){
      const half=wheel?24.6:studio?16.57:14.9;
      assert.deepEqual(bounds(frame),[...bodySize,[-half,half]]);
      assert(frame.some(f=>f.stamp));
    }
    if(wheel){
      assert.equal(mag.length,0);
      const chambers=new Set(frame.filter(f=>f.round?.[2]===5.16).map(f=>f.round.slice(0,2).join('/')));
      assert.equal(chambers.size,WEAPONS[id].magSize);
    }else{
      assert.deepEqual(bounds(mag),magSize);
      if(studio)assert.deepEqual(mag,magazineModel(ITEMS[def.magId]));
    }
  }
  const mods=itemsWhere(p=>p.type==='mod'&&fitsPart(def,p));
  if(bodySize)for(const mod of mods.filter(p=>p.slot==='muzzle')){
    const built=fieldModel(appearance(id,[mod.id]),false,true);
    const socket=bounds(built.filter(f=>f.part===mod.id))[0][0];
    const barrel=bounds(built.filter(f=>!f.part&&f.round?.[0]===(wheel?1:0)))[0][1];
    assert(barrel>=socket,id+' gap at '+mod.id);
  }
  const parts=[...new Set(mods.map(p=>p.slot))].map(slot=>mods.find(p=>p.slot===slot).id);
  for(const state of wheel?['out']:['standard','extended','reserve','out']){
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
    pose(p,{kind:wheel?'shell':'reload',t},material);
    const draw=bones[14].position.length();
    assert(bones.every(b=>[...b.position.toArray(),...b.quaternion.toArray()].every(Number.isFinite)));
    if(t===.42&&!wheel)assert(draw>.1);
    if(wheel||t===0||t===1)assert(draw<1e-7);
  }
  material.dispose();
}
console.log('Wren, Union, Zarya, Volna and Spur,',states,'states, five chambers, mounted parts, magazine and shell reloads passed');
