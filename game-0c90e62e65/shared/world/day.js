// One accelerated 24-hour clock. Only the host reads wall time during raid
// creation. Late arrivals recover the same minute from the raid countdown.
// A day is two real hours, and a year thirty real days and ten hours.
export const DAY_RATE = 12;
export const minuteAt = (ms = Date.now()) => (ms / 60000 * DAY_RATE) % 1440;
export const raidMinute = (start, elapsedSeconds) => (start + elapsedSeconds * DAY_RATE / 60) % 1440;
export const timeText = m => String(Math.floor(m/60)).padStart(2,'0') + ':' + String(Math.floor(m%60)).padStart(2,'0');
export const phase = m => m < 300 || m >= 1200 ? 'Night' : m < 420 ? 'Dawn' : m < 1080 ? 'Day' : 'Dusk';
export function daylight(minute) {
  const t = Math.max(0, Math.min(1, (Math.min(minute-300,1200-minute))/120));
  return t*t*(3-2*t);
}
export const thawed = map => map.id === 'garrison' || map.id === 'quarry' || map.id === 'mill' || map.id === 'blackpine' || map.id === 'checkpoint' || map.id === 'freight';
export function terrain(id) {
  return id === 'garrison' ? 'Garrison town' : id === 'quarry' ? 'Copper pit' : id === 'mill' ? 'Riverbanks' : id === 'blackpine' ? 'Woodland' : id === 'checkpoint' ? 'Foothills' : id === 'freight' ? 'Gravel' : id === 'tunnels' ? 'Underground' : id === 'tram' ? 'Indoors' : 'Snow';
}
// The legacy outdoor tile still drives collision, noise range and map generation.
export function footSurface(id, surface, climate) {
  if (surface !== 'snow') return surface;
  if(climate)return climate.snow>.4?'snow':id==='quarry'||id==='freight'?'gravel':'grass';
  return id === 'garrison' || id === 'mill' || id === 'checkpoint' || id === 'blackpine' ? 'grass' : id === 'freight' ? 'gravel' : surface;
}
