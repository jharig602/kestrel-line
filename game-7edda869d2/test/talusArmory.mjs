import assert from 'node:assert/strict';
import { WEAPONS } from '../shared/items/weapons.js';
import { ITEMS, itemsWhere, fitsPart } from '../shared/items/registry.js';
import { appearance, heldWeapon } from '../client/render/weaponMesh.js';
import { fieldModel, finishes, partModel, magazineModel } from '../client/ui/fieldModels.js';
import { fittedArmLayout, weaponLengths, BONE_COUNT } from '../client/render/people.js';
import { THREE as T } from '../client/render/surface.js';
import { makeHands } from '../client/render/hands.js';
import { hardware } from '../client/render/drops.js';
import { stowedGeometry } from '../client/render/studio.js';

const bounds=faces=>[0,1,2].map(axis=>{
  const p=faces.flatMap(f=>f.pts.map(v=>v[axis]));
  return [Math.min(...p),Math.max(...p)].map(n=>+n.toFixed(6));
});
function measure(geometry){
  geometry.computeBoundingBox();
  for(const a of Object.values(geometry.attributes))assert(a.array.every(Number.isFinite));
  assert(geometry.index.count>0);
  const size=geometry.boundingBox.getSize(new T.Vector3());
  geometry.dispose();
  return size;
}
const mods=['mod-handstop','mod-stock'];
const hosts=[
  ['carbine-talus',152,.769,[[207,258],[-84,-14],[-11,11]]],
  ['smg-shrew',98,.565,[[146,176],[-79,-14],[-11,11]]],
  ['carbine-larch',181,.93,[[236,275],[-64,-14],[-10.8,10.8]]],
  ['pistol-gilt',22,.342,[[3,48],[-96,-22],[-12.5,12.5]]],
  ['smg-tug',98,.59,[[153,184],[-105,-14],[-11.25,11.25]]],
  ['shotgun-bell',181,1.01,null],
  ['rifle-signal',181,1.09,[[236,275],[-50,-14],[-10.8,10.8]]]
];
for(const [gun,grip,length,extent] of hosts){
  const span=finishes[gun][0],id=ITEMS[gun].magId;
  assert.equal(weaponLengths[gun],length);
  const fitted=ITEMS[gun].sidearm?[]:mods;
  const loose=id?magazineModel(ITEMS[id]):[];
  if(id)assert.deepEqual(bounds(loose),extent);
  else assert.equal(WEAPONS[gun].magSize,8);
  for(const floor of [true,false])for(const studio of [true,false]){
    const standard=fieldModel(appearance(gun),false,floor,studio);
    const body=standard.filter(f=>!f.mag),mag=standard.filter(f=>f.mag);
    assert.deepEqual(body,fieldModel(appearance(gun,[],'out'),false,floor,studio));
    if(id)assert.deepEqual(bounds(mag),extent);
    else assert.equal(mag.length,0);
    if(studio)assert.deepEqual(mag,loose);
    if(['carbine-talus','shotgun-bell','rifle-signal'].includes(gun)){
      const width=gun==='rifle-signal'?24:studio?17:floor?16:16.55;
      const yrange=gun==='carbine-talus'?[-75,20]:gun==='rifle-signal'?[-47,20]:[-47,17];
      assert.deepEqual(bounds(body),[[0,span+(studio?2.27:1)],yrange,[-width,width]]);
      if(gun==='rifle-signal')assert(body.some(f=>f.color===0xb22d22));
      if(gun==='shotgun-bell')assert(body.some(f=>f.pts.some(([x])=>x<60)&&f.color===0xd2aa64));
      assert(body.some(f=>f.stamp));
    }
  }
  for(const state of !id?['out']:['standard','extended','reserve','out']){
    const equipped=appearance(gun,fitted,state);
    const faces=fieldModel(equipped,false,true);
    const body={p:[],n:[],i:[],uv:[],c:[],bones:[],hang([b]){this.bones.push(b);}};
    const tip=heldWeapon(body,gun,fitted,state,0,0,length);
    assert(Math.abs(tip-(.33+(span-grip)*length/span))<1e-8);
    assert(body.p.every(Number.isFinite)&&body.n.every(Number.isFinite));
    const moving=faces.filter(f=>f.mag);
    assert.equal(body.bones.filter(b=>b===14).length,moving.reduce((s,f)=>s+f.pts.length,0));
    assert.equal(body.bones.includes(14),state!=='out');
    assert(body.bones.every(b=>b===3||b===14));
    for(const part of fitted)assert(faces.some(f=>f.part===part&&!f.mag));
    if(state==='extended'||state==='reserve'){
      assert.notEqual(equipped.magazine.id,id);
      assert(bounds(moving)[1][0]<extent[1][0]);
    }
  }
  const bones=Array.from({length:BONE_COUNT},()=>new T.Bone());
  const pose=makeHands(bones,fittedArmLayout(gun)), material=new T.MeshStandardMaterial();
  const p={look:[1,'pmc',gun],tools:[],age:0,prone:0,crouch:0};
  for(const t of [0,.29,.42,.76,1]){
    bones[3].position.set(0,.2,0);bones[3].rotation.set(0,0,0);
    pose(p,{kind:id?'reload':'shell',t},material);
    const draw=bones[14].position.length();
    assert(bones.every(b=>[...b.position.toArray(),...b.quaternion.toArray()].every(Number.isFinite)));
    if(id&&t===.42)assert(draw>.1);
    if(!id||t===0||t===1)assert(draw<1e-7);
  }
  material.dispose();
}
for(const gun of ['carbine-talus','shotgun-bell','rifle-signal'])for(const mod of itemsWhere(p=>p.type==='mod'&&p.slot==='muzzle'&&fitsPart(ITEMS[gun],p))){
  const faces=fieldModel(appearance(gun,[mod.id]),false,true);
  const barrel=bounds(faces.filter(f=>!f.part&&f.round?.[0]===0))[0][1];
  assert(barrel>=bounds(faces.filter(f=>f.part===mod.id))[0][0],mod.id);
}
for(const id of ['carbine-talus','mag-smg-shrew','mag-carbine-larch','mag-pistol-gilt','mag-smg-tug','shotgun-bell','rifle-signal','mod-wire',...mods]){
  const geo=hardware(ITEMS[id]);
  const size=measure(geo);
  assert(geo.boundingBox.min.y>=0&&size.y>0&&size.x>0&&size.z>0);
}
assert.deepEqual(bounds(partModel('mod-wire',true)),[[-1,141],[-45,4],[-12.25,12.25]]);
assert.deepEqual(bounds(partModel('mod-stock',true)),[[-2,167],[-47,11],[-16.5,16.5]]);
assert.deepEqual(bounds(partModel('mod-handstop',true)),[[0,41],[-28,1],[-13.4,13.4]]);
// The three lengths and five handstop positions are shared by 44 hosts.
// Check each local mount, combined attachment order and physical stowed scale.
let count=0;
const origins=new Set(),lengths=new Set();
for(const def of itemsWhere(d=>d.type==='weapon')){
  const allowed=mods.filter(id=>fitsPart(def,ITEMS[id]));
  if(!allowed.length)continue;
  assert.deepEqual(allowed,mods);
  const id=def.id,kind=finishes[id][4];
  const x=['compact','wire'].includes(kind)?79:['hunter','pump','double'].includes(kind)?162:133;
  const u=x+(kind==='pump'?169:132),v=kind==='pump'?-36:kind==='double'?-28:-22;
  const parts=fieldModel(appearance(id,mods),false,true);
  const stock=parts.filter(f=>f.part===mods[1]),stop=parts.filter(f=>f.part===mods[0]);
  assert.deepEqual(bounds(stock),[[-2,x+34],[-47,11],[-16.5,16.5]]);
  const stopX=u+({
    'carbine-marker':16,'carbine-rime':12,'carbine-switch':12,
    'carbine-spruce':12,'carbine-slate':8,'carbine-larch':12,
    'carbine-talus':20,'carbine-summit':16,'carbine-rook':8,'carbine-basin':16,'shotgun-thresher':6
  }[id]||0);
  assert.deepEqual(bounds(stop),[[stopX,stopX+41],[v-28,v+1],[-13.4,13.4]]);
  // The original receiver rail stays in place underneath the forward shoe.
  const rail=parts.filter(f=>!f.part&&f.pts.every(p=>
    (p[0]===u-2||p[0]===u+39)&&(p[1]===v+1||p[1]===-14)&&Math.abs(p[2])===10));
  // The Thresher has a fore-end of its own, whose underside is where the shoe begins.
  if(id!=='shotgun-thresher')assert.equal(rail.length,6,id+' factory rail');
  else assert.equal(Math.min(...parts.filter(f=>!f.part&&!f.mag).flatMap(f=>f.pts).filter(p=>p[0]>stopX&&p[0]<stopX+41).map(p=>p[1])),v+1);
  assert([...stock,...stop].every(f=>!f.mag));
  const size=measure(stowedGeometry({slot:'secondary',id,mods,magazine:def.magId}));
  assert(size.x>0&&size.x<weaponLengths[id]+.25&&size.y<.17&&size.z<.46,id);
  assert(fitsPart(def,ITEMS['mod-wire']));
  const wire=fieldModel(appearance(id,['mod-wire']),false,true).filter(f=>f.part==='mod-wire');
  assert.deepEqual(bounds(wire),[[-1,x+8],[-45,4],[-12.25,12.25]]);
  const stowed=measure(stowedGeometry({slot:'secondary',id,mods:['mod-wire'],magazine:def.magId}));
  assert(stowed.x>0&&stowed.x<weaponLengths[id]+.25&&stowed.y<.17&&stowed.z<.46,id);
  origins.add([u,v].join('/'));lengths.add(x);count+=3;
}
assert.equal(origins.size,5);
assert.equal(lengths.size,3);
assert.equal(count,198);
console.log('Talus, Bell, Signal, four magazines, 25 equipment states, ten pickups and',count,'Trail, Wire and Ridge mounts with stowed scale passed');
