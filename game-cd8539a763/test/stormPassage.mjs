import assert from 'node:assert/strict';
import {forecast} from '../shared/world/weather.js';
const map={id:'freight',w:256,h:164};
const sky=forecast(map,29,896,112);
function observe(x){
  const heard=new Set(),delays=[],pan=[];
  for(let n=0;n<3100;n++){
    const t=n/10,ear={x,y:82};
    const w=sky(t,null,false,ear);
    const roll=w.thunder;
    if(!roll||heard.has(roll.id))continue;
    const lag=roll.range/343;
    assert.ok(sky(t-lag+.08,null,false,ear).flash>0);
    assert.deepEqual(roll,forecast(map,8,896,112)(t,null,false,ear).thunder);
    delays.push(lag);pan.push(roll.pan);heard.add(roll.id);
  }
  assert.ok(delays.length>=5);
  const near=delays.indexOf(Math.min(...delays));
  assert.ok(delays[0]>5&&delays[near]<1.4&&delays.at(-1)>5);
  for(let i=1;i<delays.length;i++)assert.ok(i<=near?delays[i]<delays[i-1]:delays[i]>delays[i-1]);
  assert.ok(pan[0]<0&&pan.at(-1)>0);
  return delays;
}
const west=observe(20),east=observe(236);
assert(west[0]<east[0]&&west.at(-1)>east.at(-1));
assert.equal(sky(30).rain,0);
assert(sky(30).wind>sky(0).wind+3);
assert(sky(240).wind>sky(300).wind+3);
console.log('Wind leads the shower, near thunder follows distant reports and tails recede',observe(128));
