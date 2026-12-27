import { itemDef } from '../../shared/items/registry.js';
/**
 * What a bot does.
 *
 * A bot is an ordinary actor whose commands come from here instead of a keyboard. It sees
 * through the same visibilityOf() the fog uses, hears the same fuzzed sounds you do, and is
 * bound by the same spread, recoil, reloads and stairs. It is never told where you are.
 *
 * Senses run a few times a second, staggered across bots; movement and aim run every tick.
 *
 * What a bot is up to, in `state`:
 *   idle walk loot       nothing going on: standing about, on their rounds, searching something
 *   leave                contractors only: heading for a way out, or standing in one
 *   listen               heard something small. Stopped, facing it, waiting for it again
 *   investigate          going to see what a noise was, quietly for the last stretch
 *   camp                 in a corner, watching the way somebody would come from the trouble
 *   fight                can see somebody
 *   cover peek           getting out of sight; stepping back out to look
 *   pin                  lost sight of somebody and holding the place they went
 *   flank hunt search    going round, going after, looking in the places they could have got to
 *   fix                  dressing a wound
 * Where to stand for any of these is tactics.js.
 */

import { floorsApart } from '../../shared/world/maps/index.js';
import { SIM, SOUND, RAID, STRAIN } from '../../shared/tuning.js';
import { tension } from '../../shared/sim/strain.js';
import { BTN } from '../../shared/sim/commands.js';
import { STANCE, TEAM } from '../../shared/sim/actor.js';
import { visibilityOf, SEEN } from '../../shared/sim/vision.js';
import { crossFloorSight } from '../../shared/sim/portal.js';
import { makeSound, NOISE } from '../../shared/sim/sound.js';
import { weapon, FIRE_MODE } from '../../shared/items/weapons.js';
import { PART, PARTS } from '../../shared/items/armour.js';
import { BLEED } from '../../shared/sim/health.js';
import { angleDelta, wrapAngle, clamp } from '../../shared/core/mathx.js';
import { mercyOn } from '../../shared/data/threat.js';
import { navFor, findPath, clearWalk, randomPoint } from './nav.js';
import { sees, openWay, coverFrom, campFrom, lootFor, wayOut, flankOf, quietRoute, hidingPlaces, beatsFor } from './tactics.js';

/**
 * Temperament. `react` is seconds to register somebody in plain sight at mid range, `aim`
 * the residual error in radians once settled, `sight` how far they notice anything. `craft` is how
 * likely they are to do the sensible thing with the ground instead of standing where they are.
 */
export const SKILL = {
  scav:       { react: 0.75, aim: 0.060, settle: 1.5, turn: 4.6, sight: 27, nerve: 0.45, burst: [2, 5], rest: [0.5, 1.3], heals: 1, craft: 0.25 },
  contractor: { react: 0.42, aim: 0.030, settle: 0.9, turn: 7.5, sight: 36, nerve: 0.8, burst: [2, 5], rest: [0.3, 0.8], heals: 2, craft: 0.75 },
  guard:      { react: 0.45, aim: 0.034, settle: 1.0, turn: 7.0, sight: 34, nerve: 0.9, burst: [3, 6], rest: [0.3, 0.7], heals: 1, craft: 0.6 },
  boss:       { react: 0.32, aim: 0.022, settle: 0.7, turn: 8.0, sight: 40, nerve: 1.0, burst: [2, 4], rest: [0.3, 0.6], heals: 3, craft: 0.7 },
};

const THINK_EVERY = 5;
/** After this many seconds in one corner, more noise is no longer a reason to stay in it. */
const LONG_ENOUGH = 28;
/** How far a guard will go from what they are guarding, whatever they hear or see. */
const LEASH = 22;
/** States in which the last place somebody was seen or heard is still the business in hand. */
const AFTER = new Set(['investigate', 'hunt', 'flank', 'search']);

/** What they shout. The tag on the wire is an index into this; the client owns the words. */
export const SHOUT = { SPOT: 1, HURT: 2, RELOAD: 3, LOST: 4, HEARD: 5, DOWN: 6, ON_POST: 7 };

export function makeBot(actor, { kind, squad, home = null, leader = null, rng }) {
  return {
    actor, kind, squad, home, leader, skill: SKILL[kind],
    state: 'idle', until: 0, phase: rng.int(0, THINK_EVERY - 1),
    path: null, step: 0, goal: null, repath: 0,
    target: null, seen: null, notice: new Map(), onTarget: 0, lost: false,
    aim: actor.aim, look: actor.aim, wander: rng.next() * 6.28,
    burst: 0, rest: 0, pull: false, strafe: 0, strafeUntil: 0, crouch: false,
    stuck: 0, lastX: actor.x, lastY: actor.y, heals: SKILL[kind].heals, fixing: 0, shoutAt: -999, hurtAt: -999,
    alertUntil: -999, incoming: 0, shotsAt: -999, errand: null, deafUntil: 0,
    beat: null, stop: 0, unease: 0, uneaseAt: 0, listenedAt: -999, nook: null, duckAt: 0, spots: null, volley: 0, anchor: 0, trouble: null, watch: null, lieLow: 0,
    looting: null, rummage: 0, handsIn: false, passed: new Set(), full: false, glanceAt: 0, since: 0, rattled: 0, rattledAt: -999, leaveAt: Infinity, leaving: null, outAt: 0, gone: false, truce: new Map(), fightEnds: 0, bodies: new Set(), wary: false, dressAt: -999,
  };
}

/** Who shoots whom. Scavengers have an understanding; everybody else is fair game. */
export function hostile(raid, a, b) {
  // Somebody on the ground is out of it. Nobody walks over and finishes them, and nobody goes on shooting.
  if (a.health?.down || b.health?.down) return false;
  const sa = raid.squads.get(a.id), sb = raid.squads.get(b.id);
  if (sa && sa === sb) return false;
  if (a.team === TEAM.SCAVENGER && b.team === TEAM.SCAVENGER) return raid.outlaws.has(a.id) || raid.outlaws.has(b.id);
  return true;
}

/** 1 for another bot. For a player: how forgiving this map is, and more so if they just arrived. */
const mercy = (raid, o) => (o.kind === 'player' ? mercyOn(raid.map) : 1);
function arriving(raid, o) {
  const p = o.kind === 'player' && raid.drivers.get(o.id);
  return p && !p.stats.shots && (raid.world.tick - p.startTick) * SIM.DT < RAID.ARRIVAL_SECONDS ? RAID.ARRIVAL_NOTICE : 1;
}

/** Is this where somebody has only just come in? Contractors on their rounds leave it be for a while. */
function arrivals(raid, bot, p) {
  if (bot.kind !== 'contractor') return false;
  for (const q of raid.players.values()) if (gap(q.cameIn, p) < RAID.ARRIVAL_ROOM && (raid.world.tick - q.startTick) * SIM.DT < RAID.ARRIVAL_ROOM_SECONDS) return true;
  return false;
}
/** 0 at CLOSE metres from a player or further, 1 right on top of them. */
const upClose = (o, d) => (o.kind === 'player' ? Math.max(0, 1 - d / RAID.CLOSE) : 0);

const now = (raid) => raid.world.tick * SIM.DT;
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function shout(raid, bot, tag) {
  if (now(raid) - bot.shoutAt < 5) return;
  bot.shoutAt = now(raid);
  const a = bot.actor;
  raid.world.sounds.push(Object.assign(
    makeSound(NOISE.VOICE, a.x, a.y, a.z, SOUND.VOICE_LOUDNESS, a.id, raid.world.tick),
    { tag: tag * 10 + (bot.kind === 'scav' ? 0 : bot.kind === 'boss' ? 2 : 1) },
  ));
}

/**
 * Is this in the room a guard is there to hold, give or take `slack` metres? The room is the smallest zone
 * their post is in. It used to be a circle, and a circle round a post by the door is mostly corridor: the
 * Warden's people stood in the one way across the Tunnels, and hardly anybody got past them.
 */
function holds(raid, bot, p, slack = 0) {
  const h = bot.home, size = (q) => (q.x1 - q.x0) * (q.y1 - q.y0);
  bot.hold ??= raid.map.zones.filter((q) => (q.z || 0) === h.z && h.x >= q.x0 && h.x < q.x1 + 1 && h.y >= q.y0 && h.y < q.y1 + 1).sort((a, b) => size(a) - size(b))[0] || false;
  if (gap(p, h) > LEASH) return false;
  const q = bot.hold;
  return !q || p.x >= q.x0 - slack && p.x < q.x1 + 1 + slack && p.y >= q.y0 - slack && p.y < q.y1 + 1 + slack;
}

/** Is there another local there already, or on the way there? They keep out of each other's way: whoever is there first, it is theirs. */
const mobbed = (raid, bot, at) => bot.kind === 'scav' && raid.bots.some((o) => o !== bot && o.kind === 'scav' && o.actor.alive
  && ((o.actor.z === at.z && gap(o.actor, at) < RAID.LOCALS_APART) || (o.path && o.goal && o.goal.z === at.z && gap(o.goal, at) < RAID.LOCALS_APART)));

function go(raid, bot, goal, state, path = null) {
  // Guards guard. They will watch you go, but nobody is walked away from their post.
  if (bot.home && state !== 'walk' && state !== 'cover' && !holds(raid, bot, goal, 1)) return false;
  path ||= findPath(navFor(raid.map), bot.actor, goal);
  if (!path) return false;
  Object.assign(bot, { path, step: 0, goal, state, repath: now(raid) + 2, stuck: 0 });
  return true;
}

function wait(raid, bot, seconds, state = 'idle') {
  if (bot.state !== state || bot.path) bot.since = now(raid);
  bot.path = null; bot.state = state; bot.until = now(raid) + seconds; bot.wary = false;
}

/** Stay where you are and watch where they went. Those with the nerve put a burst into it. */
function pin(raid, bot, seconds) {
  wait(raid, bot, seconds, 'pin');
  bot.look = Math.atan2(bot.seen.y - bot.actor.y, bot.seen.x - bot.actor.x);
  bot.volley = bot.kind !== 'scav' && now(raid) - bot.seen.at < 4 && raid.rng.chance(0.6) ? raid.rng.int(3, 6) : 0;
}

/** Out of sight, and ready to lean back out if there is somewhere to lean from. */
function takeCover(raid, bot, threat, range) {
  bot.lieLow = 0;
  const c = coverFrom(raid, bot, threat, range);
  if (!c || !go(raid, bot, c, 'cover')) return false;
  bot.nook = c.peek && { hide: { x: c.x, y: c.y, z: c.z }, peek: c.peek, from: { ...threat }, until: now(raid) + 25 };
  return true;
}

function setTarget(raid, bot, other) {
  const fresh = bot.target !== other.id;
  // Back in sight. Their aim starts again, exactly as if they had lost you altogether.
  if (bot.lost) { bot.lost = false; bot.onTarget = 0; }
  bot.target = other.id;
  bot.seen = { x: other.x, y: other.y, z: other.z, at: now(raid), vx: other.vx, vy: other.vy };
  if (fresh) {
    bot.onTarget = 0; bot.rest = 0; shout(raid, bot, SHOUT.SPOT); alertSquad(raid, bot);
    // Somebody already holding a place shoots from it instead of walking out of it.
    bot.anchor = bot.state === 'pin' || bot.state === 'listen' || bot.state === 'peek' || bot.state === 'camp' ? now(raid) + raid.rng.range(4, 8) : 0;
    bot.fightEnds = now(raid) + raid.rng.range(...RAID.BREAK_OFF);
    bot.duckAt = now(raid) + raid.rng.range(1.6, 3.4); bot.errand = null; bot.spots = null;
  }
  if (bot.state !== 'cover' && bot.state !== 'fix') bot.state = 'fight';
}

/**
 * Squads talk. A teammate learns roughly where, not exactly who - and what they do about it depends
 * on what the first one is doing: one holds them there, the next goes round.
 */
function alertSquad(raid, bot) {
  if (!bot.squad) return;
  let round = 0;
  for (const mate of raid.bots) {
    if (mate === bot || mate.squad !== bot.squad || !mate.actor.alive || mate.target || mate.state === 'fix') continue;
    if (gap(mate.actor, bot.actor) > 30) continue;
    mate.seen = { ...bot.seen }; mate.errand = null; mate.spots = null;
    if (round < 1 && raid.rng.chance(mate.skill.craft)) {
      const p = flankOf(raid, mate, bot.seen, bot.actor), path = p && quietRoute(raid, mate, p, bot.seen);
      if (path && go(raid, mate, p, 'flank', path)) { round++; continue; }
    }
    if (mate.actor.z === bot.seen.z && sees(raid, mate.actor, bot.seen)) { pin(raid, mate, raid.rng.range(4, 7)); continue; }
    const near = randomPoint(navFor(raid.map), raid.rng, { near: bot.actor, range: 5 });
    if (!near || !go(raid, mate, near, 'hunt')) pin(raid, mate, raid.rng.range(4, 7));
  }
}

export function hurtLevel(h) {
  const t = h.parts[PART.THORAX], d = h.parts[PART.HEAD], s = h.parts[PART.STOMACH];
  return 1 - Math.min(t.hp / t.max, d.hp / d.max, 0.3 + 0.7 * s.hp / s.max);
}

/** Is there room for one more at this fight? A gunshot is news, not a dinner bell. */
function roomFor(raid, bot, at) {
  // A squad counts once, and squads and locals are counted apart: a local who got there first is no
  // reason for contractors to stay at home.
  const hired = bot.kind === 'contractor', most = (hired ? RAID.SQUADS : RAID.CURIOUS)[raid.map.danger];
  const party = bot.squad || `one${bot.actor.id}`, there = new Set();
  for (const b of raid.bots) {
    if (b === bot || !b.actor.alive || (b.kind === 'contractor') !== hired) continue;
    const to = b.errand || (AFTER.has(b.state) && b.path ? b.goal : b.target && !hired ? b.seen : null);
    if (to && gap(to, at) < 16) there.add(b.squad || `one${b.actor.id}`);
  }
  // Nor one after another. If the last ones who went are not back, nobody else volunteers.
  const t = now(raid);
  raid.outings = raid.outings.filter((o) => t - o.at < RAID.LAST_ONES);
  for (const o of raid.outings) if (o.hired === hired && gap(o, at) < 20) there.add(o.party);
  if (!there.has(party) && there.size >= most) return false;
  raid.outings.push({ x: at.x, y: at.y, at: t, party, hired });
  return true;
}

/** Called for every sound this bot can actually hear. */
export function hear(raid, bot, s, source) {
  if (now(raid) < bot.deafUntil || bot.target || !bot.actor.alive || bot.state === 'fix') return;
  if (source && !hostile(raid, bot.actor, source)) return;
  if (s.kind === NOISE.VOICE || s.kind === NOISE.WOUND) return;
  const loud = s.kind === NOISE.GUNSHOT || s.kind === NOISE.BLAST;
  // Reloading, right where they were pinned a moment ago: that is the time to move.
  if (s.kind === NOISE.RELOAD && (bot.state === 'pin' || bot.state === 'cover' || bot.state === 'peek') && bot.seen && gap(s, bot.seen) < 7 && gap(bot.seen, bot.actor) < 24
    && raid.rng.chance(bot.skill.nerve * bot.skill.craft) && go(raid, bot, { x: bot.seen.x, y: bot.seen.y, z: bot.seen.z }, 'hunt')) { bot.nook = null; return; }
  // Already dealing with somebody. A noise says where to look, not to drop everything.
  if (bot.state === 'cover' || bot.state === 'peek' || bot.state === 'pin' || bot.state === 'flank' || bot.state === 'hunt') return;
  if (!loud) { murmur(raid, bot, s); return; }
  bot.look = Math.atan2(s.y - bot.actor.y, s.x - bot.actor.x);
  // Whoever is lying in wait goes on lying in wait. That is the point of it.
  if (bot.state === 'camp') { if (bot.watch) bot.look = Math.atan2(bot.watch.y - bot.actor.y, bot.watch.x - bot.actor.x); return; }
  if (bot.errand || AFTER.has(bot.state) && now(raid) < bot.repath) return;
  // Decide once per firefight. Deciding once per ROUND meant a long burst fetched everybody.
  const same = now(raid) - bot.shotsAt < RAID.SAME_FIGHT_SECONDS;
  bot.shotsAt = now(raid);
  bot.trouble = { x: s.x, y: s.y };
  if (same) return;
  // The one in front decides for both. The other keeps up, looking the way it came from.
  if (bot.leader?.actor.alive && gap(bot.leader.actor, bot.actor) < 20) return;
  // On their way home with what they came for. Not their problem.
  if (bot.leaving) return;
  const at = { x: s.x, y: s.y, z: s.z ?? bot.actor.z }, far = gap(s, bot.actor) > RAID.HEARSAY;
  const free = bot.state === 'walk' || bot.state === 'idle' || bot.state === 'listen' || bot.state === 'loot' || bot.state === 'hide';
  // Bosses and guards hold their ground until somebody is properly close.
  if (bot.home) {
    if (holds(raid, bot, s, 5) && raid.rng.chance(bot.skill.nerve * 0.35) && roomFor(raid, bot, s)) lookInto(raid, bot, at);
    else if (free) lieLow(raid, bot, at, raid.rng.range(6, 14), 7);
    return;
  }
  if (bot.kind === 'contractor') {
    if (raid.rng.chance(RAID.CONTRACTORS_GO * (far ? 0.5 : 1) * (bot.truce.get(source?.id) > now(raid) ? 0 : 1)) && roomFor(raid, bot, s)) lookInto(raid, bot, at);
    // Not their turn: let whoever went find out, and be somewhere useful if it comes this way.
    else if (free && !(raid.rng.chance(0.5) && lieInWait(raid, bot, at))) lieLow(raid, bot, at, raid.rng.range(6, 14), 7);
    return;
  }
  if (!free || far && raid.rng.chance(0.5)) return;
  const mood = raid.rng.next(), { look, camp } = RAID.LOCALS;
  if (mood < look && roomFor(raid, bot, s)) lookInto(raid, bot, at);
  else if (mood > 1 - camp && lieInWait(raid, bot, at)) return;
  else lieLow(raid, bot, at, raid.rng.range(12, 28), 10);
}

/** Stop, listen, then come in from somewhere to one side of it. */
function lookInto(raid, bot, at) {
  bot.errand = { ...at, at: now(raid) + raid.rng.range(...RAID.THINK_TWICE) };
  wait(raid, bot, bot.errand.at - now(raid));
}

/** Get out of sight of it and stay there, down low, until it has been quiet for a bit. */
function lieLow(raid, bot, at, seconds, range) {
  if (bot.state === 'hide' && !bot.path && now(raid) - bot.since > LONG_ENOUGH) return;
  if (at.z === bot.actor.z && sees(raid, bot.actor, at)) {
    bot.seen = { ...at, at: -999, vx: 0, vy: 0 };
    if (takeCover(raid, bot, at, range)) { bot.nook = null; bot.lieLow = seconds; return; }
  }
  bot.nook = null; wait(raid, bot, seconds, 'hide');
}

/** Find a corner that watches the way out of there, and let them come. */
function lieInWait(raid, bot, at) {
  const p = campFrom(raid, bot, at);
  if (!p || !go(raid, bot, p, 'camp')) return false;
  bot.watch = p.watch; bot.lieLow = raid.rng.range(25, 50);
  return true;
}

/**
 * Something small: a step, a lid, a round going into a wall. Once is nothing - they stop and face it.
 * Again, or right beside them, and they go and look, or let you come to them.
 */
function murmur(raid, bot, s) {
  const t = now(raid), a = bot.actor;
  bot.unease = Math.max(0, bot.unease - (t - bot.uneaseAt) * 0.12) + 0.12 + s.strength * 0.5;
  bot.uneaseAt = t;
  if (bot.errand || AFTER.has(bot.state)) return;
  if (bot.state === 'leave') { if (!bot.path) bot.look = Math.atan2(s.y - a.y, s.x - a.x); return; }
  // Already keeping still. A step nearby only turns their head, and keeps them there longer.
  if (bot.state === 'hide' || bot.state === 'camp') { if (!bot.path) { bot.look = Math.atan2(s.y - a.y, s.x - a.x); if (bot.state === 'camp' || t - bot.since < LONG_ENOUGH) bot.until = Math.max(bot.until, t + 6); } return; }
  const listening = bot.state === 'listen'; bot.wary = false;
  if (!listening && t - bot.listenedAt < 9 && bot.unease < 1.4) return;
  bot.look = Math.atan2(s.y - a.y, s.x - a.x);
  if (!listening) { wait(raid, bot, raid.rng.range(2, 4), 'listen'); bot.listenedAt = t; bot.crouch = raid.rng.chance(bot.skill.craft); return; }
  if (bot.unease < 1.1) return;
  bot.unease = 0.4;
  if (raid.rng.chance(bot.skill.nerve * 0.7) && roomFor(raid, bot, s) && go(raid, bot, { x: s.x, y: s.y, z: s.z ?? a.z }, 'investigate')) { shout(raid, bot, SHOUT.HEARD); return; }
  bot.until = t + raid.rng.range(4, 8);
}

/**
 * Somebody lying dead who was not lying there before. They stop, get down and look about, and the next small noise is
 * worth going to see. Each body once: whoever was near when it happened, or has been through its pockets, knows already.
 */
function findBody(raid, bot) {
  const a = bot.actor;
  for (const g of raid.ground.values()) {
    if (!g.corpse || g.z !== a.z || bot.bodies.has(g.corpse) || gap(g, a) > RAID.BODY_SEEN) continue;
    if (visibilityOf(raid.map, a, { id: -1, x: g.x, y: g.y, z: g.z, stance: STANCE.PRONE }) !== SEEN.SEEN) continue;
    bot.bodies.add(g.corpse);
    wait(raid, bot, raid.rng.range(...RAID.BODY_STOP), 'listen');
    bot.look = Math.atan2(g.y - a.y, g.x - a.x); bot.crouch = true; bot.wary = true; bot.glanceAt = now(raid) + 1.2;
    bot.unease = Math.max(bot.unease, 0.9); bot.uneaseAt = bot.listenedAt = now(raid);
    return true;
  }
  return false;
}

/** Somebody they were with went down in front of them. They know which way it came from. */
export function witness(raid, dead, from) {
  for (const b of raid.bots) if (b.actor.z === dead.z && gap(b.actor, dead) < 18) b.bodies.add(dead.id);
  if (!from) return;
  let n = 0;
  for (const bot of raid.bots) {
    const a = bot.actor;
    if (a === dead || !a.alive || bot.target || bot.state === 'fix' || hostile(raid, a, dead) || gap(a, dead) > 18 || a.z !== dead.z) continue;
    if (visibilityOf(raid.map, a, { id: -1, x: dead.x, y: dead.y, z: dead.z, stance: STANCE.STAND }) === SEEN.NONE) continue;
    bot.seen = { x: from.x + raid.rng.range(-5, 5), y: from.y + raid.rng.range(-5, 5), z: from.z, at: now(raid), vx: 0, vy: 0 };
    bot.look = Math.atan2(from.y - a.y, from.x - a.x); bot.errand = null;
    if (!takeCover(raid, bot, bot.seen, 10)) pin(raid, bot, raid.rng.range(4, 8));
    if (++n >= 2) return;
  }
}

// Incoming fire gives a bearing for a short turn, never a target lock.
// Reset a stationary strafe when struck, without dodging every pellet.
function reactToFire(bot, t, bearing, hit) {
  if (hit && bot.state === 'fight' && t >= bot.alertUntil) {
    bot.strafe = bot.strafe ? -bot.strafe : (bot.actor.id % 2 ? 1 : -1);
    bot.strafeUntil = t + .58;
    bot.anchor = 0;
    bot.crouch = false;
    bot.duckAt = Math.min(bot.duckAt, t + bot.skill.react);
  }
  bot.incoming = bearing;
  bot.alertUntil = Math.max(bot.alertUntil, t + (hit ? 1.25 : .8));
}

/** Being shot tells you which way to look, and that standing still was a mistake. */
export function onHurt(raid, bot, dir, shooter) {
  if (!bot.actor.alive) return;
  bot.hurtAt = now(raid);
  bot.look = dir;
  if (shooter && hostile(raid,bot.actor,shooter)) reactToFire(bot,bot.hurtAt,dir,true);
  if (raid.rng.chance(0.3)) shout(raid, bot, SHOUT.HURT);
  if (!bot.target && shooter) {
    bot.seen = { x: shooter.x + raid.rng.range(-4, 4), y: shooter.y + raid.rng.range(-4, 4), z: shooter.z, at: now(raid), vx: 0, vy: 0 };
    bot.errand = null;
    if (takeCover(raid, bot, bot.seen, 9) || !bot.home && takeCover(raid, bot, bot.seen, 16) || bot.path) return;
    // Nowhere to go. They used to carry on as if nothing had happened, and could be shot again and again like that.
    wait(raid, bot, raid.rng.range(3, 6), 'listen'); bot.crouch = true; bot.look = dir;
  }
}

/** How much a near miss is still on their mind, 0 to 1. */
const rattled = (raid, bot) => bot.rattled * Math.max(0, 1 - (now(raid) - bot.rattledAt) / RAID.RATTLED_FADE);

/**
 * A player's round went past close enough to hear. It says which way it came from, not from how far.
 * Nobody goes looking because of it: the gunshot itself already did that, once, in hear().
 */
export function nearMiss(raid, bot, round, shooter) {
  const a = bot.actor, t = now(raid);
  if (!a.alive || t - bot.rattledAt < 0.12 || !hostile(raid, a, shooter)) return;
  bot.rattled = Math.min(1, rattled(raid, bot) + RAID.RATTLED); bot.rattledAt = t;
  const way = Math.atan2(-round.dy, -round.dx);
  reactToFire(bot,t,way,false);
  if (bot.state === 'fix' || bot.state === 'cover' || bot.state === 'camp') return;
  if (bot.target) {
    // Enough of it and they get down, the nervous ones sooner.
    if (bot.state === 'fight' && bot.seen && bot.rattled > 0.55 && raid.rng.chance(0.4 * (1.25 - bot.skill.nerve))) takeCover(raid, bot, bot.seen, 9);
    return;
  }
  if (bot.state !== 'idle' && bot.state !== 'walk' && bot.state !== 'loot' && bot.state !== 'listen') return;
  const from = { x: a.x + Math.cos(way) * 12, y: a.y + Math.sin(way) * 12, z: a.z };
  bot.look = way; bot.errand = null; bot.looting = null;
  bot.seen = { ...from, at: -999, vx: 0, vy: 0 };
  if (takeCover(raid, bot, from, 9)) return;
  wait(raid, bot, raid.rng.range(3, 6), 'listen'); bot.crouch = true;
}

/** How far this one can pick a player out, and how far off that player is, both as the picture sees it. */
function sightFactor(raid, bot, night, dark) {
  const map = raid.map;
  if (map.light === 'dark' || (map.basement != null && bot.actor.z === map.basement)) return dark;
  const light = raid.daylight ?? (map.light === 'night' ? 0 : 1);
  return night + (1-night)*light;
}
function spots(raid, bot) {
  const optic = bot.actor.weapon?.mods?.optic?.id;
  return RAID.SPOTS[bot.kind] * (RAID.SPOTS_WITH[optic] || 1) * sightFactor(raid, bot, RAID.SPOTS_LIGHT.night, RAID.SPOTS_LIGHT.dark);
}
const across = (a, o) => Math.hypot((a.x - o.x) * RAID.PICTURE, a.y - o.y);

function sense(raid, bot) {
  const a = bot.actor;
  const t = now(raid);
  const dark = sightFactor(raid, bot, .8, .62);
  const sight = bot.skill.sight * dark, eyes = spots(raid, bot);
  let best = null, bestScore = Infinity;

  for (const o of raid.world.actors.values()) {
    if (o === a || !o.alive || !hostile(raid, a, o)) continue;
    if (o.kind !== 'player' && bot.truce.get(o.id) > t) continue;
    const you = o.kind === 'player', d = you ? across(a, o) : gap(a, o);
    // They are warier of you than of each other, or the map empties itself before you have crossed the
    // road. But never from further off than you could have seen them.
    const far = you ? eyes * (t - bot.hurtAt < 6 ? RAID.SPOTS_STUNG : bot.target === o.id ? RAID.SPOTS_HOLD : 1) : sight * 0.45;
    if (d > far) { bot.notice.delete(o.id); continue; }
    const v = visibilityOf(raid.map, a, o);
    if (v === SEEN.NONE) { const n = bot.notice.get(o.id); if (n) bot.notice.set(o.id, n * 0.7); continue; }

    // Noticing takes time, more of it for somebody far off, low, or still.
    const speed = Math.hypot(o.vx, o.vy);
    const ease = clamp(1.7 - d / (you ? far : sight), 0.12, 1.6)
      * (o.stance === STANCE.PRONE ? 0.35 : o.stance === STANCE.CROUCH ? 0.65 : 1)
      * (speed > 3 ? 1.5 : speed < 0.3 ? 0.7 : 1) * (v === SEEN.AWARE ? 0.6 : 1)
      * (t - bot.hurtAt < 6 || !['idle', 'walk', 'loot', 'listen', 'camp', 'hide', 'leave'].includes(bot.state) ? 1.8 : bot.state === 'listen' || bot.state === 'camp' ? 1.25 : 1);
    // A visible muzzle flash or movement along the incoming bearing is
    // easier to pick out. Keep darkness, stance and arrival protection.
    const bearing = Math.atan2(o.y - a.y, o.x - a.x);
    const incoming = t < bot.alertUntil && Math.abs(angleDelta(bearing,bot.incoming)) < .48;
    const muzzle = o.weapon?.mods?.muzzle;
    const flash = muzzle && itemDef(muzzle.id);
    const firing = o.weapon?.sinceShot < .36 && (flash?.flare ?? flash?.loud ?? 1) > .4;
    const cue = incoming ? 1.65 : firing && v === SEEN.SEEN ? 1.38 : 1;
    const n = Math.min(1.2, (bot.notice.get(o.id) || 0) +
      (THINK_EVERY * SIM.DT / bot.skill.react) * ease * cue * arriving(raid, o) / mercy(raid, o));
    bot.notice.set(o.id, n);
    if (n < 1) { if (n > 0.4 && !bot.target) bot.look = Math.atan2(o.y - a.y, o.x - a.x); continue; }
    const score = d * (o.id === bot.target ? 0.6 : 1) * (incoming ? .5 : 1);
    if (score < bestScore) { bestScore = score; best = o; }
  }

  if (best) { setTarget(raid, bot, best); return; }
  if (bot.target) {
    // Lost them. Remember where, and decide whether to go and look.
    const o = raid.world.actors.get(bot.target), done = o && (!o.alive || o.health?.down);
    if (done && raid.rng.chance(0.4)) shout(raid, bot, SHOUT.DOWN);
    // Gone behind a post for a moment is not gone. Without this, somebody at the edge of sight was lost and found
    // six times a second, and the whole fight began again each time. They cannot shoot meanwhile, or see where you went.
    if (o && !done && bot.state === 'fight' && t - bot.seen.at < RAID.HOLD_ON) { bot.lost = true; return; }
    bot.target = null; bot.lost = false;
    // On the ground and not dead means somebody is coming for them. Those who know their work wait for that.
    if (done && o.alive && bot.seen && bot.kind !== 'scav' && raid.rng.chance(bot.skill.craft)) { pin(raid, bot, raid.rng.range(...RAID.BAIT)); bot.volley = 0; return; }
    if (done) { bot.seen = null; bot.state = 'idle'; bot.until = t + raid.rng.range(1.5, 4); return; }
    if (bot.state !== 'fight') return;
    const ahead = { x: bot.seen.x + bot.seen.vx * 0.8, y: bot.seen.y + bot.seen.vy * 0.8, z: bot.seen.z };
    const with_ = bot.squad && raid.bots.some((b) => b !== bot && b.squad === bot.squad && b.state === 'flank');
    // Somebody is already on their way round: keep them looking this way.
    if (with_ || bot.nook && t < bot.nook.until || raid.rng.chance(bot.skill.craft * 0.5)) { pin(raid, bot, raid.rng.range(3, 6)); return; }
    if (raid.rng.chance(bot.skill.nerve) && go(raid, bot, ahead, 'hunt')) return;
    wait(raid, bot, raid.rng.range(3, 6)); bot.look = Math.atan2(bot.seen.y - a.y, bot.seen.x - a.x);
  }
}

/** Got to where they were, and they are not. Try the places they could have gone, then let it go. */
function lookAround(raid, bot) {
  const a = bot.actor;
  if (bot.spots === null) {
    const s = bot.seen, moving = s && Math.hypot(s.vx, s.vy) > 0.5;
    bot.spots = raid.rng.chance(0.35 + bot.skill.craft * 0.6) ? hidingPlaces(raid, bot, a, moving ? Math.atan2(s.vy, s.vx) : null, bot.kind === 'scav' ? 1 : 2) : [];
  }
  const next = bot.spots.shift();
  if (next && go(raid, bot, next, 'search')) return;
  bot.spots = null;
  wait(raid, bot, raid.rng.range(2.5, 5));
  if (raid.rng.chance(0.25)) shout(raid, bot, SHOUT.LOST);
}

/** Two lots of people who have both had enough of it. Each side backs away and lets the other go. */
function breakOff(raid, bot, foe) {
  const t = now(raid), until = t + raid.rng.range(...RAID.LEFT_ALONE);
  const side = (b) => raid.bots.filter((q) => q === b || (b.squad && q.squad === b.squad));
  const ours = side(bot), theirs = side(foe);
  for (const [us, them] of [[ours, theirs], [theirs, ours]]) { let rally = null; for (const b of us) {
    for (const q of them) { b.truce.set(q.actor.id, until); b.notice.delete(q.actor.id); }
    if (!them.some((q) => q.actor.id === b.target) && b.target) continue;
    const from = b.seen || (us === ours ? foe : bot).actor;
    b.target = null; b.errand = null; b.spots = null; b.nook = null;
    if (b.state === 'fix' || b.home) { if (b.state !== 'fix') wait(raid, b, raid.rng.range(2, 5)); continue; }
    // Away from them, out of their sight if there is anywhere that is, and all to the same place.
    const nav = navFor(raid.map); let best = rally && (randomPoint(nav, raid.rng, { near: rally, range: 3 }) || rally), score = -Infinity;
    for (let k = 0; !rally && k < 12; k++) {
      const p = randomPoint(nav, raid.rng, { near: b.actor, range: 18 }); if (!p) continue;
      const s = gap(p, from) - gap(b.actor, from) + (p.z !== from.z || !sees(raid, p, from) ? 8 : 0);
      if (s > score) { score = s; best = p; }
    }
    if (!best || !go(raid, b, best, 'cover')) wait(raid, b, 2); else rally ||= best;
  } }
}

const elapsedOf = (raid) => (raid.map.durationTicks - raid.world.ticksLeft) * SIM.DT;

/** Time to go home? When they have as much as they can carry, are in a bad way, or meant to be gone by now. */
function wantsOut(raid, bot, hurt) {
  const share = elapsedOf(raid) / (raid.map.durationTicks * SIM.DT);
  return share > bot.leaveAt || (share > bot.leaveAt * RAID.LEAVE_EARLY && (bot.full || (hurt > 0.5 && bot.heals <= 0)));
}

function decide(raid, bot) {
  const a = bot.actor, t = now(raid), w = a.weapon;
  const hurt = hurtLevel(a.health);
  const bleeding = PARTS.some((p) => a.health.parts[p].bleed === BLEED.HEAVY);

  const foe = bot.target && raid.drivers.get(bot.target);
  if (foe?.skill && foe.actor.alive && (t > bot.fightEnds || hurt > 0.3)) { breakOff(raid, bot, foe); return; }

  if (bot.state === 'fight') {
    const dry = w && (w.mag === 0 || w.reloading > 0);
    if ((dry || hurt > 0.55) && raid.rng.chance(0.35) && bot.seen) {
      if (takeCover(raid, bot, bot.seen, hurt > 0.55 ? 13 : 9)) { if (dry) shout(raid, bot, SHOUT.RELOAD); return; }
    }
    // Out for a burst, back in again. Only somebody with a corner to work can do it.
    if (t > bot.duckAt && bot.seen) {
      bot.duckAt = t + raid.rng.range(2.5, 5);
      const n = bot.nook;
      if (n && t < n.until && gap(n.hide, a) < 3 && gap(n.from, bot.seen) < 8) { if (go(raid, bot, n.hide, 'cover', [n.hide])) return; }
      else if (gap(a, bot.seen) > 7 && raid.rng.chance(bot.skill.craft * 0.6) && takeCover(raid, bot, bot.seen, 6)) return;
    }
    if (t > bot.strafeUntil) {
      bot.strafe = raid.rng.pick([-1, 0, 1, bot.strafe]);
      bot.strafeUntil = t + raid.rng.range(0.5, 1.5);
      bot.crouch = bot.strafe === 0 && raid.rng.chance(0.5);
    }
    return;
  }

  if (bot.state === 'fix') return;
  if (bot.heals > 0 && !bot.target && (hurt > 0.4 || bleeding) && t - bot.hurtAt > 3 && bot.state !== 'cover') {
    // Not where whoever did it can watch. Once: if there is nowhere better, a wound will not wait.
    if (bot.seen && t - bot.seen.at < 30 && t - bot.dressAt > 20 && bot.seen.z === a.z && sees(raid, a, bot.seen)) {
      bot.dressAt = t; if (takeCover(raid, bot, bot.seen, 10)) return;
    }
    bot.state = 'fix'; bot.fixing = t + 4.5; bot.path = null;
    raid.world.sounds.push(makeSound(NOISE.HANDLING, a.x, a.y, a.z, SOUND.HANDLING_LOUDNESS, a.id, raid.world.tick));
    return;
  }

  if (bot.errand && t >= bot.errand.at) {
    const at = bot.errand; bot.errand = null;
    // Somewhere near it, but not straight down the same line everybody else would take.
    if (bot.state === 'idle' && go(raid, bot, randomPoint(navFor(raid.map), raid.rng, { near: at, range: 7 }) || at, 'investigate')) return;
  }
  if ((bot.state === 'idle' || bot.state === 'walk') && !bot.errand && findBody(raid, bot)) return;
  if (bot.path) return;
  switch (bot.state) {
    case 'cover':
      // Wait here for the magazine, or for a moment, then lean out where there is a place to lean.
      wait(raid, bot, bot.lieLow || raid.rng.range(1, 2.4), 'hide'); bot.lieLow = 0;
      // With no corner to lean from, watch the way in on that side, not the back of the wall.
      if (!bot.nook) bot.look = openWay(raid, a, bot.seen ? Math.atan2(bot.seen.y - a.y, bot.seen.x - a.x) : null);
      return;
    case 'camp':
      if (bot.watch) { wait(raid, bot, bot.lieLow, 'camp'); bot.lieLow = 0; bot.look = Math.atan2(bot.watch.y - a.y, bot.watch.x - a.x); bot.watch = null; return; }
      if (t >= bot.until) wait(raid, bot, raid.rng.range(1, 3));
      return;
    case 'hide': {
      if (t < bot.until || w && w.reloading > 0) return;
      const n = bot.nook;
      if (n && t < n.until && hurt < 0.6 && raid.rng.chance(0.4 + bot.skill.nerve * 0.5) && go(raid, bot, n.peek, 'peek', [n.peek])) { bot.look = Math.atan2(n.from.y - a.y, n.from.x - a.x); return; }
      bot.nook = null; wait(raid, bot, raid.rng.range(1, 3));
      return;
    }
    case 'peek': bot.seen ||= { ...bot.nook.from, at: -999, vx: 0, vy: 0 }; pin(raid, bot, raid.rng.range(1.5, 3.5)); return;
    case 'pin': case 'listen':
      if (bot.wary && bot.state === 'listen' && t >= bot.glanceAt) { bot.look = openWay(raid, a); bot.glanceAt = t + raid.rng.range(1, 1.8); }
      if (t < bot.until) return;
      bot.crouch = bot.wary = false;
      if (bot.state === 'pin' && bot.seen && !bot.nook && raid.rng.chance(bot.skill.nerve * 0.6) && roomFor(raid, bot, bot.seen) && go(raid, bot, { x: bot.seen.x, y: bot.seen.y, z: bot.seen.z }, 'hunt')) return;
      if (bot.nook) { const n = bot.nook; if (t < n.until && go(raid, bot, n.hide, 'cover', [n.hide])) return; bot.nook = null; }
      wait(raid, bot, raid.rng.range(1, 3));
      return;
    case 'flank':
      // Round the side with a view of the place. Watch it before walking in.
      if (bot.seen) pin(raid, bot, raid.rng.range(2, 4)); else wait(raid, bot, 2);
      bot.nook = null;
      return;
    case 'investigate': case 'hunt': case 'search': lookAround(raid, bot); return;
    case 'loot':
      // Going through somebody's pockets takes as long as it takes you, and sounds the same.
      if (!bot.handsIn) { bot.handsIn = true; wait(raid, bot, bot.rummage, 'loot'); raid.rustle(bot); return; }
      if (t < bot.until) return;
      raid.botLoots(bot); bot.looting = null; wait(raid, bot, raid.rng.range(0.5, 1.5));
      return;
    case 'leave': {
      const e = bot.leaving, mate = raid.bots.find((b) => b !== bot && b.squad === bot.squad && b.actor.alive && !b.gone);
      if (!bot.outAt) {
        if (gap(e, a) > e.radius || a.z !== e.z) { wait(raid, bot, 0.5); return; }
        bot.outAt = t + RAID.EXTRACT_SECONDS; wait(raid, bot, RAID.EXTRACT_SECONDS, 'leave');
        bot.look = Math.atan2(raid.map.h / 2 - a.y, raid.map.w / 2 - a.x);
      }
      // They wait for each other, up to a point.
      if (t >= bot.outAt && (!mate || gap(mate.actor, e) <= e.radius + 1 || t > bot.outAt + 25)) bot.gone = true;
      return;
    }
    default:
  }
  if (t < bot.until) return;

  // Nothing going on. Follow the leader, drift round home, or carry on with their rounds.
  const nav = navFor(raid.map);
  bot.seen = null; bot.crouch = false;
  const lead = bot.leader && bot.leader.actor.alive && !bot.leader.gone ? bot.leader : null;
  if (bot.kind === 'contractor' && !bot.leaving && (lead ? lead.leaving : wantsOut(raid, bot, hurt))) bot.leaving = lead ? lead.leaving : wayOut(raid, bot, elapsedOf(raid));
  if (bot.leaving) {
    const e = bot.leaving, p = randomPoint(nav, raid.rng, { near: e, range: e.radius * 0.7 }) || e;
    bot.outAt = 0;
    if (!go(raid, bot, p, 'leave')) { bot.leaving = null; bot.until = t + 5; }
    return;
  }
  if (lead) {
    const l = lead.actor;
    if (gap(l, a) > 4.5 || l.z !== a.z) go(raid, bot, randomPoint(nav, raid.rng, { near: l, range: 3 }) || l, 'walk');
    // One looks where they are going, the other looks where they have been.
    else if (t >= bot.glanceAt) { bot.look = openWay(raid, a, l.aim + Math.PI); bot.glanceAt = t + raid.rng.range(1.8, 3.5); }
    bot.until = t + 0.8;
    return;
  }
  if (bot.home) {
    let p = null;
    for (let k = 0; k < 8 && !(p && holds(raid, bot, p)); k++) p = randomPoint(nav, raid.rng, { near: bot.home, range: 7 });
    if (p && holds(raid, bot, p)) go(raid, bot, p, 'walk');
    // Radio checks. A guarded room can be heard from outside it, by whoever stops to listen.
    if (raid.rng.chance(0.3)) shout(raid, bot, SHOUT.ON_POST);
    bot.until = t + raid.rng.range(4, 10); return;
  }
  // They are here for the same thing you are. Contractors go from box to box; locals see what is near.
  if (!bot.full && raid.rng.chance(RAID.LOOTS[bot.kind] || 0)) {
    let c = lootFor(raid, bot, bot.kind === 'contractor' ? Infinity : RAID.LOCAL_REACH);
    if (c && (arrivals(raid, bot, c) || mobbed(raid, bot, c))) c = null;
    const p = c && (randomPoint(nav, raid.rng, { near: c, range: 1.8 }) || randomPoint(nav, raid.rng, { near: c, range: 2.4 }));
    if (p && go(raid, bot, p, 'loot')) { bot.looting = c.id; bot.rummage = c.time; bot.handsIn = false; return; }
    if (c) bot.passed.add(c.id);
  }
  if (!bot.beat) {
    // Whichever round passes nearest, so nobody crosses the map to begin.
    const beats = beatsFor(raid.map), all = beats.map((b) => [Math.min(...b.map((p) => gap(p, a) + floorsApart(raid.map, p.z, a.z) * 12)), b]).sort((x, y) => x[0] - y[0]);
    // A local takes one that nobody else is on, if there is one near.
    const walked = (b) => bot.kind === 'scav' && raid.bots.some((o) => o !== bot && o.kind === 'scav' && o.actor.alive && o.beat === b), free = all.filter(([, b]) => !walked(b));
    bot.beat = all.length ? raid.rng.pick((free.length ? free : all).slice(0, 3))[1] : [randomPoint(nav, raid.rng)];
    bot.stop = raid.rng.int(0, bot.beat.length - 1);
  }
  let at = bot.beat[bot.stop++ % bot.beat.length];
  // Not through the middle of what they have just been listening to.
  const loud = bot.trouble && t - bot.shotsAt < RAID.LAST_ONES ? bot.trouble : null;
  for (let k = 0; k < bot.beat.length && (loud && gap(at, loud) < 20 || arrivals(raid, bot, at) || mobbed(raid, bot, at)); k++) at = bot.beat[bot.stop++ % bot.beat.length];
  // Company everywhere on the round: stay here if there is none, and take another round next time.
  if (mobbed(raid, bot, at)) { bot.beat = null; if (!mobbed(raid, bot, a)) { bot.until = t + raid.rng.range(4, 9); return; } }
  if (arrivals(raid, bot, at)) {
    // The whole round is where somebody has just come in. They used to stand like posts until it was over; now they
    // potter about where they are. Not off on another round: that sent them across the map, and into people.
    let p = null; for (let k = 0; k < 6 && !p; k++) { const q = randomPoint(nav, raid.rng, { near: a, range: 9 }); if (q && q.z === a.z && !arrivals(raid, bot, q)) p = q; }
    if (p) go(raid, bot, p, 'walk');
    bot.until = t + raid.rng.range(5, 12); return;
  }
  if (loud && gap(at, loud) < 20 && gap(a, loud) > 12) {
    // Nowhere on the round is quiet, so they keep busy where they are: further off, and out of sight of it.
    const p = randomPoint(nav, raid.rng, { near: a, range: 7 });
    if (p && !arrivals(raid, bot, p) && gap(p, loud) > gap(a, loud) && (p.z !== a.z || !sees(raid, p, { ...loud, z: a.z }))) go(raid, bot, p, 'walk');
    bot.until = t + raid.rng.range(5, 10);
    return;
  }
  go(raid, bot, randomPoint(nav, raid.rng, { near: at, range: 2.5 }) || at, 'walk');
  // After a few times round they try somewhere else.
  if (bot.stop > 9) { bot.beat = bot.kind === 'scav' ? null : raid.rng.pick(beatsFor(raid.map)); bot.stop = 0; }
  bot.until = t + raid.rng.range(3, 9);
}

/** How far past a player this bot shoots, in metres: the start of a fight is a warning. See RAID.WARNING. */
function warning(raid, a, o) {
  const f = o.kind === 'player' && raid.drivers.get(o.id)?.fight, t = now(raid);
  if (!f) return 0;
  const left = t - f.shotAt > RAID.WARNING_QUIET ? 1 : 1 - (t - f.openAt) / RAID.WARNING;
  return left <= 0 ? 0 : left * RAID.WARNING_MISS * (visibilityOf(raid.map, o, a) === SEEN.SEEN ? 0.5 : 1);
}
/** Somebody has just fired at a player. */
function shotAt(raid, o) {
  const f = raid.drivers.get(o.id)?.fight, t = now(raid);
  if (!f) return;
  if (t - f.shotAt > RAID.WARNING_QUIET) f.openAt = t;
  f.shotAt = t;
}

/** Aim at the target with human error: wild at first, tightening the longer they look. */
function aimAt(raid, bot, o, dt) {
  const a = bot.actor;
  bot.onTarget += dt;
  bot.wander += dt * 2.3;
  const s = bot.skill;
  const moving = Math.hypot(o.vx, o.vy) * 0.12 + Math.hypot(a.vx, a.vy) * 0.08;
  // Bot against bot is a long, loud, wasteful affair. That is what you want to hear from
  // two buildings away, and it leaves somebody alive for you to meet.
  const mag = s.aim * (1 + rattled(raid, bot) * RAID.RATTLED_WILD) * (o.kind === 'player' ? mercy(raid, o) * (1 + tension(a) * STRAIN.WILD) : RAID.BOT_WILD) * (1 + upClose(o, gap(o, a)) * RAID.CLOSE_WILD) * (1 + 2.6 * Math.exp(-bot.onTarget / s.settle) + moving) * (raid.map.light === 'dark' ? 1.25 : 1);
  const err = (Math.sin(bot.wander) + Math.sin(bot.wander * 2.7 + 1)) * 0.62 * mag;
  const miss = warning(raid, a, o);
  return Math.atan2(o.y - a.y, o.x - a.x) + err + (miss ? Math.atan2(miss, gap(o, a)) * (a.id % 2 ? 1 : -1) : 0);
}

function squadInTheWay(raid, bot, angle, dist) {
  for (const o of raid.world.actors.values()) {
    // Somebody on the ground is no shield for whoever kneels over them: rounds go above.
    if (o === bot.actor || !o.alive || o.health.down || o.z !== bot.actor.z || hostile(raid, bot.actor, o)) continue;
    const dx = o.x - bot.actor.x, dy = o.y - bot.actor.y;
    const along = dx * Math.cos(angle) + dy * Math.sin(angle);
    if (along > 0 && along < dist && Math.abs(dy * Math.cos(angle) - dx * Math.sin(angle)) < 0.6) return true;
  }
  return false;
}

// Only defer routine planning. Motion, sounds, wound timers and combat still run every tick.
// A close encounter, even between two bots, immediately restores the usual checks.
function patrolDue(raid, bot, t) {
  const tick=raid.world.tick+bot.phase;
  if (tick % THINK_EVERY) return false;
  if (bot.target || bot.errand || bot.seen || t-bot.hurtAt<6 ||
      (bot.state!=='walk' && bot.state!=='idle') || !raid.players.size) return true;
  if ((tick/THINK_EVERY + (bot.patrolSlot || 0)) % RAID.PATROL_STRIDE === 0) return true;
  const a=bot.actor;
  for (const p of raid.players.values()) {
    const o=p.watching?.actor || p.actor;
    if (o.alive && (o.x-a.x)**2 + (o.y-a.y)**2 <= RAID.PATROL_FAR**2) return true;
  }
  // All bot-on-bot sight radii are below 20 m. Include a little space to close in.
  for (const b of raid.bots) {
    const o=b.actor;
    if (o!==a && o.alive && (a.x-o.x)**2 + (a.y-o.y)**2 < 24**2 && hostile(raid,a,o)) return true;
  }
  return false;
}

/** One tick of one bot. Returns its command. */
export function driveBot(raid, bot) {
  const a = bot.actor, t = now(raid), dt = SIM.DT;
  const cmd = { seq: a.lastSeq + 1, mx: 0, my: 0, aim: a.aim, buttons: 0 };
  if (!a.alive) return cmd;
  if (patrolDue(raid,bot,t)) { sense(raid, bot); decide(raid, bot); }

  const w = a.weapon, def = w && weapon(w.id);
  let want = bot.look;
  let hurry = false;

  if (bot.state === 'fix') {
    a.busy = true;
    if (bot.target || t - bot.hurtAt < 0.2) { a.busy = false; bot.state = bot.target ? 'fight' : 'idle'; }
    else if (t >= bot.fixing) {
      bot.heals--; a.busy = false; bot.state = 'idle'; bot.until = t + 1;
      for (const p of PARTS) { const q = a.health.parts[p]; q.bleed = BLEED.NONE; if (!q.blacked) q.hp = Math.min(q.max, q.hp + q.max * 0.5); }
    }
    cmd.buttons |= BTN.CROUCH;
  }

  // --- moving along a route ---------------------------------------------------------
  if (bot.path && bot.state !== 'fight' && bot.state !== 'fix') {
    const nav = navFor(raid.map);
    if ((raid.world.tick + bot.phase) % 4 === 0) {
      for (let k = Math.min(bot.path.length - 1, bot.step + 5); k > bot.step; k--) {
        if (bot.path[k].z === a.z && clearWalk(nav, a, bot.path[k])) { bot.step = k; break; }
      }
    }
    const p = bot.path[bot.step];
    const d = gap(p, a);
    if (p.z !== a.z) {
      // The step before this one was the stair we are standing on.
      const s = bot.path[bot.step - 1] || p, ds = gap(s, a);
      if (ds > 0.25) { cmd.mx = (s.x - a.x) / ds; cmd.my = (s.y - a.y) / ds; }
      cmd.buttons |= BTN.USE;
    } else if (d < 0.35) {
      if (++bot.step >= bot.path.length) { bot.path = null; if (bot.state === 'walk') { bot.state = 'idle'; bot.look = a.aim; } }
    } else { cmd.mx = (p.x - a.x) / d; cmd.my = (p.y - a.y) / d; }

    hurry = bot.state === 'cover' || bot.state === 'hunt' || bot.state === 'flank';
    if (cmd.mx || cmd.my) {
      // Leaning out, you look at what you are leaning out for, not at your feet.
      if (bot.state !== 'peek' && !(bot.state === 'cover' && bot.target)) want = Math.atan2(cmd.my, cmd.mx);
      if (bot.state === 'walk' && bot.kind === 'scav' || bot.state === 'search' || bot.state === 'investigate' && gap(bot.goal, a) < 10) cmd.buttons |= BTN.WALK;
      if (hurry && bot.path && bot.path.length - bot.step > 3 && !a.winded) cmd.buttons |= BTN.SPRINT;
    }
    // Wedged on a corner or a teammate: give up on this route rather than walk on the spot.
    if (raid.world.tick % 30 === bot.phase) {
      if (Math.hypot(a.x - bot.lastX, a.y - bot.lastY) < 0.25 && ++bot.stuck > 1) { bot.path = null; bot.stuck = 0; }
      bot.lastX = a.x; bot.lastY = a.y;
    }
  } else if (bot.state === 'idle') {
    // Stand and look about, at places somebody could come from. Not while a noise has their attention.
    if (t >= bot.glanceAt && !bot.errand && !bot.seen && !(bot.leader?.actor.alive)) { bot.look = openWay(raid, a); bot.glanceAt = t + raid.rng.range(2, 4.5); }
    want = bot.look + Math.sin(t * 0.6 + bot.phase) * 0.7;
  } else if (bot.state === 'listen' || bot.state === 'pin') {
    want = bot.look + Math.sin(t * 0.9 + bot.phase) * 0.16;
    if (bot.crouch) cmd.buttons |= BTN.CROUCH;
  } else if (bot.state === 'loot') {
    want = bot.look; cmd.buttons |= BTN.CROUCH;
  } else if (bot.state === 'leave') {
    want = bot.look + Math.sin(t * 0.7 + bot.phase) * 0.8;
  } else if (bot.state === 'hide' || bot.state === 'camp') {
    want = bot.look + Math.sin(t * 0.5 + bot.phase) * (bot.state === 'camp' ? 0.1 : 0.4);
    cmd.buttons |= BTN.CROUCH;
  }

  // Turn toward a close pass even when the path to cover runs away
  // from it. A sprint would otherwise keep the gun down.
  const alert = t < bot.alertUntil;
  if (alert && !bot.target) {
    want = bot.incoming;
    cmd.buttons &= ~BTN.SPRINT;
  }

  // --- the fight ---------------------------------------------------------------------
  const o = bot.target && raid.world.actors.get(bot.target);
  if (o && o.alive && w) {
    // Check only the current opponent between perception passes. If they
    // duck out of view, stop tracking and firing on this very tick.
    if (!bot.lost && (!hostile(raid,a,o) || visibilityOf(raid.map,a,o) === SEEN.NONE)) bot.lost = true;
    want = bot.lost ? (alert ? bot.incoming : Math.atan2(bot.seen.y - a.y, bot.seen.x - a.x)) : aimAt(raid, bot, o, dt);
    const d = gap(bot.lost ? bot.seen : o, a);
    if (bot.state === 'fight') {
      const fx = Math.cos(want), fy = Math.sin(want);
      const ideal = def.pellets > 1 ? 6 : def.family === 'sniper rifle' ? 31
        : def.family === 'LMG' ? 24 : def.calibre === '9mm' || def.family === 'SMG' ? 13 : 20;
      const push = d < ideal * 0.35 ? -0.8 : t < bot.anchor ? 0 : d > ideal * 1.3 && !(bot.home && !holds(raid, bot, a)) ? 0.7 * bot.skill.nerve : 0, side = t < bot.anchor ? 0.25 : 0.9;
      cmd.mx = fx * push - fy * bot.strafe * side;
      cmd.my = fy * push + fx * bot.strafe * side;
      if (bot.crouch) cmd.buttons |= BTN.CROUCH;
    }
    cmd.buttons &= ~BTN.SPRINT;
    if (d > 9) cmd.buttons |= BTN.ADS;

    const onIt = Math.abs(angleDelta(a.aim, want)) < 0.09 + 0.25 / Math.max(1, d);
    const fresh = !bot.lost && bot.notice.get(bot.target) >= 1 && t - bot.seen.at < 0.4;
    if (w.justFired && o.kind === 'player') shotAt(raid, o);
    if (bot.rest > 0) bot.rest -= dt;
    else if (fresh && onIt && w.mag > 0 && !w.reloading && !squadInTheWay(raid, bot, a.aim, d)) {
      const auto = w.mode === FIRE_MODE.AUTO;
      if (bot.burst <= 0) bot.burst = auto ? raid.rng.int(...bot.skill.burst) + (d < 8 && o.kind !== 'player' ? 3 : 0) : 1;
      if (auto || !bot.pull) cmd.buttons |= BTN.FIRE;
      bot.pull = !bot.pull;
      if (w.justFired && --bot.burst <= 0) {
        bot.rest = raid.rng.range(...bot.skill.rest) * mercy(raid, o) * (auto ? 1 : 0.55) * (0.6 + d / 40 + upClose(o, d) * 0.7);
      }
    }
  }
  // A burst at the corner they went round. Only ever down a line that is open, so what comes back
  // through a doorway comes from somewhere you can see.
  if (bot.state === 'pin' && bot.volley > 0 && !bot.target && w && w.mag > def.magSize * 0.4 && !w.reloading && bot.seen.z === a.z) {
    const d = gap(bot.seen, a);
    if (w.justFired) bot.volley--;
    else if (d < 4 || !sees(raid, a, bot.seen) || squadInTheWay(raid, bot, a.aim, d)) bot.volley = 0;
    else if (Math.abs(angleDelta(a.aim, bot.look)) < 0.22) { if (w.mode === FIRE_MODE.AUTO || !bot.pull) cmd.buttons |= BTN.FIRE; bot.pull = !bot.pull; }
  }
  if (w && !w.reloading && (w.mag === 0 || (!bot.target && w.mag < def.magSize * 0.5))) cmd.buttons |= BTN.RELOAD;

  const turn = bot.skill.turn * dt * (alert ? 1.26 : 1);
  cmd.aim = wrapAngle(a.aim + clamp(angleDelta(a.aim, want), -turn, turn));
  return cmd;
}
