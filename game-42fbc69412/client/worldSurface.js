// Follow the host's calendar across extractions. Each map has one sequence
// of weather samples, even when nobody is there to render them.
import {DAY_RATE} from '../shared/world/day.js';
import {YEAR_S} from '../shared/world/year.js';
import {forecast} from './weather.js';

const clamp=x=>Math.max(0,Math.min(1,x));
const step=5; // real seconds, aligned to the world epoch
const round=t=>Math.round(t*1e6)/1e6;

// A finite reservoir gives shallow snow a quick visible response but leaves
// room for sustained snowfall. Wind redistributes snow, never removes it.
function advance(state,sky,dt){
  const heat=Math.max(0,sky.climate.degrees);
  const melt=heat>0?Math.min(state.ice,dt*(heat*.00029+.004*sky.rain)):0;
  const flakes=sky.snow*(.00016+.00039*sky.snow);
  const rain=sky.rain*(.007+.018*sky.rain);
  const drain=.0011+.00015*heat+.00005*sky.wind;
  return {ice:clamp(state.ice-melt+dt*flakes),
    water:clamp(state.water+dt*(rain-drain)+melt*1.8)};
}
const empty={ice:0,water:0},full={ice:1,water:1};

// The update is monotone in both reservoirs. Once a completely bare and
// a completely full surface agree, all possible earlier states agree too.
// This avoids a fixed lookback that loses snow during a long cold snap.
function recover(sky,until){
  let span=600;
  for(;;){
    let lo=empty,hi=full;
    for(let t=until-span;t<until;t+=step){
      const w=sky(t+step/2);
      lo=advance(lo,w,step);
      if(hi) {
        hi=advance(hi,w,step);
        if(lo.ice===hi.ice&&lo.water===hi.water)hi=null;
      }
    }
    if(!hi||span===YEAR_S)return lo;
    span=Math.min(YEAR_S,span*2);
  }
}

// End times are offsets from the current welcome. Only announced radio
// fronts can appear here. An earlier raid's warning never starts a new
// gameplay incident. Overlapping reports describe a single weather front.
function nearby(ends,t,current){
  let i=0,j=ends.length;
  while(i<j){
    const m=(i+j)>>1;
    if(ends[m]<t-115)i=m+1;else j=m;
  }
  let end;
  for(;i<ends.length&&ends[i]<t+120;i++){
    end=ends[i];
    if(end>=t)break;
  }
  if(current&&current<t+120&&current>t-115&&(end===undefined||end<t))end=current;
  return end;
}

export function worldSurface(map,startMinute,startDay,history=[]){
  // An extra year keeps the previous December and its radio events positive.
  const origin=round(YEAR_S+(startDay*1440+startMinute)*60/DAY_RATE);
  const annual=forecast(map,0,0,0);
  const ends=history.map(end=>round(origin+end)).sort((a,b)=>a-b);
  let current,anchor,state;
  const sky=(t,historyOnly=true)=>{
    // Canonicalize both sides of New Year before sampling gusts and
    // temperature. Shift inherited warning times by the same whole years.
    const shift=YEAR_S*(1-Math.floor(t/YEAR_S));
    const end=nearby(ends,t,current);
    return annual(round(t+shift),end===undefined?undefined:round(end+shift),historyOnly);
  };
  return (seconds,end)=>{
    const elapsed=Math.max(0,seconds),t=round(origin+elapsed);
    const tick=Math.floor(t/step)*step;
    const warning=end?round(origin+end):undefined;
    const changed=current!==warning&&anchor>Math.min(current??Infinity,warning??Infinity)-120;
    current=warning;
    if(!state||tick<anchor||tick-anchor>1800||changed){
      anchor=tick;
      state=recover(sky,tick);
    }
    while(anchor<tick){
      state=advance(state,sky(anchor+step/2),step);
      anchor+=step;
    }
    const dt=round(t-tick);
    const {ice,water}=dt?advance(state,sky(t-dt/2),dt):state;
    const powder=Math.log1p(36*ice)/Math.log(37);
    const inherited=nearby(ends,t)!==undefined?{...sky(t,false),seconds:elapsed}:null;
    return {deposits:{powder,water},inherited};
  };
}
