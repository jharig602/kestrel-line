import assert from 'node:assert/strict';
import { THREE } from '../client/render/surface.js';
import { BONE_COUNT,initPeople,makePerson } from '../client/render/people.js';
import { PARTS } from '../shared/items/body.js';
import { itemDef,makeItem } from '../shared/items/registry.js';
import { makeInventory,addToGrid } from '../shared/items/inventory.js';
import { createRaid,joinRaid,tickRaid,raidAsk } from '../server/raid.js';
import { actionPose,encodePose,decodePose,treatment,tweenPose,reloadPose } from '../shared/sim/gestures.js';
import { S2C,readSnapshot } from '../shared/net/protocol.js';

for (const [id,kind] of Object.entries({stim:'stim',pills:'pills',mend:'stitch',surgery:'stitch',
  splint:'splint',bandage:'wrap',tourniquet:'tighten',pouch:'dress',kick:'revive',defib:'defib'}))
  assert.equal(treatment(itemDef('med-'+id)),kind);
const pack={kind:'pack',op:'load',each:.22,time:2.2};
assert(Math.abs(actionPose(pack,2.09).beat-.5)<1e-6);
assert.equal(actionPose({...pack,op:'unload'},1.7).kind,'unload');
assert.equal(actionPose({kind:'insert',part:551,motion:'exchange',time:2,left:1}).part,undefined);
assert.equal(reloadPose({weapon:{id:'shotgun-drover',reloading:.3}},.6).kind,'shell');
assert.equal(reloadPose({weapon:{id:'carbine-line',reloading:1}},2).t,.5);
assert.equal(tweenPose({kind:'pack',beat:.85,t:.1},{kind:'pack',beat:.15,t:.2},.5).beat,0);
assert.equal(tweenPose({kind:'pack'},undefined,.1),undefined);

const scene=new THREE.Scene();
initPeople([0]);
const person=makePerson(scene,[1,'player','carbine-line','helm-breaker','rig-scout','bag-day',null,1,[],4],{me:true});
const rig=person.mesh.skeleton;
assert.equal(rig.bones.length,BONE_COUNT);
for (let i=10;i<BONE_COUNT;i++) assert(person.mesh.geometry.attributes.skinIndex.array.includes(i));
const frame=(gesture,stance=2,extra={})=>{
  person.update({x:0,y:2,z:0,vx:0,vy:0,aim:.3,stance,gesture,...extra},.04);
  scene.updateMatrixWorld(true);
  rig.update();
  assert(rig.boneMatrices.every(Number.isFinite),gesture?.kind);
};
const active=()=>person.tools.filter(m=>m?.visible);
for(const part of PARTS) {
  const g=decodePose(encodePose({kind:'wrap',part,t:.5}));
  assert.equal(g.part,part);
  frame(g);
  assert.equal(active().length,1);
  assert.equal(person.tools[part.startsWith('right')?1:0].visible,true);
}
for(const stance of [2,1,0]) {
  for (const kind of ['reload','shell','search','take','drop','draw','sling','throw','sort','drone','drink','eat','pack',
    'unload','exchange','stitch','tighten','wrap','dress','splint','stim','pills','revive','defib']) {
    for(let i=0;i<=20;i++) {
      const g={kind,t:i/20,beat:i%4/4,part:'leftFoot'};
      assert.equal(decodePose(encodePose(g)).kind,kind);
      frame(g,stance,{vx:i<5?2:0});
      if (i===10 && kind==='reload') assert(rig.bones[14].position.length()>.1);
      if (i===10 && kind==='defib') assert.equal(active().length,2);
      if (i===20) assert.equal(active().length,0);
    }
  }
}
const sip={kind:'drink',t:.45};
frame(sip);
assert.equal(active()[0].name,'drink');
for(const extra of [{perception:1},{alive:false}]) {
  frame(sip,2,extra);
  assert.equal(active().length,0);
}
frame({kind:'reload',t:.5}); frame(null);
assert.equal(rig.bones[14].position.length(),0);
assert.equal(active().length,0);
person.remove();

const raid=createRaid('checkpoint',88,{populate:false});
const inv=makeInventory(),med=makeItem('med-tin'),water=makeItem('l-water');
for(const it of [med,water]) assert(addToGrid(inv.pockets,it));
const messages=[],watch=[];
const conn={id:'a',send:m=>messages.push(m)};
const p=joinRaid(raid,conn,'One',{inv,squad:1});
const q=joinRaid(raid,{id:'b',send:m=>watch.push(m)},'Two',{squad:1});
Object.assign(q.actor,{x:p.actor.x+.3,y:p.actor.y,z:p.actor.z,aim:Math.PI});
const work=m=>assert.equal(raidAsk(raid,conn,m),null);
const step=()=>{for(let i=0;i<6;i++)tickRaid(raid);};
const last=log=>log.filter(m=>m.t===S2C.SNAPSHOT).at(-1);
p.actor.health.parts.leftCalf.hp-=6;
work({op:'heal',uid:med.uid,part:'leftCalf'});
step();
assert.equal(messages.find(m=>m.t==='act').a.part,'leftCalf');
const remote=last(watch).e.find(a=>a[0]===p.actor.id);
assert.equal(remote[7],2);
assert.equal(remote[8].length,4);
assert(remote[8].every(Number.isInteger));
assert.equal(readSnapshot(last(watch)).actors.find(a=>a.id===p.actor.id).gesture.part,'leftCalf');
work({op:'cancel'}); step();
assert(!last(messages).e.find(a=>a[0]===p.actor.id)[8]);
p.actor.water=15;
work({op:'eat',uid:water.uid}); step();
assert.equal(readSnapshot(last(messages)).actors.find(a=>a.id===p.actor.id).gesture.kind,'drink');
work({op:'cancel'});
console.log('Passed hand poses, 18 treatment targets, stances, cancellation and two-player raid snapshots.');
