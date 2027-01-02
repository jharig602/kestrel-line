import {outdoors} from './murk.js';
/**
 * A team of contractors was fighting somebody, and now they cannot see them. What they do about it. It is the same whoever it
 * was: you, a scavenger or another team. Written here as if it were you.
 *
 * They go by what there is: the last place anybody saw you or was shot at from, a noise you make, and the blood you leave.
 * Nothing else tells them anything. Dress the wound, go quietly, and there is nothing to follow: they look about where the
 * trail ends, and then they go back to what they were doing.
 *
 * And they ask themselves first whether it is worth it. A team that is hurt, short of rounds or has nothing left for a wound
 * is likely to call it off, get away from you and see to themselves.
 *
 * One team at a time for any one person. Not guards, not locals, not whoever works for a player.
 */
import { visibilityOf, SEEN } from '../../shared/sim/vision.js';
import { BLEED } from '../../shared/sim/health.js';
import { weapon } from '../../shared/items/weapons.js';
import { SIM, HUNT, TRACKS } from '../../shared/tuning.js';
import { navFor, randomPoint, findPath } from './nav.js';
import { awayFrom, hidingPlaces, quietRoute, sees } from './tactics.js';
import { reads } from '../tracks.js';
import { roundsLeft } from './supplies.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), now = (raid) => raid.world.tick * SIM.DT;
const able = (m) => m.actor.alive && !m.gone && !m.actor.health.down;

/** Every tick, for everybody: what they leave behind them. A little for a scratch, a good deal for a bad one, and nothing once it is dressed. */
export function bleedOn(raid, p) {
  const a = p.actor; if (!a.alive) return;
  let worst = 0; for (const q of Object.values(a.health.parts)) if (q.bleed > worst) worst = q.bleed;
  if (!worst) return;
  const list = raid.blood ||= [], last = p.dripped, every = worst === BLEED.HEAVY ? HUNT.DRIPS[1] : HUNT.DRIPS[0];
  if (last && last.z === a.z && gap(last, a) < every) return;
  p.dripped = { sheltered: !outdoors(raid.map,a), x: a.x, y: a.y, z: a.z, at: now(raid), who: a.id, squad: p.conn ? null : p.squad, deep: worst === BLEED.HEAVY ? 1 : 0.45, filled: raid.filled || 0 }; list.push(p.dripped);
  if (list.length > HUNT.KEEP) list.splice(0, list.length - HUNT.KEEP);
}

/** 0 is a team that should be at home, 1 one with nothing wrong with it. Those they have lost count as well. */
export function shape(raid, team, hurtLevel) {
  const all = raid.bots.filter((m) => m.squad === team[0].squad).length;
  let n = 0;
  for (const m of team) {
    const mag = m.actor.weapon ? weapon(m.actor.weapon.id).magSize : 30;
    n += 0.5 * (1 - Math.min(1, hurtLevel(m.actor.health))) + 0.35 * Math.min(1, roundsLeft(m) / (mag * 2)) + 0.15 * (m.meds ? 1 : 0);
  }
  return n / team.length * (0.55 + 0.45 * team.length / Math.max(1, all));
}

/**
 * They know where you were a moment ago, and it is a way off. Nobody strolls there: they run most of it, which you can hear,
 * and go carefully for the rest.
 */
export function onTheHeels(raid, bot) {
  const h = bot.squad && raid.hunts?.get(bot.squad);
  return !!h && !h.off && bot.state === 'investigate' && bot.foe?.id === h.foe && now(raid) - h.clue.at < HUNT.WARM && gap(bot.actor, h.clue) > HUNT.CAREFUL;
}

/** Something new to go by. `at` is when it was left, not when it was found. */
export function clue(raid, bot, at, when) {
  const h = raid.hunts?.get(bot.squad); if (!h || h.off || bot.foe?.id !== h.foe || when <= h.clue.at) return;
  const moved = gap(h.clue, at) > 5 || h.clue.z !== at.z; h.clue = { x: at.x, y: at.y, z: at.z ?? 0, at: when }; h.fresh = now(raid);
  if (moved) h.round++;
}

/** Blood on the ground that this one can see from where they are, left after whatever they are going by now. The newest of it. It does not say whose it is, but they know their own. */
export function trail(raid, bot, h) {
  const a = bot.actor; let best = null;
  for (const d of raid.blood || []) if (d.z === a.z && d.squad !== bot.squad && d.at > h.clue.at + 0.2 && (!best || d.at > best.at) && gap(d, a) < HUNT.SPOT &&
      visibilityOf(raid.map, a, d) === SEEN.SEEN && sees(raid, a, d)) best = d;
  // And prints, if they are deep enough to tell from everybody else's.
  for (const d of raid.prints || []) if (d.z === a.z && d.squad !== bot.squad && d.at > h.clue.at + 0.2 && (!best || d.at > best.at) && gap(d, a) < TRACKS.SPOT &&
      reads(raid, d) && visibilityOf(raid.map, a, d) === SEEN.SEEN && sees(raid, a, d)) best = d;
  return best;
}

function callOff(raid, team, h, why, wait) {
  const t = now(raid); raid.hunts.set(team[0].squad, { ...h, off: t, why });
  for (const m of raid.bots) if (m.squad === team[0].squad && m.actor.alive && !m.target) {
    m.volley = 0; if (['peek', 'pin', 'cover', 'flank', 'hunt', 'investigate', 'search'].includes(m.state)) wait(raid, m, 0.5); m.foe = null; m.seen = null; m.nook = null; m.spots = null; m.alarmAt = Math.min(m.alarmAt, t - 60); m.heardAt = -999; m.until = Math.min(m.until, t + 0.5); }
}

/**
 * True if it has given this one something to do. `go` and `wait` are the brain's own, and `contact` is when one of
 * them last had you in front of them or rounds coming in.
 */
export function pursue(raid, bot, { go, wait, hurtLevel, contact }) {
  if (bot.kind !== 'contractor' || bot.employer || bot.home || !bot.squad || !bot.foe || !bot.seen || bot.leaving) return false;
  const t = now(raid), hunts = raid.hunts ||= new Map();
  const team = raid.bots.filter((m) => m.squad === bot.squad && able(m) && m.foe?.id === bot.foe.id && gap(m.actor, bot.actor) < HUNT.TOGETHER);
  if (!team.includes(bot)) return false; // the stand-in for a player in tools/playtest.mjs has a head like theirs and no team
  const since = Math.max(...team.map(contact)); let h = hunts.get(bot.squad);
  if (h && (h.off ? since > h.off : h.foe !== bot.foe.id && t - h.fresh > HUNT.SEARCH)) { hunts.delete(bot.squad); h = null; }
  // One at a time. Whoever has somebody else on their mind sees to that as they would have before.
  if (h && h.foe !== bot.foe.id) return false;
  if (h?.off) return false;
  if (team.some((m) => m.target)) return false;
  if (!h) {
    if (t - since < HUNT.AFTER) return false;
    // Somebody else is after them already.
    for (const [s, q] of hunts) if (s !== bot.squad && q.foe === bot.foe.id && !q.off && t - q.fresh < HUNT.SEARCH) return false;
    h = { foe: bot.foe.id, began: t, fresh: t, clue: { x: bot.seen.x, y: bot.seen.y, z: bot.seen.z, at: since }, round: 1, asked: -99, lost: raid.bots.filter((m) => m.squad === bot.squad && !m.actor.alive).length };
    hunts.set(bot.squad, h);
  }
  // Is it worth it? Asked before they set off, and again whenever things have got worse.
  const worst = Math.round(shape(raid, team, hurtLevel) * 10) / 10;
  if (h.asked < 0 || worst < h.shape - 0.09) {
    h.asked = t; h.shape = worst;
    if (raid.rng.chance((HUNT.SOUND - worst) / HUNT.SOUND * HUNT.CAUTION)) {
      const from = { ...h.clue }; callOff(raid, team, h, 'in no state for it', wait);
      for (const m of team) { if (m.state === 'fix') continue; const p = awayFrom(raid, m, from, [10, 26]); if (p) { go(raid, m, p, 'cover', p.path); m.dash = false; } }
      return true;
    }
  }
  if (t - h.fresh > HUNT.SEARCH || t - h.began > HUNT.MOST) { callOff(raid, team, h, 'lost them', wait); return false; }
  const found = trail(raid, bot, h); if (found) clue(raid, bot, found, found.at);

  const a = bot.actor, c = h.clue, i = team.filter((m) => m.job?.kind !== 'heal').sort((x, y) => gap(x.actor, c) - gap(y.actor, c)).indexOf(bot);
  // Some go, some stay where they are and watch them do it. Then the other way about.
  const going = team.filter((m) => m !== bot && m.path && ['investigate', 'search'].includes(m.state)).length;
  if (going >= Math.ceil(team.length / 2)) { wait(raid, bot, raid.rng.range(...HUNT.WATCH), 'listen'); bot.crouch = true; bot.look = Math.atan2(c.y - a.y, c.x - a.x); return true; }
  if (bot.huntBegan !== h.began || bot.hunted !== h.round) {
    bot.huntBegan = h.began;
    bot.hunted = h.round; bot.spots = null;
    // The nearest follows it. The rest keep to either side of the way there, never all down one line.
    const nav = navFor(raid.map), way = Math.atan2(c.y - a.y, c.x - a.x); let p = null;
    if (i <= 0 || a.z !== c.z) p = c; else {
      const side = way + (i % 2 ? 1 : -1) * Math.PI / 2, off = HUNT.APART * Math.ceil(i / 2);
      p = randomPoint(nav, raid.rng, { near: { x: c.x + Math.cos(side) * off, y: c.y + Math.sin(side) * off, z: c.z }, range: 3 }) || c;
    }
    if ((p.z !== a.z || gap(p, a) > 1.5) && go(raid, bot, p, 'investigate', quietRoute(raid, bot, p, c) || findPath(nav, a, p))) return true;
  }
  // There, and nothing new. Where could they have got to from here?
  const spot = hidingPlaces(raid, bot, i > 0 ? a : c, null, 1)[0];
  if (spot && go(raid, bot, spot, 'search')) return true;
  wait(raid, bot, raid.rng.range(...HUNT.WATCH), 'listen'); bot.crouch = true; bot.look = Math.atan2(c.y - a.y, c.x - a.x);
  return true;
}
