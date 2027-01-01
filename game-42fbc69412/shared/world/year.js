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

// A repeating five-minute snow and meltwater budget. Build once per region.
// Starting from the previous summer gives January its actual snowpack.
// The table is independent of client frame rate, player count and join time.
const profiles={garrison:[10,7],checkpoint:[8,0],blackpine:[5.5,1],mill:[8.5,2],freight:[9,3],quarry:[6,4],resort:[2,5],relay:[-1.6,6]};
const hours=24*DAYS,cache=new Map();
function random(x){
 let k=Math.imul(x^(x>>>16),0x7feb352d);
 k=Math.imul(k^(k>>>15),0x846ca68b);return ((k^(k>>>16))>>>0)/4294967296;
}
function build(id){
 const [mean,key]=profiles[id]||profiles.checkpoint;
 const temp=new Float32Array(hours),cover=new Float32Array(hours*steps),wet=new Float32Array(hours*steps);
 const sky=[];
 for(let i=0;i<hours;i++){
   const t=i/24,year=TAU*(t-199)/DAYS;
   const weather=3.1*Math.sin(year*31+key*.21)+1.36*Math.cos(year*61+key);
   temp[i]=mean+14.7*Math.cos(year)+weather+3.94*Math.cos(TAU*(i-15)/24);
 }
 for(let slot=0;slot<hours/4;slot++){
   const n=slot*32491+key*738319+103,r=random(n),cold=temp[4*slot+2]<=.8;
   const fog=(slot%6===1?.1:.04)+(key===1||key===2?.047:0);
   sky.push(r<.35?'Clear':r<.585?'Cloudy':r<.585+fog?'Fog':
     cold?(r>.945?'Blizzard':'Snow'):r>.945&&temp[4*slot+2]>14?'Thunderstorm':'Rain');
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
   const snow=t<=.8?amount*(.89+.18*amount)/steps:0;
   const rain=t>.8?amount*(.57+.41*amount)/steps:0;
   // Subzero dry air preserves the entire pack until the next thaw.
   const melt=Math.min(depth,(Math.max(0,t)*.046+.009*clamp(t))/steps+rain*.23);
   depth=Math.min(64,depth+snow-melt);
   water=clamp(water*drying+melt*.44+rain*.55);
 }
 const table={sky,cover,temp,wet};cache.set(id,table);return table;
}
const history=id=>cache.get(id)||build(id);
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
   if(t0>.8)start=Math.max(start,(.8-t0)/dt);
   if(t0+dt>.8)end=Math.min(end,(.8-t0)/dt);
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
