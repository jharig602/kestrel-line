import {rollingForecast} from './accumulation.js';
import {calendarAt} from '../shared/world/year.js';
import {firingPoint} from '../shared/world/practiceYard.js';

// Both lengths occupy the same site. The local front keeps moving through
// weapon swaps, walking back to camp and starting another drill.
const district={id:'bivouac',w:65,h:29,light:'dusk'};
export function rangeWeather(){
  let started,previous;
  let forecast=null;
  return (ms,listener=firingPoint)=>{
    // Avoid replaying an arbitrarily long gap if the tab was suspended.
    if(!forecast||ms<started||ms-previous>600000){
      const {minute,day}=calendarAt(ms);
      started=ms;
      forecast=rollingForecast(district,0,minute,day);
    }
    previous=ms;
    return forecast((ms-started)/1000,undefined,listener);
  };
}
export const rangeSky=rangeWeather();
