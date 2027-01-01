import assert from 'node:assert/strict';
import {hello,ask} from '../server/session.js';
import {useStore} from '../server/profiles.js';
import {S2C} from '../shared/net/protocol.js';
import {stops} from '../shared/camp.js';
import {repPeriod,repWindow,soakMs} from '../shared/data/training.js';
import {activityPose} from '../client/render/campActivity.js';
import {makePerson} from '../client/render/people.js';
import {poseActivity,activityKit} from '../client/render/campPoses.js';
import {THREE as T} from '../client/render/surface.js';

const files=new Map();
useStore({read:k=>files.get(k)??null,write:(k,v)=>files.set(k,v)});
function login(name){
  const c={id:name,guest:name!=='Host',rtt:0,close(){},send(m){
    if(m.t===S2C.SQUAD)this.sq=m;
    if(m.t===S2C.ANSWER)this.answer=m;
  }};
  hello(c,{name});
  c.profile.stations.gym=c.profile.stations.tub=1;
  return c;
}
function send(c,op,args={}){
  c.answer=null;
  ask(c,{i:1,op,...args});
  assert(c.answer);assert(!c.answer.err,c.answer.err);
  return c.answer.data;
}
const a=login('Host'),b=login('Buddy');
send(a,'squad',{do:'make'});
const code=a.sq.code;
send(b,'squad',{do:'join',code});
const walk=(c,[x,y],activity)=>send(c,'campWalk',{x,y,aim:0,code,activity});
const observe=()=>walk(b,[0,5.25])[0];
const scene=new T.Scene(),kit=activityKit(),material=new T.MeshStandardMaterial();
const person=makePerson(scene,[1,'player',null,null,null,null,null,0,[]],{studio:material,me:true});
function checkPose(id,ms,seed=0){
  const [x,y]=stops[id==='tub'?'tub':'gym'];
  const p=activityPose({activity:{id,seed,start:0},x,y},ms);
  assert(p);
  poseActivity(person,p);person.root.updateMatrixWorld(true);
  for(const bone of person.mesh.skeleton.bones)assert(bone.matrixWorld.elements.every(Number.isFinite));
  return p;
}
for(const id of Object.keys(repPeriod)){
  const {seed}=send(a,'workoutStart',{id});
  a.gymSet.started-=500;
  walk(a,stops.gym,[id,340,999]);
  const report=observe();
  assert.equal(report[4],null);
  assert.equal(report[5][0],id);
  assert(report[5][1]>=340);
  assert.equal(report[5][2],seed);
  for(const bad of [null,['tub',0],[id,90000],[id,-20],['invalid',1]]){
    walk(a,stops.gym,bad);
    assert.equal(observe().length,4);
  }
  walk(a,[0,5.25],[id,340]);assert.equal(observe().length,4);
  const end=repWindow(id,seed,0).center*repPeriod[id];
  const start=checkPose(id,0,seed),peak=checkPose(id,end,seed);
  if(id==='strength')assert(peak.hip-start.hip>.3);
  if(id==='endurance')assert(start.x-peak.x>.39);
  if(id==='speed')assert(start.y-peak.y>1);
  for(let ms=0;ms<repPeriod[id]*3;ms+=48)checkPose(id,ms,seed);
  const taps=[0,1,2].map(i=>(i+repWindow(id,seed,i*repPeriod[id]).center)*repPeriod[id]);
  a.gymSet.started-=5000;
  send(a,'workout',{id,taps});
}
walk(a,stops.tub,['tub',1100]);assert.equal(observe()[5][0],'tub');
const enter=checkPose('tub',0),over=checkPose('tub',810),seated=checkPose('tub',2400);
assert(over.z>enter.z+.7&&seated.hip<.4&&seated.water>.6);
assert.deepEqual(checkPose('tub',soakMs-1).aim,enter.aim);
for(let ms=0;ms<soakMs;ms+=50)checkPose('tub',ms);
send(a,'soak',{x:stops.tub[0],y:stops.tub[1]});
walk(a,stops.tub,['tub',0]);assert.equal(observe().length,4);
send(a,'campWalk',{code,out:true});assert.equal(observe(),undefined);
person.mesh.geometry.dispose();person.remove();kit.dispose();material.dispose();
console.log('Two squad sessions, all three exercises, tub entry/exit, skeletal transforms, invalid cues and departure passed.');
