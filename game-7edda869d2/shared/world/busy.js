/**
 * Where people go. The named buildings of a map with the most to find in and around them, well inside it: not where anybody starts, not at a
 * way out, and not where the boss lives. Busiest first. For anything that ought to draw a crowd.
 */
import { MEET } from '../tuning.js';
import { isStar } from './draws.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), known = new WeakMap();
const from = (q, p) => Math.hypot(Math.max(q.x0 - p.x, 0, p.x - q.x1 - 1), Math.max(q.y0 - p.y, 0, p.y - q.y1 - 1));

export function busyPlaces(map) {
  map = map.baseMap || map; if (known.has(map)) return known.get(map);
  const bosses = [...(map.haunts || []), ...(map.land?.hides || []).map((p) => ({ x0: p.x, x1: p.x, y0: p.y, y1: p.y })), ...(map.haunts?.length ? [] : (map.posts || []).filter((p) => p.role === 'boss').map((p) => ({ x0: p.x, x1: p.x, y0: p.y, y1: p.y })))];
  const all = map.zones.filter((q) => q.name && !q.z && !/^out(er)?-/.test(q.id || '')).map((q) => {
    const at = { x: (q.x0 + q.x1 + 1) / 2, y: (q.y0 + q.y1 + 1) / 2, z: 0 };
    return { id: q.id, name: q.name, ...at, finds: map.containers.filter((c) => from(q, c) < MEET.ROUND).length,
      start: Math.min(...map.spawns.map((p) => gap(p, at))), exit: Math.min(...map.extracts.map((p) => gap(p, at))), boss: Math.min(999, ...bosses.map((b) => from(b, at))),
      middle: 1 - Math.hypot((at.x - map.w / 2) / map.w, (at.y - map.h / 2) / map.h) * 2 };
  });
  let list = []; const S = map.w * map.h < 12000 ? 0.5 : 1;
  // The small maps have nowhere that is far from everything. Come closer until there is a choice.
  for (let k = 1; k > 0.3 && list.length < MEET.PLACES; k -= 0.1) list = all.filter((q) => q.finds >= 3 && q.start > MEET.START * k * S && q.exit > MEET.EXIT * k * S && q.boss > MEET.BOSS * k * S);
  list.sort((a, b) => b.finds * (1 + b.middle) - a.finds * (1 + a.middle));
  // The place the map is known for is always one of them, boss or no boss.
  const star = all.filter((q) => isStar(map, q.id) && q.finds >= 3).sort((a, b) => b.finds - a.finds)[0]; if (star) list = [star, ...list.filter((q) => q !== star)];
  const out = []; for (const q of list) if (out.every((p) => gap(p, q) > MEET.APART * S)) out.push(q);
  known.set(map, out); return out;
}
