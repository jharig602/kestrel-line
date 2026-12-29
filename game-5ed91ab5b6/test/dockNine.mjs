import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {dock,portPlan} from '../shared/world/maps/harbor.js';
import {makeActor} from '../shared/sim/actor.js';
import {makeWorld,stepWorld,addActor} from '../shared/sim/world.js';
import {emptyCommand} from '../shared/sim/commands.js';
import {buildings} from '../client/render/roofs.js';
import {sections} from '../client/render/architecture.js';
import {gateAssembly} from '../client/render/dockNine.js';
import {flights} from '../shared/world/flights.js';
import {DECK} from '../shared/sim/deck.js';
const map=loadMap('freight');
const parts=sections(map,buildings(map));
for(const [id] of portPlan.rooms)assert(parts.some(p=>p.q?.id===id),id+' missing shell');
for(let y=0;y<=dock.gate;y++)for(let x=dock.left;x<dock.right;x++)
 assert.equal(map.floors[0].deck[y*map.w+x],DECK.NONE,'land obstructs sea access');
for(const y of dock.walks)for(const dir of [-1,1]){
 const w=makeWorld({map}),me=addActor(w,makeActor({x:dock.x-dir*20.5,y:y+.5,z:0,id:1,aim:0}));
 for(let tick=0;tick<920&&dir*(me.x-dock.x)<20;tick++)
  stepWorld(w,()=>({...emptyCommand(w.tick+1,0),mx:dir,my:0,buttons:0}));
 assert(dir*(me.x-dock.x)>=20,'gangway crossing blocked');
}
const f=flights(map).list.filter(p=>p.x===143.5);
assert.equal(f.length,4);
for(const q of f)assert.equal(Math.sign(84-q.y),q.dy);
const parts3D=[],level={};
gateAssembly(b=>{
 assert(b.p.length&&b.p.every(Number.isFinite));
 assert(b.i.length<=48000,'moving assembly cannot be split');
 const m={position:{},updateMatrix(){}};parts3D.push(m);return m;
},()=>null,level);
const [gate,ramps,water]=parts3D;
for(const [t,up,dry,installed] of [[0,false,false,false],[.27,true,false,false],[.65,true,false,false],[.82,true,true,false],[1,true,true,true]]){
 level.dockCycle(t);
 assert.equal(gate.visible,up);assert.equal(!water.visible,dry);assert.equal(ramps.visible,installed);
 if(up)assert.equal(Math.abs(gate.position.y),0);
}
console.log('Dry Dock 9 • all exterior shells, harbor mouth, four gangways both ways, rail steps and lift sequence passed');
