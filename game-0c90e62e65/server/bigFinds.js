/** Where the big finds lie (shared/items/bigFinds.js): on the floor of a room, where you see them from the door. Dice of their own, so nothing else in a raid moves because of them. */
import { makeRng } from '../shared/core/rng.js';
import { BIG_FINDS } from '../shared/items/bigFinds.js';
import { makeItem } from '../shared/items/registry.js';
import { FINDS } from '../shared/tuning.js';
import { indoors } from '../shared/world/floors.js';
import { isQuiet, isStar } from '../shared/world/draws.js';

/** [{ item, x, y, z }] for one raid. `spot(zone, rng)` finds a place to stand in it. */
export function bigFinds(map, seed, spot) {
  const rng = makeRng(seed ^ 0x6d2b91), out = [], here = (story) => BIG_FINDS.filter((b) => !!b[8] === story && b[7].split(' ').includes(map.id)), tier = map.danger - 1;
  const rooms = map.zones, used = new Set();
  const place = (list) => {
    if (!list.length) return;
    const [id] = rng.pick(list);
    for (let tries = 0; tries < 12; tries++) {
      const zone = rng.weighted(rooms.map((z) => [z, isQuiet(map, z.id) ? FINDS.QUIET : isStar(map, z.id) ? FINDS.STAR : 1])), p = !used.has(zone.id) && spot(zone, rng);
      if (!p || !indoors(map.floors[p.z], p.x, p.y, map.w)) continue;   // a thing like this does not lie about in the snow
      used.add(zone.id); out.push({ item: makeItem(id, { fir: true }), x: p.x, y: p.y, z: p.z }); return;
    }
  };
  for (let n = FINDS.ON[map.id]?.HEAVY ?? FINDS.HEAVY[tier]; n > 0; n--) if (rng.chance(n)) place(here(false));
  if (rng.chance(FINDS.STORY[tier])) place(here(true));
  return out;
}
