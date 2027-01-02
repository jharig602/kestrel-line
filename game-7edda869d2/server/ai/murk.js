/**
 * Bad air is bad for everybody. The picture hides people in fog, rain and snow, so enemies make them out from less far as well.
 *
 * The air is the one that is drawn: the same forecast, the same raid clock and the same announced squalls as in client/main.js, so what
 * hides somebody on the screen hides them out here. It works both ways and for all of them, hires included. Hearing, and whoever is
 * already close, stay as they were: see MURK in shared/tuning.js.
 */
import {movingBand,sampleBand} from '../../shared/world/stormBand.js';
import { forecast } from '../../shared/world/weather.js';
import { SURFACES } from '../../shared/world/floors.js';
import { MURK, SIM } from '../../shared/tuning.js';

/** Under the open sky, as the haze is drawn: there is none in a room, nor in front of whoever stands in one. */
export function outdoors(map, a) {
  const f = map.floors[a.z], i = Math.floor(a.y) * f.w + Math.floor(a.x);
  return !f.basement && (!!f.openAir?.[i] || ['snow', 'rock', 'road'].includes(SURFACES[f.surface?.[i]]));
}
/** How thick a sky is, 0 to 1. The weights are those of `veil` in client/render/surface.js. */
export const thickness = (sky) => Math.max(0, Math.min(1, (sky.fog - MURK.FREE) * MURK.FOG + sky.rain * MURK.RAIN + sky.snow * MURK.SNOW));

/** How thick it is out there now, worked out once every half second. */
export function air(raid) {
  if (raid.startDay == null || raid.map.light === 'dark') return 0;
  const slot = Math.floor(raid.world.tick / (SIM.HZ / 2)), kept = raid.murk;
  if (kept?.slot === slot && kept.end === raid.squallEnd) return kept.thick;
  const t = raid.world.tick * SIM.DT, look = kept?.look || forecast(raid.map, raid.seed, raid.startMinute, raid.startDay);
  // A squall that was called out in the raid before this one can still be blowing.
  const old = raid.weatherHistory?.findLast((end) => end > t - 115 && end < t + 120);
  const thick = thickness(look(t, old ?? raid.squallEnd));
  const strip=kept?.strip??movingBand(raid.map,raid.startMinute,raid.startDay,raid.weatherHistory);
  raid.murk = { slot, end: raid.squallEnd, look, thick, strip, band:strip?.(t,raid.squallEnd) };
  return thick;
}
/** What is left of how far off somebody can be made out. */
export function through(raid,them){
  if(!outdoors(raid.map,them))return 1;
  const centre=air(raid),band=raid.murk?.band;
  const thick=band?thickness(sampleBand(band,them.x,them.y)):centre;
  return 1-MURK.MOST*thick;
}
