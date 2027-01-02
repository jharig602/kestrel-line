// No aiming input can itself identify a player. Run with node test/aiPerception.mjs.
import assert from 'node:assert/strict';
import { makeGrid } from '../shared/sim/grid.js';
import { MAT } from '../shared/sim/materials.js';
import { BTN, emptyCommand } from '../shared/sim/commands.js';
import { makeItem } from '../shared/items/registry.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { createRaid, spawnBot, joinRaid, acceptCommands, tickRaid } from '../server/raid.js';
import { newProfile } from '../server/profiles.js';
import { catches, shining, illuminated } from '../server/ai/glints.js';
import { driveBot } from '../server/ai/brain.js';
import { SIM, BOT } from '../shared/tuning.js';

// The viewer faces east. A visible laser can hit their back from the west.
{
  const walls=makeGrid(96,96), map={floors:[{walls,w:96,h:96}]};
  const a={id:1,x:50.5,y:40.5,z:0,aim:0,alive:true};
  const bot={actor:a};
  const o={id:2,x:40.5,y:40.5,z:0,aim:0,alive:true,weapon:{mods:{laser:makeItem('mod-laser')}}};
  const raid={map,world:{tick:30,actors:new Map([[1,a],[2,o]])},drivers:new Map()};
  const cue=(ir=false)=>catches(raid,bot,o,shining(raid,o,ir),14);
  assert.equal(cue(),null,'back');
  a.aim=Math.PI;
  assert.equal(cue(),'on','front');
  a.dazzled=2;
  assert.equal(cue(),null,'flash blindness');
  a.dazzled=0;
  o.weapon.mods.laser=makeItem('fit-nocturne-ir-laser');
  assert.equal(cue(),null);
  assert.equal(cue(true),'on');
  a.aim=0;
  assert.equal(cue(true),null,'even with goggles');
  o.weapon.mods.laser=makeItem('mod-laser');
  for(let i=0;i<walls.h;i++) walls.cells[i*walls.w+45]=MAT.CONCRETE;
  o.aim=Math.PI/2;
  raid.world.tick++;
  assert.equal(shining(raid,o,false).end,45);
  o.aim=0;
  assert.equal(shining(raid,o,false).end,4.5,'same tick, new heading');
  assert.equal(cue(),null,'no beam across wall');
  o.x++;
  assert.equal(shining(raid,o,false).end,3.5,'new origin');
  o.x--; a.aim=Math.PI;
  o.weapon.mods={light:makeItem('mod-spot')};
  o.weapon.lit='on';
  assert.equal(cue(),null,'no light through wall');
  walls.cells.fill(MAT.OPEN);
  assert.equal(cue(),'lamp');
  o.aim=Math.PI;
  assert.equal(cue(),null,'lamp pointing away');
  assert(!illuminated(raid,bot,o,14));
  o.aim=0;
  o.weapon.mods.light=makeItem('mod-flood');
  assert.equal(cue(),'pool','short throw lights the floor');
  assert(!illuminated(raid,bot,o,14),'a patch of light does not identify its source');
  a.dazzled=1;
  assert.equal(cue(),null);
}

// An open lane in Checkpoint. Use fixed skill and clothing, no spawn grace.
function scene({distance=10, facing=0, kind='scav', night=false}={}) {
  const raid=createRaid('checkpoint',6,{populate:false,startMinute:night?0:720,startDay:150});
  const bot=spawnBot(raid,kind,{x:184.5,y:32.5,z:0},'patrol',{level:10,face:3});
  const conn={id:1,send(){},close(){},rtt:0};
  const p=joinRaid(raid,conn,'Test',{inv:newProfile('x').inv});
  raid.nextWave=0;
  p.startTick=-9999;
  Object.assign(bot,{look:facing,phase:0,state:'idle',until:50,glanceAt:50});
  bot.actor.aim=facing;
  Object.assign(p.actor,{face:3,x:184.5-distance,y:32.5,z:0,aim:0});
  p.actor.weapon.mods={};
  let seq=0;
  function step(buttons=0,aim=0,mx=0) {
    acceptCommands(raid,conn,[{...emptyCommand(++seq,aim),buttons,mx}]);
    tickRaid(raid);
  }
  return {raid,bot,p,step};
}
for(const kind of ['scav','contractor','guard','boss']){
  for(const facing of [0,Math.PI]){
    const trace=ads=>{
      const {step,p,bot}=scene({kind,facing,night:true});
      if(ads) {
        p.actor.weapon.mods.laser=makeItem('mod-laser');
        p.actor.weapon.dark=true;
      }
      const result=[];
      for(let i=0;i<60&&!bot.target;i++){
        step(ads?BTN.ADS:0,ads?0:Math.PI);
        result.push([bot.notice.get(p.actor.id),bot.state,bot.actor.aim,!!bot.target]);
      }
      assert.equal(!!bot.target,facing===Math.PI);
      return result;
    };
    assert.deepEqual(trace(false),trace(true),kind);
  }
}
for(const distance of [3,10]){
  const {step,p,bot,raid}=scene({distance,night:true});
  p.actor.weapon.mods.laser=makeItem('mod-laser');
  p.actor.weapon.lit='aim';
  if(distance===3) assert.equal(visibilityOf(raid.map,bot.actor,p.actor),SEEN.AWARE);
  for(let i=0;i<SIM.HZ*3;i++) step(BTN.ADS);
  assert(bot.glintAt==null && !bot.scan && !bot.target && !bot.seen && !bot.notice.get(p.actor.id));
}
{
  const {step,p,bot,raid}=scene({distance:1.25});
  let scan=false;
  for(let i=0;i<75&&!bot.target;i++){
    step();
    if(bot.scan){
      scan=true;
      assert(!bot.seen && !bot.foe && !bot.target);
      assert(!bot.actor.weapon.justFired);
    }
  }
  assert(scan && bot.target===p.actor.id,'turn, see, then identify');
  assert.equal(visibilityOf(raid.map,bot.actor,p.actor),SEEN.SEEN);
}
{
  const {step,p,bot}=scene({distance:7});
  for(let i=0;i<18&&bot.state!=='listen';i++)step(BTN.SPRINT,0,1);
  assert.equal(bot.state,'listen','audible footsteps still prompt a turn');
  assert(!bot.target && !p.stats.shots);
}

// Squad reports cannot repeatedly reroll an ally's current destination.
for(const state of ['hunt','flank','cover']){
  const {raid,bot,p}=scene({facing:Math.PI,kind:'contractor'});
  const mate=spawnBot(raid,'contractor',{x:185.5,y:32.5,z:0},bot.squad,{level:10});
  const goal={x:188.5,y:32.5,z:0};
  Object.assign(mate,{state,path:[goal],goal,repath:2});
  bot.notice.set(p.actor.id,1);
  driveBot(raid,bot);
  assert.equal(bot.target,p.actor.id);
  assert.equal(mate.goal,goal);
  assert.equal(mate.state,state);
  // A second report of the same contact after the cooldown is still the same route.
  mate.repath=-1;
  mate.seen={...bot.seen};
  bot.target=null;
  driveBot(raid,bot);
  assert.equal(bot.target,p.actor.id);
  assert.equal(mate.goal,goal);
  assert.equal(mate.state,state);
}
{
  const {raid,bot}=scene();
  const from={x:174.5,y:32.5,z:0,at:-10};
  Object.assign(bot,{state:'hide',until:-1,corner:BOT.SAME_CORNER,seen:from,
    nook:{from,hide:bot.actor,peek:{x:183.5,y:32.5,z:0},until:20}});
  bot.skill.craft=0;
  bot.skill.nerve=1;
  driveBot(raid,bot);
  assert.equal(bot.state,'listen','hold after repeated empty peeks');
  assert(!bot.path && !bot.nook);
}
console.log('Beam geometry, rear awareness, scanning, footsteps and squad route checks passed.');
