/** Who sleeps in the Bunk Room, and what becomes of them. The rules are in shared/data/crew.js, their heads in ai/hires.js. */
import { CREW, rung } from '../shared/tuning.js';
import { away, hurryCost, going, crewFor, SCAV_VETERAN, scavGrade } from '../shared/data/crew.js';
import { hire } from './raid.js';

/** They go in with you. Nobody joins a raid that has begun. `names` is who was promised to a squad, out of everybody's Bunk Rooms. */
export function bring(raid, player, p, players, names = null) {
  const better = rung(CREW.BETTER, p.stations.crew);
  const scav=player.role==='scav', level=player.actor.level;
  const grade=better+(scav?scavGrade(level,p.scav.rep):0);
  const medic=scav&&p.scav.rep>=SCAV_VETERAN;
  return (names?crewFor(p,scav).filter(q=>names.includes(q.name)):going(p,players,scav)).map(q=>hire(raid,player,{name:q.name,face:q.face,level,grade,medic})).filter(Boolean);
}

/** Back from a raid. Those who sat it out are a raid nearer, if it was one worth the name. Those left out there have begun. */
export function comeBack(p, player, r) {
  const went = player.hires || [];
  for (const q of crewFor(p,player.role==='scav')) {
    const him = went.find((h) => h.name === q.name);
    if (him && !him.home) q.out = away(p.stations);
    else if (q.out && !him && r.seconds >= CREW.COUNTS) q.out--;
  }
  return went;
}

/** Ridgeway sees to them today. */
export function hurry(p, m) {
  const q = Number.isInteger(m.n)&&crewFor(p,m.role==='scav')[m.n]; if (!q || !q.out) return 'There is nothing wrong with them';
  const cost = hurryCost(q); if (p.money < cost) return 'You cannot afford that';
  p.money -= cost; q.out = 0; return null;
}
/** Take them along, or leave them at home. */
export function stay(p, m) {
  const q = Number.isInteger(m.n)&&crewFor(p,m.role==='scav')[m.n]; if (!q) return 'Nobody sleeps there';
  if (m.on) q.stay = true; else delete q.stay; return null;
}
