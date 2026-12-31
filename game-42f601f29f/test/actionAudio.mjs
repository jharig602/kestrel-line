import assert from 'node:assert/strict';
import { workCues, gunCues, fieldCues, campStride, travelCues } from '../client/actionAudio.js';
import { STANCE } from '../shared/sim/actor.js';
import { BTN } from '../shared/sim/commands.js';
import { NOISE } from '../shared/sim/sound.js';
import { RAID } from '../shared/tuning.js';
import { fieldLevels } from '../client/fieldAudio.js';
import { phoneMix } from '../client/raidMix.js';
import { loadMap } from '../shared/world/maps/index.js';

const calls=[], play=k=>calls.push(k);
const expect=(...keys)=>assert.deepEqual(calls.splice(0),keys);
const work=workCues(play);
const action={kind:'heal',motion:'dress',time:4,until:4000};
work(action,0);
work(action,1110);
work({...action,time:6,until:5710},1200); // slower work, unchanged phase
work(null,1300);
work(null,4600);
expect('packet','tear');
work(action,3000); // skip missed beats
work(action,4030);
expect('cloth');
const pack={kind:'pack',op:'unload',each:.2,time:2,until:2000};
for (let ms=0;ms<2000;ms+=10) work(pack,ms);
expect(...Array(10).fill('eject'));
work({...pack,op:'load'},0); work({...pack,op:'load'},1020);expect('round','round');
work({...action,kind:'relay',motion:'search'},0);expect();
for(const motion of ['dress','wrap','pills','stim','tighten','splint','stitch','defib','revive']){
  work({...action,motion},0); work({...action,motion},3700);
  assert.equal(calls.length,2); calls.length=0;
}
for(const kind of ['eat','insert','clean','plant','search','craft','stabilize','switch','transfer','backpack','operate','lift']){
  work({...action,kind},0);assert.equal(calls.length,1,kind);calls.length=0;
}
const gun=gunCues({dry:()=>play('dry'),reload:(id,i)=>play(i)},play);
const empty={id:'carbine-line',mag:0};
gun(empty,true);gun(empty,true);gun(empty,false);gun(empty,true);expect('dry','dry');
for(const jam of [9,9,9,1,.5,0,0])gun({...empty,mag:4,jam},false);
expect('jam','mag','bolt');
for(const reloading of [3,2,1,.2,0])gun({...empty,reloading},false);
expect(0,1,2,3);
gun({...empty,reloading:1},false,true);gun(null);
gun({...empty,reloading:1},false,true);expect(0,0);
const field=fieldCues(play);
const me={x:1,y:1,z:0,stance:STANCE.STAND,vx:2,vy:0};
field(me,false,0);field(me,false,.1);field(me,false,1);
field(me,false,RAID.EXTRACT_SECONDS-.5);field(me,false,0);field(me,false,1);
field(me,true,0);field(me,true,0);field(null);
expect('radio','beep','radio','fall');
const step=travelCues((m,level,crawl)=>calls.push({level,crawl}));
step(me,0);step(me,0);step({...me,x:99},0);step({...me,z:1},0);expect();
function walk(stance,buttons=0){
  step(null);
  for(let i=0;i<=10;i++)step({...me,x:i*.1,stance},buttons);
  assert.equal(calls.length,1);
  return calls.pop();
}
const normal=walk(STANCE.STAND),quiet=walk(STANCE.STAND,BTN.WALK),low=walk(STANCE.CROUCH),crawl=walk(STANCE.PRONE);
assert(normal.level>low.level && normal.level>quiet.level && low.level>crawl.level && crawl.crawl);
for(const x of [0,1,1.45,1.95])campStride(Object.assign(me,{x}),me,true,play);
expect('wood');campStride(me,me,false,play);expect();
const mix=phoneMix();
const burst=kind=>Array.from({length:24},(_,n)=>({kind,strength:n/24}));
assert.deepEqual(mix([...burst(NOISE.DOOR),...burst(NOISE.POWER)],1).map(e=>e.kind),[NOISE.DOOR,NOISE.POWER,NOISE.DOOR]);
assert.equal(mix(burst(NOISE.GUNSHOT),1).length,3);
for(const [id,x,y] of [['freight',120,55],['quarry',102,82],['tunnels',125,88]]){
  const map=loadMap(id);
  const levels=(x,y,z=0)=>fieldLevels(map,{x,y,z},{},false,z<0);
  assert(levels(x,y).lap.gain>0,id);
  assert.equal(levels(x,y,-1).lap.gain,0);
  if(id==='freight')assert.equal(levels(202,42).lap.gain,0);
}
console.log('Action timing, gait, jams, extraction, camp steps, phones, three shorelines and dry dock passed.');
