// The calendar already describes all natural fronts, even offline. Save
// only public, host-specific radio squalls. No profile or incident seeds.
import {readJson,writeJson} from './profiles.js';
import {YEAR_S} from '../shared/world/year.js';

const file=id=>'weather/'+id+'.json';
function recorded(id,now){
  const data=readJson(file(id));
  // One complete summer clears the previous year's storm residue.
  return Array.isArray(data)?data.filter(t=>Number.isFinite(t)&&t>now-YEAR_S):[];
}
export function pastWeather(id,now){
  const seen=recorded(id,now).filter(t=>t-120<=now);
  return seen.length?seen.map(t=>t-now):undefined;
}
export function announceFront(raid,until){
  raid.squallEnd=until;
  const end=raid.weatherStart+until;
  if(!Number.isFinite(end))return;
  const ends=recorded(raid.mapId,end-120);
  if(ends.includes(end))return;
  ends.push(end);
  try{writeJson(file(raid.mapId),ends);}
  catch(e){console.warn('Could not save the weather report',e);}
}
