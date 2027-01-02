import assert from 'node:assert/strict';
import {forecast} from '../client/weather.js';
import {surfaceForecast} from '../client/accumulation.js';
import {PERIOD,YEAR_S,skyAt} from '../shared/world/year.js';
import {DAY_RATE} from '../shared/world/day.js';
const district={id:'freight'};
const start=896,day=112; // a storm that passes at this moment of the two-hour day. Another DAY_RATE needs another one.
const briefing=forecast(district,0,start,day)(0);
const live=surfaceForecast(district,29,start,day);
assert.equal(briefing.name,'Cloudy');
assert.equal(live(0).name,briefing.name);
assert.equal(live(60).name,'Rain');
assert.equal(live(100).name,'Thunderstorm');
assert.equal(live(250).name,'Cloudy');
assert(live(160).deposits.water>.5 && live(260).deposits.water>0);
assert(live(475).deposits.water<live(260).deposits.water);
const flashes=new Set(),arrivals=new Set();
let previous=live(0);
for(let i=1;i<3100;i++){
 const t=i*.1,w=live(t);
 if(i%311===0)assert.deepEqual(w,surfaceForecast(district,71,start,day)(t));
 if(w.flash>.01)flashes.add(Math.floor(((day*1440+start)*60/DAY_RATE+t)/33));
 if(w.thunder)arrivals.add(w.thunder.id);
 for(const k of ['rain','fog','cloud','snow','wind'])assert(Math.abs(previous[k]-w[k])<(k==='wind'?.18:.015),k);
 previous=w;
}
assert(flashes.size>0);
assert.deepEqual(arrivals,flashes);
const annual=forecast(district,0,0,0);
const results={unchanged:0,thunder:0,rain:0,snow:0};
for(let slot=0;slot<YEAR_S/PERIOD;slot++){
 if(skyAt('freight',slot)!=='Cloudy')continue;
 let types=new Set();
 for(let t=130;t<PERIOD;t+=15)types.add(annual(slot*PERIOD+t).name);
 if(types.size===1)results.unchanged++;
 else if(types.has('Thunderstorm'))results.thunder++;
 else if(types.has('Snow')||types.has('Blizzard'))results.snow++;
 else results.rain++;
}
for(const n of Object.values(results))assert(n>0);
// Nothing starts or stops in an instant where one front hands over to the next.
for(const id of ['freight','relay','garrison']){const f=forecast({id},0,0,0);
 for(let k=1;k<YEAR_S*2/PERIOD;k++){const a=f(k*PERIOD/2-.05),b=f(k*PERIOD/2+.05);for(const q of ['rain','snow','cloud','fog'])assert(Math.abs(a[q]-b[q])<.015,id+' '+q+' jumps at '+k);}}
// Systems, not dice: weather lasts, and neighbours mostly share it.
const dry=id=>Array.from({length:YEAR_S/PERIOD},(_,k)=>['Clear','Cloudy','Fog'].includes(skyAt(id,k))),one=dry('checkpoint'),two=dry('mill');
assert(one.filter((v,k)=>v===two[k]).length/one.length>.72);
assert(one.filter((v,k)=>k&&v!==one[k-1]).length<one.length/4); // it was nearly half when every four hours were rolled for
console.log('Clouds to storm and back, matching late join, thunder and drainage',arrivals.size,'strikes',results);
