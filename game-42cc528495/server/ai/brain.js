/**
 * What a bot does.
 *
 * A bot is an ordinary actor whose commands come from here instead of a keyboard. It sees
 * through the same visibilityOf() the fog uses, hears the same fuzzed sounds you do, and is
 * bound by the same spread, recoil, reloads and stairs. It is never told where you are.
 *
 * Senses run a few times a second, staggered across bots; movement and aim run every tick.
 */

import { SIM, SOUND, RAID } from '../../shared/tuning.js';
import { BTN } from '../../shared/sim/commands.js';
import { STANCE, TEAM } from '../../shared/sim/actor.js';
import { visibilityOf, SEEN } from '../../shared/sim/vision.js';
import { crossFloorSight } from '../../shared/sim/portal.js';
import { makeSound, NOISE } from '../../shared/sim/sound.js';
import { weapon, FIRE_MODE } from '../../shared/items/weapons.js';
import { PART, PARTS } from '../../shared/items/armour.js';
import { BLEED } from '../../shared/sim/health.js';
import { angleDelta, wrapAngle, clamp } from '../../shared/core/mathx.js';
import { navFor, findPath, clearWalk, randomPoint } from './nav.js';

/**
 * Temperament. `react` is seconds to register somebody in plain sight at mid range, `aim`
 * the residual error in radians once settled, `sight` how far they notice anything.
 */
export const SKILL = {
  scav:       { react: 0.75, aim: 0.060, settle: 1.5, turn: 4.6, sight: 27, nerve: 0.45, burst: [2, 5], rest: [0.5, 1.3], heals: 1 },
  contractor: { react: 0.42, aim: 0.030, settle: 0.9, turn: 7.5, sight: 36, nerve: 0.8, burst: [2, 5], rest: [0.3, 0.8], heals: 2 },
  guard:      { react: 0.45, aim: 0.034, settle: 1.0, turn: 7.0, sight: 34, nerve: 0.9, burst: [3, 6], rest: [0.3, 0.7], heals: 1 },
  boss:       { react: 0.32, aim: 0.022, settle: 0.7, turn: 8.0, sight: 40, nerve: 1.0, burst: [2, 4], rest: [0.3, 0.6], heals: 3 },
};

const THINK_EVERY = 5;

/** What they shout. The tag on the wire is an index into this; the client owns the words. */
export const SHOUT = { SPOT: 1, HURT: 2, RELOAD: 3, LOST: 4, HEARD: 5, DOWN: 6 };

export function makeBot(actor, { kind, squad, home = null, leader = null, rng }) {
  return {
    actor, kind, squad, home, leader, skill: SKILL[kind],
    state: 'idle', until: 0, phase: rng.int(0, THINK_EVERY - 1),
    path: null, step: 0, goal: null, repath: 0,
    target: null, seen: null, notice: new Map(), onTarget: 0,
    aim: actor.aim, look: actor.aim, wander: rng.next() * 6.28,
    burst: 0, rest: 0, pull: false, strafe: 0, strafeUntil: 0, crouch: false,
    stuck: 0, lastX: actor.x, lastY: actor.y, heals: SKILL[kind].heals, fixing: 0, shoutAt: -999, hurtAt: -999,
    shotsAt: -999, errand: null, deafUntil: 0,
  };
}

/** Who shoots whom. Scavengers have an understanding; everybody else is fair game. */
export function hostile(raid, a, b) {
  const sa = raid.squads.get(a.id), sb = raid.squads.get(b.id);
  if (sa && sa === sb) return false;
  if (a.team === TEAM.SCAVENGER && b.team === TEAM.SCAVENGER) return raid.outlaws.has(a.id) || raid.outlaws.has(b.id);
  return true;
}

/** 1 for another bot. For a player: how forgiving this map is, and more so if they just arrived. */
const mercy = (raid, o) => (o.kind === 'player' ? RAID.MERCY[raid.map.danger] || 1 : 1);
function arriving(raid, o) {
  const p = o.kind === 'player' && raid.drivers.get(o.id);
  return p && !p.stats.shots && (raid.world.tick - p.startTick) * SIM.DT < RAID.ARRIVAL_SECONDS ? RAID.ARRIVAL_NOTICE : 1;
}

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

function go(raid, bot, goal, state) {
  const path = findPath(navFor(raid.map), bot.actor, goal);
  if (!path) return false;
  Object.assign(bot, { path, step: 0, goal, state, repath: now(raid) + 2, stuck: 0 });
  return true;
}

function setTarget(raid, bot, other) {
  const fresh = bot.target !== other.id;
  bot.target = other.id;
  bot.seen = { x: other.x, y: other.y, z: other.z, at: now(raid), vx: other.vx, vy: other.vy };
  if (fresh) { bot.onTarget = 0; bot.rest = 0; shout(raid, bot, SHOUT.SPOT); alertSquad(raid, bot); }
  if (bot.state !== 'cover' && bot.state !== 'fix') bot.state = 'fight';
}

/** Squads talk. A teammate learns roughly where, not exactly who. */
function alertSquad(raid, bot) {
  if (!bot.squad) return;
  for (const mate of raid.bots) {
    if (mate === bot || mate.squad !== bot.squad || !mate.actor.alive || mate.target) continue;
    if (gap(mate.actor, bot.actor) > 30) continue;
    mate.seen = { ...bot.seen };
    if (mate.state !== 'fix') go(raid, mate, flank(raid, mate, bot.seen), 'hunt');
  }
}

/** Somewhere near a point but not the same line in. What makes a pair feel like a pair. */
function flank(raid, bot, at) {
  return randomPoint(navFor(raid.map), raid.rng, { near: at, range: 7 }) || at;
}

/** A nearby tile the threat cannot see. */
function findCover(raid, bot, threat) {
  const nav = navFor(raid.map);
  let best = null, score = Infinity;
  for (let k = 0; k < 14; k++) {
    const p = randomPoint(nav, raid.rng, { near: bot.actor, range: 9 });
    if (!p || crossFloorSight(raid.map.floors, p, threat)) continue;
    const s = gap(p, bot.actor) + (gap(p, threat) < 5 ? 6 : 0);
    if (s < score) { score = s; best = p; }
  }
  return best;
}

export function hurtLevel(h) {
  const t = h.parts[PART.THORAX], d = h.parts[PART.HEAD], s = h.parts[PART.STOMACH];
  return 1 - Math.min(t.hp / t.max, d.hp / d.max, 0.3 + 0.7 * s.hp / s.max);
}

/** Is there room for one more at this fight? A gunshot is news, not a dinner bell. */
function roomFor(raid, bot, at) {
  let n = 0;
  for (const b of raid.bots) {
    if (b === bot || !b.actor.alive) continue;
    const to = b.errand || (b.state === 'investigate' || b.state === 'hunt' ? b.goal : b.target ? b.seen : null);
    if (to && gap(to, at) < 16 && ++n >= RAID.CURIOUS[raid.map.danger]) return false;
  }
  return true;
}

/** Called for every sound this bot can actually hear. */
export function hear(raid, bot, s, source) {
  if (now(raid) < bot.deafUntil || bot.target || !bot.actor.alive || bot.state === 'fix') return;
  if (source && !hostile(raid, bot.actor, source)) return;
  if (s.kind === NOISE.VOICE) return;
  const loud = s.kind === NOISE.GUNSHOT;
  bot.look = Math.atan2(s.y - bot.actor.y, s.x - bot.actor.x);
  if (bot.errand || bot.state === 'investigate' && now(raid) < bot.repath) return;
  if (loud) {
    // Decide once per firefight. Deciding once per ROUND meant a long burst fetched everybody.
    const same = now(raid) - bot.shotsAt < RAID.SAME_FIGHT_SECONDS;
    bot.shotsAt = now(raid);
    if (same) return;
  }
  const d = gap(s, bot.actor);
  const curious = loud ? bot.skill.nerve * (d < 30 ? 0.6 : 0.3) : bot.skill.nerve * clamp(s.strength * 2.2, 0, 1);
  // Bosses and guards hold their ground until somebody is properly close.
  const leash = bot.home && gap({ ...s }, bot.home) > 22;
  if (!leash && raid.rng.chance(curious) && roomFor(raid, bot, s)) {
    const at = { x: s.x, y: s.y, z: s.z ?? bot.actor.z };
    if (!loud) { shout(raid, bot, SHOUT.HEARD); go(raid, bot, at, 'investigate'); return; }
    // Stop, listen, then come in from somewhere to one side of it.
    bot.errand = { ...at, at: now(raid) + raid.rng.range(...RAID.THINK_TWICE) };
    bot.path = null; bot.state = 'idle'; bot.until = bot.errand.at;
  } else if (loud && (bot.state === 'walk' || bot.state === 'idle')) { bot.path = null; bot.state = 'idle'; bot.until = now(raid) + raid.rng.range(6, 14); }
}

/** Being shot tells you which way to look, and that standing still was a mistake. */
export function onHurt(raid, bot, dir, shooter) {
  if (!bot.actor.alive) return;
  bot.hurtAt = now(raid);
  bot.look = dir;
  if (raid.rng.chance(0.3)) shout(raid, bot, SHOUT.HURT);
  if (!bot.target && shooter) {
    bot.seen = { x: shooter.x + raid.rng.range(-4, 4), y: shooter.y + raid.rng.range(-4, 4), z: shooter.z, at: now(raid), vx: 0, vy: 0 };
    const c = findCover(raid, bot, bot.seen);
    if (c) go(raid, bot, c, 'cover');
  }
}

function sense(raid, bot) {
  const a = bot.actor;
  const t = now(raid);
  const dark = raid.map.light === 'dark' ? 0.62 : raid.map.light === 'night' ? 0.8 : 1;
  const sight = bot.skill.sight * dark;
  let best = null, bestScore = Infinity;

  for (const o of raid.world.actors.values()) {
    if (o === a || !o.alive || !hostile(raid, a, o)) continue;
    const d = gap(a, o);
    // They are warier of you than of each other, or the map empties itself before you
    // have crossed the road.
    if (d > sight * (o.kind === 'player' ? 0.95 : 0.45)) continue;
    const v = visibilityOf(raid.map, a, o);
    if (v === SEEN.NONE) { const n = bot.notice.get(o.id); if (n) bot.notice.set(o.id, n * 0.7); continue; }

    // Noticing takes time, more of it for somebody far off, low, or still.
    const speed = Math.hypot(o.vx, o.vy);
    const ease = clamp(1.7 - d / sight, 0.12, 1.6)
      * (o.stance === STANCE.PRONE ? 0.35 : o.stance === STANCE.CROUCH ? 0.65 : 1)
      * (speed > 3 ? 1.5 : speed < 0.3 ? 0.7 : 1) * (v === SEEN.AWARE ? 0.6 : 1)
      * (t - bot.hurtAt < 6 || bot.state !== 'idle' && bot.state !== 'walk' ? 1.8 : 1);
    const n = (bot.notice.get(o.id) || 0) + (THINK_EVERY * SIM.DT / bot.skill.react) * ease * arriving(raid, o) / mercy(raid, o);
    bot.notice.set(o.id, n);
    if (n < 1) { if (n > 0.4 && !bot.target) bot.look = Math.atan2(o.y - a.y, o.x - a.x); continue; }
    const score = d * (o.id === bot.target ? 0.6 : 1);
    if (score < bestScore) { bestScore = score; best = o; }
  }

  if (best) { setTarget(raid, bot, best); return; }
  if (bot.target) {
    // Lost them. Remember where, and decide whether to go and look.
    const o = raid.world.actors.get(bot.target);
    if (o && !o.alive && raid.rng.chance(0.4)) shout(raid, bot, SHOUT.DOWN);
    bot.target = null;
    if (o && !o.alive) { bot.seen = null; bot.state = 'idle'; bot.until = t + raid.rng.range(1.5, 4); return; }
    const ahead = { x: bot.seen.x + bot.seen.vx * 0.8, y: bot.seen.y + bot.seen.vy * 0.8, z: bot.seen.z };
    if (bot.state === 'fight' && raid.rng.chance(bot.skill.nerve)) go(raid, bot, raid.rng.chance(0.4) ? flank(raid, bot, ahead) : ahead, 'hunt');
    else { bot.state = 'idle'; bot.until = t + raid.rng.range(3, 6); bot.look = Math.atan2(bot.seen.y - a.y, bot.seen.x - a.x); }
  }
}

function decide(raid, bot) {
  const a = bot.actor, t = now(raid), w = a.weapon;
  const hurt = hurtLevel(a.health);
  const bleeding = PARTS.some((p) => a.health.parts[p].bleed === BLEED.HEAVY);

  if (bot.state === 'fight') {
    const dry = w && (w.mag === 0 || w.reloading > 0);
    if ((dry || hurt > 0.55) && raid.rng.chance(0.35) && bot.seen) {
      const c = findCover(raid, bot, bot.seen);
      if (c && go(raid, bot, c, 'cover')) { if (dry) shout(raid, bot, SHOUT.RELOAD); return; }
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
    bot.state = 'fix'; bot.fixing = t + 4.5; bot.path = null;
    raid.world.sounds.push(makeSound(NOISE.HANDLING, a.x, a.y, a.z, SOUND.HANDLING_LOUDNESS, a.id, raid.world.tick));
    return;
  }

  if (bot.errand && t >= bot.errand.at) {
    const at = bot.errand; bot.errand = null;
    if (bot.state === 'idle' && go(raid, bot, flank(raid, bot, at), 'investigate')) return;
  }
  if (bot.path) return;
  if (bot.state === 'cover') { bot.state = 'idle'; bot.until = t + raid.rng.range(1.2, 3); return; }
  if (bot.state === 'investigate' || bot.state === 'hunt') {
    bot.state = 'idle'; bot.until = t + raid.rng.range(2.5, 5);
    if (raid.rng.chance(0.25)) shout(raid, bot, SHOUT.LOST);
    return;
  }
  if (bot.state === 'loot') { raid.botLoots(bot); bot.state = 'idle'; bot.until = t + 0.5; return; }
  if (t < bot.until) return;

  // Nothing going on. Follow the leader, drift round home, or pick somewhere on the map.
  const nav = navFor(raid.map);
  const lead = bot.leader && bot.leader.actor.alive ? bot.leader : null;
  if (lead) {
    if (gap(lead.actor, a) > 4 || lead.actor.z !== a.z) go(raid, bot, randomPoint(nav, raid.rng, { near: lead.actor, range: 3 }) || lead.actor, 'walk');
    bot.until = t + 0.8;
    return;
  }
  if (bot.home) { const p = randomPoint(nav, raid.rng, { near: bot.home, range: 6 }); if (p) go(raid, bot, p, 'walk'); bot.until = t + raid.rng.range(5, 12); return; }
  if (bot.kind === 'contractor' && raid.rng.chance(0.55)) {
    const c = raid.rng.pick(raid.map.containers);
    if (c && !raid.containers.get(c.id).touched) {
      const p = randomPoint(nav, raid.rng, { near: c, range: 1.8 });
      if (p && go(raid, bot, p, 'loot')) { bot.looting = c.id; bot.until = t + 6; return; }
    }
  }
  const zone = raid.rng.pick(raid.map.zones);
  const p = randomPoint(nav, raid.rng, { zone }) || randomPoint(nav, raid.rng);
  if (p) go(raid, bot, p, 'walk');
  bot.until = t + raid.rng.range(3, 9);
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
  const mag = s.aim * (o.kind === 'player' ? mercy(raid, o) : 3.6) * (1 + 2.6 * Math.exp(-bot.onTarget / s.settle) + moving) * (raid.map.light === 'dark' ? 1.25 : 1);
  const err = (Math.sin(bot.wander) + Math.sin(bot.wander * 2.7 + 1)) * 0.62 * mag;
  return Math.atan2(o.y - a.y, o.x - a.x) + err;
}

function squadInTheWay(raid, bot, angle, dist) {
  for (const o of raid.world.actors.values()) {
    if (o === bot.actor || !o.alive || o.z !== bot.actor.z || hostile(raid, bot.actor, o)) continue;
    const dx = o.x - bot.actor.x, dy = o.y - bot.actor.y;
    const along = dx * Math.cos(angle) + dy * Math.sin(angle);
    if (along > 0 && along < dist && Math.abs(dy * Math.cos(angle) - dx * Math.sin(angle)) < 0.6) return true;
  }
  return false;
}

/** One tick of one bot. Returns its command. */
export function driveBot(raid, bot) {
  const a = bot.actor, t = now(raid), dt = SIM.DT;
  const cmd = { seq: a.lastSeq + 1, mx: 0, my: 0, aim: a.aim, buttons: 0 };
  if (!a.alive) return cmd;
  if ((raid.world.tick + bot.phase) % THINK_EVERY === 0) { sense(raid, bot); decide(raid, bot); }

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

    hurry = bot.state === 'cover' || bot.state === 'hunt';
    if (cmd.mx || cmd.my) {
      want = bot.state === 'cover' && bot.target ? want : Math.atan2(cmd.my, cmd.mx);
      if (bot.state === 'walk' && bot.kind === 'scav') cmd.buttons |= BTN.WALK;
      if (hurry && bot.path && bot.path.length - bot.step > 3 && !a.winded) cmd.buttons |= BTN.SPRINT;
    }
    // Wedged on a corner or a teammate: give up on this route rather than walk on the spot.
    if (raid.world.tick % 30 === bot.phase) {
      if (Math.hypot(a.x - bot.lastX, a.y - bot.lastY) < 0.25 && ++bot.stuck > 1) { bot.path = null; bot.stuck = 0; }
      bot.lastX = a.x; bot.lastY = a.y;
    }
  } else if (bot.state === 'idle') {
    // Stand and look about.
    want = bot.look + Math.sin(t * 0.6 + bot.phase) * 0.7;
  }

  // --- the fight ---------------------------------------------------------------------
  const o = bot.target && raid.world.actors.get(bot.target);
  if (o && o.alive && w) {
    want = aimAt(raid, bot, o, dt);
    const d = gap(o, a);
    if (bot.state === 'fight') {
      const fx = Math.cos(want), fy = Math.sin(want);
      const ideal = def.pellets > 1 ? 6 : def.calibre === '9mm' ? 13 : 20;
      const push = d > ideal * 1.3 ? 0.7 * bot.skill.nerve : d < ideal * 0.35 ? -0.8 : 0;
      cmd.mx = fx * push - fy * bot.strafe * 0.9;
      cmd.my = fy * push + fx * bot.strafe * 0.9;
      if (bot.crouch) cmd.buttons |= BTN.CROUCH;
    }
    cmd.buttons &= ~BTN.SPRINT;
    if (d > 9) cmd.buttons |= BTN.ADS;

    const onIt = Math.abs(angleDelta(a.aim, want)) < 0.09 + 0.25 / Math.max(1, d);
    const fresh = bot.notice.get(bot.target) >= 1 && t - bot.seen.at < 0.4;
    if (bot.rest > 0) bot.rest -= dt;
    else if (fresh && onIt && w.mag > 0 && !w.reloading && !squadInTheWay(raid, bot, a.aim, d)) {
      const auto = w.mode === FIRE_MODE.AUTO;
      if (bot.burst <= 0) bot.burst = auto ? raid.rng.int(...bot.skill.burst) + (d < 8 ? 3 : 0) : 1;
      if (auto || !bot.pull) cmd.buttons |= BTN.FIRE;
      bot.pull = !bot.pull;
      if (w.justFired && --bot.burst <= 0) {
        bot.rest = raid.rng.range(...bot.skill.rest) * mercy(raid, o) * (auto ? 1 : 0.55) * (0.6 + d / 40);
      }
    }
  }
  if (w && !w.reloading && (w.mag === 0 || (!bot.target && w.mag < def.magSize * 0.5))) cmd.buttons |= BTN.RELOAD;

  const turn = bot.skill.turn * dt;
  cmd.aim = wrapAngle(a.aim + clamp(angleDelta(a.aim, want), -turn, turn));
  return cmd;
}
