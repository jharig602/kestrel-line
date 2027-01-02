import {forecast} from './weather.js';
import {DAY_RATE} from './day.js';
import {YEAR_S} from './year.js';

// The regional forecast describes the middle of a district. Advect it
// east-southeast across the survey. Times are real seconds in the raid.
// A 240 m district takes about 2½ minutes to cross. Larger districts use
// a faster front so a single bounded strip always covers the whole site.
export const BAND_SIZE=65;
const step=5,half=(BAND_SIZE-1)/2;
const blend=(a,b,f)=>a+(b-a)*f;
export function bandIndex(b,x,y){
  return Math.max(0,Math.min(BAND_SIZE-1,b.origin-(x+.28*y)*b.scale));
}
export function sampleBand(b,x,y){
  const at=bandIndex(b,x,y),i=Math.min(BAND_SIZE-2,Math.floor(at));
  const a=b.rows[i],z=b.rows[i+1],f=at-i;
  const sample={};
  for(const k of ['fog','rain','snow','wet','wind','cloud','freezingRain'])
    sample[k]=blend(a[k]||0,z[k]||0,f);
  if(a.deposits)sample.deposits={
    water:blend(a.deposits.water,z.deposits.water,f),
    powder:blend(a.deposits.powder,z.deposits.powder,f)
  };
  sample.name=(f<.5?a:z).name;
  sample.climate=(f<.5?a:z).climate;
  return sample;
}

export function movingBand(map,startMinute,startDay,history=[],ground){
  if(!Number.isInteger(startDay)||map.light==='dark'||map.id==='practice'||map.id==='tunnels'||!map.w)return null;
  const annual=forecast(map,0,0,0);
  const epoch=YEAR_S+(startDay*1440+startMinute)*60/DAY_RATE;
  const centre=(map.w+.28*map.h)*.5,scale=Math.min(.125,(half-2)/centre);
  let prev,band;
  const cache=new Map();
  return (t,end)=>{
    const slot=Math.floor((epoch+t)*2)/2;
    if(band&&band.slot===slot&&end===prev)return band;
    if(end!==prev)cache.clear();
    prev=end;
    const anchor=Math.floor(slot/step)*step;
    const rows=[];
    for(let i=-half;i<=half;i++){
      const tick=anchor+i*step;
      let sky=cache.get(tick);
      if(!sky){
        const seconds=tick-epoch;
        const until=history?.findLast(v=>v>seconds-115&&v<seconds+120)??end;
        sky=annual(tick,until==null?undefined:epoch+until);
        if(ground)sky={...sky,deposits:ground(seconds,end)};
        cache.set(tick,sky);
      }
      rows.push(sky);
    }
    for(const k of cache.keys())if(Math.abs(k-anchor)>half*step)cache.delete(k);
    band={rows,scale,slot,origin:half+centre*scale+(slot-anchor)/step};
    return band;
  };
}
