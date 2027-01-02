import assert from 'node:assert/strict';
import {DAYS,DAY_MS,YEAR_S,solar} from '../shared/world/year.js';
import {forecast,clearSky} from '../client/weather.js';
import {createRaid,joinRaid,tickRaid,rejoin} from '../server/raid.js';
import {SIM} from '../shared/tuning.js';
import {S2C} from '../shared/net/protocol.js';
import {mapIds,loadMap} from '../shared/world/maps/index.js';

const hour=DAY_MS/24000, step=hour/12;
let outdoor=0;
for(const id of mapIds()){
  const map=loadMap(id),run=forecast(map,41,0,0);
  if(map.light==='dark'||id==='tunnels'){
    for(let day=0;day<DAYS;day++)assert.equal(run(day*24*hour),clearSky);
    continue;
  }
  outdoor++;
  let a=run(0),gain=0,melt=0,partial=0,fall=0;
  for(let j=0;j<DAYS*288;j++){
    const t=j*step,b=run(t+step),c=a.climate,d=b.climate;
    if(j%12===0){
      const fresh=forecast(map,312,(j%288)*5,Math.floor(j/288))(0);
      assert.deepEqual({...a,seconds:0},fresh);
    }
    assert.ok(Math.abs(c.snow-d.snow)<.01&&Math.abs(c.green-d.green)<.001&&Math.abs(c.leaf-d.leaf)<.002);
    assert.ok(c.pack>=0&&c.pack<=64&&c.moisture>=0&&c.moisture<=1);
    if(c.season==='Spring'&&c.snow>.1&&c.snow<.9)partial++;
    if(c.season==='Autumn'&&c.leaf>.8)fall++;
    if(d.pack>c.pack+1e-6){
      gain++;
      const middle=run(t+step/2);
      assert.ok(middle.snow>0&&middle.rain+middle.snow<=1.000001,id+' pack grew in dry air at '+t);
      if(!a.snow||!b.snow){
        let prior=c.pack;
        for(let k=1;k<=20;k++){
          const sample=run(t+step*k/20);
          if(sample.climate.pack>prior+1e-6)assert.ok(sample.snow||run(t+step*(k-1)/20).snow);
          prior=sample.climate.pack;
        }
      }
    }
    if(c.pack>d.pack+1e-6)melt++;
    a=b;
  }
  assert.deepEqual({...run(YEAR_S),seconds:0},run(0));
  assert.ok(gain&&melt&&partial&&fall);
  console.log(id,{gain,melt,partial,fall});
}
assert.equal(outdoor,9);
const r=createRaid('checkpoint',42,{startDay:364,startMinute:1439.95});
const messages=[],conn=id=>({id,send(m){if(m.t===S2C.WELCOME)messages.push(m);}});
joinRaid(r,conn(1),'First',{profileId:'calendar'});
for(let k=0;k<SIM.HZ;k++)tickRaid(r);
joinRaid(r,conn(2),'Late',{profileId:'guest'});
rejoin(r,'calendar',conn(3));
assert.equal(messages.length,3);
const atNewYear=m=>forecast(r.map,m.seed,m.startMinute,m.startDay)(1);
const first=atNewYear(messages[0]);
assert.equal(first.climate.label,'Jan 1');
for(const m of messages.slice(1)){
  assert.equal(m.tick,SIM.HZ);
  assert.deepEqual(atNewYear(m),first);
}
assert.equal(r.daylight,solar(0,first.climate.minute).daylight);
console.log('Checked every five minutes, cross-raid forecasts and New Year welcome packets');
