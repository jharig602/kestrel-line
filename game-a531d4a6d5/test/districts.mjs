import assert from 'node:assert/strict';
import {loadMap,mapDef,mapIds,stairTarget} from '../shared/world/maps/index.js';
import {stairsOf} from '../shared/sim/deck.js';
import {makeWorld,addActor,stepWorld} from '../shared/sim/world.js';
import {makeActor} from '../shared/sim/actor.js';
import {crossFloorSight} from '../shared/sim/portal.js';
import {emptyCommand,BTN} from '../shared/sim/commands.js';
import {exitsFor} from '../server/raid.js';
import {navFor,findPath,indexOf} from '../server/ai/nav.js';

const previous = {checkpoint:3056,freight:6349,resort:4475,relay:7142,tunnels:2001};
for(const id of mapIds()) {
  const m=loadMap(id), nav=navFor(m);
  const ground=nav.open.filter(i=>i<nav.n).length;
  assert(ground>=previous[id]*2,id+' playable ground');
  assert.equal(nav.open.length,nav.walk.reduce((a,b)=>a+b,0),id+' isolated walkable space');
  for(const group of [m.spawns,m.marks,m.zones,m.extracts,m.containers])
    assert.equal(group.length,new Set(group.map(p=>p.id)).size,id+' duplicate id');
  for(const rows of mapDef(id).floors){
    assert.equal(rows.length,m.h);
    for(const r of rows) assert.equal(r.length,m.w);
    assert(rows.every(r=>r[0]!=='.' && r.at(-1)!=='.'));
  }
  assert(m.spawns.length>=6);
  for(const spawn of m.spawns) {
    const i=indexOf(nav,spawn.x,spawn.y,0);
    assert(nav.main[i]);
    assert([1,-1,m.w,-m.w].filter(k=>nav.walk[i+k]).length>=2);
    assert(exitsFor(m,spawn.x,spawn.y).some(e=>!e.require && findPath(nav,spawn,e)));
  }
  for(const c of m.containers) {
    const i=indexOf(nav,c.x,c.y,c.z);
    assert([1,-1,m.w,-m.w].some(k=>nav.main[i+k]),id+' isolated loot '+c.id);
  }
  for(const [z,floor] of m.floors.entries()) {
    for(const stair of stairsOf(floor)) {
      const next=stairTarget(m,z,stair.dir);
      const target={...stair,z:next};
      assert(nav.main[indexOf(nav,stair.x,stair.y,z)]);
      assert.equal(findPath(nav,{...stair,z},target)?.length,2);
      const world=makeWorld({map:m}), actor=makeActor({...stair,z});
      addActor(world,actor);
      const press=()=>({...emptyCommand(),buttons:BTN.USE});
      stepWorld(world,press);assert.equal(actor.z,next);
      for(let t=0;t<45;t++) stepWorld(world,()=>emptyCommand());
      stepWorld(world,press);assert.equal(actor.z,z,'cannot get back');
    }
  }
  if(id!=='tunnels'){
    const z=m.basement, f=m.floors[z];
    assert.equal(stairsOf(f).length,3);
    for(const s of stairsOf(f)) {
      assert.equal(crossFloorSight(m.floors,{...s,z},{...s,x:s.x+1,z:0}),null);
      assert(findPath(nav,{...s,z},m.spawns[0]));
    }
  }
  console.log(id, m.w+'×'+m.h,ground,'ground',nav.open.length,'total',m.spawns.length,'entries',m.containers.length,'boxes');
}
