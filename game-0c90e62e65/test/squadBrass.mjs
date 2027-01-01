import assert from 'node:assert/strict';
import { createRaid, joinRaid, tickRaid, acceptCommands } from '../server/raid.js';
import { makeInventory, addToGrid } from '../shared/items/inventory.js';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { BTN, emptyCommand } from '../shared/sim/commands.js';
import { S2C, EVENT, readSnapshot, makeSnapshot } from '../shared/net/protocol.js';
import { NOISE } from '../shared/sim/sound.js';
import { applySnapshot, adoptSelf, makePredictor, visibleRemote } from '../client/predict.js';
import { THREE as T } from '../client/render/surface.js';
import { makePerson,initPeople } from '../client/render/people.js';
import { brassBatch } from '../client/render/brass.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { casePool, mechanism } from '../client/ejection.js';
import { yard } from '../shared/sim/practice.js';
import { lineReport } from '../shared/sim/lineEffects.js';
import { rangeRequest } from '../server/training.js';
import { newProfile } from '../server/profiles.js';
import { firingLine } from '../client/ui/firingLine.js';

const raid=createRaid('checkpoint',731,{populate:false});
const inv=makeInventory(),id='pistol-mk3';
const gun=inv.equip.sidearm=makeItem(id,{mag:2});
assert(addToGrid(inv.pockets,makeItem(itemDef(id).magId,{mag:9})));
const log=[],conn={id:1,send(){}};
const p=joinRaid(raid,conn,'One',{inv,squad:1});
const q=joinRaid(raid,{id:2,send:m=>{if(m.t===S2C.SNAPSHOT)log.push(JSON.parse(JSON.stringify(m)));}},'Two',{squad:1});
const a=p.actor,ear=q.actor;
assert.equal(a.weapon.id,id);
Object.assign(ear,{x:a.x-.4,y:a.y,z:a.z,aim:0});
q.last.aim=0;
let seq=0;
function tick(buttons=0){
  acceptCommands(raid,conn,[{...emptyCommand(++seq,0),buttons}]);
  tickRaid(raid);
}
const snapshot=()=>readSnapshot(log.at(-1));
const mate=s=>s.actors.find(x=>x.id===a.id);
const seen=()=>mate(snapshot())?.squadGun;
tick();tick();
assert.deepEqual(seen(),{locked:false,fired:false});
tick(BTN.FIRE);tick();
assert.deepEqual(seen(),{locked:false,fired:true});
assert.equal(gun.mag,1);
for(let n=0;n<16;n++)tick();
assert.deepEqual(seen(),{locked:false,fired:false});
tick();tick(BTN.FIRE);
assert.equal(gun.mag,0);
assert.deepEqual(seen(),{locked:true,fired:true});
const shot=snapshot();
assert(shot.sounds.some(s=>s.kind===NOISE.GUNSHOT && s.slideLocked));
assert(!mate(shot).weapon && !mate(shot).mag);
assert(!shot.actors.find(x=>x.id===ear.id).squadGun);
const tracer={kind:EVENT.SHOT,shooterId:a.id,first:true,x:a.x,y:a.y,x2:a.x+1,y2:a.y,z:a.z};
const bang={kind:NOISE.GUNSHOT,x:a.x,y:a.y,z:a.z,strength:.7,slideSource:a.id};
function packet(perception,party){
  const msg=makeSnapshot(raid.world,ear,new Map(perception?[[a.id,perception]]:[]),[bang],[tracer,tracer],party);
  return readSnapshot(JSON.parse(JSON.stringify(msg)));
}
for(const other of [packet(2,[]),packet(1,[p]),packet(0,[p])]){
  assert(!mate(other)?.squadGun && !other.sounds[0].slideLocked);
  assert(other.events.every(e=>!e.squadShot));
}
assert(packet(2,[p]).events.every(e=>e.squadShot));
const pred=makePredictor();
adoptSelf(pred,ear.id,ear.x,ear.y);
const receive=s=>applySnapshot(pred,s,raid.map,s.tick*1000/30);
receive(shot);receive(shot);
const remote=()=>visibleRemote(pred.remotes.get(a.id),pred.serverTick);
const actor=remote();
assert.equal(actor.squadGun.shots.length,1);
assert(!remote().squadGun.shots?.length);

initPeople([0]);
const scene=new T.Scene(), look=[a.id,'player',id,null,null,null,null,1,[],0];
const model=makePerson(scene,look,{studio:new T.MeshStandardMaterial()});
const brass=brassBatch(scene,false),body=scene.children.find(x=>x.isInstancedMesh);
const slide=()=>model.mesh.skeleton.bones[15].position.x;
const hits=[];
brass.observe(ear,raid.map,null,(c,s,e,listener)=>hits.push(listener));
function draw(o,visible=true){
  brass.teammate(model,o,raid.map);
  model.update(o,1/120);
  brass.update(1/120,raid.map,ear.z,()=>visible);
}
draw(actor);
assert.equal(body.count,0);
for(let i=0;i<3;i++)draw(remote());
assert.equal(body.count,1);
const pos=new T.Matrix4();body.getMatrixAt(0,pos);
assert(new T.Vector3().setFromMatrixPosition(pos).distanceTo(model.port(id))<.001);
draw(remote(),false);assert.equal(body.count,0);
for(let i=0;i<140;i++)draw(remote());
assert(body.count===1 && slide()<-.05);
assert(hits.length && hits.every(x=>x===ear));
tick();tick();
assert.deepEqual(seen(),{locked:true,fired:false});
receive(snapshot());
model.cycling=null;model.kick=0;draw(remote());
assert(slide()<-.05 && !model.kick && body.count===1);
tick(BTN.RELOAD);tick();
assert(gun.reloading>0);
for(let i=0;i<180 && !gun.mag;i++){tick();tick();}
assert(gun.mag>0);
assert.deepEqual(seen(),{locked:false,fired:false});
receive(snapshot());draw(remote());
assert(Math.abs(slide())<1e-6);
console.log('Two-player raid, both firing ticks, visibility, late lock, casing contact, reload and duplicate packets passed.');

// Two nearby shooters with independent moving ports, including a delayed
// bolt and shells retained until the opening pose actually starts.
const map=yard(0),pool=casePool(36,()=>{},()=>.5);
const walker={x:8.5,y:14,z:0,stance:2,aim:0},partner={...walker,y:15};
const socket=o=>({port:()=>({x:o.x+.35,y:1.31,z:o.y+.11})});
const one=socket(walker),two=socket(partner);
const fire=[{tick:1}];
function pair(left,right,shots){
  pool.teammate(one,walker,left,shots,map);
  pool.teammate(two,partner,right,shots,map);
  pool.update(1/120,map,walker);
}
for(let i=0;i<51;i++){
  walker.x+=.01;
  pair('rifle-thistle','shotgun-boar',fire);
  if(i===20)assert(pool.cases[0].delay>0 && pool.cases[1].delay===0 && pool.cases[1].shell);
}
assert.equal(pool.cases.length,2);
assert(Math.abs(pool.cases[0].x-walker.x-.35)<1e-6);
pool.reset();
pair('revolver-wren','shotgun-farm',[{tick:3},{tick:7}]);
assert.equal(pool.cases.length,0);
walker.gesture={kind:'shell',t:.1};pair('revolver-wren','shotgun-farm');
walker.gesture=null;pair('revolver-wren','shotgun-farm');
assert.equal(pool.cases.length,0);
walker.gesture={kind:'shell',t:.24};
pair('revolver-wren','shotgun-farm');
assert.deepEqual(pool.cases.map(c=>c.shell),[false,false]);
partner.gesture={kind:'reload',t:.3};
pair('revolver-wren','shotgun-farm');
assert.deepEqual(pool.cases.map(c=>c.shell),[false,false,true,true]);
pool.reset();
pair('rifle-thistle','shotgun-boar',fire);
pool.update(.1,map,walker);
assert.equal(pool.cases.length,0);
console.log('Overlapping shooters, delayed release, retained chambers and disappearing rigs passed.');

// Every held model must route one case per trigger, even with multiple
// pellets and repeated render frames. Loose chambers wait for the reload.
let models=0;
for(const def of Object.values(WEAPONS)){
  pool.reset();
  walker.gesture=null;
  const loose=['cylinder','hinge'].includes(mechanism(def));
  for(let n=0;n<90;n++){
    pool.teammate(one,walker,def.id,fire,map);
    pool.update(1/120,map,walker);
  }
  assert.equal(pool.cases.length,loose?0:1,def.id);
  if(loose){
    walker.gesture={kind:'shell',t:.28};
    pool.teammate(one,walker,def.id,null,map);
    pool.update(1/120,map,walker);
  }
  assert.equal(pool.cases.length,1,def.id);
  assert.equal(pool.cases[0].delay,0,def.id);
  assert.equal(pool.cases[0].def.id,def.id);
  models++;
}
console.log(models,'teammate weapon cases passed.');

// Two updates arriving before the next frame must both survive. A
// subsequent loss of visibility must discard any still-pending trigger.
const burst=makePredictor();
adoptSelf(burst,ear.id,ear.x,ear.y);
const replay=(tick,present)=>applySnapshot(burst,{...shot,tick,
  actors:present?shot.actors:shot.actors.filter(o=>o.id!==a.id)},raid.map,tick*1000/30);
replay(2,true);replay(4,true);
const stream=burst.remotes.get(a.id);
assert.equal(visibleRemote(stream,4).squadGun.shots.length,2);
replay(6,true);replay(8,false);
assert(!visibleRemote(stream,8)?.squadGun);
assert(!stream.gunShots);

// Exercise actual server input replay and the range spectator UI without
// starting a local drill. Duplicate polling must not repeat spent brass.
const profile=newProfile('Observer'),pistol=profile.inv.equip.sidearm=makeItem(id);
const lane={profile},seed=17;
let now=10000;
const request=m=>assert.equal(rangeRequest(lane,{seed,...m},()=>{},now),null);
request({op:'rangeStart',mode:'Paper',camp:true,code:'T',uid:pistol.uid});
const lineGun=lane.drill.sim.actor.weapon;
assert.equal(lineGun.id,id);
lineGun.mag=1;
const row=buttons=>[0,0,0,BTN.ADS|buttons];
request({op:'rangeInputs',seq:0,inputs:[row(BTN.FIRE)]});
const report=lineReport(lane.drill,now);
assert(report.locked && report.events.filter(f=>f.slideLocked).length===1);
assert(lineReport(lane.drill,now+1200).locked);
const element=()=>({nodeType:1,append(){},style:{},classList:{toggle(){}},setAttribute(){},remove(){this.removed=true;}});
globalThis.document={createElement:element};
const sprites=[],local={x:-2,y:-20,z:0,aim:0},mateAtRange={look:[2,'player'],el:element(),x:-1,y:-21.5,aim:0};
const line=firingLine({wrap:element(),map:{append:el=>sprites.push(el)},me:local,p:profile,roaming:()=>true,
  project:(...xyz)=>xyz,place:(el,coords)=>el.at=coords});
line.remote(mateAtRange,report);
line.remote(mateAtRange,report);
mateAtRange.casePort={x:.4,y:1.4,z:.1};
assert(!line.practicing && mateAtRange.lastRound && mateAtRange.squadGun.locked);
for(let i=0;i<4;i++)line.tick(false,1/120);
const cases=sprites.filter(el=>!el.className);
assert.equal(cases.length,1);
assert(Math.abs(cases[0].at[0]-(mateAtRange.x+.4))<1e-6);
assert(Math.abs(cases[0].at[1]-(mateAtRange.y+.1))<1e-6);
now+=3000;
for(let i=1;i<=4;i++)request({op:'rangeInputs',seq:i,inputs:Array.from({length:24},(_,j)=>row(i===1&&!j?BTN.RELOAD:0))});
assert(lineGun.mag>0);
line.remote(mateAtRange,lineReport(lane.drill,now));
assert(!mateAtRange.squadGun.locked);
line.remote(mateAtRange,null);
assert(!mateAtRange.shooting && !mateAtRange.squadGun);
delete globalThis.document;
console.log('Bivouac range server replay, unarmed observer, polling, late lock, release and exit passed.');
