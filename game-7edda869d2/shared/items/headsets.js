/**
 * What each thing you can wear over your ears does (asked for by the user): the more it saves your hearing, the more it keeps from you,
 * and no two sound alike. The same for anybody who wears one.
 *
 *   guard   the share of what gunfire and blasts do to your ears that never reaches them. 1: you never go dull.
 *   steps   how well quiet things carry to you: feet, hands, doors, voices, breath. 1 is a bare ear.
 *   guns    the same for shots, rounds going past and blasts.
 *   place   how far off you may place a sound. Under 1 is nearer the truth, and never over it: the circle on the screen must hold what you hear.
 *   tone    for the loudspeaker only: [bass, voice range, treble] in decibels, and how loud the whole is.
 */
export const HEADSETS = {
  'wear-whistle-earhooks': { guard: 0, steps: 1.2, guns: 1, place: 0.9, tone: [-7, 2, 5, 1], says: 'Thin and bright. Every step stands out, and every shot hurts.' },
  'wear-hollow-reed-set': { guard: 0.25, steps: 1.08, guns: 0.95, place: 0.7, tone: [-3, 3, 1, 0.97], says: 'Hollow and clear. Good for telling which way.' },
  'l-headset': { guard: 0.35, steps: 0.92, guns: 0.9, place: 1, tone: [-9, 6, -8, 0.92], says: 'Like listening down a telephone.' },
  'wear-yard-monitor': { guard: 0.5, steps: 0.9, guns: 0.85, place: 1, tone: [3, -2, -5, 0.92], says: 'Warm and a little muddy.' },
  'wear-survey-phones': { guard: 0.65, steps: 0.85, guns: 0.85, place: 0.75, tone: [-5, 4, -2, 0.88], says: 'Dry and narrow. Less to hear, and well placed.' },
  'wear-night-clerk-set': { guard: 0.85, steps: 0.95, guns: 0.7, place: 0.9, tone: [-2, 1, 1, 0.88], says: 'Lets quiet things through and holds loud ones down.' },
  'wear-horizon-muffs': { guard: 1, steps: 0.65, guns: 0.5, place: 1, tone: [2, -4, -12, 0.7], says: 'Heavy and shut. Your hearing is never hurt, and steps come late.' },
};
const BARE = { guard: 0, steps: 1, guns: 1, place: 1, tone: [0, 0, 0, 1] };
export const headsetOf = (equip) => HEADSETS[equip?.ears?.id] || BARE;

const pct = (x) => Math.round(x * 100);
/** In words, for the card of the item: [text, whether it is good]. */
export function headsetLines(id) {
  const s = HEADSETS[id]; if (!s) return [];
  const by = (x, what) => (x === 1 ? null : [`${x > 1 ? '+' : '−'}${Math.abs(pct(x - 1))}% ${what}`, x > 1]);
  return [[s.guard === 1 ? 'No hearing loss' : s.guard ? `−${pct(s.guard)}% hearing loss` : 'No protection', s.guard > 0], by(s.steps, 'footsteps and quiet sounds'), by(s.guns, 'gunfire'), s.place < 1 ? [`${pct(1 - s.place)}% better direction`, true] : null].filter(Boolean);
}
export const headsetText = (id) => HEADSETS[id].says + ' Requires an open helmet.';
