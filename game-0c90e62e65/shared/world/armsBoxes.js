/**
 * Gun safes and pistol cases (the user: "right now I don't think you ever find guns … like pistol cases where you can find a pistol or ammo, and gun safes where you
 * can find guns and attachments"). They stand where an ordinary corner box stood: the same box to every job and test, with `arms` on it. What is in one is server/armsLoot.js.
 * Always the same ones on a map, so they can be learned. Quiet places first: a reason to go there.
 */
import { FINDS } from '../tuning.js';
import { makeRng } from '../core/rng.js';
import { reservations } from './roomLoot.js';
import { reserveAt } from '../items/lineSupply.js';
import { isQuiet, isStar, SPECIALTIES } from './draws.js';
import { zoneAt } from './floors.js';

export const ARMS = { safe: { name: 'Gun Safe', gw: 6, gh: 5, time: 4.5 }, pistol: { name: 'Pistol Case', gw: 4, gh: 3, time: 2 } };
const POSTS = /watch|police|warden|barracks|bunk|guard|toll|hides|ranger|reserves|winch|weigh|rescue|garage|barn|motor|bunker|comms|workshop/;

export function armsBoxes(map) {
  const { fixed } = reservations(map), rng = makeRng(0x3a71 + map.w * 17 + map.h), chosen = [];
  const free = rng.shuffle(map.containers.filter((c) => !c.host && c.kind !== 'safe' && !c.locked && !c.rations && !fixed.has(c) && !reserveAt(map.id, c)))
    .map((c) => ({ c, zone: zoneAt(map, c.x, c.y, c.z)?.id || '' }));
  const ordinary = (kind) => map.containers.filter((q) => q.kind === kind && !q.arms).length;
  const pick = (what, n, likes, apart) => {
    for (; n > 0; n--) {
      let best = null, score = -Infinity;
      for (const { c, zone } of free) {
        if (c.arms || ordinary(c.kind) < 2) continue; // the last of its kind on the map stays what it is
        // A room with stock of its own keeps an ordinary box for it.
        if (SPECIALTIES[map.id]?.[zone] && free.filter((q) => q.zone === zone && !q.c.arms).length < 2) continue;
        const near = Math.min(60, ...chosen.map((q) => Math.hypot(q.x - c.x, q.y - c.y) + (q.z === c.z ? 0 : 8)));
        if (near < apart) continue;
        const v = near * 0.05 + (likes.includes(c.kind) ? 2 : 0) + (isQuiet(map, zone) ? 2.5 : isStar(map, zone) ? 1 : 0) + (POSTS.test(zone) ? 1.5 : 0);
        if (v > score) { score = v; best = c; }
      }
      if (!best) return;
      Object.assign(best, ARMS[what], { arms: what }); chosen.push(best);
    }
  };
  pick('safe', FINDS.ON[map.id]?.GUN_SAFES ?? FINDS.GUN_SAFES[map.danger - 1], ['locker', 'crate'], 24);
  pick('pistol', FINDS.ON[map.id]?.PISTOL_CASES ?? FINDS.PISTOL_CASES[map.danger - 1], ['ammobox'], 14);
}
