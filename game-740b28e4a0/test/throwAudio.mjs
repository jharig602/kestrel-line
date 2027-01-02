import assert from 'node:assert/strict';
import { floorsFromAscii, SURFACES } from '../shared/world/floors.js';
import { toss, stepThrows } from '../shared/sim/grenades.js';
import { throwKinds, GRENADES, effectOf } from '../shared/sim/throws.js';
import { SIM } from '../shared/tuning.js';
import { soundsFor, NOISE, CONTACT } from '../shared/sim/sound.js';
import { phoneMix } from '../client/raidMix.js';
import { release, contact } from '../client/throwAudio.js';
import { createRaid, joinRaid, raidAsk, tickRaid, acceptCommands } from '../server/raid.js';
import { newProfile } from '../server/profiles.js';
import { makeItem } from '../shared/items/registry.js';
import { addToGrid } from '../shared/items/inventory.js';

for (const kind of throwKinds) for (const blocked of [false,true]) {
  const actor={x:3.5,y:4.5,z:0,id:1,alive:true};
  const map={w:36,h:10,floors:floorsFromAscii([Array(10).fill(blocked?'.....#'+'.'.repeat(30):'.'.repeat(36))])};
  map.floors[0].surface=new Uint8Array(map.w*map.h).fill(SURFACES.indexOf('wood'));
  const world={tick:1,map,sounds:[],actors:new Map()};
  const args={kind,angle:0,distance:11};
  assert.ok(toss(world,actor,{...args,distance:0}));
  assert.equal(world.thrown,undefined);
  assert.equal(toss(world,actor,args),null);
  assert.ok(toss(world,actor,args));
  assert.equal(world.thrown.length,1);
  const g=world.thrown[0], listener={...actor,id:2,x:4.25};
  assert.equal(g.blocked,blocked);
  const events=[];
  for (;world.tick<g.start+GRENADES[kind].fuse*SIM.HZ;world.tick++) {
    world.sounds.length=0;
    stepThrows({world});
    events.push(...world.sounds);
  }
  assert.deepEqual(events.map(e=>e.kind),[NOISE.THROW,NOISE.LAND]);
  const [start,end]=events;
  assert.equal(start.x,g.fromX);
  assert.equal(end.x,g.x);
  assert.equal(end.tick,g.start+Math.ceil(g.flight*SIM.HZ));
  assert.equal(SURFACES[end.tag>>4],'wood');
  assert.equal(!!(end.tag&CONTACT.WALL),blocked);
  assert.equal(end.tag&7,effectOf(kind)==='frag'?CONTACT.FRAG:CONTACT.CAN);
  assert.deepEqual(soundsFor(map,actor,events).map(e=>e.kind),[NOISE.LAND]);
  const heard=soundsFor(map,listener,events);
  assert.equal(heard.length,2);
  assert.ok(heard.every(e=>!('sourceId' in e) && !('owner' in e) && !('flight' in e)));
  assert.equal(soundsFor(map,{...listener,x:34},events).length,0);
  assert.equal(phoneMix()([...heard,...heard,...heard,...heard],1).length,5);
}

// Deployed smoke pots make contact, airborne devices do not.
{
  const point={kind:'smoke',x:1,y:1,z:0,start:0,flight:.05};
  const world={map:{floors:[{}]},tick:4,actors:new Map(),sounds:[],
    thrown:[{...point,tool:'tool-screen'},{...point,device:'drone'}]};
  stepThrows({world});
  stepThrows({world});
  assert.deepEqual(world.sounds.map(e=>[e.kind,e.tag&7]),[[NOISE.LAND,CONTACT.DROP]]);
}

// Real queued transfers. No contact at button press, on failure or map spawn.
const packets=[];
const raid=createRaid('checkpoint',11,{populate:false}), conn={id:1,send(m){if (m.n) packets.push(...m.n);},close(){}};
const inv=newProfile('x').inv;
inv.pockets.items=[];
const grenade=makeItem('g-frag');
addToGrid(inv.pockets,grenade);
joinRaid(raid,conn,'Drop',{inv});
assert.ok(raidAsk(raid,conn,{op:'drop',uid:'invalid'}));
assert.equal(raidAsk(raid,conn,{op:'drop',uid:grenade.uid}),null);
assert.ok(!raid.world.sounds.some(e=>e.kind===NOISE.LAND));
const dropped=[];
for(let seq=1;seq<=SIM.HZ*4;seq++) {
  acceptCommands(raid,conn,[{seq,mx:0,my:0,aim:0,buttons:0}]);
  tickRaid(raid);
  dropped.push(...raid.world.sounds.filter(e=>[NOISE.THROW,NOISE.LAND,NOISE.BLAST].includes(e.kind)));
}
assert.equal(dropped.length,1);
assert.equal(dropped[0].kind,NOISE.LAND);
assert.equal(dropped[0].tag&7,CONTACT.DROP);
assert.ok([...raid.ground.values()].some(i=>i.item.uid===grenade.uid && i.x===dropped[0].x));
assert.equal(packets.filter(e=>e[2]===NOISE.LAND).length,1);

const notes=[];
function hiss(t,d,{g,f}){notes.push([t,d,f,g]);}
function tone(t,d,f,end,g){notes.push([t,d,f,g]);}
release(hiss,tone,0,null);
assert.ok(notes.length>=4);
for (const surface of [...SURFACES,'grass','gravel']) for (let tag=0;tag<=4;tag++) {
  notes.length=0;
  contact(hiss,tone,0,null,tag,surface);
  assert.ok(notes.length>=2 && notes.length<=14);
  for (const [t,d,f,g] of notes) assert.ok(t>=0 && d>0 && t+d<.5 && f>0 && g>0 && g<1);
  if (['snow','grass'].includes(surface)) assert.ok(notes.length<=3);
}
console.log('Release, wall and surface timing, hearing, inert inventory drop and audio budgets OK');
