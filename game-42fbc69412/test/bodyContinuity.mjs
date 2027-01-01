import assert from 'node:assert/strict';
import {hello,ask} from '../server/session.js';
import {useStore} from '../server/profiles.js';
import {tickRaid,joinRaid} from '../server/raid.js';
import {fallVisual} from '../server/fallVisual.js';
import {makeSnapshot,readSnapshot,EVENT,S2C} from '../shared/net/protocol.js';
import {PARTS} from '../shared/items/body.js';
import {physicalCues} from '../client/render/physicalCues.js';
import {THREE} from '../client/render/surface.js';
import {initPeople,makePerson} from '../client/render/people.js';
import {sampleRemote} from '../client/predict.js';

const files=new Map();
useStore({read:key=>files.get(key),write:(key,value)=>files.set(key,value)});
const client=id=>({id,messages:[],close(){},send(m){this.messages.push(structuredClone(m));}});
const c=client('witness'),by=client('injured');
hello(c,{name:'Witness'});
ask(c,{op:'deploy',role:'pmc',map:'checkpoint',i:1});
const raid=c.raid,witness=raid.players.get(c.id).actor,target=joinRaid(raid,by,'Injured').actor;
Object.assign(target,{x:witness.x+.1,y:witness.y,z:witness.z,vx:2.8});
const {id}=target;
const e={kind:EVENT.HIT,targetId:id,x:target.x,y:target.y,z:target.z,part:PARTS.indexOf('leftCalf'),damage:35,dir:1.16};
target.health.parts.leftCalf.fractured=true;
const wire=level=>readSnapshot(makeSnapshot(raid.world,witness,new Map([[witness.id,2],...(level?[[id,level]]:[])]),[],[e]));
for(const level of [0,1]){
  const snap=wire(level);
  assert.equal(snap.events[0].targetId,undefined);
  assert.equal(snap.actors.find(a=>a.id===id)?.hurtLeg,undefined);
}
const seen=wire(2),a=seen.actors.find(a=>a.id===id);
assert.equal(a.hurtLeg,-1);assert.equal(seen.events[0].targetId,id);
const r={samples:[{tick:1,...a},{tick:3,...a}]};
assert.equal(sampleRemote(r,2).hurtLeg,-1);
initPeople([0]);
const person=()=>makePerson(new THREE.Scene(),[id,'player','carbine-line',null,null,'bag-day',null,1,[],3],{me:true});
const live=person(),control=person(),v=physicalCues();
v.hit(seen.events[0],witness);
live.update(v.pose(raid.map,live,a),.048);
control.update({...a,hurtLeg:0},.048);
v.endFrame();
assert(live.muzzle().distanceTo(control.muzzle())<.00001);
assert(live.mesh.skeleton.bones[1].position.distanceTo(control.mesh.skeleton.bones[1].position)>.0001);
const shot={...e,killed:true};
const plan=dir=>fallVisual({...raid,events:[{...shot,dir}]},target);
assert.deepEqual(plan(1.1),plan(1.1));
assert.notDeepEqual(plan(target.aim-1.1),plan(target.aim+1.1));
assert.equal(plan(1.1).length,11);
// Run through actual server burial, the reliable snapshot and ground delivery.
live.drawnAlive=true;
target.health.alive=false;target.alive=false;target.health.causeOfDeath='thorax';
for(let i=0;i<10;i++)tickRaid(raid);
const ground=c.messages.filter(m=>m.t===S2C.GROUND).flatMap(m=>m.add).find(g=>g.corpse===id);
assert(ground,'witness should see the body');
const snaps=c.messages.filter(m=>m.t===S2C.SNAPSHOT).map(readSnapshot);
const cues=snaps.flatMap(m=>m.actors).filter(a=>a.id===id&&a.fallVisual);
assert.equal(cues.length,1,'single fall cue');
assert.deepEqual(cues[0].fallVisual.slice(0,9),ground.fall);
v.observe(cues);
const at={x:ground.x,y:ground.y,z:ground.z,id,alive:false,perception:2,vx:0,vy:0,aim:target.aim,stance:2};
const early=v.pose(raid.map,live,{...at},ground.fall);
const late=person(),found=physicalCues().pose(raid.map,late,{...at,aim:0},ground.fall);
live.update(early,.075);assert(live.fall>0&&live.fall<1);
for(let i=0;i<90;i++)live.update(early,1/60);
late.update(found,.016);
for(const p of [late,live]){
  p.root.updateMatrixWorld(true);
  assert.equal(p.root.position.x,ground.x);assert.equal(p.root.position.z,ground.y);
  assert.equal(p.fall,1);
}
for(const [i,bone] of live.mesh.skeleton.bones.entries()){
 const other=late.mesh.skeleton.bones[i];
 assert(bone.matrixWorld.elements.every((v,j)=>Math.abs(v-other.matrixWorld.elements[j])<1e-6),'late pose mismatch '+i);
}
for(const p of [live,control,late])p.remove();
console.log('Full/sensed/hidden hits, gait, real raid burial, anchor and late body agreement passed.');
