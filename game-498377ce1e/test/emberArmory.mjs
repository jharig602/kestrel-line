import assert from 'node:assert/strict';
import { ITEMS,itemsWhere,fitsPart } from '../shared/items/registry.js';
import { appearance,heldWeapon } from '../client/render/weaponMesh.js';
import { fieldModel,finishes,partModel,magazineModel } from '../client/ui/fieldModels.js';
import { fittedArmLayout,weaponLengths,BONE_COUNT } from '../client/render/people.js';
import { THREE as T } from '../client/render/surface.js';
import { makeHands } from '../client/render/hands.js';
import { hardware } from '../client/render/drops.js';
import { stowedGeometry } from '../client/render/studio.js';

const pistol=[[3,48],[-96,-22],[-12.5,12.5]];
// Standard magazine envelope, wrist anchor, length, and (for new bodies)
// the receiver's original vertical extent in local drawing units.
const hosts=[
  ['pistol-crane',pistol,22,.258],
  ['rifle-cirque',[[236,275],[-54,-14],[-10.8,10.8]],181,1.112,[-75,20]],
  ['carbine-rook',[[207,246],[-71,-14],[-11,11]],152,.711,[-75,30.44]],
  ['rifle-pike',[[236,275],[-49,-14],[-10.8,10.8]],181,1.09],
  ['smg-kite',[[153,184],[-95,-14],[-11.25,11.25]],98,.59,[-75,20]],
  ['smg-dart',[[146,176],[-70,-14],[-10.8,10.8]],98,.51,[-75,20]],
  ['pistol-fjord',pistol,22,.284,[-92,21]],
  ['pistol-adler',pistol,22,.272,[-92,22]]
];
const universal=['mod-ember','mod-fan','mod-rose'];
const mounted=(d,palm='mod-ridge')=>d.sidearm ? universal : [...universal,'mod-fold',palm];
const bounds=faces=>[0,1,2].map(axis=>{
  const v=faces.flatMap(f=>f.pts.map(p=>p[axis]));
  return [Math.min(...v),Math.max(...v)].map(n=>+n.toFixed(6));
});
const approx=(a,b,id)=>assert(Math.abs(a-b)<1e-6,id+' '+a+' vs '+b);
function meshSize(geo,drop){
  geo.computeBoundingBox();
  assert(geo.index.count>0);
  for(const a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite));
  if(drop)assert(geo.boundingBox.min.y>=0);
  const size=geo.boundingBox.getSize(new T.Vector3());
  assert(size.x>0&&size.y>0&&size.z>0);
  geo.dispose();
  return size;
}
let states=0,mounts=0;
const seen=new Set();
for(const [id,extent,grip,length,frame] of hosts){
  const mag=ITEMS[id].magId,span=finishes[id][0];
  assert.equal(weaponLengths[id],length);
  const mods=mounted(ITEMS[id]),loose=magazineModel(ITEMS[mag]);
  assert.deepEqual(bounds(loose),extent,id);
  if(!frame){
    const key=JSON.stringify(loose.map(f=>[f.pts,f.color]));
    assert(!seen.has(key),'duplicate shell '+id);seen.add(key);
  }
  for(const floor of [false,true])for(const studio of [false,true]){
    const full=fieldModel(appearance(id),false,floor,studio);
    const body=full.filter(f=>!f.mag),moving=full.filter(f=>f.mag);
    assert.deepEqual(body,fieldModel(appearance(id,[],'out'),false,floor,studio),id);
    assert.deepEqual(bounds(moving),extent,id);
    if(studio)assert.deepEqual(moving,loose,id);
    if(frame){
      const side=ITEMS[id].sidearm;
      const end=span+(side?2.4:studio?2.27:1),half=side?(studio?16.57:14.9):studio?17:floor?16:16.55;
      assert.deepEqual(bounds(body),[[id==='pistol-fjord'?-7:0,end],frame,id==='rifle-cirque'?[-24,26]:[-half,half]],id);
      assert(body.some(f=>f.stamp),id);
    }
  }
  for(const state of ['standard','extended','reserve','out']){
    const faces=fieldModel(appearance(id,mods,state),false,true);
    const actor={p:[],n:[],i:[],uv:[],c:[],bones:[],hang([bone]){this.bones.push(bone);}};
    const tip=heldWeapon(actor,id,mods,state,0,0,length);
    approx(tip,.33+(bounds(faces.filter(f=>f.part===mods[0]))[0][1]-grip)*length/span,id);
    assert(actor.p.every(Number.isFinite)&&actor.n.every(Number.isFinite));
    assert.equal(actor.bones.includes(14),state!=='out');
    assert.equal(actor.bones.filter(b=>b===14).length,faces.filter(f=>f.mag).reduce((s,f)=>s+f.pts.length,0));
    states++;
  }
  meshSize(hardware(ITEMS[frame?id:mag]),true);
  const bones=Array.from({length:BONE_COUNT},()=>new T.Bone());
  const pose=makeHands(bones,fittedArmLayout(id)),material=new T.MeshStandardMaterial();
  const p={look:[1,'pmc',id],tools:[],age:0,prone:0,crouch:0};
  for(const t of [0,.29,.42,.76,1]){
    bones[3].position.set(0,.2,0);bones[3].rotation.set(0,0,0);
    pose(p,{kind:'reload',t},material);
    const draw=bones[14].position.length();
    assert(bones.every(b=>[...b.position.toArray(),...b.quaternion.toArray()].every(Number.isFinite)));
    if(t===.42)assert(draw>.1);
    if(t===0||t===1)assert(draw<1e-7);
  }
  material.dispose();
}
assert.equal(seen.size,2);
const looseParts={
  'mod-fold':[[-1,141],[-45,4],[-15,15]],
  'mod-fan':[[-1.3,32.73],[-21.1,21.1],[-21.1,21.1]],
  'mod-ridge':[[-3,30],[-49,3],[-13.4,13.4]],
  'mod-hook':[[-7,39],[-35,3],[-13.4,13.4]],
  'mod-rose':[[0,39.73],[-9,13],[-13,13]],
  'mod-ember':[[-.12,45.21],[-12,12],[-12,12]]
};
for(const [id,extent] of Object.entries(looseParts)){
  for(const studio of [false,true])assert.deepEqual(bounds(partModel(id,studio)),extent,id);
  meshSize(hardware(ITEMS[id]),true);
}
for(const d of itemsWhere(d=>d.type==='weapon')){
  const id=d.id;
  for(const grip of d.sidearm?['mod-ridge']:['mod-ridge','mod-hook']){
    const mods=mounted(d,grip);
    assert(mods.every(id=>fitsPart(d,ITEMS[id])));
    const faces=fieldModel(appearance(id,mods),false,true);
    for(const part of mods){
      const attachment=faces.filter(f=>f.part===part);
      assert(attachment.length>25,part+' on '+id);
      const lens=attachment.find(f=>f.lens);
      if(part==='mod-fan'||part==='mod-rose'){
        const radius=part==='mod-fan'?15.39:6.48;
        approx(lens.lens[2],radius*(d.sidearm?.77:1),id);
        assert.equal(Math.sign(lens.lens[1]),part==='mod-fan'?-1:1,id);
      }
      if(part==='mod-ember'){
        const muzzle=bounds(attachment),scale=d.sidearm?.83:1;
        approx(muzzle[0][0],finishes[id][0]-2-.12*scale,id);
        approx(muzzle[0][1],finishes[id][0]-2+45.21*scale,id);
      }
      if(grip==='mod-ridge'||part==='mod-hook')mounts++;
    }
    const size=meshSize(stowedGeometry({id,slot:d.sidearm?'sidearm':'secondary',mods,magazine:d.magId}));
    assert(size.x<weaponLengths[id]+.25&&size.y<.24&&size.z<.46,id);
  }
}
assert.equal(mounts,351);
console.log('Ember, six guns and two magazines,',states,'states, 14 drops and',mounts,'mounted and stowed fitting checks passed');
