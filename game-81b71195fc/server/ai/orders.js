/**
 * What they came for. A contractor has the same jobs on the books that you had at that level, and goes where those send
 * them: shared/data/quests.js. Locals have their own. One job a team, a stop at a time, nearest first, and no two teams on
 * the same one. Nothing here knows where a player is, or what a player is doing. The numbers are ORDERS in shared/tuning.js.
 */
import { ORDERS } from '../../shared/tuning.js';
import { questsFor } from '../../shared/data/quests.js';
import { FINDS } from '../../shared/data/fieldwork.js';
import { floorsApart, mapDef } from '../../shared/world/maps/index.js';
import { sizeOf } from '../../shared/items/inventory.js';
import { navFor, randomPoint } from './nav.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), WORK = new Set(['visit', 'search', 'cut', 'restore', 'plant', 'hold', 'use', 'signal', 'ambush']);
/** Where something to be fetched is, for whoever has a job to fetch it. */
const placed = (g) => { const f = g.do === 'give' && FINDS.find((q) => q.id === g.item); return f ? { ...g, do: 'search', map: f.map, zone: f.zone } : g; };

/** A job for whoever leads this lot, or null. `side` as in questsFor. */
export function takeJob(raid, bot, side) {
  const level = side === 'contractor' ? bot.actor.level : mapDef(raid.mapId).level + bot.actor.face % 10; // locals wear no tag
  if (!raid.rng.chance(ORDERS[side === 'scav' ? 'LOCAL' : 'TEAM'])) return null;
  const { map, rng } = raid, taken = raid.jobsOut ||= new Set(), offers = [];
  for (const q of questsFor(side)) {
    if (q.level > level || taken.has(q.id)) continue;
    const goals = q.goals.map(placed).filter((g) => WORK.has(g.do) && g.zone && g.map === raid.mapId && map.zones.some((z) => z.id === g.zone));
    if (goals.length) offers.push([Math.exp((q.level - level) / ORDERS.FADE), q, goals]);
  }
  let left = rng.next() * offers.reduce((n, [w]) => n + w, 0);
  const pick = offers.find(([w]) => (left -= w) <= 0) || offers.at(-1);
  if (!pick) return null;
  const stops = [], nav = navFor(map); let from = bot.actor;
  for (const g of pick[2]) { const at = randomPoint(nav, rng, { zone: map.zones.find((z) => z.id === g.zone) }); if (at) stops.push({ ...at, does: g.do, tries: 0 }); }
  if (!stops.length) return null;
  taken.add(pick[1].id);
  const way = (a, b) => gap(a, b) + floorsApart(map, a.z, b.z) * 12, inOrder = [];
  while (stops.length) { stops.sort((a, b) => way(from, a) - way(from, b)); inOrder.push(from = stops.shift()); }
  return { quest: pick[1].id, stops: inOrder, n: 0, done: false, later: 0 };
}

/** Where the job wants them next, or null: nothing left of it, or not just now. */
export function nextStop(job, t) { return job && !job.done && !job.abandoned && t >= job.later ? job.stops[job.n] : null; }
/** That one is finished. There may be another on the books for here, as there is for you. Null if they have done enough. */
export function another(raid, bot, job, side) {
  if (!job || !(job.done || job.abandoned) || job.asked) return job;
  job.asked = true; return takeJob(raid, bot, side) || job;
}
// An unreachable stop ends this assignment without the successful-job exit bonus.
export function setOff(job) {
  if (++job.stops[job.n].tries <= ORDERS.TRIES) return true;
  job.abandoned = true;
  return false;
}

// Bot-only fieldwork. A search or a plant takes uninterrupted time on site.
// It never opens a player's personal compartment or alters their quest progress.
export function startWork(raid, b, job, t) {
  const stop = job.stops[job.n];
  const watch = ['visit','hold','ambush'].includes(stop.does);
  const seconds = watch ? raid.rng.range(...ORDERS.HOLD) : stop.does === 'search' ? 4 : 6;
  b.work = { job, stop, start:t, end:t+seconds, watch };
  b.path = null; b.state = 'listen'; b.until = t+seconds;
  b.look = Math.atan2(stop.y-b.actor.y,stop.x-b.actor.x);
  b.crouch = !watch;
  if (!watch) raid.rustle(b);
  return seconds;
}

export function checkWork(b,t) {
  const { job, stop, start, end } = b.work, a = b.actor;
  const active = b.state === 'listen' && !b.path && !b.target && !a.health.down && b.hurtAt < start &&
    a.z === stop.z && gap(a,stop) <= 2.5 && (!b.section || b.section.leader === b);
  if (active && t < end) return;
  b.work = null;
  if (job.stops[job.n] !== stop || job.abandoned) return;
  if (!active) { job.later = t + 12; return; }
  job.done = ++job.n === job.stops.length;
}

/** As good as full: nothing more of any size would go in. */
export function laden(bot) {
  if (bot.full) return true;
  const g = bot.actor.inv?.bag; if (!g?.w || !g.h) return false;
  let used = 0; for (const e of g.items) { const [w, h] = sizeOf(e.item, e.r); used += w * h; }
  return used >= g.w * g.h * ORDERS.LADEN;
}

/** Home with it, or greedy? Thought about once for each of them that fills up, and a team goes when half of it has. */
export function calledIt(raid, bot, team) {
  if (!team.length || team.filter(laden).length * 2 < team.length) return false;
  return bot.callsIt ??= raid.rng.chance(ORDERS.HOME[bot.kind === 'scav' ? 'scav' : 'contractor']);
}
