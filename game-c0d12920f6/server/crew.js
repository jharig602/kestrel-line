/** Who sleeps in the Bunk Room, and what becomes of them. The rules are in shared/data/crew.js, their heads in ai/hires.js. */
import { CREW } from '../shared/tuning.js';
import { away, hurryCost, going } from '../shared/data/crew.js';
import { hire } from './raid.js';

/** They go in with you. Nobody joins a raid that has begun. */
export function bring(raid, player, p, players) {
  const best = (p.stations.crew || 0) >= CREW.SEATS.length - 1;
  return going(p, players).map((q) => hire(raid, player, { name: q.name, face: q.face, level: player.actor.level, grade: best ? CREW.BETTER : 0 })).filter(Boolean);
}

/** Back from a raid. Those who sat it out are a raid nearer, if it was one worth the name. Those left out there have begun. */
export function comeBack(p, player, r) {
  const went = player.hires || [];
  for (const q of p.crew) {
    const him = went.find((h) => h.name === q.name);
    if (him && !him.home) q.out = away(p.stations);
    else if (q.out && !him && r.seconds >= CREW.COUNTS) q.out--;
  }
  return went;
}

/** Ridgeway sees to them today. */
export function hurry(p, m) {
  const q = p.crew[m.n]; if (!q || !q.out) return 'There is nothing wrong with them';
  const cost = hurryCost(q); if (p.money < cost) return 'You cannot afford that';
  p.money -= cost; q.out = 0; return null;
}
/** Take them along, or leave them at home. */
export function stay(p, m) {
  const q = p.crew[m.n]; if (!q) return 'Nobody sleeps there';
  if (m.on) q.stay = true; else delete q.stay; return null;
}
