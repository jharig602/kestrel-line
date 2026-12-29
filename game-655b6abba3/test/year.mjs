import {lightsAt} from '../client/render/spotlights.js';
import {lindens,updateCrowns} from '../client/render/linden.js';
import assert from 'node:assert/strict';
import {DAYS,DAY_MS,EPOCH,calendarAt,solar,climate,climateAfter,raidDay,dateAt} from '../shared/world/year.js';
import {forecast,clearSky} from '../client/weather.js';
assert.equal(DAY_MS,10800000);
assert.equal(DAYS,365);
assert.deepEqual(calendarAt(EPOCH+365*DAY_MS),{day:0,minute:0});
assert.equal(calendarAt(EPOCH-1).day,364);
assert.equal(raidDay(364,1438,15),0);
assert.deepEqual(climateAfter('checkpoint',364,1438,30),climate('checkpoint',0,2));
assert.equal(new Set(Array.from({length:DAYS},(_,i)=>dateAt(i).label)).size,DAYS);
assert.deepEqual([0,59,151,243,334].map(i=>dateAt(i).season),['Winter','Spring','Summer','Autumn','Winter']);
const june=solar(171,720),dec=solar(354,720);
assert.ok(june.sunrise<250&&june.sunset>1190&&dec.sunrise>470&&dec.sunset<970);
assert.equal(solar(171,360).daylight,1);
assert.equal(solar(354,360).daylight,0);
for (const id of ['checkpoint','freight','blackpine','mill','quarry','relay','resort']){
 const cold=climate(id,14,780),hot=climate(id,201,780);
 assert.ok(cold.pack>hot.pack&&hot.degrees>cold.degrees&&hot.green>.98);
 const run=forecast({id},84,1438,364);
 assert.deepEqual(run(30).climate,climate(id,0,2));
 assert.deepEqual(run(30),forecast({id},84,1438,364)(30));
 let snow=0,rain=0;
 for(let d=0;d<365;d++){
   const w=run(10800*d+3600),c=w.climate;
   assert.ok(c.pack>=0&&c.pack<=64&&c.moisture>=0&&c.moisture<=1);
   assert.ok(!w.snow||c.degrees<=.8);assert.ok(!w.rain||c.degrees>.8);
   rain+=w.rain;snow+=w.snow;
 }
 assert.ok(snow>0&&rain>0);
}
assert.equal(forecast({id:'tunnels',light:'dark'},1,100,90)(30),clearSky);
console.log('365 dates, three-hour clock, rollover, seven climates and precipitation passed');

assert.equal(lightsAt(solar(171,360).daylight),0);
assert.equal(lightsAt(solar(354,360).daylight),1);
const trees=[...lindens(),...lindens(true)];
for(const day of [201,14,285,201]){
  updateCrowns(climate('checkpoint',day,780));
  for(const geo of trees){
    const n=geo.drawRange.count;
    assert.equal(n%3,0);
    assert.ok(n>0&&n<=geo.index.count);
    if(day===14)assert.equal(n,geo.userData.wood);
    else assert.equal(n,geo.index.count);
  }
}
