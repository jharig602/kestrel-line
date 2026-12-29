import {makeHealth} from '../shared/sim/health.js';
import assert from 'node:assert/strict';
import {makeWorld,addActor,stepWorld} from '../shared/sim/world.js';
import {makeActor,TEAM} from '../shared/sim/actor.js';
import {emptyCommand,BTN} from '../shared/sim/commands.js';
import {packSelf,unpackSelf,packActor,unpackActor} from '../shared/net/protocol.js';
import {makePredictor,adoptSelf,predictTick,applySnapshot} from '../client/predict.js';
import {flightAt,landing,stairPose,COUNT,RISE} from '../shared/world/flights.js';
import {makeBot,driveBot} from '../server/ai/brain.js';
import {makeRng} from '../shared/core/rng.js';
import {navFor,findPath} from '../shared/world/nav.js';

export function walkFlight(m,p,z,next,network=false,kind='player'){
  const tag=m.id+' '+z+' at '+p.x+','+p.y;
  const flight=flightAt(m,p.x,p.y,z);
  assert(flight,tag);
  const start=landing(flight,z),end=landing(flight,next);
  const dx=(end.x-start.x)/4,dy=(end.y-start.y)/4;
  const world=makeWorld({map:m});
  const a=addActor(world,makeActor({...start,kind,team:network?TEAM.SCAVENGER:TEAM.CONTRACTOR}));
  const pred=makePredictor(),queue=[];
  const snapshot=()=>({actors:[unpackActor(packActor(a))],self:unpackSelf(packSelf(a)),ack:a.lastSeq,tick:world.tick});
  if(network){
    adoptSelf(pred,a.id,a.x,a.y);
    applySnapshot(pred,snapshot(),m,0);
  }
  const distance=()=>dx*(a.x-start.x)+dy*(a.y-start.y);
  const height=()=> (a.z===flight.hi?RISE:0)+a.stairHeight;
  const seen=new Set();
  function tick(dir,buttons=0){
    const cmd={...emptyCommand(world.tick+1,Math.atan2(dir*dy,dir*dx)),mx:dir*dx,my:dir*dy,buttons};
    if(network)predictTick(pred,cmd,m);
    const before=height();
    stepWorld(world,()=>cmd);
    const pose=stairPose(m,a);
    if(pose)seen.add(Math.floor(pose.t));
    assert(Math.abs(before-height())<.19,tag+' skipped a riser');
    assert(Math.abs((pose?.offset||0)-a.stairHeight)<.00001,tag+' collision/render disagreement');
    if(network){
      if(world.tick%2===0)queue.push(snapshot());
      if(queue.length>3)applySnapshot(pred,queue.shift(),m,world.tick*33);
      const local=(pred.me.z===flight.hi?RISE:0)+pred.me.stairHeight;
      assert(Math.abs(local-height())<.03,tag+' replay error '+[local,height()]);
    }
  }
  tick(0,BTN.USE);
  assert.equal(a.z,z);
  for(let t=0;t<65 && distance()<1.6;t++)tick(1);
  const held=height();
  assert(held>.45&&held<RISE-.45,tag+' not partway '+JSON.stringify([a.x,a.y,held]));
  for(let t=0;t<48;t++)tick(0,t%2?BTN.USE:0);
  assert.equal(height(),held,tag+' slipped while stopped');
  for(let t=0;t<10;t++)tick(-1);
  assert(distance()<1.56,tag+' cannot reverse');
  for(let t=0;t<120 && distance()<3.8;t++)tick(1,BTN.SPRINT);
  assert.equal(a.z,next,tag+' did not arrive');
  assert(distance()>3.6,tag+' did not clear flight');
  assert.equal(a.stairHeight,0);
  for(let k=0;k<COUNT;k++)assert(seen.has(k),tag+' missing tread '+k);
  for(let t=0;t<190 && distance()>.25;t++)tick(-1,BTN.WALK);
  assert.equal(a.z,z,tag+' return');
  assert(distance()<.3,tag+' did not return to approach');
}


export function checkTreads(m,p,z,next){
  const f=flightAt(m,p.x,p.y,z);
  const start=landing(f,z),goal=landing(f,next);
  const world=makeWorld({map:m}),rng=makeRng(17);
  const a=addActor(world,makeActor({...start,health:makeHealth(),kind:'contractor',team:TEAM.CONTRACTOR}));
  const bot=makeBot(a,{kind:'contractor',rng});
  const raid={world,rng,map:m,bots:[bot],ground:new Map(),players:new Map(),drivers:new Map()};
  Object.assign(bot,{path:findPath(navFor(m),start,goal),step:1,state:'walk',goal,until:30});
  a.x+=f.dy*.26;a.y-=f.dx*.26;
  for(let t=0;t<165 && bot.path;t++)stepWorld(world,()=>driveBot(raid,bot));
  assert(a.z===next && Math.hypot(a.x-goal.x,a.y-goal.y)<.36,m.id+' bot failed to reach '+JSON.stringify(goal));
  walkFlight(m,p,z,next,false,'contractor');
}
