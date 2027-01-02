import assert from 'node:assert/strict';
import {createRaid,joinRaid,spawnBot} from '../server/raid.js';
import {driveBot} from '../server/ai/brain.js';
import {newProfile} from '../server/profiles.js';
import {BTN} from '../shared/sim/commands.js';
import {SIM} from '../shared/tuning.js';
import {navFor,clearWalk} from '../shared/world/nav.js';

const raid=createRaid('checkpoint',6,{populate:false,startMinute:720,startDay:150});
const at=(x,y=32.5)=>({x,y,z:0});
const bot=spawnBot(raid,'contractor',at(184.5),'patrol',{level:10,face:3});
const p=joinRaid(raid,{id:'visitor',send(){}},'Test',{inv:newProfile('x').inv});
p.startTick=-9999;
p.fight.shotAt=0;p.fight.openAt=-10;
const a=bot.actor,w=a.weapon,foe=p.actor;
Object.assign(foe,at(174.5));
const mate=spawnBot(raid,'contractor',at(182.5),bot.squad,{level:10});
bot.notice.set(foe.id,1);
Object.assign(bot,{phase:0,state:'fight',target:foe.id,onTarget:10,strafe:0,anchor:0});
a.aim=Math.PI;
function drive(t){
  raid.world.tick=t;
  bot.seen={...at(174.5),at:t*SIM.DT};
  return driveBot(raid,bot);
}
// Between planning ticks, the shooter waits for a passing ally before moving.
let step;
for(let t=1;t<=19;t++){
  if(t%5===0)continue;
  const cmd=drive(t);
  assert(!bot.lost);
  assert(!(cmd.buttons&BTN.FIRE));
  if(t===1)assert.equal(Math.abs(cmd.my),0);
  if(cmd.my){step=cmd;break;}
}
assert(step,'move sideways after sustained obstruction');
assert(clearWalk(navFor(raid.map),a,bot.lane));
Object.assign(mate.actor,at(182.5,36));
assert.equal(Math.abs(drive(21).my),0,'release sidestep after teammate clears');
bot.nook={peek:at(184.5),lean:true,until:5};
w.reloading=1;
const cmd=drive(22);
assert(!a.leans && !(cmd.buttons&BTN.FIRE),'do not lean or fire mid-reload');
bot.nook=null;
w.reloading=0;
bot.lost=true;
bot.seen={...at(149),at:22*SIM.DT};
raid.world.tick=23;
const held=driveBot(raid,bot);
assert.equal(Math.hypot(held.mx,held.my),0,'no blind advance');
Object.assign(bot,{lost:false,state:"pin",target:null,volley:0});
a.reserve=40; w.mag=4; bot.seen={...at(174.5),at:23*SIM.DT};
assert(!(driveBot(raid,bot).buttons & BTN.RELOAD),"hold recent angle");
raid.world.tick+=3*SIM.HZ;
assert(driveBot(raid,bot).buttons & BTN.RELOAD,"reload after watching");
console.log('Passed blocked lane, reload and lost contact movement.');
