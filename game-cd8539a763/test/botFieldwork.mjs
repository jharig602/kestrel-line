import assert from 'node:assert/strict';
import { createRaid, spawnBot } from '../server/raid.js';
import { makeItem } from '../shared/items/registry.js';
import { MAT } from '../shared/sim/materials.js';
import { SIM, ORDERS } from '../shared/tuning.js';
import { available, lootSpot, inReach } from '../server/ai/reach.js';
import { startWork, checkWork, setOff, nextStop } from '../server/ai/orders.js';
import { atHalt, holdHere } from '../server/ai/halts.js';
import { driveBot } from '../server/ai/brain.js';
import { takeStock } from '../server/ai/supplies.js';

const r=createRaid('checkpoint',6,{populate:false,startMinute:720,startDay:150});
const start={x:174.5,y:32.5,z:0};
const b=spawnBot(r,'contractor',start,'patrol',{level:10,face:3}), a=b.actor;
const floor=r.map.floors[0], g=floor.walls;
floor.walls={...g,cells:g.cells.slice()};
for(let i=30;i<=35;i++)floor.walls.cells[i*g.w+175]=MAT.CONCRETE;
const item={id:'across',...start,x:176.5,item:makeItem('med-bandage')};
r.ground.set(item.id,item); b.looting=item.id;
assert(!available(r,b));
assert.equal(r.botLoots(b),false);
assert(r.ground.has(item.id));
const near=lootSpot(r,b,item.id);
assert(near && inReach(r,near,item));
Object.assign(a,near);
assert(available(r,b));
r.players.set('test',{open:null,action:{kind:'search',id:item.id}});
assert(!available(r,b));
r.players.delete('test');
assert(r.botLoots(b));
assert(!r.ground.has(item.id));
assert(b.haul>0);
b.full=true; takeStock(b);
assert(!b.full);

Object.assign(a,start);
const job=()=>({stops:[{...start,does:'search',tries:0}],n:0,done:false,later:0});
const blocked=job();
for(let i=0;i<ORDERS.TRIES;i++)assert(setOff(blocked));
assert(!setOff(blocked));
assert(!blocked.done && blocked.abandoned && !nextStop(blocked,90));
const order=job();
startWork(r,b,order,10);
checkWork(b,11);
assert(!order.done);
b.state='fight';
checkWork(b,15);
assert(!order.done && !b.work && !nextStop(order,16));
startWork(r,b,order,30);
checkWork(b,34);
assert(order.done && !b.work);

// A follower reaching a post two seconds before departure watches from there.
const leader={actor:{...start,x:start.x-3,alive:true,aim:0,health:{down:false}}};
b.section={leader,members:[leader,b]};
holdHere(r,b.section,35,7);
b.crouch=false;
atHalt(r,b,40,()=>assert.fail('late arrival left for a new post'),()=>false);
assert(b.crouch && b.post);
b.section=null;

// Leaving the circle even for a single tick must cancel elapsed progress.
Object.assign(b,{state:'leave',leaving:{...start,radius:2},path:null,outAt:1});
r.world.tick=SIM.HZ*2;
a.x+=5; driveBot(r,b);
assert(!b.gone && !b.outAt);
Object.assign(a,start);
Object.assign(b,{state:'leave',path:null,until:0});
for(let i=0;i<SIM.HZ;i++){r.world.tick++;driveBot(r,b)}
assert(!b.gone && b.outAt>2);
for(let i=0;i<10*SIM.HZ && !b.gone;i++){r.world.tick++;driveBot(r,b)}
assert(b.gone);
console.log('Loot access, personal search priority, fieldwork, capacity and continuous extraction passed.');
