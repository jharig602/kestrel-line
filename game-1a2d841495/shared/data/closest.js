/**
 * What somebody is closest to finishing, for the page after a raid: at most three things out of their jobs, the missions of the day and
 * the week, the next upgrade of something in the Bivouac and the next level. And the map where most of it can be done.
 *
 * Nothing in here is a rule. It reads the profile and says what is already true of it, so nobody has to go through four pages to
 * find out what one more raid would be good for. What only has to be handed in is left out: that needs no raid.
 */
import { everyItem } from '../items/inventory.js';
import { questsFor } from './quests.js';
import { PROJECTS, nextOf, stillNeeds } from './projects.js';
import { whose } from './sides.js';
import { levelOf, levelXp } from './traders.js';
import { routeAccess } from './routes.js';
import { FINDS } from './fieldwork.js';
import { mapDef, mapIds } from '../world/maps/index.js';

const LIST = 3;
/** Nearly done and little left both count: one body short of two beats nineteen of forty. */
const near = (frac, left) => 0.6 * Math.min(1, frac) + 0.4 / (1 + left);
/** What one kill, one box or a good raid's worth is, so that money and rounds can be put side by side. */
const steps = (left, need) => (need > 100 ? 4 * left / need : left);

/** How many of each raid find somebody has at home and on them. */
function owned(p) {
  const n = new Map(), seen = new Set();
  for (const it of everyItem({ inv: p.inv, stash: p.stash })) if (it.fir && !seen.has(it.uid)) { seen.add(it.uid); n.set(it.id, (n.get(it.id) || 0) + (it.n || 1)); }
  return n;
}

function jobs(p, side, have) {
  return questsFor(side).flatMap((q) => {
    const st = whose(p, side).quests[q.id]; if (st?.s !== 'active') return [];
    const spare = new Map(have), left = []; let frac = 0;
    q.goals.forEach((g, i) => {
      const need = g.n || 1; let done = Math.min(need, st.g[i] || 0);
      if (g.do === 'give') { const own = Math.min(need - done, spare.get(g.item) || 0); spare.set(g.item, (spare.get(g.item) || 0) - own); done += own; }
      frac += done / need / q.goals.length;
      if (done < need) left.push({ i, have: done, need, map: g.map || (g.do === 'give' && FINDS.find((f) => f.id === g.item)?.map) || null });
    });
    if (!left.length || left.length > 4) return [];
    const maps = new Set(left.map((g) => g.map).filter(Boolean));
    // With steps in several places, it is not one raid away wherever they go.
    return [{ kind: 'job', id: q.id, name: q.name, i: left[0].i, have: left[0].have, need: left[0].need, more: left.length - 1, frac, maps: [...maps],
      score: near(frac, left.reduce((n, g) => n + steps(g.need - g.have, g.need), 0) + Math.max(0, maps.size - 1)) }];
  });
}

const missions = (board) => board.filter((m) => m.done < m.target).map((m) => ({ kind: 'mission', id: m.id, name: m.name, text: m.text, have: m.done, need: m.target, until: m.until, frac: m.done / m.target, maps: [],
  score: near(m.done / m.target, steps(m.target - m.done, m.target)) - (m.group.startsWith('Squad') ? 0.5 : 0) }));

function builds(p, have) {
  return PROJECTS.flatMap((s) => {
    const cost = nextOf(p, s); if (!cost) return [];
    const all = Object.values(cost[1]).reduce((n, k) => n + k, 0), short = Object.entries(stillNeeds(p, s)).map(([id, n]) => [id, n - (have.get(id) || 0)]).filter(([, n]) => n > 0);
    const n = short.reduce((k, q) => k + q[1], 0); if (!n || !all) return [];
    const money = Math.max(0, cost[0] - p.money);
    return [{ kind: 'build', id: s.id, name: s.name, level: (p.stations?.[s.id] || 0) + 1, items: short.slice(0, 2), more: Math.max(0, short.length - 2), have: all - n, need: all, frac: 1 - n / all, maps: [],
      score: near(1 - n / all, n + (money ? 1 + 2 * money / cost[0] : 0)) }];
  });
}

function rank(p, side) {
  const xp = whose(p, side).xp, n = levelOf(xp), from = levelXp(n), to = levelXp(n + 1), frac = (xp - from) / (to - from);
  return { kind: 'level', id: side, level: n + 1, have: xp - from, need: to - from, frac, maps: [], score: near(frac, 5 * (1 - frac)) };
}

/** `{ rows, map }`. `board` is what server/contracts.js has up today, `last` where they have just been. */
export function closest(p, side, board = [], last = null) {
  const have = owned(p), all = [...jobs(p, side, have), ...missions(board), ...builds(p, have), rank(p, side)].sort((a, b) => b.score - a.score);
  // No more than two of a kind, so that it is never three upgrades in a row.
  const rows = []; for (const r of all) if (rows.length < LIST && rows.filter((q) => q.kind === r.kind).length < 2) rows.push(r);
  const open = mapIds().filter((id) => routeAccess(p, mapDef(id))[side].open), good = new Map();
  for (const [k, r] of all.entries()) if (r.kind === 'job') for (const id of r.maps) if (open.includes(id)) good.set(id, (good.get(id) || 0) + r.score * (rows.includes(r) ? 3 : k < 12 ? 1 : 0.3));
  const map = [...good].sort((a, b) => b[1] - a[1])[0]?.[0] || (open.includes(last) ? last : open.at(-1)) || null;
  return { map, rows: rows.map(({ score, maps, ...r }) => ({ ...r, here: !maps.length || maps.includes(map) })) };
}
