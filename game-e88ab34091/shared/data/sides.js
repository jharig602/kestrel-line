/**
 * One person, two lives. A contractor and a scavenger share a stash, money and a Bivouac, and nothing else:
 * each has a level, jobs and a record of their own.
 *
 * On a profile the contractor's progress sits where it always has (`xp`, `skills`, `traders`, `quests`), so no
 * save ever has to move it. The scavenger's is all in `scav`. `whose()` is the only thing that needs to know that.
 */

import { SCAVENGER } from '../tuning.js';
import { levelOf } from './traders.js';

export const whose = (p, side) => (side === 'scav' ? p.scav : p);
export const levelAs = (p, side) => levelOf(whose(p, side).xp);

/** What there is on the coat rack for somebody of this level. */
export const GRADES = ['Cast-offs', 'Worn', 'Fair', 'Sound', 'Good', 'The best there is'];
export const gradeOf = (level) => Math.min(GRADES.length - 1, Math.max(0, level - 1));

/** Minutes until the next coat. */
export const waitFor = (rep) => Math.max(SCAVENGER.LEAST, SCAVENGER.WAIT - SCAVENGER.SOONER * rep);

/** The next borrowed coat, with what the rack in the Bivouac adds. */
export function coatOf(p) {
  const r = Math.min(3, Math.max(0, p.stations?.rack | 0)), R = SCAVENGER.RACK, grade = gradeOf(levelAs(p, 'scav')) + R.GRADE[r];
  return { grade, name: GRADES[Math.min(GRADES.length - 1, grade)], finds: R.FINDS[r], wait: Math.round(waitFor(p.scav.rep) * R.WAIT[r] * 10) / 10 };
}

/** A place is open to a scavenger who is up to it, or whose contractor already knows the way. */
export const mayGo = (p, side, level) => levelAs(p, side) >= level || (side === 'scav' && levelAs(p, 'contractor') >= level);

/** Going by both names. `best` is a haul and `streak` is times out in a row; the rest are counts. */
export const noRecord = () => ({ raids: 0, out: 0, died: 0, missing: 0, kills: 0, best: 0, streak: 0 });

/** Put the end of a raid into a record: one side's, or the one for everything. */
export function tally(s, how, kills, found) {
  if (how === 'extracted') { s.out++; s.streak++; } else { s[how === 'missing' ? 'missing' : 'died']++; s.streak = 0; }
  s.kills += kills; s.best = Math.max(s.best, found);
}
