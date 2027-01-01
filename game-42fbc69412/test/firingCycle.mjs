import assert from 'node:assert/strict';
import { WEAPONS, fireInterval } from '../shared/items/weapons.js';
import { ITEMS, fitsPart, itemsWhere } from '../shared/items/registry.js';
import { makeGrid } from '../shared/sim/grid.js';
import { makeRng } from '../shared/core/rng.js';
import { firingCycle, fireContacts, manualCycles } from '../client/rifleEffects.js';
import { casePool, mechanism } from '../client/ejection.js';
import { boltCycle } from '../client/synth.js';
import { THREE as T } from '../client/render/surface.js';
import { heldWeapon, appearance } from '../client/render/weaponMesh.js';
import { fieldModel } from '../client/ui/fieldModels.js';
import { makeHands } from '../client/render/hands.js';
import { BONE_COUNT, weaponLengths, fittedArmLayout } from '../client/render/people.js';

const map={id:'practice',w:18,h:18,floors:[{w:18,h:18,walls:makeGrid(18,18),surface:new Uint8Array(324).fill(4)}]};
const material=new T.MeshStandardMaterial();
function meshLever(mounts,bones){
  const hinge=new T.Vector3(...mounts.lever), joint=bones[14];
  return hinge.clone().applyQuaternion(joint.quaternion).add(joint.position).distanceTo(hinge)<1e-6;
}
const counts={};
let models=0;
for(const def of Object.values(WEAPONS)){
  const {id}=def, kind=mechanism(def), cycle=firingCycle(id);
  const pivot=kind==='cylinder'||kind==='hinge', slide=id.startsWith('pistol-');
  if(cycle)assert(cycle.close<=fireInterval(def),id);
  counts[kind]=(counts[kind]||0)+1;
  const parts=['muzzle','optic'].map(slot=>itemsWhere(m=>m.type==='mod'&&m.slot===slot&&fitsPart(ITEMS[id],m))[0]?.id).filter(Boolean);
  const layout=fittedArmLayout(id);
  const bones=Array.from({length:BONE_COUNT},()=>new T.Bone()),gun=bones[3],stroke=bones[15];
  const animate=makeHands(bones,layout), model={look:[1,'player',id],tools:[],age:1,crouch:0,prone:0};
  for(const [shape,mods] of [['out',[]],['standard',[]],['standard',parts]]){
    const mesh={p:[],i:[],n:[],c:[],uv:[],bones:[],hang([k]){this.bones.push(k);}};
    const end=heldWeapon(mesh,id,mods,shape,1.2,.05,weaponLengths[id],true);
    assert(mesh.p.every(Number.isFinite) && mesh.mounts.port.every(Number.isFinite),id);
    assert(mesh.bones.includes(pivot?14:15),id);
    assert.equal(mesh.bones.includes(15),!pivot,id);
    // Bare models have a decorative lip up to two drawing units beyond
    // the nominal bore. Adding the joint must never shift the actual socket.
    const rigid={p:[],i:[],n:[],c:[],uv:[],hang(){}};
    assert.equal(end,heldWeapon(rigid,id,mods,shape,1.2,.05,weaponLengths[id]),id);
    assert(Math.abs(Math.max(...mesh.p.filter((_,i)=>i%3===0))-end)<.004,id);
    let vertex=0;
    for(const f of fieldModel(appearance(id,mods,shape),false,true)){
      if(mods.includes(f.part)){
        const slot=ITEMS[f.part].slot;
        const expected=slot==='optic'&&slide?15:slot==='muzzle'&&kind==='hinge'?14:3;
        assert(mesh.bones.slice(vertex,vertex+f.pts.length).every(b=>b===expected),id+' '+slot);
      }
      vertex+=f.pts.length;
    }
    assert.equal(vertex,mesh.bones.length,id);
    model.mounts=mesh.mounts;
    models++;
  }
  function frame(time,empty=false,g=null){
    gun.position.set(0,.2,0);gun.rotation.set(0,0,0);
    model.cycling={id,time,empty};
    animate(model,g,material);
    assert(bones.every(b=>b.position.toArray().every(Number.isFinite)&&b.quaternion.toArray().every(Number.isFinite)),id);
  }
  function palm(i){
    const hand=bones[11+2*i];
    return new T.Vector3(...layout[i][2]).sub(new T.Vector3(0,1,0)).applyQuaternion(hand.quaternion).add(hand.position);
  }
  const cues=empty=>{
    const out=[];
    fireContacts(id,empty,(event,t)=>out.push([event,t]));
    return out;
  };
  const w={id,uid:73,justFired:true}, actor={x:4,y:5,z:0,stance:2,aim:0,weapon:w};
  const hits=[], pool=casePool(12,c=>hits.push(c.h),()=>.5);
  pool.observe(actor,map);w.justFired=false;
  if(pivot){
    assert.equal(pool.cases.length,0,id);
    frame(.04);
    if(kind==='cylinder'){
      assert(bones[14].rotation.x>.1,id);
      assert.deepEqual(cues(false),[['index',cycle.close]]);
    }else{
      assert.equal(cycle,null,id);
      assert(bones[14].rotation.z===0,id);
      assert.deepEqual(cues(false),[]);
    }
    // Cancel while the chamber is still shut. The next opening should
    // release that same spent case exactly once.
    for(const t of [.5,0,.5,.49]){
      w.reloading=t;pool.observe(actor,map);pool.update(.01,map,actor);
      assert.equal(pool.cases.length,t?1:0,id);
    }
  }else{
    assert.equal(pool.cases.length,1,id);
    assert.equal(pool.cases[0].delay,cycle.eject,id);
    frame(0);
    const left=palm(1),right=palm(0);
    frame(cycle.eject);
    assert(stroke.position.x<-.03,id);
    if(kind==='pump')assert(left.x-palm(1).x>.075,id);
    if(kind==='lever'){
      assert(meshLever(model.mounts,bones),id+' pivot drift');
      assert(bones[14].rotation.z>1 && stroke.rotation.x===0,id);
      assert(palm(0).distanceTo(right)>.03,id+' firing hand');
      assert(pool.cases[0].vh>1.8,id+' upward ejection');
      frame(cycle.close);
      assert(bones[14].position.length()<1e-6&&bones[14].rotation.z===0,id);
    }
    if(kind==='bolt'){
      assert(Math.abs(stroke.rotation.x)>.7,id);
      assert(palm(0).distanceTo(right)>.03,id);
    }
    frame(cycle.close+.05);
    assert(stroke.position.length()<1e-6 && Math.abs(stroke.rotation.x)<1e-6,id);
    if(manualCycles[id]){
      assert.deepEqual(cues(false),[]);
      const rate=48000, audio=boltCycle(rate,makeRng(17),id);
      for(const at of [cycle.lift,cycle.eject,cycle.close]){
        const start=Math.floor(at*rate);
        assert(audio.subarray(start,start+288).some(x=>Math.abs(x)>.02),id);
      }
    }else{
      const events=[['extract',cycle.eject],['close',cycle.close]];
      assert.deepEqual(cues(false),events,id);
      assert.deepEqual(cues(true),slide?events.slice(0,1):events,id);
    }
    if(slide){
      frame(.25,true);
      assert.equal(stroke.position.x,-cycle.travel,id);
      frame(1.5,true,{kind:'reload',cycle:.28,t:.91});
      assert(stroke.position.x===0,id);
    }
  }
  const casing=pool.cases[0],delay=casing.delay,dt=1/120;
  const rig={port(key){assert.equal(key,id);return {x:actor.x+.4,z:actor.y+.1,y:1.3};}};
  let elapsed=0;
  while(casing.delay>0 && elapsed<2){
    actor.x+=dt*2;
    pool.update(dt,map,actor,rig);
    elapsed+=dt;
  }
  assert(elapsed>=delay-1e-8 && elapsed<delay+dt+1e-8,id);
  assert(Math.abs(casing.x-actor.x-.4)<1e-6 && Math.abs(casing.y-actor.y-.1)<1e-6,id);
  assert.equal(casing.h,1.3,id);
  assert.equal(hits.length,0,id);
  for(let i=0;i<300;i++)pool.update(dt,map,actor,rig);
  assert(hits.length>=1 && hits.length<=3 && hits.every(h=>h===casing.radius),id);
}
console.log('Firing cycles, rig, sound and brass verified',counts,models,'builds');
