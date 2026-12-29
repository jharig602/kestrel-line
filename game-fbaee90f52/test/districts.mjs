// Legacy geometry and prop fixtures. Rebuilt districts have their own architecture, route and stair suites.
import assert from 'node:assert/strict';
import {loadMap,mapDef,mapIds,stairTarget} from '../shared/world/maps/classic.js';
import {stairsOf} from '../shared/sim/deck.js';
import {makeWorld,addActor,stepWorld} from '../shared/sim/world.js';
import {makeActor} from '../shared/sim/actor.js';
import {crossFloorSight} from '../shared/sim/portal.js';
import {emptyCommand,BTN} from '../shared/sim/commands.js';
import {exitsFor} from '../server/raid.js';
import {navFor,findPath,indexOf} from '../server/ai/nav.js';

// Baseline after the first expansion, before the outer districts.
const previous = {
  checkpoint:[6798,114,76,94], freight:[13016,138,112,96],
  resort:[9618,126,94,91], relay:[14466,136,126,88], tunnels:[4687,130,80,60],
};
for(const id of mapIds()) {
  const m=loadMap(id), nav=navFor(m);
  const ground=nav.open.filter(i=>i<nav.n).length;
  if(id==="mill" || id==="quarry"){
    assert(m.containers.length>=110);assert(ground>=19000);
    assert.equal(m.extracts.length,6);
  } else if(id==="blackpine"){
    assert(m.containers.length>=110);assert(ground>=21000);
  } else {
  const [area,width,height,stock]=previous[id];
  const added=m.containers.filter(c=>c.x>=width || c.y>=height);
  assert.equal(m.containers.length-added.length,stock,id+' old containers');
  assert(added.length>=60,id+' new loot');
  assert(new Set(added.map(c=>c.kind)).size>=6,id+' loot variety');
  assert(m.spawns.filter(s=>s.x>=width||s.y>=height).length>=2);
  assert(m.extracts.some(e=>!e.require && (e.x>=width || e.y>=height)));
  for(const e of m.extracts) assert(m.spawns.some(s=>exitsFor(m,s.x,s.y).includes(e)),id+' unassigned exit '+e.id);
  for(const q of m.zones.filter(q=>q.openAir)) {
    assert(m.floors[0].openAir[q.y0*m.w+q.x0],q.name+' should be outdoors');
  }
  assert(ground>=area*2,id+' playable ground');
  }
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
    const exits=exitsFor(m,spawn.x,spawn.y);
    assert(exits.some(e=>!e.require));
    for(const e of exits) assert(findPath(nav,spawn,e),id+' '+spawn.id+' cannot reach '+e.id);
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
