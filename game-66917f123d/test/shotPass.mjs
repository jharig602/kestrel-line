import assert from 'node:assert/strict';
import { hearPass } from '../server/shotPass.js';
import { onFire, onSegment, recordHit } from '../server/combat.js';
import { makeGrid } from '../shared/sim/grid.js';
import { MAT } from '../shared/sim/materials.js';
import { makeActor } from '../shared/sim/actor.js';
import { makeHealth } from '../shared/sim/health.js';
import { makeItem } from '../shared/items/registry.js';
import { makeRng } from '../shared/core/rng.js';
import { EVENT, packEvent, unpackEvent } from '../shared/net/protocol.js';
import { NOISE } from '../shared/sim/sound.js';

const walls=makeGrid(32,22), map={floors:[{walls}]};
const player={actor:makeActor({id:2,x:10.5,y:10.5,health:makeHealth()}),heard:[]};
const testPass=(opts={})=>{
  player.heard=[];
  hearPass(map,player,{kind:EVENT.SHOT,x:3.5,y:11.5,z:0,x2:18.5,y2:11.5,shooterId:1,
    passListeners:new Set(),first:true,...opts});
  return player.heard[0];
};
const close=testPass({y:11,y2:11}), far=testPass({y:12.8,y2:12.8});
assert.equal(close.kind,NOISE.CRACK);
assert(close.strength>far.strength && close.strength<1 && far.strength>.15);
assert.equal(close.x,10.5);
assert.equal(close.y,11);
for(const change of [
  {x2:10.4}, {x:10.6}, {x2:10.5}, {x:10.5}, {x2:3.5}, {y:13,y2:13},
  {endHeight:6,slope:0}, {z:1}, {shooterId:2}, {passListeners:null},
])assert.equal(testPass(change),undefined);
assert(testPass({x:10.5,first:false}));
player.actor.alive=false;
assert.equal(testPass(),undefined);
player.actor.alive=true;
for(const mat of [MAT.BRICK,MAT.GLASS]){
  walls.cells[11*walls.w+10]=mat;
  assert.equal(testPass(),undefined);
}
walls.cells[11*walls.w+10]=MAT.OPEN;

// Real discharge, including bots, who have no skill-credit volley.
const a=makeActor({id:1,kind:'scav',x:3,y:11.5,weapon:makeItem('shotgun-farm'),health:makeHealth()});
const world={tick:300,actors:new Map([[1,a]]),map,sounds:[],projectiles:[],rng:makeRng(67)};
const raid={world,map,players:new Map(),events:[],bots:[],drivers:new Map()};
onFire(raid,a,{buttons:0,pitch:0});
assert(world.projectiles.length>1);
for(const p of world.projectiles){
  Object.assign(p,{fromX:3.5,fromY:11.5,fromZ:0,x:18.5,y:11.5,travelled:15});
  onSegment(raid)(p);
}
for(const e of raid.events)hearPass(map,player,e);
assert.equal(player.heard.length,1);
player.heard=[];
for(const e of raid.events)hearPass(map,player,e);
assert.equal(player.heard.length,0);
const trace=raid.events[0];
assert.deepEqual(packEvent(trace),packEvent({...trace,passListeners:null,slope:null,endHeight:null}));
assert(!('passListeners' in unpackEvent(packEvent(trace))));
// An actual hit overrides a nearby pellet before audio is collected.
const victim={actor:makeActor({id:3,x:12,y:10.5,health:makeHealth()}),heard:[]};
recordHit(raid,victim.actor,world.projectiles.at(-1),12,10,true,{part:'thorax',damage:1});
hearPass(map,victim,trace);
assert.equal(victim.heard.length,0);
console.log('Fly-by geometry, occlusion, pellet deduplication, hit suppression and wire privacy passed');
