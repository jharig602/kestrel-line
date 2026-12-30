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

// The original body and moving magazine limits, trigger anchor and
// equipped length. Cases without a frame use an existing receiver.
const hosts=[
  ['carbine-rime',[[236,275],[-58,-14],[-10.8,10.8]],181,.86,[-46,20]],
  ['smg-tug',[[153,184],[-105,-14],[-11.25,11.25]],98,.59,[-75,34.52]],
  ['carbine-slate',[[207,246],[-81,-14],[-10.8,10.8]],152,.77],
  ['carbine-larch',[[236,275],[-64,-14],[-10.8,10.8]],181,.93,[-47,20]],
  ['rifle-ash',[[236,275],[-45,-14],[-10.8,10.8]],181,1.147],
  ['smg-shrew',[[146,176],[-79,-14],[-11,11]],98,.565,[-75,20]],
  ['rifle-registrar',[[207,246],[-67,-14],[-10.8,10.8]],152,1.06],
  ['revolver-bison',null,22,.355,[-89,27]],
  ['rifle-sleet',[[187,265],[-91,-12],[-28.5,28.5]],152,.929,[-75,23]]
];
const universal=['mod-midnight','mod-alpine','mod-tower','mod-lime'];
const mounted=d=>d.sidearm?universal:[...universal,'mod-ash','mod-ridge'];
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
  const mods=mounted(def);
  const heavy=id==='rifle-sleet';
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
  else assert.equal(WEAPONS[id].magSize,7);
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
      const compact=id.startsWith('smg-'),wheel=id==='revolver-bison';
      const end=span+(wheel?1:studio?2.27:1);
      const z=wheel?24.6:heavy?17.35:compact?(studio?17:floor?16:16.55):24;
      assert.deepEqual(bounds(body),[[wheel?-5:0,end],frame,[-z,z]],id);
      assert(body.some(f=>f.stamp),id);
      if(wheel)assert.equal(new Set(body.filter(f=>f.round?.[2]===5.47).map(f=>JSON.stringify(f.round))).size,7,id);
      if(compact){
        const u=id==='smg-shrew'?210:224,sill=id==='smg-shrew'?-21:-22.5;
        const contact=body.filter(f=>f.pts.some(p=>p[0]<=u)&&f.pts.some(p=>p[0]>=u));
        assert(contact.length>0);
        approx(bounds(contact)[1][0],sill,id);
      }
    }
  }
  const size=meshSize(stowedGeometry({id,slot:def.sidearm?'sidearm':'secondary',mods,magazine:mag}));
  assert(size.x<weaponLengths[id]+.25&&size.y<.25&&size.z<.46,id);
  for(const state of mag?['standard','extended','reserve','out']:['out']){
    const faces=fieldModel(appearance(id,mods,state),false,true);
    if(heavy&&state!=='out'){
      const extra=state==='reserve'?27:state==='extended'?14:0;
      assert.deepEqual(bounds(faces.filter(f=>f.mag)),[[187,265],[-91-extra,-12],[-28.5,28.5]]);
    }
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
assert.equal(states,33);
const looseParts={
  'mod-ash':[[0,143],[-48,14],[-16.5,16.5]],
  'mod-alpine':[[-62.3,71.73],[-.4,37],[-18,18]],
  'mod-tower':[[-1.3,65.73],[-15.1,15.1],[-15.1,15.1]],
  'mod-lime':[[0,53.73],[-9,13],[-13,13]]
};
for(const [id,extent] of Object.entries(looseParts)){
  for(const studio of [false,true])assert.deepEqual(bounds(partModel(id,studio)),extent,id);
  meshSize(hardware(ITEMS[id]),true);
}
let fittings=0;
for(const def of itemsWhere(d=>d.type==='weapon')){
  const {id,sidearm}=def,mods=mounted(def);
  assert(mods.every(k=>fitsPart(def,ITEMS[k])));
  const faces=fieldModel(appearance(id,mods),false,true);
  for(const k of Object.keys(looseParts)){
    const part=faces.filter(f=>f.part===k);
    if(k==='mod-ash'&&sidearm){assert(!part.length);continue}
    assert(part.length>30,k+' on '+id);
    if(k==='mod-ash'){
      const kind=finishes[id][4];
      const x=['compact','wire'].includes(kind)?79:['hunter','double','pump'].includes(kind)?162:133;
      assert.deepEqual(bounds(part),[[0,x+10],[-48,14],[-16.5,16.5]]);
    }else{
      const scope=k==='mod-alpine',lamp=k==='mod-tower',r=scope?13.86:lamp?8.67:5.34;
      const lens=part.filter(f=>f.lens);
      assert.equal(lens.length,scope?2:1);
      approx(lens.at(-1).lens[2],r*(sidearm?(scope?.68:.77):1),id);
      assert.equal(Math.sign(lens.at(-1).lens[1]),scope?0:lamp?-1:1,id);
    }
    fittings++;
  }
  const size=meshSize(stowedGeometry({id,slot:sidearm?'sidearm':'secondary',mods,magazine:def.magId}));
  assert(size.x<weaponLengths[id]+.25&&size.y<.25&&size.z<.46,id);
}
assert.equal(fittings,224);
console.log('Rime, six weapons, three magazines, four fittings,',states,'states, 13 drops,',mounts,'compatible attachment checks and',fittings,'new stowed and mounted examples passed');
