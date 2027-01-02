/**
 * The third side: contractors from across the border. To the rules they are contractors like the Vipers, with the same gear, hands
 * and eyes, and every team is for itself. What is different is the cloth, the tag and what they are called.
 */
import { RAID } from '../tuning.js';
import { makeRng } from '../core/rng.js';
import { wornLook } from './clothing.js';

/** Is this team one of theirs? The same answer for the same raid, and it takes nothing from the raid's own dice. */
export const hawkTeam = (map, seed, squad) => makeRng(seed ^ Math.imul(squad + 11, 0x9e3779b1) ^ 0x4a7c15).chance(RAID.HAWKS[map] ?? RAID.HAWKS.else);
const COATS = ['#506174', '#465667', '#5b6a78', '#4a5c72', '#566370'], LEGS = ['#394a5b', '#33414f', '#414f5c'], PRINTS = [null, null, null, 'talon', 'reedbank', 'meridian'];
/** What one of them has on, by face: no two in a team need look alike. */
export function hawkLook(face) {
  const rng = makeRng(Math.imul(face + 3, 0x85ebca6b) ^ 0x2f9d), look = wornLook({ faction: 'hawk' });
  look[0] = rng.pick(COATS); look[1] = rng.pick(LEGS); look[6] = rng.pick(PRINTS);
  return look;
}
export const wearsHawk = (wear) => wear?.[5] === 'hawk';
/** What to call somebody: a contractor is one or the other. */
export const sideWord = (kind, hawk) => (kind === 'scav' ? 'Weasel' : hawk ? 'Hawk' : 'Viper');

/** Once, before the first raid. A save that has been anywhere stays what it is. */
export const mayChoose = (p) => !p.faction && !p.sided && !p.xp && !p.stats?.raids && !p.scav?.xp;
export function chooseSide(p, side) {
  if (!mayChoose(p)) return 'You have already chosen a side';
  if (side !== 'viper' && side !== 'hawk') return 'Choose Viper or Hawk';
  p.faction = side === 'hawk' ? 'hawk' : null; p.sided = true;
  const made = /^Viper (\d+)$/.exec(p.name || ''); if (made && p.faction) p.name = 'Hawk ' + made[1];
  return null;
}
