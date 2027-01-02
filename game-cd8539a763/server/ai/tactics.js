/**
 * Where to stand. Questions about ground, asked by brain.js and answered from the map.
 *
 * Nothing here knows anything a bot could not: a `threat` is a place somebody was last seen or
 * heard, never where they are now. Every answer keeps clear of spots another bot is already
 * heading for, because two people in one doorway is how a squad stops looking like one.
 */

import { floorsApart } from '../../shared/world/maps/index.js';
import { crossFloorSight } from '../../shared/sim/portal.js';
import { makeRng } from '../../shared/core/rng.js';
import { angleDelta } from '../../shared/core/mathx.js';
import { castRay, circleFits } from '../../shared/sim/grid.js';
import { isOpaque } from '../../shared/sim/materials.js';
import { wallsOf } from '../../shared/world/floors.js';
import { navFor, randomPoint, clearWalk, findPath } from './nav.js';
import { BODY, BOT, FURNITURE, SIM } from '../../shared/tuning.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const sees = (raid, a, b) => crossFloorSight(raid.map.floors, a, b);

/** Is another bot standing there, or on its way there? */
function taken(raid, bot, p, room = 1.6) {
  for (const o of raid.bots) {
    if (o === bot || !o.actor.alive) continue;
    if (o.actor.z === p.z && gap(o.actor, p) < room) return true;
    if (o.path && o.goal && o.goal.z === p.z && gap(o.goal, p) < room) return true;
  }
  return false;
}

/**
 * Split up. What a place costs for having one of their own by it, or on the same line from you: a team in one doorway is
 * one target, a team in three places is a problem. Nothing for somebody on their own.
 */
function crowd(raid, bot, p, threat) {
  if (!bot.squad || bot.kind === 'scav') return 0;
  let n = 0; const way = Math.atan2(p.y - threat.y, p.x - threat.x);
  for (const m of raid.bots) {
    if (m === bot || m.squad !== bot.squad || !m.actor.alive || m.actor.health.down) continue;
    const at = m.path && m.goal || m.actor; if ((at.z ?? 0) !== p.z) continue;
    n += Math.max(0, BOT.STAND.APART - gap(at, p)) * 0.6;
    if (gap(at, threat) < 40) n += Math.max(0, 1 - Math.abs(angleDelta(way, Math.atan2(at.y - threat.y, at.x - threat.x))) / 0.6) * 2.5;
  }
  return n;
}

/** A way worth looking: down the room or out of the door, not at the wallpaper. `toward` leans it to one side. */
export function openWay(raid, a, toward = null) {
  const grid = wallsOf(raid.map, a.z), first = raid.rng.range(0, Math.PI / 5);
  let best = a.aim, score = -1;
  for (let k = 0; k < 10; k++) {
    const way = first + k * Math.PI / 5, far = castRay(grid, a.x, a.y, Math.cos(way), Math.sin(way), 14, isOpaque).dist;
    const s = far * raid.rng.range(0.55, 1) * (toward === null ? 1 : 1.15 + Math.cos(way - toward));
    if (s > score) { score = s; best = way; }
  }
  return angleDelta(0, best);
}

/**
 * Somewhere close the threat cannot see, and if there is one, the step beside it from which you
 * can see them: { x, y, z, peek }. Cover you can shoot from beats cover you can only hide in. `not` is a corner
 * they have been seen at too often already.
 */
export function coverFrom(raid, bot, threat, range = 9, { not = null, keep = null, sly = false, safe = false } = {}) {
  const nav = navFor(raid.map), found = [], a = bot.actor, here = gap(a, threat);
  for (let k = 0; k < 24; k++) {
    const p = randomPoint(nav, raid.rng, { near: a, range });
    if (!p || not && gap(p, not) < 3.5 || sees(raid, p, threat) || keep && (gap(p, threat) < keep[0] || gap(p, threat) > keep[1]) || taken(raid, bot, p)) continue;
    // Near beats far, a straight run beats one round a corner, and running at them beats nothing.
    found.push([gap(p, a) + (gap(p, threat) < 5 ? 6 : 0) + Math.max(0, here - gap(p, threat)) * 0.4 + (clearWalk(nav, a, p) ? 0 : 3) + crowd(raid, bot, p, threat), p]);
  }
  found.sort((a, b) => a[0] - b[0]);
  // Somebody who knows what they are doing looks at the ground in between, not only at the wall behind it.
  if (safe) {
    const seen = (path) => path.filter((q) => q.z === threat.z && sees(raid, q, threat)).length, by = [];
    for (const [, p] of found.slice(0, 9)) {
      const path = findPath(nav, a, p); if (!path || path.length > 40) continue;
      const open = seen(path); if (sly && open > 2) continue;
      const step = peekFrom(raid, nav, p, threat); by.push([open + path.length * 0.12 + (step ? 0 : 2.5) + crowd(raid, bot, p, threat) * 0.6, p, path, step]);
    }
    by.sort((x, y) => x[0] - y[0]);
    for (const [, p, path, step] of by.slice(0, 3)) {
      const lean = step && bot.kind !== 'scav' && leanFrom(raid, nav, p, step, threat);
      if (lean) return { x: lean.x, y: lean.y, z: lean.z, peek: lean, path: [...path, lean] };
      if (step || !sly) return { ...p, peek: step, path };
    }
    return null;
  }
  for (const [, p] of found.slice(0, 4)) {
    const step = peekFrom(raid, nav, p, threat), peek = step && bot.skill && bot.kind !== 'scav' && raid.rng.chance(BOT.LEANS * bot.skill.craft) && leanFrom(raid, nav, p, step, threat) || step;
    // Leaning, there is nothing to step back to: straightening up is enough.
    if (peek) return peek.lean ? { x: peek.x, y: peek.y, z: peek.z, peek } : { ...p, peek };
  }
  return found.length ? { ...found[0][1], peek: null } : null;
}

/**
 * Hard up against the edge of a wall there is a place where nothing shows until they lean, and then only a head and a
 * shoulder. By the rule in stepLean(): wall in front of one shoulder, none in front of the other. `out` is a step into the open.
 */
function leanFrom(raid, nav, p, out, threat) {
  const grid = wallsOf(raid.map, p.z), ray = (x, y, dx, dy, far) => castRay(grid, x, y, dx, dy, far, isOpaque);
  // The last hidden place on the way out, and from there straight up to the wall.
  let f = 0.95; const on = () => ({ x: p.x + (out.x - p.x) * f, y: p.y + (out.y - p.y) * f, z: p.z });
  while (f > 0 && sees(raid, on(), threat)) f -= 0.06;
  const e = on(), way = Math.atan2(threat.y - e.y, threat.x - e.x), fx = Math.cos(way), fy = Math.sin(way);
  const open = Math.sign((out.x - e.x) * -fy + (out.y - e.y) * fx) || 1, wall = ray(e.x + fy * open * BODY.PEEK, e.y - fx * open * BODY.PEEK, fx, fy, 7);
  if (!wall.hit) return null;
  const up = Math.max(0, wall.dist - 0.8);
  for (let k = -0.8; k <= 0.8; k += 0.1) {
    const q = { x: e.x + fx * up - fy * open * k, y: e.y + fy * up + fx * open * k, z: p.z }, side = open * BODY.PEEK, w = Math.atan2(threat.y - q.y, threat.x - q.x), dx = Math.cos(w), dy = Math.sin(w);
    const eye = { x: q.x - dy * side, y: q.y + dx * side, z: q.z };
    if (sees(raid, eye, threat) && !sees(raid, q, threat) && circleFits(grid, q.x, q.y, BODY.RADIUS) && circleFits(grid, eye.x, eye.y, BODY.HEAD_RADIUS)
      && !ray(eye.x, eye.y, dx, dy, BODY.CORNER_RANGE).hit && ray(q.x + dy * side, q.y - dx * side, dx, dy, BODY.CORNER_RANGE).hit && clearWalk(nav, p, q) && clearWalk(nav, q, q)) return { ...q, lean: true };
  }
  return null;
}

function peekFrom(raid, nav, p, threat) {
  let best = null, score = Infinity;
  for (let k = 0; k < 8; k++) {
    const q = { x: p.x + Math.cos(k * Math.PI / 4) * 1.3, y: p.y + Math.sin(k * Math.PI / 4) * 1.3, z: p.z };
    const s = gap(q, threat);
    if (s < score && clearWalk(nav, p, q) && sees(raid, q, threat)) { score = s; best = q; }
  }
  return best;
}

/** Somewhere well out of it: out of sight, further off, and not past them to get there. { x, y, z, path }, or null. */
export function awayFrom(raid, bot, threat, [least, most]) {
  const nav = navFor(raid.map), a = bot.actor, here = gap(a, threat), found = [];
  for (let k = 0; k < 28; k++) {
    const p = randomPoint(nav, raid.rng, { near: a, range: most });
    if (!p || gap(p, a) < least || gap(p, threat) < here + 4 || p.z === threat.z && sees(raid, p, threat) || taken(raid, bot, p)) continue;
    found.push([gap(p, threat) - gap(p, a) * 0.7 + raid.rng.range(0, 4), p]);
  }
  found.sort((x, y) => y[0] - x[0]);
  for (const [, p] of found.slice(0, 4)) {
    const path = findPath(nav, a, p);
    if (path && path.length < gap(p, a) * 2.2 + 6 && path.every((q) => q.z !== threat.z || gap(q, threat) > here * 0.7)) return { ...p, path };
  }
  return null;
}

/** Another local they could run to: near enough to know about, with nothing better to do, and not on the far side of it all. */
export function friendFor(raid, bot, threat) {
  const nav = navFor(raid.map), a = bot.actor, here = gap(a, threat);
  const near = raid.bots.filter((o) => o !== bot && o.kind === 'scav' && !o.home && o.actor.alive && !o.target && !raid.outlaws.has(o.actor.id)
    && ['idle', 'walk', 'loot', 'listen', 'hide', 'camp', 'fix'].includes(o.state) && gap(o.actor, a) < BOT.EARSHOT && gap(o.actor, a) > 5)
    .sort((x, y) => gap(x.actor, a) - gap(y.actor, a));
  for (const o of near.slice(0, 3)) {
    const path = findPath(nav, a, o.actor);
    if (path && path.length < BOT.EARSHOT * 1.6 && path.every((q) => q.z !== threat.z || gap(q, threat) > here * 0.7)) return { bot: o, path };
  }
  return null;
}

/** A place that looks onto `at` from well to one side of the line `from` is already looking down. */
export function flankOf(raid, bot, at, from) {
  const nav = navFor(raid.map), front = Math.atan2(from.y - at.y, from.x - at.x);
  let best = null, score = Infinity;
  for (let k = 0; k < 20; k++) {
    const p = randomPoint(nav, raid.rng, { near: at, range: 13 });
    if (!p || gap(p, at) < 4) continue;
    const off = Math.abs(angleDelta(front, Math.atan2(p.y - at.y, p.x - at.x)));
    if (off < 0.9 || taken(raid, bot, p) || !sees(raid, p, at)) continue;
    const s = gap(p, bot.actor) - off * 4 + crowd(raid, bot, p, at);
    if (s < score) { score = s; best = p; }
  }
  return best;
}

/**
 * Somewhere to lie in wait: out of sight of the trouble, looking at a stretch of the way anybody
 * leaving it would come. { x, y, z, watch }. It is a real place on a real route, so somebody who
 * thinks about where they would wait can work out where it is.
 */
export function campFrom(raid, bot, at) {
  const nav = navFor(raid.map), a = bot.actor, way = findPath(nav, at, a);
  if (!way) return null;
  let best = null, score = Infinity;
  for (let k = 0; k < 16; k++) {
    const p = randomPoint(nav, raid.rng, { near: a, range: 9 });
    if (!p || gap(p, at) < 9 || taken(raid, bot, p, 3) || sees(raid, at, p)) continue;
    // The first place along the way that this spot looks onto, from a sensible distance.
    const watch = way.find((q) => q.z === p.z && gap(q, p) > 4 && gap(q, p) < 14 && sees(raid, p, q));
    if (!watch) continue;
    // A corner beats the middle of a room, and near beats far.
    const s = gap(p, a) * 0.5 - (nav.tight[p.z * nav.w * nav.h + Math.floor(p.y) * nav.w + Math.floor(p.x)] ? 4 : 0);
    if (s < score) { score = s; best = { ...p, watch: { x: watch.x, y: watch.y, z: watch.z } }; }
  }
  return best;
}

/** Everybody knows which kind of box has what in it. */
const likely = (kind, need) => need.rounds && (kind === 'ammobox' || kind === 'crate') || need.meds && kind === 'medbox' || need.food && (kind === 'locker' || kind === 'cabinet');

/**
 * The nearest thing worth searching: { id, x, y, z, time }, or null. Boxes are where everybody knows
 * they are. A body or something on the ground has to be in sight. What a player has open is theirs,
 * and what a player was carrying is left for whoever insured it.
 */
export function lootFor(raid, bot, reach = Infinity, need = {}) {
  const a = bot.actor, busy = new Set();
  for (const o of raid.bots) if (o !== bot && o.state === 'loot' && o.looting) busy.add(o.looting);
  for (const p of raid.players.values()) if (p.open !== null) {
    const c = raid.containers.get(p.open) || raid.ground.get(p.open);
    if (c && c.z === a.z && gap(a,c) < 8 && sees(raid,a,c)) busy.add(p.open);
  }
  let best = null, score = Infinity;
  // A room with armed men in it is somebody else's room.
  const posts = raid.bots.filter((b) => b.home && b.actor.alive && b !== bot).map((b) => b.home);
  const guarded = (q) => posts.some((h) => h.z === q.z && gap(h, q) < 13);
  const offer = (q, d, time) => { if (d < score && d <= reach && !busy.has(q.id) && !bot.passed.has(q.id) && !guarded(q)) { score = d; best = { id: q.id, x: q.x, y: q.y, z: q.z, time }; } };
  for (const c of raid.containers.values()) if (!c.dispatch && !c.locked && (!c.touched || c.z !== a.z || gap(c,a) > 8 || !sees(raid,a,c))) offer(c, Math.max(0, gap(c, a) + floorsApart(raid.map, c.z, a.z) * 14 + raid.rng.range(0, 14) + (c.soft ? FURNITURE.BOT_FAR : 0) - (likely(c.kind, need) || c.soft && (need.food && c.goods === 'food' || need.meds && c.goods === 'medical') ? 22 : 0)), c.time);
  for (const g of raid.ground.values()) {
    if (g.z !== a.z || g.touched || gap(g, a) > 16 || (g.corpse && raid.names.get(g.corpse)?.kind === 'player') || !sees(raid, a, g)) continue;
    offer(g, gap(g, a) * (g.corpse ? 0.6 : 1), g.corpse ? 3 : 0.6);
  }
  return best;
}

/** A way out that would take a bot: no fee, no key, and open by now. Near, but not always the nearest. */
export function wayOut(raid, bot, elapsed) {
  let best = null, score = Infinity;
  for (const e of raid.map.extracts) {
    if (e.require && !(e.require.after && elapsed >= e.require.after)) continue;
    const s = gap(e, bot.actor) + raid.rng.range(0, 25);
    if (s < score) { score = s; best = e; }
  }
  return best;
}

/** The long way to a flank: a route that would rather not be looked at on the way. */
export function quietRoute(raid, bot, goal, threat) {
  return findPath(navFor(raid.map), bot.actor, goal, { limit: 2500, wary: (p) => (gap(p, threat) < 22 && sees(raid, p, threat) ? 2.5 : 0) });
}

/** Only a completed search leg counts. Failed paths, fighting retreats and patrols
 * never close off a route. A different room just across the wall stays eligible. */
export function checkedCorner(raid, bot) {
  const a = bot.actor, t = raid.world.tick * SIM.DT;
  const visits = bot.checkedCorners ||= [];
  visits.push({ x: a.x, y: a.y, z: a.z, at: t });
  if (visits.length > 8) visits.shift();
  // Look down an open lane before taking another step. A new contact can interrupt.
  bot.look = openWay(raid, a, a.aim);
  bot.surveyUntil = t + raid.rng.range(0.55, 1.25);
}

export function justSearched(raid, bot, p) {
  if (p.z === bot.actor.z && gap(p, bot.actor) < 2 && sees(raid, bot.actor, p)) return true;
  if (!bot.checkedCorners?.length) return false;
  const hunt = raid.hunts?.get(bot.squad);
  const lastClue = hunt && !hunt.off && hunt.foe === bot.foe?.id ? hunt.clue.at : -Infinity;
  const since = Math.max(raid.world.tick * SIM.DT - 18, bot.seen?.at ?? -Infinity, bot.heardAt ?? -Infinity, lastClue);
  return bot.checkedCorners.some(q => q.at >= since && q.z === p.z && gap(q, p) < 3.5 && sees(raid, q, p));
}

/** Where somebody who is not at `at` any more could have got to. Nearest to the way they were going first. */
export function hidingPlaces(raid, bot, at, heading, n = 2) {
  const nav = navFor(raid.map), found = [];
  for (let k = 0; k < 16; k++) {
    const p = randomPoint(nav, raid.rng, { near: at, range: 10 });
    if (!p || gap(p, at) < 2.5 || sees(raid, at, p) || justSearched(raid, bot, p) || taken(raid, bot, p, 3)) continue;
    const off = heading === null ? 1 : Math.abs(angleDelta(heading, Math.atan2(p.y - at.y, p.x - at.x)));
    found.push([off * 3 + gap(p, at) * 0.4, p]);
  }
  found.sort((a, b) => a[0] - b[0]);
  const out = [];
  for (const [, p] of found) { if (out.every((q) => gap(p, q) > 4)) out.push(p); if (out.length === n) break; }
  return out;
}

/**
 * The rounds people walk. Three or four places near each other, in a loop.
 *
 * They come from the map and not from the raid, so they are the same every time: somebody who has
 * been here before knows that somebody walks from the hall to the booths. WHO walks which, and
 * where on it they start, is the raid's business.
 */
export function beatsFor(map) {
  const nav = navFor(map);
  if (nav.beats) return nav.beats;
  const rng = makeRng([...map.id].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7));
  const stops = [];
  for (const zone of map.zones) {
    // Something to look at beats the middle of a floor.
    const box = map.containers.filter((c) => c.z === (zone.z || 0) && c.x >= zone.x0 && c.x <= zone.x1 + 1 && c.y >= zone.y0 && c.y <= zone.y1 + 1);
    const p = (box.length && randomPoint(nav, rng, { near: rng.pick(box), range: 2 })) || randomPoint(nav, rng, { zone });
    if (p) stops.push(p);
  }
  nav.beats = stops.map((first) => {
    const beat = [first], left = stops.filter((p) => p !== first);
    while (beat.length < 4 && left.length) {
      const from = beat.at(-1);
      left.sort((a, b) => gap(a, from) + floorsApart(map, a.z, from.z) * 12 - gap(b, from) - floorsApart(map, b.z, from.z) * 12);
      beat.push(left.splice(left.length > 2 ? rng.int(0, 1) : 0, 1)[0]);
    }
    return beat;
  });
  return nav.beats;
}
