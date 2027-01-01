import assert from 'node:assert/strict';
import {settle,surfaceClimate,accumulation,surfaceForecast} from '../client/accumulation.js';
import {forecast} from '../client/weather.js';
import {THREE} from '../client/render/surface.js';
import {mirrorField} from '../client/render/puddles.js';
import {loadMap} from '../shared/world/maps/index.js';
const sky=(rain,snow,deg)=>({rain,snow,wind:4,climate:{degrees:deg,moisture:0}});
const dry={powder:0,water:0};
const rain=sky(.94,0,16),snow=sky(0,.98,-8),warm=sky(0,0,21);
const clock=accumulation(t=>t<=60?rain:warm);
const layer=t=>clock(t).deposits;
assert.deepEqual(layer(0),dry);
assert(layer(60).water>layer(20).water&&layer(20).water>0);
assert(layer(61).water>layer(140).water&&layer(140).water>layer(550).water);
assert(layer(60).powder===0);
const storm=accumulation(t=>t<=120?snow:warm);
const dump=t=>storm(t).deposits;
assert(dump(100).powder>dump(30).powder&&dump(30).powder>0&&dump(90).water===0);
assert(dump(160).powder<dump(120).powder&&dump(160).water>0);
assert.equal(dump(400).powder,0);
const old={snow:.15,pack:3,moisture:0},covered=surfaceClimate(old,dump(80));
assert(covered.pack>old.pack&&covered.snow>old.snow);
assert.equal(surfaceClimate({snow:1,pack:64,moisture:0},dump(100)).pack,64);
assert.deepEqual(settle(dry,warm,0),dry);
const totals=[];
for(const [id,seed,start,day] of [['resort',1,780],['freight',32,780],['relay',1,780,18],['freight',3,780,192]]){
 const map={id};
 const raw=forecast(map,seed,start,day);
 const at=surfaceForecast(map,seed,start,day);
 for(let t=0;t<600;t+=.375){
   const {deposits,...sample}=at(t,266);
   assert.deepEqual(sample,raw(t,266));
   assert(Object.values(deposits).every(x=>x>=0&&x<=1));
 }
 for(const t of [43.2,192.5,261,359.2,497.26]){
   assert.deepEqual(at(t,266),surfaceForecast(map,seed,start,day)(t,266));
 }
 totals.push([id,at(269,266).deposits]);
}
const m=loadMap('resort');
const tex=mirrorField(THREE,m);
assert.equal(tex.image.data.length,m.w*m.h*4);
assert(tex.image.data.some((v,i)=>i%4===3&&v>0));
assert.deepEqual(tex.image.data,mirrorField(THREE,{...m,people:[{x:24,y:74}],loose:[{}]}).image.data);
assert.equal(mirrorField(THREE,{...m,light:'dark'}),null);tex.dispose();
console.log(totals,'Rain, drying, thaw, fresh cover, seasonal ceiling, forecast parity and reconnect passed');
