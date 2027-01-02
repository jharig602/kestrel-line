// One calendar for clients and the host. Day zero is January 1. The epoch
// is aligned with the existing UTC-based clock, including between raids.
import {DAY_RATE,minuteAt,raidMinute,timeText} from './day.js';
const TAU=2*Math.PI,rad=Math.PI/180,lat=49*rad;
export const DAYS=365,DAY_MS=86400000/DAY_RATE;
// Moved when a day went from three real hours to two, so that the date did not jump.
export const EPOCH=Date.UTC(2026,11,1,2);
const wrap=(a,n)=>((a%n)+n)%n;
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>{const t=clamp(x);return t*t*(3-2*t)};
const mix=(a,b,t)=>a+(b-a)*t;
const names=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const first=[0,31,59,90,120,151,181,212,243,273,304,334];
export function dateAt(day){
  day=wrap(Math.floor(day),DAYS);
  let month=11;while(first[month]>day)month--;
  return {day,month,date:day-first[month]+1,label:names[month]+' '+(day-first[month]+1),
    season:['Winter','Spring','Summer','Autumn'][Math.floor(((month+1)%12)/3)]};
}
export function calendarAt(ms=Date.now()){
  return {day:wrap(Math.floor((ms-EPOCH)/DAY_MS),DAYS),minute:minuteAt(ms)};
}
export function raidDay(startDay,startMinute,elapsed){
  return wrap(startDay+Math.floor((startMinute+elapsed*DAY_RATE/60)/1440),DAYS);
}
// Solar declination in a fictional valley at 49 degrees north.
// Interpolate continuously through midnight, including New Year's Eve.
export function solar(day,minute){
  const angle=TAU*(day+minute/1440-172)/DAYS;
  const dec=.4091*Math.cos(angle),noon=720;
  const half=Math.acos(-Math.tan(lat)*Math.tan(dec))*720/Math.PI;
  const sunrise=noon-half,sunset=noon+half,margin=half-Math.abs(noon-minute);
  const daylight=ease((margin+45)/90);
  const phase=margin < -45?'Night':margin>45?'Day':minute<noon?'Dawn':'Dusk';
  const arc=wrap(minute-sunrise,1440),duration=2*half;
  const hour=Math.PI*(arc<duration?arc/duration:1+(arc-duration)/(1440-duration));
  const altitude=Math.sin(lat)*Math.sin(dec)+Math.cos(lat)*Math.cos(dec)*Math.cos((minute-noon)*Math.PI/720);
  return {daylight,phase,sunrise,sunset,hour,altitude};
}
export function daylightHours(sun){
  return timeText(Math.round(sun.sunrise))+' – '+timeText(Math.round(sun.sunset));
}
// Both the sky and ground use this four-hour front. Its arrival may
// trail the cloud by 44 real seconds. Never deposit a future hour of snow.
export const PERIOD=240*60/DAY_RATE;
export const YEAR_S=DAYS*DAY_MS/1000;
export const skies={
  Clear:[.08,.04,0,1.5],Cloudy:[.76,.18,0,3.6],Fog:[.7,.96,0,1.2],
  Rain:[.91,.32,.68,4.8],Thunderstorm:[1,.42,1,8.2],
  Snow:[.84,.28,.49,3.6],Blizzard:[.98,.79,1,12.4]
};
const interval=60*60/DAY_RATE;
const steps=12,stepSeconds=interval/steps;
export const fallBlend=(age,building)=>ease((age-(building?44:0))/68);
// Choose integer cycles per year so the gusts cross New Year smoothly.
const harmonic=f=>Math.round(f*YEAR_S/TAU)*TAU/YEAR_S;
const wave1=harmonic(.064),wave2=harmonic(.19),wind1=harmonic(.33),wind2=harmonic(.87);
export const gustAt=t=>.84+.13*Math.sin(wind1*t)+.08*Math.sin(wind2*t);
export const precipitation=(a,b,age,t)=>clamp(mix(a,b,fallBlend(age,b>a))*
   (.94+.09*Math.sin(wave1*t)+.055*Math.sin(wave2*t)));

// A shallow subzero layer sometimes lies under warmer air. Use the same
// regional cycle when replaying snowpack history and sampling live weather.
const aloft=harmonic(TAU/(interval*23.6)),front=harmonic(TAU/(interval*51.7));
export function liquidShare(degrees,clock){
 if(degrees<=-3)return 0;
 if(degrees>=.8)return 1;
 const inversion=ease((.7*Math.sin(clock*aloft)+.3*Math.cos(clock*front)-.38)/.37);
 const melt=ease((degrees+.14)/.94);
 return mix(melt,1,inversion*ease((degrees+3)/1.15));
}

// A repeating five-minute snow and meltwater budget. Build once per region.
// Starting from the previous summer gives January its actual snowpack.
// The table is independent of client frame rate, player count and join time.
const profiles={mall:[8.8,8],garrison:[10,7],checkpoint:[8,0],blackpine:[5.5,1],mill:[8.5,2],freight:[9,3],quarry:[6,4],resort:[2,5],relay:[-1.6,6]};
const hours=24*DAYS,cache=new Map();
function random(x){
 let k=Math.imul(x^(x>>>16),0x7feb352d);
 k=Math.imul(k^(k>>>15),0x846ca68b);return ((k^(k>>>16))>>>0)/4294967296;
}
// The weather comes in systems, as it does outside: high cloud, hours of steady rain or snow, a grey mild spell,
// a cold front with the worst of it, then wind, showers and clear cold air, and quiet days until the next one.
// The same system crosses every district, the mountains in the west first. Hours each one is behind them:
const BEHIND={mall:13,relay:0,resort:2,quarry:5,blackpine:7,mill:9,checkpoint:11,garrison:12,freight:14};
const YEAR_H=24*DAYS,SYSTEMS=86;
const systems=Array.from({length:SYSTEMS},(_,i)=>{
 const at=(i+.5+(random(i*53+7)-.5)*.62)*YEAR_H/SYSTEMS;
 return {at,s:(.22+.95*random(i*97+11))*(1+.17*Math.cos(TAU*(at/24-15)/DAYS)),rain:9+21*random(i*71+5),mild:4+13*random(i*89+3)};
});
const since=(t,at)=>wrap(t-at+YEAR_H/2,YEAR_H)-YEAR_H/2;
/** Every system as this district gets it: some miss it by a few kilometres. */
const arriving=(id,key)=>systems.map((q,i)=>({...q,at:q.at+(BEHIND[id]??11),s:q.s*(.84+.32*random(key*7907+i*31)),p:0}));
// Warm air on the way in, cold air behind.
const airOf=q=>q.s*(3.5*ease((q.p+q.mild+q.rain)/(q.mild+q.rain))*(1-ease((q.p+1)/7))-3.7*ease((q.p+1)/7)*(1-ease((q.p-10)/58)));
const windOf=q=>q.s*(q.p<0?ease((q.p+q.mild+10)/(q.mild+10)):1-ease(q.p/38));
function skyOf(now,slot,key,warm,day){
 const cold=warm<=.8,r=random(slot*32491+key*738319+103),fall=heavy=>cold?(heavy>.85?'Blizzard':'Snow'):'Rain';
 let sky='',rank=0;
 const say=(name,n)=>{if(n>rank){rank=n;sky=name;}};
 for(const {p,s,rain,mild} of now){
   const wet=-mild-rain;
   if(p>=0&&p<4.5)say(s<.34?'Cloudy':!cold&&warm>11.5&&s>.5?'Thunderstorm':fall(s),5);
   else if(p>=wet&&p<-mild)say(s>.3?fall(s-.1):'Cloudy',4);
   else if(p>=4.5&&p<5+30*s)say(r<.62*s?fall(0):r<.72?'Cloudy':'Clear',3);
   else if(p>=-mild&&p<0)say(r<.3?'Fog':r>.62?fall(0):'Cloudy',2);
   else if(p>=wet-9&&p<wet)say('Cloudy',1);
 }
 if(sky)return sky;
 // High pressure. Still, clear nights end in fog, mostly in autumn and mostly in the valleys; hot afternoons build up.
 const hour=slot%6,calm=random(day*613+key*97+41),autumn=ease(1-Math.abs(day-285)/75);
 const mist=(.13+.17*autumn+(key===1||key===2||key===3?.15:0))*(hour===1?1:hour===0?.55:hour===5?.2:0);
 if(r<mist)return 'Fog';
 if((hour===3||hour===4)&&warm>20&&random(day*401+key*67+9)<.13)return 'Thunderstorm';
 return calm<.17?'Cloudy':'Clear';
}
function build(id){
 const [mean,key]=profiles[id]||profiles.checkpoint;
 const temp=new Float32Array(hours),wind=new Float32Array(hours),cover=new Float32Array(hours*steps),wet=new Float32Array(hours*steps);
 const sky=[],base=new Float32Array(hours),all=arriving(id,key);
 for(let i=0;i<hours;i++){
   const t=i/24,year=TAU*(t-199)/DAYS,now=all.filter(q=>Math.abs(q.p=since(i,q.at))<80); // p: hours since its cold front
   let air=.9*Math.sin(year*9+key*.21);wind[i]=0;
   for(const q of now){air+=airOf(q);wind[i]=Math.max(wind[i],windOf(q));}
   base[i]=mean+14.7*Math.cos(year)+air;
   if(i%4===2)sky.push(skyOf(now,(i-2)/4,key,base[i]+3.94*Math.cos(TAU*(i-15)/24),Math.floor(t)));
 }
 // Under a clear sky the days are warmer and the nights colder than under cloud.
 const swing=sky.map(q=>q==='Clear'?4.9:q==='Cloudy'||q==='Fog'?3.3:2.5);
 for(let i=0;i<hours;i++){
   const f=(i-2)/4,k=Math.floor(f),n=sky.length,mid=mix(swing[wrap(k,n)],swing[wrap(k+1,n)],f-k);
   temp[i]=base[i]+mid*Math.cos(TAU*(i-15)/24);
 }
 let depth=0,water=0;
 const n=hours*steps;
 const drying=Math.pow(.79,1/steps);
 for(let j=-n;j<n;j++){
   const i=wrap(j,n),sec=(i+.5)*stepSeconds;
   const slot=Math.floor(sec/PERIOD),a=sky[wrap(slot-1,sky.length)],b=sky[slot];
   const hour=Math.floor(i/steps);
   const t=mix(temp[hour],temp[(hour+1)%hours],(i%steps+.5)/steps);
   // Store the state at the START of the interval. Clients interpolate
   // toward its result as the precipitation actually falls.
   if(j>=0){cover[i]=depth;wet[i]=water;}
   const amount=precipitation(skies[a][2],skies[b][2],sec%PERIOD,sec);
   const fraction=liquidShare(t,sec);
   const snow=(1-fraction)*amount*(.89+.18*amount)/steps;
   const rain=fraction*amount*(.57+.41*amount)/steps;
   // Subzero dry air preserves the entire pack until the next thaw.
   const melt=Math.min(depth,(Math.max(0,t)*.046+.009*clamp(t))/steps+rain*.23*clamp(t/.8));
   depth=Math.min(64,depth+snow-melt);
   water=clamp(water*drying+melt*.44+rain*.55);
 }
 const table={sky,cover,temp,wet,wind};cache.set(id,table);return table;
}
const history=id=>cache.get(id)||build(id);
/** How much a passing system stirs the air, 0 to about 1.3, at this second of the year. */
export function stirAt(id,clock){
  const {wind}=history(id),h=clock/interval,i=Math.floor(h);
  return mix(wind[wrap(i,hours)],wind[wrap(i+1,hours)],h-i);
}
export function skyAt(id,slot){
  return history(id).sky[wrap(slot,hours/4)];
}
export function climate(id,day,minute,thermalOnly=false){
 const {temp,cover,wet}=history(id);
 const h=wrap(day*24+minute/60,hours),i=Math.floor(h),j=(i+1)%hours;
 const read=a=>mix(a[i],a[j],h-i);
 // The history replay needs the same air temperature but no solar or foliage work.
 if(thermalOnly)return {degrees:read(temp)};
 const portion=h*steps,k=Math.floor(portion);
 // Within a five-minute step, restrict gains to the part of the
 // step that actually has flakes. A front can start or end mid-step,
 // and a crossing of the rain/snow boundary can shorten that window.
 const next=(k+1)%cover.length;
 let fraction=portion-k;
 if(cover[next]>cover[k]){
   const age=(k*stepSeconds)%PERIOD;
   const slot=Math.floor(k*stepSeconds/PERIOD);
   let start=0,end=1;
   if(age<44&&!skies[skyAt(id,slot-1)][2])start=(44-age)/stepSeconds;
   if(age<68&&!skies[skyAt(id,slot)][2])end=Math.min(1,(68-age)/stepSeconds);
   const t0=mix(temp[i],temp[j],(k%steps)/steps),dt=(temp[j]-temp[i])/steps;
   // The warm layer can turn all flakes to liquid below zero. Find its
   // crossing on either side of the snowy midpoint used by the budget.
   if(Math.max(t0,t0+dt)>-3){
     const flakes=u=>liquidShare(t0+u*dt,(k+u)*stepSeconds)<1;
     const edge=u=>{
       if(flakes(u))return u;
       let snowy=.5;
       for(let n=0;n<13;n++){
         const mid=(snowy+u)*.5;
         if(flakes(mid))snowy=mid;else u=mid;
       }
       return snowy;
     };
     start=Math.max(start,edge(0));end=Math.min(end,edge(1));
   }
   fraction=clamp((fraction-start)/(end-start));
 }
 const budget=a=>mix(a[k],a[next],a===cover?fraction:portion-k);
 const t=h/24,pack=budget(cover);
 const lag=({relay:14,resort:10,blackpine:4,quarry:2})[id]||0;
 const green=ease((t-70-lag)/56)*(1-ease((t-232+lag)/59));
 const leaf=ease((t-239+lag)/36)*(1-ease((t-294+lag)/33));
 const bloom=ease((t-73-lag)/28)*(1-ease((t-126-lag)/28));
 const snow=ease(pack/18);
 const degrees=read(temp);
 return {...dateAt(day),minute,sun:solar(day,minute),degrees,pack,snow,green,leaf,bloom,
   moisture:budget(wet),temperature:Math.round(degrees)+'°C'};
}
export function climateAfter(id,startDay,startMinute,elapsed,thermalOnly=false){
 return climate(id,raidDay(startDay,startMinute,elapsed),raidMinute(startMinute,elapsed),thermalOnly);
}
