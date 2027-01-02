import {fieldReport} from '../client/ui/briefing.js';
import {timeText} from '../shared/world/day.js';
import {lightsAt} from '../client/render/spotlights.js';
import {lindens,updateCrowns} from '../client/render/linden.js';
import assert from 'node:assert/strict';
import {DAYS,DAY_MS,EPOCH,calendarAt,solar,climate,climateAfter,raidDay,dateAt} from '../shared/world/year.js';
import {forecast,clearSky} from '../client/weather.js';
assert.equal(DAY_MS,7200000);
assert.equal(DAYS,365);
assert.deepEqual(calendarAt(EPOCH+365*DAY_MS),{day:0,minute:0});
assert.equal(calendarAt(EPOCH-1).day,364);
assert.equal(raidDay(364,1438,10),0);
assert.deepEqual(climateAfter('checkpoint',364,1438,20),climate('checkpoint',0,2));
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
 assert.deepEqual(run(20).climate,climate(id,0,2));
 assert.deepEqual(run(20),forecast({id},84,1438,364)(20));
 let snow=0,rain=0;
 for(let d=0;d<365;d++){
   const w=run(7200*d+2400),c=w.climate;
   assert.ok(c.pack>=0&&c.pack<=64&&c.moisture>=0&&c.moisture<=1);
   assert.ok(!w.snow||c.degrees<=.8);assert.ok(!w.rain||c.degrees>-3);
   assert.equal(w.freezingRain,c.degrees<=0?w.rain:0);
   assert.ok(w.rain+w.snow<=1.000001);
   rain+=w.rain;snow+=w.snow;
 }
 assert.ok(snow>0&&rain>0);
}
assert.equal(forecast({id:'tunnels',light:'dark'},1,100,90)(30),clearSky);
console.log('365 dates, two-hour clock, rollover, seven climates and precipitation passed');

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

// Autumn colour and leaf drop must leave the stems anchored. The exact
// same index range is drawn for both the sun and camera passes.
const {Wild,updateShoots}=await import('../client/render/wild.js');
for(const bare of [false,true]){
  const wild=new Wild(bare);
  for(const kind of ['thicket','birch'])for(let i=0;i<8;i++)wild.add(kind,i,1,0);
  for(const {geo,kind} of wild.beds.values()){
    const {wood}=geo.userData,uv=geo.attributes.uv,idx=geo.index;
    assert.ok(wood>0&&wood<idx.count&&idx.count/3<1900);
    for(let k=0;k<idx.count;k++){
      const v=idx.getX(k);
      assert.equal(uv.getX(v)<.1,k<wood);
      if(kind==='thicket'&&k<wood)assert.ok(geo.attributes.position.getY(v)<.9);
    }
    if(kind==='thicket'){
      const y=geo.attributes.position;
      let bottom=Infinity;
      for(let k=0;k<wood;k++)bottom=Math.min(bottom,y.getY(idx.getX(k)));
      assert.ok(bottom<0);
    }
    for(const [day,stage] of [[201,'full'],[283,'partial'],[14,'bare'],[201,'full']]){
      updateShoots(climate('relay',day,780));
      const n=geo.drawRange.count;
      assert.equal((n-wood)%6,0);
      if(stage==='partial')assert.ok(wood<n&&n<idx.count);
      else assert.equal(n,stage==='bare'?wood:idx.count);
    }
  }
}
const may=[128,129,130,131,132,133].map(day=>climate('relay',day,780));
assert.ok(may.every(c=>c.season==='Spring'));
assert.equal(may[0].snow,1);
assert.equal(may.at(-1).snow,0);
for(let i=1;i<may.length;i++)assert.ok(may[i].snow<may[i-1].snow);
const hourly=t=>climate('relay',130,t).pack;
assert.ok(Math.abs(hourly(782.5)-(hourly(780)+hourly(785))*.5)<1e-6);
console.log('Branch/leaf separation, winter shadows and five-minute thaw passed');

// Preview the same sky a raid would start with at this game minute.
const conditions=new Set(),phases=new Set();
for(const id of ['checkpoint','freight','blackpine','mill','quarry','relay','resort']){
 const def={id};
 for(let day=0;day<365;day+=7)for(let minute=0;minute<1440;minute+=30){
  const report=fieldReport(def,EPOCH+(day+minute/1440)*DAY_MS);
  const sky=forecast(def,712,minute,day)(0);
  assert.equal(report.condition,sky.name);
  assert.equal(report.temperature,sky.climate.temperature);
  assert.equal(report.phase,sky.climate.sun.phase);
  assert.equal(report.sunrise,timeText(Math.round(sky.climate.sun.sunrise)));
  assert.equal(report.sunset,timeText(Math.round(sky.climate.sun.sunset)));
  conditions.add(report.condition);phases.add(report.phase);
 }
}
assert.deepEqual(phases,new Set(['Dawn','Day','Dusk','Night']));
assert.deepEqual(conditions,new Set(['Clear','Rain','Snow','Thunderstorm','Blizzard','Fog','Cloudy','Rain and snow','Freezing rain']));
const underground=fieldReport({id:'tunnels'},EPOCH);
assert.equal(underground.condition,'Underground');
assert.equal(underground.sunrise,null);
assert.equal(underground.sunset,null);
assert.equal(fieldReport({id:'checkpoint'},EPOCH+365*DAY_MS).date,'Jan 1');
console.log('Deploy weather and solar times match outdoor raids across the year. Tunnel briefing stays underground.');
