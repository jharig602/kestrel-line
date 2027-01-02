// Issue 129, approved Lantern Arcades survey and raid rules.
import assert from 'node:assert/strict';
import { mapDef, loadMap } from '../shared/world/maps/index.js';
import { navFor, indexOf, findPath } from '../shared/world/nav.js';
import { inZone, indoors } from '../shared/world/floors.js';
import { MAT } from '../shared/sim/materials.js';
import { DECK } from '../shared/sim/deck.js';
import { lineOfSight } from '../shared/sim/grid.js';
import { districtJobs } from '../shared/data/districtJobs.js';
import { threat } from '../shared/data/threat.js';
import { addToGrid, makeInventory } from '../shared/items/inventory.js';
import { makeItem } from '../shared/items/registry.js';
import { createRaid, joinRaid, extractBlocked } from '../server/raid.js';
import { controlError, switchControl } from '../server/controls.js';
import { moveOn } from '../server/ai/haunts.js';

const m=loadMap('mall'),def=mapDef('mall'),nav=navFor(m);
assert.deepEqual([m.name,m.w,m.h,m.floors.length,m.basement,def.level,def.danger,def.minutes],
  ['Lantern Arcades',220,150,3,2,8,3,25]);
assert.deepEqual(threat(def).contractors,[10,13]);
assert.deepEqual(m.haunts.map(q=>q.id),['store','cinema','security']);
assert.equal(m.spawns.length,6);
assert.equal(m.extracts.length,5);
assert.equal(m.containers.length,95);
assert(m.containers.filter(c=>c.host).length>m.containers.length/2);
assert.equal(districtJobs.filter(q=>q.district==='mall').length,7);
for(const venue of ['shelter','cinema'])assert.equal(m.fittings.filter(f=>f.venue===venue).length,30);
assert.equal(nav.open.length,nav.walk.reduce((n,i)=>n+i,0));
const main=({x,y,z=0})=>nav.main[indexOf(nav,x,y,z)];
for(const s of m.spawns){
  assert(main(s)&&!indoors(m.floors[0],s.x,s.y,m.w));
  for(const q of m.haunts)assert(Math.hypot(Math.max(q.x0-s.x,0,s.x-q.x1-1),Math.max(q.y0-s.y,0,s.y-q.y1-1))>=30,s.name+' beside '+q.id);
  for(const e of m.extracts)assert(findPath(nav,s,e)?.length,s.id+' to '+e.id);
}
for(const q of m.zones){
  let n=0;
  for(let y=q.y0+1;y<q.y1;y++)for(let x=q.x0+1;x<q.x1;x++)if(main({x:x+.5,y:y+.5,z:q.z}))n++;
  assert(n>6,q.name+' inaccessible');
}
for(let x=88;x<132;x++)for(let y=60;y<92;y++)assert.equal(m.floors[1].deck[y*m.w+x],DECK.NONE,'enclosed void over rink');
assert(indoors(m.floors[0],110,81,m.w));
assert(lineOfSight(m.grid,93.5,81.5,126.5,81.5),'ice is an exposed shortcut');
assert(!m.fittings.some(f=>f.venue==='garden'));
const raid=createRaid('mall',1),inv=makeInventory();
const player=joinRaid(raid,{id:1,send(){}},'Shopper',{inv}),a=player.actor;
const gate=raid.map.fixtures.doors.find(d=>d.key),breaker=raid.map.fixtures.panels.find(p=>p.serviceExit);
assert(inZone(m.zones.find(q=>q.id==='iceplant'),breaker));
assert(raid.map.changed.has(gate.id));
for(const i of gate.gap){
  assert.equal(m.floors[2].walls.cells[i],MAT.OPEN,'cached survey unchanged');
  assert.equal(raid.map.floors[2].walls.cells[i],MAT.SHEET);
}
const open={id:gate.id,active:false};
Object.assign(a,{x:gate.x,y:gate.y+1,z:2});
assert.match(controlError(raid,a,open),/Bank Pass/);
a.y=gate.y-1;
assert.equal(controlError(raid,a,open),null,'emergency release on inside');
a.y=gate.y+1;
assert(addToGrid(player.inv.pockets,makeItem(gate.key)));
assert.equal(controlError(raid,a,open),null);
switchControl(raid,open);
const service=m.extracts.find(e=>e.id==='service');
assert.equal(extractBlocked(raid,player,service),null);
switchControl(raid,{id:breaker.id,active:true});
assert.match(extractBlocked(raid,player,service),/Ice Plant/);
switchControl(raid,{id:breaker.id,active:false});
assert.equal(extractBlocked(raid,player,service),null);
assert.equal(m.extracts.find(e=>e.id==='loop').require.fee,4500);
const patrol=createRaid('mall',1,{populate:true});
const leader=patrol.bots.find(b=>b.kind==='boss'),guards=patrol.bots.filter(b=>b.kind==='guard');
assert.equal(leader.actor.bossId,'floorwalker');
assert.equal(guards.length,4);
const visited=new Set();
for(let i=0;i<15;i++){
  const {x,y,z}=leader.home;
  visited.add(z);Object.assign(leader.actor,{x,y,z});
  moveOn(patrol,leader,i*100);
  assert(main(leader.home));
  for(const g of guards)assert(g.home.z===leader.home.z&&main(g.home));
}
assert.equal(visited.size,3);
console.log('Lantern Arcades: shared survey, three floors, 30 seats, 30 cots, vault, powered exit and patrol.');
