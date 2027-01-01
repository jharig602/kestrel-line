import { heldWeapon } from '../client/render/weaponMesh.js';
import { makeHands } from '../client/render/hands.js';
import { pumpCycles } from '../client/rifleEffects.js';
import { STANCE } from '../shared/sim/actor.js';
import assert from 'node:assert/strict';
import { THREE as T } from '../client/render/surface.js';
import { BONE_COUNT,fittedArmLayout,initPeople,makePerson,weaponLengths } from '../client/render/people.js';
import { ITEMS,itemsWhere,fitsPart } from '../shared/items/registry.js';

const scene=new T.Scene(), mat=new T.MeshStandardMaterial();
initPeople([0]);
const state={x:0,y:0,z:0,vx:0,vy:0,aim:0,stance:STANCE.STAND,alive:true};
const grips=itemsWhere(d=>d.slot==='grip');
const tests=Object.keys(weaponLengths).map(id=>[id,[]]);
for(const grip of grips){
  const host=Object.keys(weaponLengths).find(id=>fitsPart(ITEMS[id],grip));
  assert(host,grip.id);
  tests.push([host,[grip.id]]);
}
const styles=new Set(), errors=[];
let checked=0;
for(const [id,mods] of tests){
  const look=[1,'player',id,null,'rig-sorter',null,null,0,mods,1,['#495748','#454945','coat-issue','legs-issue','feet-issue']];
  const p=makePerson(scene,look,{me:true,studio:mat});
  const bones=p.mesh.skeleton.bones, gun=bones[3], hold=p.mounts.hold;
  styles.add(hold.style);
  const check=(pose,pump=0)=>{
    for(let i=0;i<2;i++){
      const hand=bones[16+i],arm=bones[11+2*i];
      const wrist=new T.Vector3(...p.armBind[i][2]);wrist.y-=1;
      const at=b=>wrist.clone().applyQuaternion(b.quaternion).add(b.position);
      const socket=wrist.clone();socket.y-=.2;
      if(i)socket.x-=pump;
      socket.applyQuaternion(gun.quaternion).add(gun.position);
      assert(at(hand).distanceTo(at(arm))<1e-6,id+' wrist seam');
      assert(hand.quaternion.angleTo(gun.quaternion)<1e-6,id+' palm twist '+pose);
      const miss=at(hand).distanceTo(socket);
      if(miss>.002)errors.push([id,mods.join(),pose,i,Math.round(miss*1000)]);
      checked++;
    }
  };
  p.update(state,1);
  check('inspection');
  assert.equal(bones[18].rotation.y,0);
  p.update(state,1,{ads:true});
  check('aim');
  assert(bones[18].rotation.y>.35,id+' trigger prep');
  if(!ITEMS[id].sidearm){
    const pad=new T.Vector3(hold.stock,-.04,.05).applyQuaternion(gun.quaternion).add(gun.position);
    assert(pad.distanceTo(new T.Vector3(.077,.366,.097))<.01,id+' shoulder');
  }
  p.fire(id);
  p.update(state,.005,{ads:true});
  check('recoil');
  if(pumpCycles[id]){
    p.update(state,pumpCycles[id].eject-.005,{ads:true});
    check('pump',.098);
  }
  p.cycling=null; p.kick=0;
  p.update({...state,gesture:{kind:'reload',t:.54}},.1);
  assert(bones[17].position.toArray().every(Number.isFinite));
  if(id==='carbine-line')assert(bones[17].quaternion.angleTo(gun.quaternion)>.05,'release support hand');
  p.update(state,1);
  check('return');
  p.remove();p.mesh.geometry.dispose();
}
assert.equal(tests.length,itemsWhere(d=>d.type==='weapon').length+grips.length);
assert.deepEqual([...styles].sort(),['cup','post','rail','shelf']);
assert.deepEqual(errors,[], 'palm gaps in mm '+JSON.stringify(errors.slice(0,12)));
console.log(tests.length,'loadouts,',checked,'wrist contacts including inspection, aim, recoil and return.');

// Exhaust compatible grip placements without rebuilding an entire dressed
// character for every rail. Compare the solved wrist with its socket in
// the weapon frame at ready, inspection and full extension.
let combinations=0;
for(const [id,len] of Object.entries(weaponLengths)){
  for(const grip of grips){
    if(!fitsPart(ITEMS[id],grip))continue;
    const mesh={p:[],i:[],n:[],c:[],uv:[],hang(){}};
    heldWeapon(mesh,id,[grip.id],null,1.2,.05,len,true);
    const h=mesh.mounts.hold;
    if(!/bipod|trestle/.test(grip.id))assert.notEqual(h.style,'rail',id+' '+grip.id);
    const layout=fittedArmLayout(id,len,h),bones=Array.from({length:BONE_COUNT},()=>new T.Bone());
    const gun=bones[3],left=bones[17],pose=makeHands(bones,layout);
    const p={tools:[],look:[1,'player',id],prone:0,crouch:0,age:0,shoulder:0};
    const wrist=new T.Vector3(...layout[1][2]);wrist.y-=1;
    for(const [x,y,z,a,b,c,ads] of [[.077,.252,.113,0,0,.045,0],[.13,.319,.127,.04,.235,-.35,0],[.077,.366,.097,0,0,.045,1]]){
      gun.rotation.set(a,b,c);
      gun.position.set(x,y,z).sub(new T.Vector3(h.stock,-.04,.05).applyQuaternion(gun.quaternion));
      p.shoulder=ads;
      pose(p,null);
      const goal=wrist.clone();goal.y-=.2;
      goal.applyQuaternion(gun.quaternion).add(gun.position);
      const miss=goal.distanceTo(wrist.clone().applyQuaternion(left.quaternion).add(left.position));
      assert(miss<.002,id+' '+grip.id+' gap '+miss);
    }
    combinations++;
  }
}
console.log(combinations,'compatible grip combinations at three positions.');

// Run the live rig at 60 Hz, including the sway while transitioning from
// a walk into crouched aim, sprint and a return to full extension.
for(const id of ['pistol-mk3','smg-wasp','rifle-kestrel','carbine-line','shotgun-cairn']){
  const mods=id==='shotgun-cairn'?['mod-bark']:id==='carbine-line'?['mod-grip']:[];
  const p=makePerson(scene,[1,'player',id,null,'rig-sorter',null,null,0,mods,1],{me:true});
  const bones=p.mesh.skeleton.bones, gun=bones[3];
  let x=0;
  for(const [stance,speed,ads,sprinting] of [
    [STANCE.STAND,0,false,false],[STANCE.STAND,0,true,false],[STANCE.STAND,1,true,false],
    [STANCE.CROUCH,1,true,false],[STANCE.STAND,5,false,true],[STANCE.STAND,0,true,false],[STANCE.PRONE,0,false,false]
  ]){
    for(let n=0;n<90;n++){
      x+=speed/60;
      p.update({...state,x,vx:speed,stance,sprinting},1/60,{ads});
      for(let i=0;i<2;i++){
        const hand=bones[16+i],w=new T.Vector3(...p.armBind[i][2]);w.y-=1;
        const actual=w.clone().applyQuaternion(hand.quaternion).add(hand.position);
        w.y-=.2;
        const gap=actual.distanceTo(w.applyQuaternion(gun.quaternion).add(gun.position));
        assert(gap<.002,id+' moving wrist '+i+' gap '+gap);
      }
    }
  }
  p.remove();
}
console.log('Both wrists stayed seated across 3150 live rig frames.');
