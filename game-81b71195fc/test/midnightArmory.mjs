import assert from 'node:assert/strict';
import { ITEMS,itemsWhere,fitsPart } from '../shared/items/registry.js';
import { WEAPONS } from '../shared/items/weapons.js';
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
  ['shotgun-alder',null,181,.922,[-47,17]],
  ['pistol-fjord',pistol,22,.284],
  ['smg-dart',[[146,176],[-70,-14],[-10.8,10.8]],98,.51],
  ['carbine-summit',[[207,282],[-96,-14],[-11.25,11.25]],152,.959,[-75,20]],
  ['pistol-brno',pistol,22,.278],
  ['pistol-adler',pistol,22,.272],
  ['smg-pipit',[[146,176],[-76,-14],[-10.8,10.8]],98,.45,[-75,20]],
  ['pistol-jade',pistol,22,.267],
  ['pistol-gilt',pistol,22,.342,[-92,23]],
  ['smg-swift',[[146,176],[-105,-14],[-11,11]],98,.684,[-75,35.2]],
  ['shotgun-heath',null,181,.79,[-46,17]],
  ['carbine-basin',[[207,282],[-91,-14],[-11.25,11.25]],152,.943]
];
const mods=['mod-midnight','mod-port'];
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
  const loose=mag?magazineModel(ITEMS[mag]):[];
  if(mag)assert.deepEqual(bounds(loose),extent,id);
  else assert.equal(WEAPONS[id].magSize,id==='shotgun-alder'?5:2);
  if(!frame){
    const key=JSON.stringify(loose.map(f=>[f.pts,f.color]));
    assert(!seen.has(key),'duplicate shell '+id);seen.add(key);
  }
  for(const floor of [false,true])for(const studio of [false,true]){
    const full=fieldModel(appearance(id),false,floor,studio);
    const body=full.filter(f=>!f.mag),moving=full.filter(f=>f.mag);
    assert.deepEqual(body,fieldModel(appearance(id,[],'out'),false,floor,studio),id);
    if(mag)assert.deepEqual(bounds(moving),extent,id);
    if(studio)assert.deepEqual(moving,loose,id);
    if(frame){
      const side=ITEMS[id].sidearm;
      const end=span+(side?2.4:studio?2.27:1),half=side?(studio?16.57:14.9):studio?17:floor?16:16.55;
      assert.deepEqual(bounds(body),[[0,end],frame,[-half,half]],id);
      assert(body.some(f=>f.stamp),id);
    }
    if(id==='shotgun-heath'){
      const bores=body.filter(f=>f.round?.[2]===5.99);
      assert.deepEqual([...new Set(bores.map(f=>f.round[1]))],[-7.34,7.34]);
    }
  }
  for(const state of mag?['standard','extended','reserve','out']:['out']){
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
    pose(p,{kind:mag?'reload':'shell',t},material);
    const draw=bones[14].position.length();
    assert(bones.every(b=>[...b.position.toArray(),...b.quaternion.toArray()].every(Number.isFinite)));
    if(mag&&t===.42)assert(draw>.1);
    if(!mag||t===0||t===1)assert(draw<1e-7);
  }
  material.dispose();
}
assert.equal(seen.size,6);
assert.deepEqual(bounds(partModel(mods[0],true)),[[-.12,104.21],[-16,16],[-16,16]]);
assert.deepEqual(bounds(partModel(mods[1],true)),[[-14,22],[-.4,29],[-13.8,13.8]]);
for(const id of mods)meshSize(hardware(ITEMS[id]),true);
for(const d of itemsWhere(d=>d.type==='weapon')){
  assert(mods.every(id=>fitsPart(d,ITEMS[id])));
  const id=d.id,faces=fieldModel(appearance(id,mods),false,true);
  const lens=faces.filter(f=>f.part===mods[1]&&f.lens);
  assert.equal(lens.length,2,id);
  for(const f of lens)approx(f.lens[2],9.15*(d.sidearm?.68:1),id);
  const muzzle=bounds(faces.filter(f=>f.part===mods[0])),scale=d.sidearm?.83:1;
  approx(muzzle[0][0],finishes[id][0]-2-.12*scale,id);
  approx(muzzle[0][1],finishes[id][0]-2+104.21*scale,id);
  const size=meshSize(stowedGeometry({id,slot:d.sidearm?'sidearm':'secondary',mods,magazine:d.magId}));
  assert(size.x<weaponLengths[id]+.25&&size.y<.17&&size.z<.46,id);
  mounts+=2;
}
assert.equal(mounts,142);
console.log('Midnight, six guns and six magazines,',states,'states, 14 drops and',mounts,'mounted and stowed fitting checks passed');
