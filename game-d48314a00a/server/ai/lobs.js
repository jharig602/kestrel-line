/**
 * Grenades, for the ones who have any. They are things in a pocket like everything else: thrown with the player's own
 * toss(), over the same distance, with the same fuse, and one they did not throw is on the body.
 *
 * A frag gets somebody out of a corner. A flash goes in just before they do. Smoke covers whoever is hurt and leaving.
 * Like the players, they stand still for a moment first, and it can be heard.
 */

import { BOT, RAID, SIM, SOUND } from '../../shared/tuning.js';
import { makeItem } from '../../shared/items/registry.js';
import { countCarried, stow } from '../../shared/items/inventory.js';
import { GRENADES, trajectory } from '../../shared/sim/throws.js';
import { toss } from '../../shared/sim/grenades.js';
import { makeSound, NOISE } from '../../shared/sim/sound.js';
import { angleDelta } from '../../shared/core/mathx.js';
import { navFor, randomPoint, clearWalk } from './nav.js';
import { sees } from './tactics.js';
import { effectOf } from './hazards.js';
import { trait } from './supplies.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), now = (raid) => raid.world.tick * SIM.DT;

/** Who has one comes from their face, so it costs the raid no dice. */
export function pocketGrenades(bot) {
  const a = bot.actor, which = trait(a, 22);
  if (trait(a, 21) >= BOT.GRENADES[bot.kind]) return;
  const kinds = bot.kind === 'boss' ? ['frag', 'smoke'] : [which < 0.45 ? 'frag' : which < 0.75 ? 'smoke' : 'flash'];
  for (const k of kinds) stow({ inv: a.inv }, makeItem(`g-${k}`, { fir: true }), ['pockets', 'bag']);
}
/** What they have that does this, whatever it is called. */
const pocketed = (bot, effect) => Object.keys(GRENADES).find((k) => effectOf(k) === effect && has(bot, k)) || null;
const has = (bot, kind) => !!bot.actor.inv && countCarried(bot.actor.inv, `g-${kind}`) > 0;

/** Free to throw this at that? Nobody of theirs near where it lands, themselves included, and nothing in the way of it. */
function clear(raid, bot, kind, at, a = bot.actor) {
  const d = gap(a, at), does = effectOf(kind), room = does === 'smoke' ? 0 : does === 'flash' ? 5 : GRENADES[kind].radius + 1;
  if (at.z !== a.z || d < Math.max(room, 2) || d > BOT.LOB_REACH) return false;
  if (room) for (const o of raid.bots) if (o !== bot && o.actor.alive && o.actor.z === at.z && gap(o.actor, at) < room && (o.squad && o.squad === bot.squad || o.kind === 'scav' && bot.kind !== 'contractor' || o.posse && o.posse === bot.posse)) return false;
  return !trajectory(raid.map, a, Math.atan2(at.y - a.y, at.x - a.x), d).blocked;
}

function windUp(raid, bot, kind, at, then = null) {
  const a = bot.actor, t = now(raid);
  if (bot.windup || bot.job || a.busy || a.weapon?.reloading > 0 || !has(bot, kind) || !clear(raid, bot, kind, at)) return false;
  bot.windup = { kind, x: at.x, y: at.y, ready: t + BOT.WINDUP, until: t + BOT.WINDUP + 1.5, then };
  raid.world.sounds.push(makeSound(NOISE.HANDLING, a.x, a.y, a.z, SOUND.HANDLING_LOUDNESS, a.id, raid.world.tick));
  return true;
}

/** Whoever it was went round a corner and stayed there. Something for them, if it can be got to where they went. */
export function flushOut(raid, bot, go) {
  const s = bot.seen, t = now(raid), kind = pocketed(bot, 'frag') || pocketed(bot, 'fire') || pocketed(bot, 'flash');
  if (!kind || !bot.foe || s.z !== bot.actor.z) return false;
  // Either out of sight for a moment, or in plain sight and holding the same place for longer than is wise.
  const since = t - bot.foe.at;
  if (since > BOT.LOB_WITHIN[1] || since < BOT.LOB_WITHIN[0] && t - bot.foe.since < BOT.LOB_HELD) return false;
  // One at a time, whoever throws it: being rained on is not a fight. And nobody who has just walked in gets one.
  if (t - (raid.lobbedAt ?? -999) < BOT.LOB_AGAIN || !raid.rng.chance(BOT.LOBS * bot.skill.craft)) return false;
  const p = raid.players.size && [...raid.players.values()].find((q) => q.actor.id === bot.foe.id);
  if (p && t - p.startTick * SIM.DT < RAID.ARRIVAL_SECONDS) return false;
  // Straight there if the way is open. Otherwise somewhere they can throw to that is open to where the other one is.
  let best = null, score = Infinity; const spots = [];
  for (let k = 0; k < 9; k++) {
    const at = k ? randomPoint(navFor(raid.map), raid.rng, { near: s, range: 3 }) : s, d = at && gap(at, s);
    if (!at || d >= 3 || k && !sees(raid, at, s)) continue;
    spots.push(at);
    if (d < score && clear(raid, bot, kind, at)) { best = at; score = d; if (!k) break; }
  }
  if (best) { if (!windUp(raid, bot, kind, best)) return false; raid.lobbedAt = t; return true; }
  // Not from here. A few steps to where it can be done, and better one the other cannot see.
  let stand = null; score = Infinity;
  for (let k = 0; k < 12 && spots.length; k++) {
    const p = randomPoint(navFor(raid.map), raid.rng, { near: bot.actor, range: 8 }), at = spots[k % spots.length], d = p && gap(p, bot.actor) + (sees(raid, p, s) ? 4 : 0) + gap(at, s);
    if (p && p.z === s.z && d < score && clear(raid, bot, kind, at, p) && clearWalk(navFor(raid.map), bot.actor, p)) { stand = { p, at }; score = d; }
  }
  if (!stand || !go(stand.p)) return false;
  bot.lob = { kind, at: stand.at, until: t + 8 }; bot.nook = null; raid.lobbedAt = t;
  return true;
}
/** Got to where it can be thrown from. */
export function throwFromHere(raid, bot) {
  const l = bot.lob; bot.lob = null;
  return !!l && now(raid) < l.until && windUp(raid, bot, l.kind, l.at);
}

/** Between them and whoever is shooting, and then away. */
export function screen(raid, bot, then) {
  const a = bot.actor, s = bot.seen, kind = s && pocketed(bot, 'smoke'); if (!kind) return false;
  const d = gap(a, s), f = Math.min(5, d * 0.45) / d;
  return windUp(raid, bot, kind, { x: a.x + (s.x - a.x) * f, y: a.y + (s.y - a.y) * f, z: a.z }, then);
}

/** While it is in their hand. Returns the way to face, or null when there is nothing in it. `gone(kind)` once it has left. */
export function stepWindup(raid, bot, gone) {
  const w = bot.windup, a = bot.actor, t = now(raid); if (!w) return null;
  const way = Math.atan2(w.y - a.y, w.x - a.x);
  if (t > w.until) { bot.windup = null; return null; }
  if (t < w.ready || Math.abs(angleDelta(a.aim, way)) > 0.3) return way;
  bot.windup = null;
  // Not to the centimetre. Nobody's is.
  const off = effectOf(w.kind) === 'smoke' ? 0.3 : BOT.LOB_OFF;
  const err = toss(raid.world, a, { kind: w.kind, angle: way + raid.rng.range(-off, off) / Math.max(4, gap(a, w)), distance: Math.max(1, gap(a, w) + raid.rng.range(-off, off)) }, a.inv);
  if (!err) { bot.gesture = { kind: 'throw', start: raid.world.tick }; gone(w.kind); }
  w.then?.();
  return way;
}
