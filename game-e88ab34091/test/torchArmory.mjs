import assert from 'node:assert/strict';
import { ITEMS,itemsWhere,fitsPart } from '../shared/items/registry.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { appearance,heldWeapon } from '../client/render/weaponMesh.js';
import { fieldModel,finishes,magazineModel } from '../client/ui/fieldModels.js';
import { fittedArmLayout,weaponLengths,BONE_COUNT } from '../client/render/people.js';
import { THREE as T } from '../client/render/surface.js';
import { makeHands } from '../client/render/hands.js';
import { hardware } from '../client/render/drops.js';
import { stowedGeometry } from '../client/render/studio.js';

const pistol=[[3,48],[-96,-22],[-12.5,12.5]];
// Standard magazine envelope, wrist anchor, length, and (for new bodies)
// the receiver's original vertical extent in local drawing units.
const hosts=[
  ['pistol-brno',pistol,22,.278,[-91,20]],
  ['shotgun-twin',null,22,.39,[-89,17]],
  ['revolver-torch',null,22,.233,[-88,27]],
  ['pistol-jade',pistol,22,.267,[-92,18]],
  ['revolver-marshal',null,22,.315,[-89,27]],
  ['rifle-anvil',[[187,265],[-103,-12],[-28.5,28.5]],152,1.051],
  ['rifle-hail',[[187,265],[-100,-12],[-28.5,28.5]],152,.906],
  ['rifle-rampart',[[207,246],[-80,-14],[-10.8,10.8]],152,.970,[-75,20]],
  ['pistol-crane',pistol,22,.258,[-92,18]],
  ['shotgun-weir',null,181,1.012,[-75,17]],
  ['smg-spur',[[153,184],[-88,-14],[-11.25,11.25]],98,.641,[-75,20]],
  ['rifle-spire',[[207,246],[-65,-14],[-10.8,10.8]],152,1.02]
];
const universal=['mod-midnight','mod-port','mod-fan','mod-rose'];
const shells={'shotgun-twin':2,'revolver-torch':5,'revolver-marshal':6,'shotgun-weir':8};
const rear={'pistol-brno':-3,'shotgun-twin':-7,'revolver-torch':-5,'revolver-marshal':-7,'pistol-crane':-7};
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
  const def=ITEMS[id],mag=def.magId,span=finishes[id][0];
  const mods=def.sidearm?universal:[...universal,'mod-fold','mod-ridge'];
  const heavy=id==='rifle-anvil'||id==='rifle-hail';
  const fitted=itemsWhere(p=>p.type==='mod'&&fitsPart(def,p));
  assert(mods.every(mod=>fitted.some(d=>d.id===mod)),id);
  for(const mod of fitted){
    const faces=fieldModel(appearance(id,[mod.id]),false,true);
    assert(faces.some(f=>f.part===mod.id),id+' '+mod.id);
    mounts++;
  }
  assert.equal(weaponLengths[id],length);
  const loose=mag?magazineModel(ITEMS[mag]):[];
  if(mag)assert.deepEqual(bounds(loose),heavy?[extent[0],[extent[1][0],-9],extent[2]]:extent,id);
  else assert.equal(WEAPONS[id].magSize,shells[id]);
  if(!frame){
    const key=JSON.stringify(loose.map(f=>[f.pts,f.color]));
    assert(!seen.has(key),'duplicate shell '+id);seen.add(key);
  }
  for(const floor of [false,true])for(const studio of [false,true]){
    const full=fieldModel(appearance(id),false,floor,studio);
    const body=full.filter(f=>!f.mag),moving=full.filter(f=>f.mag);
    assert.deepEqual(body,fieldModel(appearance(id,[],'out'),false,floor,studio),id);
    if(mag)assert.deepEqual(bounds(moving),extent,id);
    if(studio&&!heavy)assert.deepEqual(moving,loose,id);
    if(frame){
      const side=def.sidearm,wheel=id.startsWith('revolver-'),twin=id==='shotgun-twin';
      const end=span+(wheel?1:twin?2:side?2.4:studio?2.27:1);
      const z=wheel||twin?24.6:side?(studio?16.57:14.9):studio?17:floor?16:16.55;
      assert.deepEqual(bounds(body),[[rear[id]||0,end],frame,[-z,id==='rifle-rampart'?26:z]],id);
      assert(body.some(f=>f.stamp),id);
      if(wheel)assert.equal(new Set(body.filter(f=>f.round?.[2]===5.22).map(f=>JSON.stringify(f.round))).size,shells[id],id);
      if(twin)assert.deepEqual([...new Set(body.filter(f=>f.round?.[2]===9.39).map(f=>f.round[1]))],[-12.3,12.3]);
    }
  }
  const size=meshSize(stowedGeometry({id,slot:def.sidearm?'sidearm':'secondary',mods,magazine:mag}));
  assert(size.x<weaponLengths[id]+.25&&size.y<.25&&size.z<.46,id);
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
assert.equal(seen.size,3);
assert.equal(states,36);
console.log('Torch, nine weapons, three magazines,',states,'states, 12 drops and stowed meshes,',mounts,'compatible attachment checks passed');
