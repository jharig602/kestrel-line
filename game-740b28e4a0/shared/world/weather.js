import {liquidShare,skyAt,stirAt,climate as climateAt,climateAfter,skies,PERIOD,YEAR_S,fallBlend,gustAt,precipitation} from './year.js';
import {DAY_RATE} from './day.js';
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
export const clearSky=Object.freeze({name:'Clear',cloud:.08,fog:.04,wind:1.5,
  rain:0,snow:0,wet:0,flash:0,thunder:null,seconds:0});
export function forecast(map,seed,startMinute,startDay){
  if(map.light==='dark'||map.id==='tunnels'||map.id==='practice')return ()=>clearSky;
  const seasonal=Number.isInteger(startDay);
  const alpine=map.id==='resort'||map.id==='relay';
  const valley=['mill','blackpine','freight'].includes(map.id);
  const mist=valley?.18:.1;
  const dawn=startMinute>=225&&startMinute<480;
  let key=seasonal?0:seed|0;
  for(const c of map.id)key=Math.imul(key^c.charCodeAt(0),16777619);
  const period=seasonal?PERIOD:300+Math.floor(sample(key+31)*181);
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
  // Small fronts travel under the regional cloud deck. Each half of a
  // cloudy period gets a chance, with enough space for both edges to clear.
  // The key depends on place and annual time, never on the person's join.
  let previous=-1,local=null;
  function passage(clock){
    const span=PERIOD/2, index=Math.floor(clock/span);
    if(index!==previous){
      previous=index;
      const n=key+Math.imul(index,28351);
      local=null;
      if(sample(n+133)<.46){
        // The last drops have to fall before the half is over, or the shower is cut off.
        const life=150+150*sample(n+54),start=index*span+64+(span-154-life)*sample(n+63);
        const at=(start+125)*DAY_RATE/60;
        const temp=climateAt(map.id,Math.floor(at/1440),at%1440).degrees;
        const charged=temp>10 && sample(n+95)<.72;
        local={start,life,charged,
          wind:charged?10.4:temp<=.8?10.8:5.6,
          amount:charged?1:temp<=.8?.91:.54+.18*sample(n+99)};
      }
    }
    return local;
  }
  // The electrical core follows one continuous track through the district.
  // Adjacent thunder slots are one passage, including over New Year.
  function core(slot,age,band,phase){
    let progress;
    if(band?.charged&&phase>41&&phase<band.life){
      progress=(phase-51)/(band.life-72);
    }else{
      let first=sky(slot)==='Thunderstorm'?slot:slot-1,last=first;
      while(first>slot-24&&sky(first-1)==='Thunderstorm')first--;
      while(last<slot+24&&sky(last+1)==='Thunderstorm')last++;
      progress=((slot-first)*period+age-62)/((last-first+1)*period-32);
    }
    return (2*clamp(progress)-1)*2970;
  }
  return (seconds,squallEnd,historyOnly=false,listener)=>{
    const t=Math.max(0,seconds),slot=Math.floor((t+offset)/period);
    const clock=seasonal?(t+offset)%YEAR_S:t;
    const age=t+offset-slot*period;
    const climate=seasonal?climateAfter(map.id,startDay,startMinute,t,historyOnly):null;
    const cold=seasonal?climate.degrees<=.8:alpine;
    const from=sky(slot-1),to=sky(slot);
    const a=skies[from],b=skies[to];
    // Clouds arrive before precipitation, and break after the last drops.
    const building=b[2]>a[2];
    const air=ease((age-(building?0:33))/85);
    const fall=fallBlend(age,building);
    let cloud=mix(a[0],b[0],air);
    let fog=mix(a[1],b[1],air);
    const gust=seasonal?gustAt(clock):.84+.13*Math.sin(t*.33+offset)+.08*Math.sin(t*.87);
    let wind=mix(a[3],b[3],ease(age/100));
    // It blows before and behind a front even when nothing falls.
    if(seasonal)wind+=4.6*clamp(stirAt(map.id,clock))*clamp(1-wind/12.4);
    // The pressure surge arrives ahead of precipitation, then settles
    // towards the background wind as the trailing edge passes.
    const rise=Math.max(0,b[2]-a[2]),drop=Math.max(0,a[2]-b[2]);
    wind+=rise*4.2*ease(age/36)*(1-ease((age-55)/78));
    wind+=drop*1.6*ease(age/26)*(1-ease((age-26)/84));
    wind=Math.min(15.85,wind*gust);
    let amount=seasonal?precipitation(a[2],b[2],age,clock):clamp(mix(a[2],b[2],fall)*(.94+.09*Math.sin(.064*t+offset)+.055*Math.sin(.19*t)));
    const band=seasonal&&to==='Cloudy'?passage(clock):null;
    const phase=band?clock-band.start:0;
    let localStrike=0;
    if(band && phase>0 && phase<band.life+90){
      const front=ease(phase/44)*(1-ease((phase-band.life)/79));
      const outflow=ease(phase/29)*(1-ease((phase-band.life+31)/112));
      const drops=ease((phase-32)/42)*(1-ease((phase-band.life+43)/53));
      cloud=mix(cloud,.995,front);
      wind=mix(wind,band.wind*gust,outflow);
      fog=mix(fog,cold?.73:.42,.29*front+.71*drops);
      amount=Math.max(amount,drops*band.amount*clamp(.76+.25*gust));
      if(band.charged)localStrike=ease((phase-41)/34)*(1-ease((phase-band.life+54)/46));
    }
    const liquid=seasonal?liquidShare(climate.degrees,clock):cold?0:1;
    const rain=amount*liquid,snow=amount-rain;
    // freezingRain is a subset of rain, never a second source of water.
    const freezingRain=seasonal&&climate.degrees<=0?rain:0;
    // Replay only the terms used by snow and drainage. Public squalls
    // still take the full path so they use precisely the same blend.
    if(historyOnly&&(!squallEnd||t<=squallEnd-120||t>=squallEnd+115))
      return {rain,snow,freezingRain,wind,climate};
    const wet=Math.max(rain,climate?.moisture??0,liquid*mix(a[2],b[2],building?ease((age-50)/94):ease(age/245)));
    const storm=Math.max(localStrike,mix(+(from==='Thunderstorm'),+(to==='Thunderstorm'),fall));
    let flash=0,thunder=null;
    // One broad sheet flash at most per cell. Sound arrives at 343 m/s.
    const cell=Math.floor(clock/33), n=key+Math.imul(cell,1543);
    const strike=cell*33+3+sample(n+71)*16;
    const dt=clock-strike;
    // Freeze the storm weight at the strike, including when the wave
    // reaches the listener after a slot boundary. The previous slot is
    // already at full strength throughout its last 14 seconds.
    const atStrike=Math.max(mix(+(from==='Thunderstorm'),+(to==='Thunderstorm'),
      fallBlend(age-dt,building)),band?.charged?
      ease((phase-dt-41)/34)*(1-ease((phase-dt-band.life+54)/46)):0);
    if(dt>=0&&dt<11&&atStrike>.28&&sample(n+53)>.13){
      const along=core(slot,age-dt,band,phase-dt);
      // Negative on approach. A listener east of centre hears it later
      // on approach and earlier after the core passes overhead.
      const ear=listener&&map.w ? .963*(listener.x-map.w/2)+.27*(listener.y-map.h/2):0;
      const range=Math.hypot(along-ear,215);
      const strength=atStrike*(1.04-range/4800);
      flash=strength*ease(dt/.095)*Math.exp(-dt*4.3);
      const lag=dt-range/343;
      if(lag>=0&&lag<1)thunder={id:cell,strength,range,pan:.62*Math.tanh((along-ear)/840)};
    }
    const name=storm>.52?'Thunderstorm':
      amount>.12&&liquid>=.55&&freezingRain>0?'Freezing rain':
      amount>.12&&liquid>.04&&liquid<.96?'Rain and snow':
      snow>.7&&wind>5?'Blizzard':
      amount>.18?(snow>rain?'Snow':'Rain'):fog>.6?'Fog':cloud>.43?'Cloudy':'Clear';
    // The existing 90-second exposure event has a 30-second radio warning.
    // Blend from the ordinary forecast, retaining its clock while sheltered.
    if(squallEnd && t>squallEnd-120 && t<squallEnd+115){
      const end=t-squallEnd;
      const frozen=seasonal?climateAfter(map.id,startDay,startMinute,squallEnd-90).degrees<=.8:cold;
      const strength=ease((end+120)/30)*(1-ease(end/34));
      const water=frozen?wet*(1-strength):Math.max(wet,.95*ease((end+108)/44)*(1-ease(end/115)));
      if(strength>0){
        const weight=(base,peak)=>mix(base,Math.max(base,peak),strength);
        return {name:strength>.5?(frozen?'Blizzard':'Squall'):name,
          cloud:weight(cloud,.99),fog:weight(fog,.83),wind:weight(wind,12.6*gust),
          rain:frozen?rain*(1-strength):weight(rain,.98),snow:frozen?weight(snow,.99):snow*(1-strength),
          freezingRain:freezingRain*(1-strength),
          wet:water,flash,thunder,seconds:t,...(seasonal?{climate}:{})};
      }
      return {name,cloud,fog,wind,rain,snow,freezingRain,wet:water,flash,thunder,seconds:t,...(seasonal?{climate}:{})};
    }
    return {name,cloud,fog,wind,rain,snow,freezingRain,wet,flash,thunder,seconds:t,...(seasonal?{climate}:{})};
  };
}
