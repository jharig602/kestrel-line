import assert from 'node:assert/strict';
import { forecast,clearSky } from '../client/weather.js';
import { mapIds,loadMap } from '../shared/world/maps/index.js';

// Compare a continuous run with a client opening directly at that tick.
let strikes=0, arrivals=0, drying=0, changes=0;
for (const id of mapIds()) {
  const map=loadMap(id),cold=id==='relay'||id==='resort';
  const names=new Set();
  for(let seed=0;seed<60;seed++){
    const start=seed%2?330:1430;
    const run=forecast(map,seed,start);
    for(let t=0;t<1700;t+=11){
      const w=run(t);
      if(map.light==='dark')assert.equal(w,clearSky);
      names.add(w.name);
      for(const k of ['snow','rain','wet','cloud','flash','fog'])assert.ok(w[k]>=0&&w[k]<=1,id+' '+k);
      assert.ok(w.wind>=0&&w.wind<16);
      if(cold)assert.equal(w.rain+w.wet+w.flash,0);
      else assert.equal(w.snow,0);
      if(w.wet>.25&&w.rain===0)drying++;
      if(t===451)assert.deepEqual(w,forecast(map,seed,start)(t));
      const next=run(t+.1);
      for(const k of ['snow','rain','wet','cloud','fog'])assert.ok(Math.abs(next[k]-w[k])<.013,id+' jumped '+k);
      if(t&&run(t-11).name!==w.name)changes++;
    }
  }
  const types=map.light==='dark'?['Clear']:['Clear','Cloudy','Fog',...(cold?['Snow','Blizzard']:['Rain','Thunderstorm'])];
  assert.deepEqual(names,new Set(types));
  console.log(id,[...names].join(', '));
}
for(let seed=0;seed<15;seed++){
  const run=forecast({id:'freight'},seed,700);
  let last=-99,prev=false,heard=-1;
  for(let i=0;i<12000;i++){
    const t=i/10,w=run(t);
    if(w.flash>.01&&!prev){
      assert.ok(t-last>16);last=t;strikes++;
    }
    prev=w.flash>.01;
    if(w.thunder&&w.thunder.id!==heard){
      assert.ok(Math.abs(t-last-w.thunder.range/343)<.24);
      heard=w.thunder.id;arrivals++;
    }
  }
}
assert.ok(strikes>10&&arrivals>10&&drying>30&&changes>100);
assert.equal(forecast({id:'practice'},42,100)(30),clearSky);
console.log({strikes,arrivals,drying,changes});

// One public warning drives the same front after a reconnect. Do not leak
// future events to the original player at the start of the raid.
const {createRaid,joinRaid,rejoin}=await import('../server/raid.js');
const {stepIncidents}=await import('../server/incidents.js');
const {SIM}=await import('../shared/tuning.js');
const {S2C}=await import('../shared/net/protocol.js');
for(const id of ['checkpoint','resort']){
  const ice=id==='resort',label=ice?'Blizzard':'Cold squall';
  const raid=createRaid(id,167,{events:true,startMinute:720,startDay:88});
  raid.queue=[{kind:'blizzard',at:130,until:220,seed:8}];
  const log=[],conn=id=>({id,send:m=>log.push(m)});
  joinRaid(raid,conn(1),'Test',{profileId:'weather'});
  assert.equal(log.find(m=>m.t===S2C.WELCOME).squallEnd,undefined);
  raid.world.tick=100*SIM.HZ;
  stepIncidents(raid);
  assert.equal(log.at(-1).squallEnd,220);
  assert.ok(log.at(-1).text.startsWith(label));
  rejoin(raid,'weather',conn(2));
  const welcome=log.findLast(m=>m.t===S2C.WELCOME);
  assert.equal(welcome.squallEnd,220);
  const run=forecast(raid.map,welcome.seed,welcome.startMinute,welcome.startDay);
  assert.deepEqual(run(100,220),run(100));
  raid.world.tick=130*SIM.HZ;
  stepIncidents(raid);
  assert.equal(log.at(-1).incident.name,label);
  const during=run(130,welcome.squallEnd);
  assert.equal(during.name,ice?'Blizzard':'Squall');
  assert.ok(ice?during.snow>.95&&!during.rain:during.rain>.95&&!during.snow);
  assert.deepEqual(run(336,220),run(336));
}
console.log('Radio warnings, reconnects, squalls and blizzards passed.');
