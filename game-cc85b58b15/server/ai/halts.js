/**
 * What a team of contractors does when it stops, which is work: some go through what is there and the rest watch.
 *
 * Never more than half of them have their hands full. The others take a knee, spread out round the place with something at
 * their back, and each has a side of his own to look at. When the last one is done, they move. Loud, slow and worth it: that
 * is when to hit them. The numbers are SWEEP in shared/tuning.js. Who carries what is decided in raid.js like for anybody.
 */
import { lootSpot } from './reach.js';
import { short } from './supplies.js';
import { SWEEP } from '../../shared/tuning.js';
import { navFor, randomPoint, clearWalk } from './nav.js';
import { lootFor, openWay } from './tactics.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), up = (b) => b.actor.alive && !b.actor.health.down && !b.gone;
const busy = (b) => b.state === 'loot' && b.looting !== null;

/** The leader has got somewhere. Is it worth stopping for? Then they do, for as long as it takes and SWEEP.MOST at most. */
export function stopHere(raid, team, t, sent = false) {
  if (!sent && (team.role === 'sniper' || t < (team.sweepAt || 0)) || team.members.filter(up).length < 2) return false;
  const a = team.leader.actor; let near = 0;
  for (const c of raid.containers.values()) if (!c.soft && !c.dispatch && !c.locked && c.z === a.z && gap(c, a) < SWEEP.REACH && !team.leader.passed.has(c.id)) near++;
  if (!near) return false;
  team.sweep = { began: t, until: t + SWEEP.MOST, x: a.x, y: a.y, z: a.z, left: Math.min(near, raid.rng.int(...SWEEP.BOXES)), n: (team.sweep?.n || 0) + 1 };
  team.sweepAt = t + SWEEP.MOST + raid.rng.range(...SWEEP.EVERY);
  return true;
}

/** Nothing to open, but this is where they were sent. They see to it with somebody looking each way. */
export function holdHere(raid, team, t, seconds) {
  const a = team.leader.actor; team.sweep = { began: t, until: t + seconds, hold: t + seconds, x: a.x, y: a.y, z: a.z, left: 0, n: (team.sweep?.n || 0) + 1 };
}

/** Still at it? Over when there is nothing left to open, nobody is opening it, and nobody is on the way to. */
export function sweeping(team, t) {
  const s = team.sweep; if (!s || s.over) return false;
  if (t > s.until || t > (s.hold || s.began + 4) && !s.left && !team.members.some((b) => up(b) && busy(b))) s.over = true;
  return !s.over;
}

/** One of them, with nothing on: something to open, or somewhere to watch from. True once that is seen to. */
export function atHalt(raid, b, t, go, arrivals) {
  const team = b.section, s = team.sweep, a = b.actor, crew = team.members.filter(up);
  if (s.left > 0 && !b.full && a.z === s.z && crew.filter(busy).length < Math.max(1, Math.floor(crew.length / 2)) && b !== s.last) {
    const c = lootFor(raid, b, SWEEP.REACH + 14, short(b)), p = c && c.z === s.z && gap(c, s) < SWEEP.REACH + 4 && !arrivals(raid, b, c) && lootSpot(raid,b,c.id);
    if (p && go(raid, b, p, 'loot')) { Object.assign(b, { looting: c.id, rummage: c.time, handsIn: false }); s.left--; s.last = crew.length > 2 ? b : null; return true; }
    if (!c) s.left = 0;
    else if (!p) b.passed.add(c.id);
  }
  const i = crew.indexOf(b);
  if (b.post?.n !== s.n) {
    b.post = { n: s.n, way: team.leader.actor.aim + (i + 0.5) * 2 * Math.PI / crew.length };
    // A late arrival can watch from here. Avoid crossing the room to post up
    // only to double back as the leader steps off.
    const settled = s.until - t < 3 && gap(a,s) <= SWEEP.RING + 1 &&
      !crew.some(m => m !== b && m.actor.z === a.z && gap(m.actor,a) < 1.5);
    const at = !settled && overwatch(raid, b, s, b.post.way, crew);
    if (at && gap(at, a) > 1 && go(raid, b, at, 'walk')) return true;
  }
  b.crouch = true; b.until = t + 0.7;
  if (t >= b.glanceAt) { b.look = openWay(raid, a, b.post.way); b.glanceAt = t + raid.rng.range(2, 4.5); }
  return true;
}

/** Near the others but not on top of them, on their own side of the place, and with a wall or a crate to be next to. */
function overwatch(raid, b, s, way, crew) {
  const nav = navFor(raid.map); let best = null, score = Infinity;
  for (let k = 0; k < 14; k++) {
    const p = randomPoint(nav, raid.rng, { near: { x: s.x + Math.cos(way) * SWEEP.RING, y: s.y + Math.sin(way) * SWEEP.RING, z: s.z }, range: 3.5 });
    if (!p || p.z !== s.z || !clearWalk(nav, b.actor, p) || crew.some((m) => m !== b && gap(m.goal || m.actor, p) < 2.5)) continue;
    const q = gap(p, b.actor) * 0.4 - (nav.tight[Math.floor(p.y) * nav.w + Math.floor(p.x) + p.z * nav.w * nav.h] ? 5 : 0); if (q < score) { score = q; best = p; }
  }
  return best;
}

/** Where the leader has walked, a step at a time, so that behind them is behind them and not beside them in a wall. */
export function leaveTrail(team) {
  const l = team.leader.actor, trail = team.trail ||= []; if (!trail.length || gap(trail.at(-1), l) > 1.2 || trail.at(-1).z !== l.z) trail.push({ x: l.x, y: l.y, z: l.z }); if (trail.length > 24) trail.shift();
}
/** `back` metres behind the leader on that. */
export function behind(team, back) { return team.trail?.at(-1 - Math.round(back / 1.2)) || null; }
