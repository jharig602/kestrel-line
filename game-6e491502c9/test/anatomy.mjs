import assert from 'node:assert/strict';
import { THREE } from '../client/render/surface.js';
import { makePerson } from '../client/render/people.js';
import { pointerAim, posedParts, bearingPitch } from '../client/bodyAim.js';
import { buildCommand } from '../client/input.js';
import { makeActor, STANCE } from '../shared/sim/actor.js';
import { makeHealth } from '../shared/sim/health.js';
import { makeGrid } from '../shared/sim/grid.js';
import { MAT } from '../shared/sim/materials.js';
import { anatomy, between, incline } from '../shared/sim/anatomy.js';
import { sanitiseCommand } from '../shared/sim/commands.js';
import { packCommands, readCommands } from '../shared/net/protocol.js';
import { stepProjectile } from '../shared/sim/ballistics.js';
import { onFire } from '../shared/sim/shots.js';
import { makeItem } from '../shared/items/registry.js';
import { PARTS } from '../shared/items/body.js';
import { makeRng } from '../shared/core/rng.js';
import { onActorHit } from '../server/combat.js';
import { makeHistory, recordHistory, withWorldAt } from '../server/rewind.js';
import { makeBot, driveBot } from '../server/ai/brain.js';
import { wearArmour } from '../shared/items/armour.js';

const walls=makeGrid(96,96), map={floors:[{walls}],light:'day'};
const a=makeActor({id:1,x:22,y:42,weapon:makeItem('carbine-line'),health:makeHealth()});
const b=makeActor({id:2,x:42,y:42,health:makeHealth()});
b.perception=2;
const rng=makeRng(2), world={map,tick:300,actors:new Map([[1,a],[2,b]]),sounds:[],projectiles:[],rng};
const raid={map,world,rng,drivers:new Map(),players:new Map(),squads:new Map(),outlaws:new Set(),history:makeHistory()};
const cam=new THREE.PerspectiveCamera(32,16/9,.1,140);
const scene=new THREE.Scene();
const person=makePerson(scene,[6,'contractor','carbine-line',null,null,null,null,1,[],7],{studio:new THREE.MeshBasicMaterial()});
const view={cam,w:1920,h:1080,level:{map},people:new Map([[2,person]])};
function pose() {
  person.update(b,1); scene.updateMatrixWorld(true);
  cam.position.set(42,Math.sin(.953)*36+1,42+Math.cos(.953)*36);
  cam.lookAt(42,1,42); cam.updateMatrixWorld();
  return posedParts(person,anatomy(map,b));
}
function fromPointer(point) {
  const pos=new THREE.Vector3(point[0],point[2],point[1]).project(cam);
  const input={down:new Set(),cursorX:(1+pos.x)*960,cursorY:(1-pos.y)*540,seq:0,mouseLeft:true,mouseRight:true};
  const raw=buildCommand(input,a,(x,y)=>pointerAim(view,x,y,a,[b]) || [0,0]);
  return sanitiseCommand(readCommands(packCommands([raw]))[0],0);
}
function shoot(cmd,kind='player',random=.5,route=null) {
  a.kind=kind; a.aim=cmd.aim; a.weapon.durability=100;
  world.rng={next:()=>random,chance:()=>false};
  onFire(raid,a,cmd,route);
  const p=world.projectiles.pop();
  let out;
  for(let i=0;i<10&&p.alive;i++) out=stepProjectile(world,p);
  return {p,out,part:p.hitPart};
}
function centre(shape) {return between(shape.start,shape.end,.5);}
// Check an off-centre target at different zoom levels, strides and lean angles.
const stats=new Map();
for(const zoom of [.72,1,1.2]) for(const stance of [2,1]) for(const vx of [0,3,-4]) for(const peek of [-.32,0,.32]) for(let i=0;i<16;i++) {
  Object.assign(b,{aim:i*Math.PI/8,stance,peek,vx,vy:0});
  const d=36*zoom;
  const x=42+7*zoom*Math.sin(i),y=42+4*zoom*Math.cos(i);
  const head=centre(pose()[0]);
  cam.position.set(x,Math.sin(.953)*d+1,y+Math.cos(.953)*d);
  cam.lookAt(x,1,y);cam.updateMatrixWorld();
  for(let j=0;j<8;j++) {
    Object.assign(a,{x:42+20*Math.cos(j*Math.PI/4),y:42+20*Math.sin(j*Math.PI/4)});
    const cmd=fromPointer(head);
    const k=shoot(cmd).part;
    stats.set(k,(stats.get(k)||0)+1);
  }
}
assert.equal(stats.get('head'),6912);
console.log('Centred shots on exposed heads:',stats.get('head'));
Object.assign(b,{vx:0,vy:0});
const covered=new Set();

const tally={};
for(const stance of [2,1,0]) for(let j=0;j<8;j++) {
  Object.assign(b,{stance,aim:j*Math.PI/4,peek:0});
  const parts=pose();
  for(const shape of parts) {
    for(let side=0;side<8;side++) {
      a.x=42+20*Math.cos(side*Math.PI/4);
      a.y=42+20*Math.sin(side*Math.PI/4);
      const c=fromPointer(centre(shape));
      const result=shoot(c);
      const bot=shoot(c,'contractor');
      assert.equal(bot.part,result.part);
      if(shape.part===result.part) covered.add(shape.part);
      if(shape.part==='head') {
        tally[stance]??={};tally[stance][result.part]=(tally[stance][result.part]||0)+1;
      }
    }
  }
}
console.log('Projected parts reached:',covered.size, PARTS.filter(p=>!covered.has(p)),tally);
assert.deepEqual([...covered].sort(),[...PARTS].sort());
for(const stance of [STANCE.STAND,STANCE.CROUCH]) assert.equal(tally[stance].head,64);
// A prone target's shoulders or back can physically screen the head.
assert(tally[STANCE.PRONE].head>0);
Object.assign(a,{x:22,y:42,aim:0});
Object.assign(b,{aim:0,stance:STANCE.STAND});
const head=centre(pose().find(s=>s.part==='head'));
const direct=fromPointer(head);
assert.equal(shoot(direct).part,'head');
assert.notEqual(shoot(direct,'player',.999).part,'head','spread can miss the head');
for(const range of [1,3,10,35,40]) {
  a.x=b.x-range;
  assert.equal(shoot(fromPointer(head)).part,'head');
}
a.x=22;
raid.events=[];
raid.drivers.set(b.id,{fight:{runTick:world.tick,lastTick:-999}});
for(const kind of ['player','scav','contractor','guard','boss','hire']) {
  const {p,part}=shoot(direct,kind);
  assert.equal(part,'head');
  world.rng=rng;
  const result=onActorHit(raid)({...b,health:makeHealth(),loadout:{helmet:wearArmour('helm-liner')}},p);
  assert.equal(raid.events.at(-1).part,PARTS.indexOf('head'));
  assert.equal(result.part,'head');
  assert.equal(result.armourId,'helm-liner');
}
raid.drivers.clear();
assert.equal(shoot(fromPointer([head[0],head[1],head[2]+.31])).part,undefined);
for(const sign of [-1,1]) {
  b.peek=.32*sign;
  assert.equal(shoot(fromPointer(centre(pose()[0]))).part,'head');
}
b.peek=0;
walls.cells[42*walls.w+32]=MAT.CONCRETE;
assert.equal(shoot(direct).out.kind,'wall');
walls.cells[42*walls.w+32]=MAT.OPEN;
// A hole allows travel between floors, a solid deck does not.
const deck=new Uint8Array(96*96).fill(1);
map.floors.push({walls:makeGrid(96,96),w:96,h:96,deck});
b.z=1;
const upstairs={aim:0,pitch:incline(map,a,...anatomy(map,b)[0].start)};
const route={targetZ:1,crossAt:9.55};
assert.equal(shoot(upstairs,'player',.5,route).part,undefined);
deck[42*96+32]=0;
assert.equal(shoot(upstairs,'player',.5,route).part,'head');
map.floors.pop(); b.z=0;
const front=makeActor({id:3,x:32,y:42});
world.actors.set(3,front);
assert.equal(shoot(direct).out.actor,front);
world.actors.delete(3);
recordHistory(raid);
b.y+=2;
assert.equal(shoot(direct).part,undefined);
withWorldAt(raid,world.tick,a.id,()=>assert.equal(shoot(direct).part,'head'));
assert.equal(b.y,44);
b.y=42;
assert.equal(sanitiseCommand({...direct,pitch:Infinity,hitPart:'head'},0).pitch,0);
assert(!('hitPart' in sanitiseCommand({...direct,hitPart:'head'},0)));
assert.equal(readCommands({c:[[1,0,0,0,0]]})[0].pitch,0);
assert.equal(pointerAim(view,960,540,a,[{...b,perception:1}]),null);
assert.equal(bearingPitch(map,a,[{...b,perception:1}],0),0);
assert(bearingPitch(map,a,[{...b,stance:STANCE.PRONE}],0)<0);
// Real AI commands choose a downward angle on a prone target, before spread.
Object.assign(a,{kind:'scav',x:34,aim:0});
Object.assign(b,{stance:STANCE.PRONE,weapon:makeItem('carbine-line')});
world.rng=rng; world.sounds=[];
const bot=makeBot(a,{kind:'scav',rng});
Object.assign(bot,{phase:0,state:'listen',until:99,glanceAt:99});
bot.skill={...bot.skill,cover:0,aim:0};
raid.bots=[bot];
bot.notice.set(b.id,1);
const cmd=driveBot(raid,bot);
assert.equal(bot.target,2);
assert(cmd.pitch<-.05);
assert(shoot(cmd,'scav').part);
console.log('Animated pose, wire, AI aim, armour, wall, interception, lean and rewind passed.');
