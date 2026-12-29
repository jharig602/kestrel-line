import {skyAt,climateAfter} from '../shared/world/year.js';
import {DAY_RATE} from '../shared/world/day.js';
// A forecast is a pure function of the welcome packet and raid clock.
// No wall time, local RNG, or simulated history is required on reconnect.
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{const a=clamp(x);return a*a*(3-2*a);};
const mix=(a,b,t)=>a+(b-a)*t;
function sample(n){
  n=Math.imul(n^(n>>>16),0x7feb352d);
  n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)/4294967296;
}
// Cloud cover, ground mist, precipitation, wind in metres per second.
const skies={
  Clear:[.08,.04,0,1.5],Cloudy:[.76,.18,0,3.6],Fog:[.7,.96,0,1.2],
  Rain:[.91,.32,.68,4.8],Thunderstorm:[1,.42,1,8.2],
  Snow:[.84,.28,.49,3.6],Blizzard:[.98,.79,1,12.4]
};
export const clearSky=Object.freeze({name:'Clear',cloud:.08,fog:.04,wind:1.5,
  rain:0,snow:0,wet:0,flash:0,thunder:null,seconds:0});
export function forecast(map,seed,startMinute,startDay){
  if(map.light==='dark'||map.id==='tunnels'||map.id==='practice')return ()=>clearSky;
  const seasonal=Number.isInteger(startDay);
  const alpine=map.id==='resort'||map.id==='relay';
  const valley=['mill','blackpine','freight'].includes(map.id);
  const mist=valley?.18:.1;
  const dawn=startMinute>=225&&startMinute<480;
  let key=seed|0;
  for(const c of map.id)key=Math.imul(key^c.charCodeAt(0),16777619);
  const period=seasonal?240*60/DAY_RATE:300+Math.floor(sample(key+31)*181);
  const offset=seasonal?(startDay*1440+startMinute)*60/DAY_RATE:sample(key-93)*period;
  function sky(i){
    if(seasonal)return skyAt(map.id,i);
    const r=sample(key+Math.imul(i,7919));
    if(r<.29)return 'Clear';
    if(r<.55-mist*.3-(dawn?.06:0))return 'Cloudy';
    if(r<.55+mist*.7)return 'Fog';
    if(alpine)return r<(map.id==='relay'?.82:.89)?'Snow':'Blizzard';
    return r<(map.id==='quarry'?.91:.88)?'Rain':'Thunderstorm';
  }
  return (seconds,squallEnd)=>{
    const t=Math.max(0,seconds),slot=Math.floor((t+offset)/period);
    const age=t+offset-slot*period;
    const climate=seasonal?climateAfter(map.id,startDay,startMinute,t):null;
    const cold=seasonal?climate.degrees<=.8:alpine;
    const from=sky(slot-1),to=sky(slot);
    const a=skies[from],b=skies[to];
    // Clouds arrive before precipitation, and break after the last drops.
    const building=b[2]>a[2];
    const air=ease((age-(building?0:33))/85);
    const fall=ease((age-(building?44:0))/68);
    const cloud=mix(a[0],b[0],air);
    const fog=mix(a[1],b[1],air);
    const gust=.84+.13*Math.sin(t*.33+offset)+.08*Math.sin(t*.87);
    const wind=mix(a[3],b[3],ease(age/100))*gust;
    const amount=clamp(mix(a[2],b[2],fall)*(.94+.09*Math.sin(.064*t+offset)+.055*Math.sin(.19*t)));
    const rain=cold?0:amount,snow=cold?amount:0;
    const wet=Math.max(climate?.moisture??0,cold?0:mix(a[2],b[2],building?ease((age-50)/94):ease(age/245)));
    const storm=mix(+(from==='Thunderstorm'),+(to==='Thunderstorm'),fall);
    let flash=0,thunder=null;
    // One broad sheet flash at most per cell. Sound arrives at 343 m/s.
    const cell=Math.floor(t/33), n=key+Math.imul(cell,1543);
    const strike=cell*33+3+sample(n+71)*16;
    const dt=t-strike, range=630+sample(n+103)*2390;
    // Freeze the storm weight at the strike, including when the wave
    // reaches the listener after a slot boundary. The previous slot is
    // already at full strength throughout its last 14 seconds.
    const atStrike=mix(+(from==='Thunderstorm'),+(to==='Thunderstorm'),
      ease((age-dt-(building?44:0))/68));
    if(dt>=0&&dt<11&&atStrike>.28&&sample(n+53)>.13){
      const strength=atStrike*(1.1-range/4800);
      flash=strength*ease(dt/.095)*Math.exp(-dt*4.3);
      const lag=dt-range/343;
      if(lag>=0&&lag<1)thunder={id:cell,strength,range};
    }
    const name=storm>.52?'Thunderstorm':snow>.7&&wind>5?'Blizzard':
      amount>.18?(cold?'Snow':'Rain'):fog>.6?'Fog':cloud>.43?'Cloudy':'Clear';
    // The existing 90-second exposure event has a 30-second radio warning.
    // Blend from the ordinary forecast, retaining its clock while sheltered.
    if(squallEnd && t>squallEnd-120 && t<squallEnd+115){
      const end=t-squallEnd;
      const frozen=seasonal?climateAfter(map.id,startDay,startMinute,squallEnd-90).degrees<=.8:cold;
      const strength=ease((end+120)/30)*(1-ease(end/34));
      const water=frozen?0:Math.max(wet,.95*ease((end+108)/44)*(1-ease(end/115)));
      if(strength>0){
        const weight=(base,peak)=>mix(base,Math.max(base,peak),strength);
        return {name:strength>.5?(frozen?'Blizzard':'Squall'):name,
          cloud:weight(cloud,.99),fog:weight(fog,.83),wind:weight(wind,12.6*gust),
          rain:frozen?0:weight(rain,.98),snow:frozen?weight(snow,.99):0,
          wet:water,flash,thunder,seconds:t,...(seasonal?{climate}:{})};
      }
      return {name,cloud,fog,wind,rain,snow,wet:water,flash,thunder,seconds:t,...(seasonal?{climate}:{})};
    }
    return {name,cloud,fog,wind,rain,snow,wet,flash,thunder,seconds:t,...(seasonal?{climate}:{})};
  };
}
