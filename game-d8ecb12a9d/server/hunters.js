/**
 * Hunted: a live event (asked for by the user). Somebody has paid for your head, and one or two people as good as a boss's guards come for you
 * and keep coming. They do not know where you are: word reaches them every BOUNTY.WORD seconds, and it is a few metres out. In between they
 * hunt like anybody, so moving on, or keeping quiet, buys you time. The map shows you where they were when the word came.
 *
 * It ends when they are dead, when the time is up, or when nobody they came for is left. Whoever they were after gets the experience.
 */
import { BOUNTY } from '../shared/tuning.js';
import { TEAM } from '../shared/sim/actor.js';
import { inSector } from '../shared/world/sector.js';
import { sectorNav, randomPoint } from '../shared/world/nav.js';
import { spawnBot } from './raid.js';
import { sees } from './ai/tactics.js';
import { putOnTheTrail } from './ai/brain.js';
import { tookPart } from './errands.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), there = (p) => !p.over && !p.awayAt && p.actor.alive;
/** The side they are after: `side` is a squad, or one player alone. Nobody who has only just started playing. */
export function quarryOf(raid, rng) {
  const sides = [...Map.groupBy([...raid.players.values()].filter(there), (p) => p.side).entries()].filter(([, l]) => Math.max(...l.map((p) => p.actor.level || 1)) >= BOUNTY.LEVEL);
  return sides.length ? rng.pick(sides)[0] : null;
}
const after = (raid, e) => [...raid.players.values()].filter((p) => p.side === e.side && there(p));

export function beginHunt(raid, e, rng) {
  e.side ??= quarryOf(raid, rng); const prey = e.side == null ? [] : after(raid, e); if (!prey.length) return false;
  const all = [...raid.players.values()].filter(there).map((p) => p.actor), nav = sectorNav(raid.map, prey[0].actor.sector), n = prey.length > 1 || rng.chance(BOUNTY.PAIR) ? 2 : 1;
  let at = null;
  for (let k = 0; k < 400 && !at; k++) { const q = randomPoint(nav, rng), d = q && !q.z && gap(q, prey[0].actor); if (d && inSector(prey[0].actor.sector, q, 4) && d > BOUNTY.FROM[0] && d < BOUNTY.FROM[1] + k * 0.3 && all.every((a) => gap(a, q) > BOUNTY.FROM[0] && !sees(raid, a, q))) at = q; }
  if (!at) return false;
  const squad = raid.nextSquad++, lead = spawnBot(raid, 'guard', at, squad, { grade: BOUNTY.GRADE }), pack = [lead];
  if (n > 1) pack.push(spawnBot(raid, 'guard', randomPoint(nav, rng, { near: at, range: 3 }) || at, squad, { grade: BOUNTY.GRADE, leader: lead }));
  // They work for whoever paid, and not for the locals: they will come for a Roughneck as well.
  for (const b of pack) { b.actor.team = TEAM.CONTRACTOR; b.quarry = e.side; }
  e.hunters = pack; e.wordAt = 0; e.was = null;
  e.text = `${n > 1 ? 'Two hunters are' : 'A hunter is'} after you · They get word of where you are every ${BOUNTY.WORD} s · Stop them, or last until they give up`;
  e.others = 'Hunters are after somebody else out here'; e.label = `${n} after you`;
  return true;
}

/** Once a tick. 'over' ends it, true tells everybody, false is nothing new. */
export function stepHunt(raid, e, t) {
  const left = e.hunters.filter((b) => b.actor.alive), prey = after(raid, e);
  if (!left.length || !prey.length || t >= e.until - 1) {
    const won = !left.length;
    for (const p of prey) { tookPart(raid, p, 'hunted'); p.stats.xp += won ? BOUNTY.XP : BOUNTY.XP_OUTLASTED; }
    for (const b of left) b.quarry = null;
    e.done = won ? `The hunters are dead · +${BOUNTY.XP} XP` : prey.length ? `The hunters have given up · +${BOUNTY.XP_OUTLASTED} XP` : null;
    return 'over';
  }
  if (t < e.wordAt) return false;
  e.wordAt = t + BOUNTY.WORD;
  const lead = left.find((b) => !b.leader?.actor.alive) || left[0], near = prey.reduce((a, b) => (gap(lead.actor, a.actor) <= gap(lead.actor, b.actor) ? a : b)).actor;
  putOnTheTrail(raid, lead, randomPoint(sectorNav(raid.map, near.sector), raid.rng, { near, range: BOUNTY.OUT }) || near);
  const { x, y, z } = lead.actor; e.point = { x, y, z }; e.area = { x, y, z, r: BOUNTY.AREA, name: 'Hunters' }; e.label = `${left.length} after you`;
  return true;
}
