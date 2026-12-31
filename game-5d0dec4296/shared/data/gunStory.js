/**
 * What a gun has been through with somebody (the user's yes): who it stopped, the longest shot, bosses, and raids it came home from. It is on the gun itself,
 * so it goes where the gun goes, is lost with it, and comes back if you get it back from whoever took it. It never makes the gun shoot any better.
 */
const KEYS = ['kills', 'bosses', 'far', 'out'], MOST = 99999;
const whole = (n) => Math.min(MOST, Math.max(0, Math.floor(Number(n) || 0)));
/** The numbers on it, or null for a gun nothing has happened with yet. */
export function storyOf(it) {
  const s = it?.story; if (!s || typeof s !== 'object') return null;
  const out = Object.fromEntries(KEYS.map((k) => [k, whole(s[k])])); return out.kills || out.out ? out : null;
}
const add = (it, k) => { it.story = { kills: 0, bosses: 0, far: 0, out: 0, ...storyOf(it) }; it.story[k] = whole(it.story[k] + 1); return it.story; };
/** Somebody was stopped with it, so many metres off. */
export function stopped(it, metres = 0, boss = false) { const s = add(it, 'kills'); s.far = Math.max(s.far, whole(Math.round(metres))); if (boss) s.bosses = whole(s.bosses + 1); }
/** It came home. */
export const cameHome = (it) => { add(it, 'out'); };
/** In words, for whoever looks at it: ['12 kills', 'Longest 84 m', ...]. */
export function inWords(it) {
  const s = storyOf(it); if (!s) return [];
  const n = (x, one, many) => `${x.toLocaleString('en-US')} ${x === 1 ? one : many}`;
  return [s.kills && n(s.kills, 'kill', 'kills'), s.far && `Longest ${s.far} m`, s.bosses && n(s.bosses, 'boss', 'bosses'), s.out && `Survived ${n(s.out, 'raid', 'raids')}`].filter(Boolean);
}
