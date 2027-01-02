import {movingBand,sampleBand} from '../shared/world/stormBand.js';
import {DAY_RATE} from '../shared/world/day.js';
// Calendar raids use worldSurface. Legacy previews without a calendar
// can still integrate a supplied weather sequence from a dry start.
import {worldSurface} from './worldSurface.js';
import {forecast} from './weather.js';

const sat=x=>Math.min(1,Math.max(0,x));
const step=2;
export function settle({water,powder},sky,seconds){
  const heat=Math.max(0,sky.climate?.degrees??(sky.snow?0:12));
  const melt=Math.min(powder,seconds*(heat*.00047+.011*(sky.rain-(sky.freezingRain||0))));
  const ice=powder-melt;
  const snowfall=sky.snow*(.006+.013*sky.snow);
  const spread=ice+(1.-ice)*(-Math.expm1(-seconds*snowfall));
  // Saturated ground drains slowly even after the last drop. Shallow
  // surfaces shrink fastest in warmth. Flow from thaw joins standing water.
  const drainage=.0017+.00019*heat+.000095*sky.wind;
  const low=water*Math.exp(-seconds*drainage);
  const rain=sky.rain*(.006+.018*sky.rain);
  return {powder:sat(spread),water:sat(low+(1.-low)*(-Math.expm1(-seconds*rain))+.66*melt)};
}

export function accumulation(sample){
  let event,states=[];
  return (seconds,end)=>{
    const t=Math.max(0,seconds);
    if(!states.length||event!==end){
      const initial=sample(0,end);
      event=end;
      states=[{powder:0,water:.41*(initial.climate?.moisture??0)}];
    }
    const slot=Math.floor(t/step);
    while(states.length<=slot){
      const time=(states.length-.5)*step;
      states.push(settle(states.at(-1),sample(time,end),step));
    }
    const dt=t-step*slot;
    const deposits=dt?settle(states[slot],sample(t-.5*dt,end),dt):{...states[slot]};
    const w=sample(t,end);
    return {...w,deposits};
  };
}
export function surfaceForecast(map,seed,startMinute,startDay,history){
  const raw=forecast(map,seed,startMinute,startDay);
  if(!Number.isInteger(startDay)||map.light==='dark'||map.id==='tunnels'||map.id==='practice')
    return accumulation(raw);
  const sample=worldSurface(map,startMinute,startDay,history);
  return (seconds,end)=>{
    const {deposits,inherited}=sample(seconds,end);
    return {...(inherited??raw(seconds,end)),deposits};
  };
}

// Preserve seasonal cover. Fresh snow fills gaps in old, patchy deposits
// and feeds the same roof geometry, vegetation and ground on every level.
export function surfaceClimate(c,deposits){
  if(!c||!deposits)return c;
  const {powder,water}=deposits;
  const dust=1-(1-powder)*(1-powder);
  return {...c,snow:c.snow+(1-c.snow)*dust,pack:c.pack+(64-c.pack)*powder*.335,
          moisture:Math.max(c.moisture,water)};
}

// The ground replay advances in chronological order, even if the actor
// doubles back across the front. Only one new history cell per five seconds.
export function rollingForecast(map,seed,startMinute,startDay,history=[]){
  if(!Number.isInteger(startDay)||!map.w||map.light==='dark'||map.id==='tunnels'||map.id==='practice')
    return surfaceForecast(map,seed,startMinute,startDay,history);
  const day=86400/DAY_RATE;
  const ground=worldSurface(map,startMinute,(startDay+364)%365,(history||[]).map(end=>end+day));
  const strip=movingBand(map,startMinute,startDay,history,(t,end)=>
    ground(t+day,end==null?undefined:end+day).deposits);
  const local=forecast(map,seed,startMinute,startDay);
  return (seconds,end,me)=>{
    const current=local(seconds,history?.findLast(v=>v>seconds-115&&v<seconds+120)??end,false,me);
    const band=strip(seconds,end);
    const at=sampleBand(band,me?.x??map.w/2,me?.y??map.h/2);
    // Keep the raid clock, solar cycle and lightning shared. The moving
    // cloud deck, temperature, local deposits and sound follow the listener.
    const c=at.climate;
    const climate={...current.climate,degrees:c.degrees,temperature:c.temperature,
      moisture:c.moisture,pack:c.pack,snow:c.snow};
    return {...current,...at,climate,band};
  };
}
