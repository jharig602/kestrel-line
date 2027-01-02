/**
 * Where a boss is, and where their people stand (asked for by the user: at least two places each, the whole building, and the guards in a slightly
 * larger shape round the boss).
 *
 * A HAUNT is a building from the map file (`haunts` in the plans). Which one is rolled once a raid. The boss goes about all of it, upstairs too, and
 * the guards keep a ring round wherever that is, up to RAID.HAUNT.OUT metres past its walls. In Blackpine a haunt is a hiding place in the woods and
 * works as it did, except that the guards now go along.
 */
import { RAID } from '../../shared/tuning.js';
import { indexOf, pointOf, clearWalk } from '../../shared/world/nav.js';
import { navFor } from './nav.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const inside = (q, p, slack = 0) => q.floors.includes(p.z || 0) && p.x >= q.x0 - slack && p.x < q.x1 + 1 + slack && p.y >= q.y0 - slack && p.y < q.y1 + 1 + slack;

/** How far past the walls the guards may be. */
export const reach = (area) => (area.street ? RAID.HAUNT.OUT : 0);
/** One of its floors: mostly the one they like. The Registrar has always been upstairs, and stairs are half of what makes that a fight. */
const floorOf = (map, area, rng) => { const z = map.posts[0]?.z || 0; return area.floors.includes(z) && rng.chance(RAID.HAUNT.FLOOR) ? z : rng.pick(area.floors); };
const byExit = (map, p) => map.extracts.some((e) => (e.z || 0) === p.z && gap(e, p) < RAID.HAUNT.EXIT);
/** Somewhere to stand in there. `same` keeps to a floor. */
export function roomIn(map, area, rng, same = null) {
  const nav = navFor(map), z = same ?? floorOf(map, area, rng);
  for (let k = 0; k < 60; k++) {
    const i = indexOf(nav, rng.range(area.x0 + 1, area.x1), rng.range(area.y0 + 1, area.y1), z);
    if (nav.main[i] && !nav.stair[i] && !nav.tight[i] && !byExit(map, pointOf(nav, i))) return pointOf(nav, i);
  }
  return null;
}
/** For the bosses themselves, who do not stand about in the street. */
const indoors = (area) => ({ ...area, street: false });
/** `n` places round `at`, as evenly as the walls allow and further off when there is no room. The ground floor may be the street outside. */
export function ring(map, area, at, n, rng, taken = []) {
  const nav = navFor(map), out = [], [near, far] = RAID.HAUNT.RING, turn = rng.range(0, 6.2832);
  for (let j = 0; j < n; j++) {
    let best = null, score = Infinity;
    for (let k = 0; k < 70; k++) {
      const a = turn + (j + rng.range(-0.35, 0.35) * (1 + k / 12)) * 6.2832 / n, d = rng.range(near, far + k * 0.12), x = at.x + Math.cos(a) * d, y = at.y + Math.sin(a) * d;
      if (x < 1 || y < 1 || x >= nav.w - 1 || y >= nav.h - 1) continue;
      const i = indexOf(nav, x, y, at.z); if (!nav.main[i] || nav.stair[i]) continue;
      const p = pointOf(nav, i); if (!inside(area, p, reach(area)) || byExit(map, p) || [...out, ...taken].some((q) => q.z === p.z && gap(q, p) < 2.5)) continue;
      const s = k * 0.3 + (clearWalk(nav, at, p) ? 0 : 5); if (s < score) { score = s; best = p; }
    }
    if (best) out.push(best);
  }
  return out;
}

/** The posts for this raid: each boss somewhere in one of the buildings, and `guards` people round them. */
export function crewPosts(map, bosses, guards, rng) {
  const area = rng.pick(map.haunts), posts = [], main = []; let at = null;
  for (const b of bosses) { at = at && ring(map, indoors(area), at, 1, rng, main)[0] || roomIn(map, area, rng) || b; main.push(at); posts.push({ ...b, x: at.x, y: at.y, z: at.z, area }); }
  for (const p of ring(map, area, main[0], guards, rng, posts)) posts.push({ role: 'guard', ...p, area });
  // A tight corner upstairs may not have room for all of them. The rest are elsewhere in the building.
  for (let k = 0; k < 40 && posts.length < bosses.length + guards; k++) { const p = roomIn(map, area, rng, main[0].z); if (p && posts.every((q) => q.z !== p.z || gap(q, p) > 1.8)) posts.push({ role: 'guard', ...p, area }); }
  return posts;
}

/** Whoever the others keep to: the first boss of theirs still standing. Two who work together stay together. */
export const chiefOf = (raid, bot) => raid.bots.find((b) => b.kind === 'boss' && b.squad === bot.squad && b.actor.alive);
/** The boss moves on to another part of the building, and everybody who is not busy goes along. */
export function moveOn(raid, bot, t) {
  if (bot.home.id==='floorwalker') {
    // Finish each leg before changing floors again. The guard ring is rebuilt
    // at the new destination, so the whole detail takes the stairs.
    if (bot.actor.z!==bot.home.z || gap(bot.actor,bot.home)>6) return;
    const tour=['store','fashion','cinema','foodcourt','security','goods','cellar','iceplant','shelter','furniture','garden'];
    const id=tour[(tour.indexOf(bot.home.area.id)+1)%tour.length];
    const room=raid.map.zones.find(q=>q.id===id), area={...room,street:false,floors:[room.z]};
    const at=roomIn(raid.map,area,raid.rng,room.z);
    bot.roundAt=t+raid.rng.range(...RAID.HAUNT.ROUND);
    if(at){bot.home={...bot.home,...at,area};gather(raid,bot)}
    return;
  }
  const area = bot.home.area, away = raid.rng.chance(RAID.HAUNT.STAIRS) ? null : bot.actor.z, at = roomIn(raid.map, area, raid.rng, area.floors.includes(away) ? away : null);
  bot.roundAt = t + raid.rng.range(...RAID.HAUNT.ROUND); if (!at) return;
  bot.home = { ...bot.home, x: at.x, y: at.y, z: at.z }; gather(raid, bot);
}
/** Everybody of theirs who is left, round where the boss is now. */
export function gather(raid, boss) {
  const h = boss.home, men = raid.bots.filter((b) => b !== boss && (b.kind === 'guard' || b.kind === 'boss') && b.home && b.squad === boss.squad && b.actor.alive);
  men.sort((a, b) => (b.kind === 'boss') - (a.kind === 'boss')); const second = men[0]?.kind === 'boss' && !h.forest ? ring(raid.map, indoors(h.area), h, 1, raid.rng) : [];
  const spots = h.forest ? around(raid, h, men.length) : [...second, ...ring(raid.map, h.area, h, men.length - second.length, raid.rng, second)];
  men.forEach((b, i) => { if (spots[i]) b.home = { ...b.home, area:h.area, x: spots[i].x, y: spots[i].y, z: spots[i].z }; });
}
/** The same in the open, where there are no walls to keep to. */
function around(raid, at, n) {
  const nav = navFor(raid.map), out = [], [near, far] = RAID.HAUNT.RING;
  for (let k = 0; k < 200 && out.length < n; k++) {
    const a = (out.length + raid.rng.range(-0.4, 0.4)) * 6.2832 / n, d = raid.rng.range(near, far + k * 0.05), i = indexOf(nav, at.x + Math.cos(a) * d, at.y + Math.sin(a) * d, 0);
    if (nav.main[i]) { const p = pointOf(nav, i); if (out.every((q) => gap(q, p) > 2.5)) out.push(p); }
  }
  return out;
}
