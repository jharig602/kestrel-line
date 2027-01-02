import assert from 'node:assert/strict';
import { SIM } from '../shared/tuning.js';
import { trainingOf, classOf, modelKey } from '../shared/data/training.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { makeItem, ITEMS } from '../shared/items/registry.js';
import { makeActor } from '../shared/sim/actor.js';
import { BTN, emptyCommand } from '../shared/sim/commands.js';
import { stepWeapon } from '../shared/sim/weapon.js';
import { actionPose, encodePose, decodePose, reloadPose } from '../shared/sim/gestures.js';
import { reloadCues } from '../client/combatCues.js';
import { workCues } from '../client/actionAudio.js';
import { reloadTime } from '../client/reloadMotion.js';
import { mechanism } from '../client/ejection.js';
import { THREE as T } from '../client/render/surface.js';
import { heldWeapon } from '../client/render/weaponMesh.js';
import { makeHands } from '../client/render/hands.js';
import { BONE_COUNT, weaponLengths, fittedArmLayout } from '../client/render/people.js';

let trials=0,contacts=0,models=0;
const material=new T.MeshStandardMaterial();
for(const def of Object.values(WEAPONS)){
  const {id,magSize}=def, action=mechanism(def);
  const wheel=action==='cylinder', hinge=action==='hinge';
  const loose=!!def.shellTime || hinge;
  assert.equal(loose,!ITEMS[id].magId,id);
  // Construct the same sockets, skin indices and hand solver used in play.
  const layout=fittedArmLayout(id);
  const bones=Array.from({length:BONE_COUNT},()=>new T.Bone()),gun=bones[3],moving=bones[14];
  const model={look:[1,'player',id],tools:[],prone:0,crouch:0,age:1};
  const pose=makeHands(bones,layout);
  function frame(g){
    gun.position.set(0,.2+.12*model.prone,0);gun.rotation.set(0,0,1.36*model.prone);
    pose(model,g,material);
    assert(bones.every(b=>b.position.toArray().every(Number.isFinite)&&b.quaternion.toArray().every(Number.isFinite)),id);
  }
  for(const shape of loose?['out']:['standard','extended','reserve']){
    const mesh={p:[],i:[],n:[],c:[],uv:[],moving:0,hang([k]){if(k===14)this.moving++;}};
    heldWeapon(mesh,id,[],shape,1.2,.05,weaponLengths[id],true);
    model.mounts=mesh.mounts;
    model.look[11]=shape;
    assert.equal(mesh.moving>0,!loose||wheel||hinge||action==='lever',id);
    frame({kind:loose?'shell':'reload',t:.42,pair:id==='shotgun-farm'});
    if(loose){
      assert.equal(model.tools[1].name,(wheel||action==='lever')?'round':id==='shotgun-farm'?'pair':def.calibre==='20g'?'hull20':'shell');
      if(wheel)assert(moving.position.z<-.05,id);
      if(hinge)assert(moving.rotation.z<-.45,id);
      frame({kind:'shell',t:.76});
      assert(!model.tools[1].visible);
    }else{
      const base=new T.Vector3(...mesh.mounts.magGrip);
      assert(base.clone().applyQuaternion(moving.quaternion).add(moving.position).distanceTo(base)>.1,id);
      for(const prone of [0,.5,1])for(let i=16;i<=65;i++){
        const t=i/100;
        model.prone=prone;
        frame({kind:'reload',t});
        const hand=bones[13], palm=new T.Vector3(...layout[1][2]).sub(new T.Vector3(0,1,0))
          .applyQuaternion(hand.quaternion).add(hand.position);
        const grip=new T.Vector3(...mesh.mounts.magGrip).applyQuaternion(moving.quaternion)
          .add(moving.position).applyQuaternion(gun.quaternion).add(gun.position);
        assert(palm.distanceTo(grip)<.002,[id,shape,t,palm.distanceTo(grip)].join(' '));
      }
      model.prone=0;
      assert(moving.position.length()<1e-6);
    }
    frame(null);
    assert(moving.position.length()===0 && moving.quaternion.w===1 && !model.tools.some(m=>m?.visible));
    models++;
  }
  for(const trained of [false,true])for(const speed of [0,2,5])for(const mode of ['partial','empty','dry']){
    if(mode==='partial' && magSize===1)continue;
    const w=makeItem(id,{mag:mode==='partial'?magSize-1:0});
    const a=makeActor({weapon:w});
    a.training=trainingOf(trained?{reload:1e6,[classOf(id)]:1e6,[modelKey(id)]:1e6}:{});
    a.reserve=null;
    const step=buttons=>stepWeapon(a,{...emptyCommand(),buttons},SIM.DT);
    if(mode==='dry'){step(BTN.FIRE);step(0);assert(w.needsRack);}
    a.vx=speed;a.sprinting=speed>2;step(BTN.RELOAD);
    let g,t,prev=-1,ticks=0;
    const heard=[];
    const play=reloadCues((weapon,i,shells,gun,event)=>{
      assert.equal(weapon,id);assert.equal(shells,loose);
      const feed=g.cycle?.72:1;
      const at={reach:0,release:.16,seat:.65,guide:.42*feed,feed:.76*feed,pull:.78,close:.87,latch:.87,grip:.87}[event];
      assert(prev<at && t>=at,[id,speed,mode,event,prev,t,at].join(' '));
      contacts++;heard.push(event);
    });
    while(w.reloading && ticks++<700){
      g=reloadPose(a);t=reloadTime(g);
      const remote=decodePose(encodePose(g));
      assert(Math.abs(reloadTime(remote)-t)<.018,id);
      if(prev>t)prev=-1;
      play(w,loose,g);play(w,loose,g);
      prev=t;step(0);
    }
    assert.equal(w.mag,magSize,id);
    const count=key=>heard.filter(e=>e===key).length;
    const rounds=def.shellTime && mode!=='partial'?magSize:1;
    assert.equal(count('reach'),rounds,id);
    assert.equal(count(loose?'feed':'seat'),rounds,id);
    assert.equal(count('latch'),wheel||hinge?1:0,id);
    const cycle=!wheel&&!hinge&&(mode==='dry'||(!loose&&mode==='empty'));
    assert.equal(count('pull'),+cycle,id);assert.equal(count('close'),+cycle,id);
    trials++;
  }
}
const w={id:'carbine-line',mag:4}, heard=[];
const work=workCues(()=>assert.fail('duplicate handling'),(...args)=>heard.push(args[4]));
const insert={kind:'insert',motion:'reload',time:2,until:2000,uid:8};
for(let ms=0;ms<2000;ms+=20)work(insert,ms,w);
assert.deepEqual(heard.splice(0),['reach','release','seat','grip']);
work(null);work(insert,0,w);work(insert,390,w);work(null);work(null,2000,w);
assert.deepEqual(heard.splice(0),['reach','release']);
assert.equal(actionPose({...insert,rack:1},1).cycle,.5);
material.dispose();
console.log(Object.keys(WEAPONS).length,'guns,',models,'models,',trials,'reloads,',contacts,'timed contacts passed.');
