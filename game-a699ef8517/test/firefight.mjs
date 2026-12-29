import assert from 'node:assert/strict';
import { makeBot, nearMiss, onHurt, driveBot } from '../server/ai/brain.js';
import { makeActor } from '../shared/sim/actor.js';
import { makeHealth } from '../shared/sim/health.js';
import { makeGrid } from '../shared/sim/grid.js';
import { MAT } from '../shared/sim/materials.js';
import { BTN } from '../shared/sim/commands.js';
import { makeItem } from '../shared/items/registry.js';
import { makeRng } from '../shared/core/rng.js';
import { SIM } from '../shared/tuning.js';

function scene() {
  const rng=makeRng(11), walls=makeGrid(32,22);
  const a=makeActor({id:1,kind:'scav',x:6,y:10.5,weapon:makeItem('carbine-marker'),health:makeHealth()});
  const other=makeActor({id:2,x:14,y:10.5,weapon:makeItem('carbine-line'),health:makeHealth()});
  const bot=makeBot(a,{kind:'scav',rng});
  bot.skill={...bot.skill,cover:0}; // nowhere to run to in here
  Object.assign(bot,{phase:0,state:'listen',until:99,glanceAt:99});
  const world={tick:300,actors:new Map([[1,a],[2,other]]),sounds:[]};
  const raid={rng,world,map:{floors:[{walls}],light:'day'},bots:[bot],drivers:new Map(),
    players:new Map(),squads:new Map(),outlaws:new Set()};
  return {raid,walls,a,other,bot};
}
function acquire(flash,hidden=false) {
  const {raid,other,bot,walls}=scene();
  if(hidden) walls.cells[10*walls.w+9]=MAT.CONCRETE;
  if(flash==='muted') other.weapon.mods.muzzle=makeItem('mod-hollow');
  for(let tick=0;tick<45;tick++,raid.world.tick++) {
    if(flash) other.weapon.sinceShot=0;
    const cmd=driveBot(raid,bot);
    if(bot.target) return tick;
    assert(!(cmd.buttons & BTN.FIRE));
  }
  return Infinity;
}
const calm=acquire(false), burst=acquire(true);
assert(burst<calm && calm<Infinity);
assert.equal(acquire('muted'),calm);
assert.equal(acquire(true,true),Infinity);
{
  const {raid,other,bot,a,walls}=scene();
  bot.notice.set(2,1);
  driveBot(raid,bot);
  assert.equal(bot.target,2);
  const remembered={...bot.seen};
  raid.world.tick++;
  walls.cells[10*walls.w+9]=MAT.CONCRETE;
  const cmd=driveBot(raid,bot);
  assert(bot.lost && !(cmd.buttons & BTN.FIRE));
  assert.deepEqual(bot.seen,remembered);
  onHurt(raid,bot,Math.PI/2,other);
  assert(bot.strafe && !bot.crouch);
  const turn=driveBot(raid,bot);
  assert(turn.aim>bot.skill.turn*SIM.DT && turn.aim<.3);
  assert(!(turn.buttons & BTN.FIRE));
  assert.equal(a.aim,0);
}
{
  const {raid,bot,other,walls}=scene();
  raid.world.tick++;
  bot.state='camp';
  walls.cells[8*walls.w+6]=MAT.CONCRETE; // covered on that side: in the open they get up and go, see test/ambushed.mjs
  raid.squads.set(1,'ours');raid.squads.set(2,'ours');
  nearMiss(raid,bot,{dx:0,dy:1},other);
  assert(bot.alertUntil<0);
  raid.squads.clear();
  nearMiss(raid,bot,{dx:0,dy:1},other);
  const cmd=driveBot(raid,bot);
  assert(cmd.aim<0 && !bot.target && !(cmd.buttons & BTN.FIRE));
  raid.world.tick+=SIM.HZ;
  assert(raid.world.tick*SIM.DT > bot.alertUntil);
}
console.log('Visible burst and quiet detection ticks',burst,calm,'plus occlusion, hit reaction, friendly fire and near miss passed.');
