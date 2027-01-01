/**
 * The people in the Bunk Room: companions who go out with you, up to four of you all told. So three at most, and fewer the more friends you have along.
 * They come in their own gear, at about your level. Whoever goes down and is left there needs a few raids to recover.
 */
import { CREW } from '../tuning.js';
import { gradeOf } from './sides.js';

export const seats = (stations) => CREW.SEATS[stations?.crew || 0] || 0;
/** How many may come when this many players go in together. Everybody brings one in turn, the leader first, until it is full: server/squads.js. */
export const room = (players) => CREW.WITH[players] || 0;
/** Raids somebody misses. Never none, however good the Sick Bay is. */
export const away = (stations) => CREW.AWAY[stations?.infirmary || 0] || CREW.AWAY.at(-1);
/** What Ridgeway asks to have them back now. */
export const hurryCost = (who) => who.out * CREW.HURRY;
// Both sides share the building. Names, orders to stay home and time off
// belong to just one roster. A seat never bypasses the human party limit.
export const SCAV_VETERAN = 5;
export const crewFor = (p,scav=false) => (scav?p.scav?.crew:p.crew)||[];
export const scavLimit = rep => rep<0?0:rep>0?room(1):1;
export const scavGrade = (level,rep) => gradeOf(level)+(rep>=SCAV_VETERAN?1:0);
export function going(p,players=1,scav=false){
  const limit=scav?Math.min(room(players),scavLimit(p.scav.rep)):room(players);
  return crewFor(p,scav).slice(0,seats(p.stations)).filter(q=>!q.out&&!q.stay).slice(0,limit);
}
