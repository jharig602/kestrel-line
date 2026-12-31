/** What a save holds about somebody who killed you, and what may be told of it. The rules are in server/rivals.js. */
import { RIVAL } from '../tuning.js';
import { WEAPONS } from '../items/weapons.js';

export const bountyOf = (r) => Math.round((RIVAL.BOUNTY[0] + RIVAL.BOUNTY[1] * r.level) * (1 + RIVAL.AGAIN * (Math.min(4, r.times) - 1)) / 100) * 100;
/** What the page may know: not the whole gun, and nothing to tell one save from another. */
export const shown = (r) => ({ name: r.name, level: r.level, times: r.times, map: r.map, gun: r.gun?.id || null, bounty: bountyOf(r) });

/** What came out of a save, put right. */
export function soundRivals(list, sound = null) {
  return (Array.isArray(list) ? list : []).filter((r) => r && typeof r.id === 'string' && typeof r.name === 'string' && Number.isFinite(r.level)).slice(0, RIVAL.MOST)
    .map((r) => ({ ...r, name: r.name.slice(0, 40), times: Math.max(1, Math.floor(r.times) || 1), wait: Math.max(0, Math.floor(r.wait) || 0), worn: r.worn && typeof r.worn === 'object' ? r.worn : {}, gun: r.gun && WEAPONS[r.gun.id] && (!sound || sound(r.gun)) ? r.gun : null }));
}
