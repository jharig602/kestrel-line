import assert from 'node:assert/strict';
import {surfaceForecast,surfaceClimate} from '../client/accumulation.js';
import {YEAR_S,EPOCH,calendarAt} from '../shared/world/year.js';
import {useStore} from '../server/profiles.js';
import {createRaid,joinRaid} from '../server/raid.js';
import {stepIncidents} from '../server/incidents.js';
import {SIM} from '../shared/tuning.js';
import {DAY_RATE} from '../shared/world/day.js';
const D=86400/DAY_RATE; // seconds in a day
import {S2C} from '../shared/net/protocol.js';

const crossing={id:'checkpoint'};
const day=301; // snow before breakfast, a dry freezing day, rain by evening
const live=surfaceForecast(crossing,1,0,day);
const points=[0,150,1200,1400,1750,2550];
const snapshots=points.map(t=>live(t));
for(const [index,t] of points.entries()){
  const replay=surfaceForecast(crossing,100+index,t*DAY_RATE/60,day)(0);
  assert.deepEqual(replay.deposits,snapshots[index].deposits);
  const cover=w=>surfaceClimate(w.climate,w.deposits);
  assert.equal(cover(replay).snow,cover(snapshots[index]).snow);
  console.log('Crossing',t,replay.name,replay.climate.temperature,Math.round(100*replay.deposits.powder)+'%');
}
const [bare,left,back,fog,cold,thaw]=snapshots;
assert.equal(bare.deposits.powder,0);
assert(left.name==='Snow'&&back.name==='Snow');
assert(back.deposits.powder>left.deposits.powder&&left.deposits.powder>0);
assert(fog.deposits.powder>back.deposits.powder);
assert.equal(fog.snow+cold.snow,0);
assert(fog.climate.degrees<0&&cold.climate.degrees<0);
assert.equal(fog.deposits.powder,cold.deposits.powder);
assert.equal(fog.climate.pack,cold.climate.pack);
assert(thaw.climate.degrees>0&&thaw.deposits.powder===0&&thaw.climate.pack<cold.climate.pack);

// A short snow band inside a Cloudy slot must leave a trace even
// if the whole storm took place between two deployments.
const band=surfaceForecast(crossing,32,0,0);
const [before,burst,after]=[351840,351900,352020].map(t=>band(t));
assert.deepEqual([before.name,burst.name,after.name],['Cloudy','Blizzard','Cloudy']);
assert(after.deposits.powder>before.deposits.powder);
const returnTime=calendarAt(EPOCH+352020000);
assert.deepEqual(surfaceForecast(crossing,81,returnTime.minute,returnTime.day)(0).deposits,after.deposits);

// Fractional spawns, long gaps, changing raid seeds and both sides of New Year.
for(const id of ['checkpoint','blackpine','freight','mill','quarry','resort','relay']){
  const map={id};
  for(const start of [YEAR_S-121.157,312*D+36.512,104*D+4360.011]){
    const open=t=>{
      const {day,minute}=calendarAt(EPOCH+Math.round(t*1000));
      return surfaceForecast(map,Math.floor(t),minute,day);
    };
    const old=open(start);
    for(const t of [0,4.5,245.01,611.093,1983.741,10200,10421.375]){
      const w=old(t),fresh=open(start+t)(0);
      assert.deepEqual(w.deposits,fresh.deposits,id+' at '+(start+t));
      assert.equal(w.name,fresh.name);
    }
  }
}
const rainfall=surfaceForecast({id:'freight'},22,896,112);
assert(rainfall(160).deposits.water>.5);
assert(rainfall(475).deposits.water<rainfall(260).deposits.water);
for(const id of ['practice','tunnels']){
 const map={id};
 assert.deepEqual(surfaceForecast(map,1,0,100,[50])(10).deposits,{water:0,powder:0});
}
console.log('Seven outdoor maps, sheltered maps, rain, offline gaps, year rollover and fractional joins passed');

// A publicly announced blizzard is specific to the host. End the first
// raid, reload the host store, then start brand new raids with new seeds.
const saved=new Map();
const restart=()=>useStore({read:f=>saved.get(f),write:(f,text)=>saved.set(f,text)});
const realNow=Date.now,begin=EPOCH+720866*1000;
function welcome(id,dt){
  Date.now=()=>begin+Math.round(dt*1000);
  const raid=createRaid(id,150+Math.floor(dt),{events:true});
  let hello;
  joinRaid(raid,{id:1,send(m){if(m.t===S2C.WELCOME)hello=m;}},'Test',{profileId:'crossing'});
  assert(hello);
  const read=surfaceForecast(raid.map,hello.seed,hello.startMinute,hello.startDay,hello.weatherHistory);
  return {raid,hello,read};
}
try{
  restart();
  const first=welcome('checkpoint',0);
  first.raid.queue=[{kind:'blizzard',at:130,until:220,seed:71}];
  first.raid.world.tick=99*SIM.HZ;
  stepIncidents(first.raid);
  assert.equal(saved.size,0);
  first.raid.world.tick=100*SIM.HZ;
  stepIncidents(first.raid);
  assert.equal(saved.size,1);
  const original=first.read;
  assert(original(180,220).deposits.powder>original(100,220).deposits.powder);
  for(const dt of [132.25,181.723,220,270,408]){
    restart();
    const next=welcome('checkpoint',dt);
    assert.equal(next.hello.squallEnd,undefined);
    assert.equal(next.raid.incident?.kind,undefined);
    const actual=next.read(0),expected=original(dt,220);
    assert.equal(actual.name,expected.name);
    assert.deepEqual(actual.deposits,expected.deposits);
    assert.deepEqual(next.read(117.23).deposits,original(dt+117.23,220).deposits);
  }
  assert.equal(welcome('mill',150).hello.weatherHistory,undefined);
  assert.equal(welcome('checkpoint',YEAR_S+400).hello.weatherHistory,undefined);
}finally{Date.now=realNow;}
console.log('Public blizzard, active return, frozen residue, host restart, isolation and expiry passed');
