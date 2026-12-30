import {solar} from '../shared/world/year.js';
import assert from 'node:assert/strict';
import { footSurface, minuteAt, raidMinute, daylight, phase, timeText, terrain } from '../shared/world/day.js';
import { createRaid, joinRaid, tickRaid } from '../server/raid.js';
import { SIM } from '../shared/tuning.js';
import { S2C } from '../shared/net/protocol.js';

assert.equal(minuteAt(2*3600000),0);
assert.equal(raidMinute(0,60),12);
assert.equal(timeText(raidMinute(1438,20)), '00:02');
assert.deepEqual([299,300,420,1080,1200].map(phase),['Night','Dawn','Day','Dusk','Night']);
assert.deepEqual([0,300,360,420,720,1080,1140,1200,1439].map(daylight),[0,0,.5,1,1,1,.5,0,0]);
assert.deepEqual(['checkpoint','freight','resort','relay','tunnels'].map(terrain),['Foothills','Gravel','Snow','Snow','Underground']);
const r=createRaid('checkpoint',42,{startMinute:360,startDay:81}), messages=[];
function join(id) {
  joinRaid(r,{id,send(m){if(m.t===S2C.WELCOME) messages.push(m);}},'Tester'+id,{role:'pmc'});
}
join(1);
for (let i=0;i<SIM.HZ;i++) tickRaid(r);
join(2);
assert.equal(messages.length,2);
assert.equal(messages[0].startMinute,360);
assert.equal(messages[1].startMinute,messages[0].startMinute);
assert.equal(messages[1].tick,SIM.HZ);
assert.equal(raidMinute(messages[1].startMinute,messages[1].tick*SIM.DT),raidMinute(360,(messages[0].total-r.world.ticksLeft)*SIM.DT));
assert.equal(r.daylight,solar(81,raidMinute(360,(r.world.tick-1)*SIM.DT)).daylight);
assert.deepEqual(messages.map(m=>m.startDay),[81,81]);
assert.equal(createRaid('checkpoint',42,{startMinute:0}).daylight,0);
console.log('Day cycle, regions and shared raid time passed');
assert.equal(footSurface('checkpoint','snow'),'grass');
assert.equal(footSurface('freight','snow'),'gravel');
assert.equal(footSurface('relay','snow'),'snow');
assert.equal(footSurface('checkpoint','metal'),'metal');
assert.equal(footSurface('relay','snow',{snow:0}),'grass');
assert.equal(footSurface('checkpoint','snow',{snow:1}),'snow');
assert.equal(footSurface('quarry','snow',{snow:0}),'gravel');
assert.equal(footSurface('checkpoint','wood',{snow:1}),'wood');
