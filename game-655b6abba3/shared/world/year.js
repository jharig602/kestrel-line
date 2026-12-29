// One calendar for clients and the host. Day zero is January 1. The epoch
// is aligned with the existing UTC-based clock, including between raids.
import {DAY_RATE,minuteAt,raidMinute,timeText} from './day.js';
const TAU=2*Math.PI,rad=Math.PI/180,lat=49*rad;
export const DAYS=365,DAY_MS=86400000/DAY_RATE;
export const EPOCH=Date.UTC(2026,0,1);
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
// A repeating hourly snow and meltwater budget. Build once per region.
// Starting from the previous summer gives January its actual snowpack.
// The table is independent of client frame rate, player count and join time.
const profiles={checkpoint:[8,0],blackpine:[5.5,1],mill:[8.5,2],freight:[9,3],quarry:[6,4],resort:[2,5],relay:[-1.6,6]};
const hours=24*DAYS,cache=new Map();
function random(x){
 let k=Math.imul(x^(x>>>16),0x7feb352d);
 k=Math.imul(k^(k>>>15),0x846ca68b);return ((k^(k>>>16))>>>0)/4294967296;
}
function build(id){
 const [mean,key]=profiles[id]||profiles.checkpoint;
 const temp=new Float32Array(hours),cover=new Float32Array(hours),wet=new Float32Array(hours);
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
 for(let j=-hours;j<hours;j++){
   const i=wrap(j,hours),type=sky[Math.floor(i/4)],t=temp[i];
   const fall=({Snow:.43,Blizzard:1.04,Rain:.42,Thunderstorm:1.01})[type]||0;
   const snow=fall*clamp((1.4-t)*.5);
   const melt=Math.min(depth,Math.max(0,t)*.046+.009+(fall-snow)*.23);
   depth=Math.min(64,depth+snow-melt);
   water=clamp(water*.79+melt*.44+(fall-snow)*.55);
   if(j>=0){cover[i]=depth;wet[i]=water;}
 }
 const table={sky,cover,temp,wet};cache.set(id,table);return table;
}
const history=id=>cache.get(id)||build(id);
export function skyAt(id,slot){
  return history(id).sky[wrap(slot,hours/4)];
}
export function climate(id,day,minute){
 const {temp,cover,wet}=history(id);
 const h=wrap(day*24+minute/60,hours),i=Math.floor(h),j=(i+1)%hours;
 const read=a=>mix(a[i],a[j],h-i);
 const t=day+minute/1440,pack=read(cover);
 const lag=({relay:14,resort:10,blackpine:4,quarry:2})[id]||0;
 const green=ease((t-70-lag)/56)*(1-ease((t-232+lag)/59));
 const leaf=ease((t-239+lag)/36)*(1-ease((t-294+lag)/33));
 const bloom=ease((t-73-lag)/28)*(1-ease((t-126-lag)/28));
 const snow=ease(pack/18);
 const degrees=read(temp);
 return {...dateAt(day),minute,sun:solar(day,minute),degrees,pack,snow,green,leaf,bloom,
   moisture:read(wet),temperature:Math.round(degrees)+'°C'};
}
export function climateAfter(id,startDay,startMinute,elapsed){
 return climate(id,raidDay(startDay,startMinute,elapsed),raidMinute(startMinute,elapsed));
}
