import {QUICK} from '../client/render/temporalInputs.js';
import assert from 'node:assert/strict';
import {createRaid,joinRaid,tickRaid,acceptCommands} from '../server/raid.js';
import {makeInventory,addToGrid} from '../shared/items/inventory.js';
import {itemDef,makeItem} from '../shared/items/registry.js';
import {emptyCommand,BTN} from '../shared/sim/commands.js';
import {makeSnapshot,readSnapshot,S2C,EVENT} from '../shared/net/protocol.js';
import {makeGrid} from '../shared/sim/grid.js';
import {DECK} from '../shared/sim/deck.js';
import {MAT} from '../shared/sim/materials.js';
import {NOISE} from '../shared/sim/sound.js';
import {SEEN,visibilityOf,perceivedBy} from '../shared/sim/vision.js';
import {applySnapshot,adoptSelf,makePredictor,visibleRemote} from '../client/predict.js';
import {brassBatch,inGunSight} from '../client/render/brass.js';
import {THREE as T} from '../client/render/surface.js';
import {initPeople,makePerson} from '../client/render/people.js';

const id='pistol-mk3',raid=createRaid('checkpoint',731,{populate:false});
const inv=makeInventory(),gun=inv.equip.sidearm=makeItem(id,{mag:3});
assert(addToGrid(inv.pockets,makeItem(itemDef(id).magId,{mag:8})));
function join(n,items){
  const log=[];
  const conn={id:n,send(m){if(m.t===S2C.SNAPSHOT)log.push(JSON.parse(JSON.stringify(m)));}};
  const player=joinRaid(raid,conn,'Unit '+n,{inv:items});
  return {conn,player,actor:player.actor,read:()=>readSnapshot(log.at(-1))};
}
const shooter=join(1,inv),front=join(2),back=join(3);
const a=shooter.actor,viewer=front.actor;
for(const [o,offset] of [[viewer,-1.7],[back.actor,-1.2]])
  Object.assign(o,{x:a.x+offset,y:a.y,z:a.z});
let seq=0;
function step(buttons=0,aim=0){
  ++seq;
  for(const [p,dir] of [[shooter,0],[front,aim],[back,Math.PI]])
    acceptCommands(raid,p.conn,[{...emptyCommand(seq,dir),buttons:p===shooter?buttons:0}]);
  tickRaid(raid);
}
const subject=s=>s.actors.find(o=>o.id===a.id);
const last=()=>subject(front.read())?.enemyGun;
function privateShot(s){
  assert(!subject(s)?.enemyGun && !subject(s)?.squadGun);
  assert(s.sounds.some(n=>n.kind===NOISE.GUNSHOT));
  assert(!s.sounds.some(n=>n.slideLocked));
  assert(!s.events.some(e=>e.squadShot));
}
step();step();
assert.deepEqual(last(),{locked:false,fired:false});
assert.equal(subject(back.read()).perception,SEEN.AWARE);
step(BTN.FIRE);step();
assert.deepEqual(last(),{locked:false,fired:true});
privateShot(back.read());
for(let i=0;i<18;i++)step();
// The shot was heard behind the viewer. Turning toward the shooter on
// the next tick must not retroactively reveal the shot or create brass.
step(BTN.FIRE,Math.PI);step();
assert.deepEqual(last(),{locked:false,fired:false});
for(let i=0;i<18;i++)step();
step();step(BTN.FIRE);
const final=front.read();
assert.equal(gun.mag,0);
assert.deepEqual(last(),{locked:true,fired:true});
assert(!subject(final).squadGun && !subject(final).weapon && !subject(final).mag);
assert(final.sounds.some(n=>n.slideLocked));
assert(!subject(shooter.read()).enemyGun);
privateShot(back.read());
step(0,Math.PI);step(0,Math.PI);
const hidden=front.read();
assert.equal(subject(hidden).perception,SEEN.AWARE);
assert(!last());
step();step();
const reappear=front.read();
assert.deepEqual(last(),{locked:true,fired:false});
step(BTN.RELOAD);step();
for(let i=0;!gun.mag && i<100;i++){step();step();}
assert(gun.mag>0);
const reload=front.read();
assert.deepEqual(last(),{locked:false,fired:false});

const pred=makePredictor();
adoptSelf(pred,viewer.id,viewer.x,viewer.y);
const receive=s=>applySnapshot(pred,s,raid.map,s.tick*1000/30);
const sample=()=>visibleRemote(pred.remotes.get(a.id),pred.serverTick);
receive(final);receive(final);
const firing=sample();
assert.equal(firing.enemyGun.shots.length,1);
assert(!sample().enemyGun.shots?.length);
initPeople([0]);
const scene=new T.Scene(),person=makePerson(scene,[a.id,'player',id,null,null,null,null,1,[],0],{studio:new T.MeshStandardMaterial()});
const brass=brassBatch(scene,false),cases=scene.children.find(o=>o.isInstancedMesh);
assert.equal(scene.children.filter(o=>o.isInstancedMesh && o.layers.isEnabled(QUICK)).length,2,"both case batches stay visible with Smart upscaling");
const slide=()=>person.mesh.skeleton.bones[15].position.x;
let impacts=0;
brass.observe(viewer,raid.map,null,()=>impacts++);
function draw(o,eyes=viewer){
  if(inGunSight(raid.map,eyes,o))brass.teammate(person,o,raid.map);
  else o={...o,enemyGun:null};
  person.update(o,1/120);
  brass.update(1/120,raid.map,eyes.z,()=>true);
}
draw(firing);
for(let i=0;i<3;i++)draw(sample());
assert.equal(cases.count,1);
const m=new T.Matrix4();cases.getMatrixAt(0,m);
assert(new T.Vector3().setFromMatrixPosition(m).distanceTo(person.port(id))<.001);
assert(slide()<-.05);
receive(hidden);draw(sample());
assert.equal(cases.count,0);
assert(!person.cycling && Math.abs(slide())<1e-6);
receive(reappear);draw(sample());
assert(slide()<-.05 && cases.count===0 && !person.kick);
receive(reload);draw(sample());
assert(Math.abs(slide())<1e-6);
assert.equal(impacts,0);
console.log('Three-player raid, trigger visibility, last-round audio, duplicate suppression, slide and reload passed.');

// A wall, smoke, flash, range limit or floor blocks weapon presentation
// even if the same trigger was visible to another client.
const floor=()=>({w:80,h:24,walls:makeGrid(80,24),deck:new Uint8Array(80*24).fill(DECK.SOLID),surface:new Uint8Array(80*24)});
const map={id:'practice',w:80,h:24,floors:[floor(),floor()]};
const eye={...viewer,x:8.5,y:10.5,z:0,aim:0,peek:0,clouds:[]};
const target={...a,x:16.5,y:10.5,z:0,stance:2,peek:0,weapon:{id,mag:0,sinceShot:0},firedAt:9};
const bang={kind:NOISE.GUNSHOT,strength:.7,x:16.5,y:10.5,z:0,slideSource:a.id};
const tracer={kind:EVENT.SHOT,x:16.5,y:10.5,z:0,x2:21,y2:10.5,first:true,shooterId:a.id};
function wire(v,t=target,witness=true){
  const world={map,tick:10,actors:new Map([[v.id,v],[t.id,t]])};
  const msg=makeSnapshot(world,v,perceivedBy(world,v),[bang],[tracer,tracer],[],witness?new Map([[t.id,9]]):null);
  return readSnapshot(JSON.parse(JSON.stringify(msg)));
}
const seen=subject(wire(eye));
assert.deepEqual(seen.enemyGun,{locked:true,fired:true});
assert(inGunSight(map,eye,seen));
assert(wire(eye).events.every(e=>e.squadShot));
assert(!subject(wire(eye,target,false)).enemyGun.fired);
assert(!wire(eye,target,false).sounds[0].slideLocked);
function blocked(v,t=target){
  assert.notEqual(visibilityOf(map,v,t),SEEN.SEEN);
  privateShot(wire(v,t));
  assert(!inGunSight(map,v,{...seen,x:t.x,y:t.y,z:t.z}));
}
blocked({...eye,aim:Math.PI});
blocked({...eye,dazzled:1});
blocked({...eye,clouds:[{x:12,y:10.5,z:0,radius:2}]});
blocked(eye,{...target,x:72});
blocked(eye,{...target,z:1});
map.floors[1].deck[10*80+12]=DECK.NONE;
const balcony=subject(wire(eye,{...target,z:1}));
assert(balcony?.enemyGun?.locked && inGunSight(map,eye,balcony));
map.floors[0].walls.cells[10*80+12]=MAT.CONCRETE;
blocked(eye);
map.floors[0].walls.cells[10*80+12]=MAT.OPEN;
assert(inGunSight(map,eye,seen));

// Break sight during a delayed bolt stroke. Returning to sight must
// not play a delayed extraction or an impact from an unseen case.
brass.reset();
const rifle=makePerson(scene,[a.id,'player','rifle-thistle',null,null,null,null,1,[],0],{studio:new T.MeshStandardMaterial()});
brass.observe(eye,map,null,()=>impacts++);
for(let i=0;i<180;i++){
  const o={...seen,enemyGun:{locked:false,shots:i===0?[{tick:10}]:null}};
  if(i!==12)brass.teammate(rifle,o,map);
  rifle.update(o,1/120);brass.update(1/120,map,0,()=>true);
  assert.equal(cases.count,0);
}
assert.equal(impacts,0);
console.log('Walls, smoke, flash, floors, range, hidden shots and interrupted manual extraction passed.');
