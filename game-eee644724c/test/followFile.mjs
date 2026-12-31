import assert from 'node:assert/strict';
import { createRaid,joinRaid,tickRaid,hire,acceptCommands } from '../server/raid.js';
import { newProfile } from '../server/profiles.js';
import { followActor,order } from '../server/ai/hires.js';
import { SIM } from '../shared/tuning.js';
const raid=createRaid('checkpoint',65,{populate:false,startMinute:720,startDay:172});
const conn={id:1,rtt:0,send(){},close(){}};
const p=joinRaid(raid,conn,'Lead',{inv:newProfile('Lead').inv});
const first=hire(raid,p,{level:6}),second=hire(raid,p,{level:6});
assert(first&&second);
const guide=b=>followActor(raid,b,p);
assert.equal(guide(first).id,p.actor.id);
assert.equal(guide(second).id,first.actor.id);
for(const change of [{down:{}},{gone:true},{state:'down'},{employer:{side:p.side}}]){
  const prior={};for(const k of Object.keys(change))prior[k]=first[k];
  Object.assign(first,change);assert.equal(guide(second).id,p.actor.id);
  Object.assign(first,prior);
}
first.actor.health.down=true;assert.equal(guide(second).id,p.actor.id);
first.actor.health.down=false;
first.actor.alive=false;assert.equal(guide(second).id,p.actor.id);
first.actor.alive=true;
order(raid,p,{id:first.actor.id,do:'hold'});
assert.equal(guide(second).id,p.actor.id);
order(raid,p,{id:first.actor.id,do:'follow'});
assert.equal(guide(second).id,first.actor.id);
// Recreate a pair stopped on the same patch south of the tram.
for(const [a,y] of [[p.actor,18.5],[first.actor,21.5],[second.actor,21.5]]){
  Object.assign(a,{x:205.5,y,z:0,aim:-Math.PI/2});
}
let seq=0;
function settle(){
  for(let i=0;i<SIM.HZ*5;i++){
    acceptCommands(raid,conn,[{seq:++seq,mx:0,my:0,aim:-Math.PI/2,buttons:0}]);tickRaid(raid);
  }
}
settle();
const gap=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
assert.equal(second.followId,first.actor.id);
assert(gap(first.actor,second.actor)>1.3);
assert(gap(first.actor,p.actor)>1.3);
assert(gap(second.actor,p.actor)<7);
order(raid,p,{id:first.actor.id,do:'hold'});settle();
assert.equal(second.followId,p.actor.id);
console.log('Hired crew spread out, link in hire order and bypass unavailable leads.');
