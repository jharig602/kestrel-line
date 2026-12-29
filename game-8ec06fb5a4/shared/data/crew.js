/**
 * The people in the Bunk Room: contractors who go out with you. Two at most, and fewer the more friends you have along.
 * They come in their own gear, at about your level. Whoever goes down and is left there needs a few raids to recover.
 */
import { CREW } from '../tuning.js';

export const seats = (stations) => CREW.SEATS[stations?.crew || 0] || 0;
/** How many may come when this many players go in together. A duo has one seat, with the leader first in line. */
export const room = (players) => CREW.WITH[players] || 0;
/** Raids somebody misses. Never none, however good the Sick Bay is. */
export const away = (stations) => CREW.AWAY[stations?.infirmary || 0] || CREW.AWAY.at(-1);
/** What Ridgeway asks to have them back now. */
export const hurryCost = (who) => who.out * CREW.HURRY;
/** Those who would come: fit, asked for, and with room for them. */
export const going = (p, players = 1) => p.crew.slice(0, seats(p.stations)).filter((q) => !q.out && !q.stay).slice(0, room(players));
