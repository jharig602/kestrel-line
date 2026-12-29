import assert from 'node:assert/strict';
import { newProfile, saveProfile, useStore, loadProfile } from '../server/profiles.js';
import { hello, ask, goodbye } from '../server/session.js';
import { practice } from '../client/practice.js';
globalThis.localStorage={getItem:()=>null};
const {nightShift}=await import('../client/ui/arcade.js');
import { emptyCommand, BTN } from '../shared/sim/commands.js';
import { visiblePrize } from '../shared/data/diversions.js';
import { S2C } from '../shared/net/protocol.js';
import { SIM } from '../shared/tuning.js';
const files=new Map(), store={read:k=>files.get(k),write:(k,v)=>files.set(k,v)};
useStore(store);
const p=newProfile('Racer'),gun=p.inv.equip.primary;
const before=structuredClone(p);
for(const mode of ['Deadeye','Switchback']){
  const sim=practice(p,gun,mode,120);
  for(let t=0;t<100;t++) sim.tick(emptyCommand(0,0));
  assert.equal(sim.score.left,mode==='Deadeye'?null:20);
  for(let tick=0;tick<25*SIM.HZ && !sim.score.ended;tick++) {
    const lights=sim.targets.filter(t=>t.lit);
    if(mode==='Switchback') assert.equal(lights.length,1);
    const target=(lights[0]||sim.targets[1]).a;
    const aim=Math.atan2(target.y-sim.actor.y,target.x-sim.actor.x);
    const cmd=emptyCommand(tick,aim);
    cmd.aim=aim;
    if(tick%SIM.HZ===0 && sim.score.shots<20) cmd.buttons=BTN.FIRE;
    sim.tick(cmd);
  }
  console.log(mode,sim.score);
  assert(sim.score.ended);
  assert(sim.score.points>=sim.challenge.goal && sim.score.points<=sim.challenge.max);
  if(mode==='Deadeye') assert.equal(sim.score.shots,10);
  else assert.equal(sim.score.points,sim.score.hits);
  const final=structuredClone(sim.score);sim.tick({...emptyCommand(1,0),buttons:BTN.FIRE});assert.deepEqual(sim.score,final);
}
assert.deepEqual(p,before);
for(const aim of ['crate','block']){
  const run=nightShift();
  for(let t=0;t<2500 && !run.ended;t++){
    assert.notEqual(run.crate,run.block);
    run.move(Math.sign(run[aim]-run.lane));run.advance(.02);
  }
  assert(run.ended);
  assert.equal(run.score,aim==='crate'?24:0);
  assert.equal(run.lives,aim==='crate'?3:0);
}
const c={guest:true,id:'r',close(){},send(m){if(m.t===S2C.ANSWER)this.reply=m;},flushSave(){this.sent=true;}};
saveProfile(p);hello(c,{token:p.id});
function record(id,options){
  c.sent=false;ask(c,{op:'gameRecord',id,...options,i:1});
  assert.equal(!c.reply.err,c.sent);
  return c.reply.err;
}
assert(record('lights',{hidden:false}));
assert(record('fake',{score:3}));
assert(record('drive',{score:25}));
assert(record('precision',{score:NaN}));
for(const [id,score] of [['precision',40],['lights',6],['drive',5]]) {
  assert(!record(id,{score}));
  assert(visiblePrize(p,id));
  assert(!record(id,{score:1}));
  assert.equal(p.pastimes[id].best,score);
}
assert(!record('lights',{hidden:true}));
goodbye(c);useStore(store);
const restored=loadProfile(p.id);
assert(visiblePrize(restored,'drive'));
assert(!visiblePrize(restored,'lights'));
assert.equal(restored.pastimes.lights.best,6);
assert.equal(restored.money,before.money);assert.equal(restored.xp,before.xp);
console.log('Three games, score caps, rewards, visibility, guest flush and reload passed.');
