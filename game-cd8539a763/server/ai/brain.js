import { incline } from '../../shared/sim/anatomy.js';
import { markOn, levelAt, tooWild } from './marks.js';
import {flightAt} from '../../shared/world/flights.js';
import {DARK_PATROL} from '../../shared/tuning.js';
import { unpowered, recognition, overlaps } from '../../shared/world/controls.js';
import { recognitionRate } from './camouflage.js';
import { itemDef } from '../../shared/items/registry.js';
import { tollRelation } from '../toll.js';
import { smartTier } from '../../shared/items/smartGlasses.js';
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
 *   fix                  both hands busy: dressing a wound, eating, loading a magazine
 *   rescue down          going to somebody of theirs who is on the ground; being the one on the ground (aid.js)
 *   flee rally huddle    locals only: running for it, running to somebody they know, telling them
 * Where to stand for any of these is tactics.js. What they have on them, and using it up, is supplies.js.
 */

import { floorsApart } from '../../shared/world/maps/index.js';
import { AIMING, ORDERS, SIM, SQUAD, MOVE, SOUND, RAID, STRAIN, BOT, HIRE, GLINT, AMBUSH, BOUNTY } from '../../shared/tuning.js';
import { tension } from '../../shared/sim/strain.js';
import { BTN } from '../../shared/sim/commands.js';
import { STANCE, TEAM, shoulderOf } from '../../shared/sim/actor.js';
import { visibilityOf, SEEN } from '../../shared/sim/vision.js';
import { crossFloorSight } from '../../shared/sim/portal.js';
import { makeSound, NOISE } from '../../shared/sim/sound.js';
import { weapon, FIRE_MODE } from '../../shared/items/weapons.js';
import { PART, PARTS } from '../../shared/items/armour.js';
import { BLEED } from '../../shared/sim/health.js';
import { angleDelta, wrapAngle, clamp } from '../../shared/core/mathx.js';
import { mercyOn } from '../../shared/data/threat.js';
import { followRoute, regroup, waitsForThem } from './sections.js';
import { available, lootSpot } from './reach.js';
import { another, calledIt, nextStop, startWork, checkWork, setOff } from './orders.js';
import { throughDoor } from './rooms.js';
import { inside, reach, moveOn, gather, chiefOf } from './haunts.js';
import { navFor, findPath, clearWalk, randomPoint } from './nav.js';
import { sees, openWay, coverFrom, campFrom, lootFor, wayOut, flankOf, quietRoute, hidingPlaces, checkedCorner, justSearched, beatsFor, awayFrom, friendFor } from './tactics.js';
import { pursue, clue, onTheHeels } from './pursuit.js';
import { roughGround, effectOf } from './hazards.js';
import { glints, gloom, goggled, illuminated } from './glints.js';
import { tucked as concealed } from '../../shared/world/boughs.js';
import { through } from './murk.js';
import { flushOut, throwFromHere, screen, stepWindup } from './lobs.js';
import { aimFromShoulder } from '../../shared/sim/actor.js';
import { calledAway, keepsUp, accompany, mayFire, strays } from './hires.js';
import { attend, crawl, isDown, raiseUp } from './aid.js';
import { fromTheFloor, outOfIt } from './floor.js';
import { trait, stepKit, stepJob, dropJob, treat, needsTreating, canMend, dull, snack, packRounds, draw, drawPrimary, roundsLeft, lowOnRounds, canShoot, spent, rearm, worthReloading, short } from './supplies.js';

/**
 * Everybody out here has the same hands, on every map: `react` is seconds to register somebody in plain sight
 * at mid range, `aim` the residual error in radians once settled, `settle` how long that takes. Their level
 * makes those better, by one rule for all (see temper). What sets a contractor apart is what they carry
 * (KITS in server/loot.js) and how they go about it, not a number here.
 */
const HANDS = { react: 0.4, aim: 0.015, settle: 0.55 };

/**
 * Temperament, which does differ. `sight` is how far they notice anything, `craft` how likely they are to do
 * the sensible thing with the ground instead of standing where they are, and `cover` how likely to get behind
 * something the moment there is somebody to shoot at.
 */
export const SKILL = {
  scav:       { ...HANDS, turn: 6, sight: 27, nerve: 0.6, burst: [2, 5], rest: [0.4, 0.9], craft: 0.5, cover: 0.8 },
  contractor: { ...HANDS, turn: 7.5, sight: 36, nerve: 0.8, burst: [2, 5], rest: [0.3, 0.7], craft: 0.8, cover: 0.92 },
  guard:      { ...HANDS, turn: 7.0, sight: 34, nerve: 0.9, burst: [3, 6], rest: [0.3, 0.7], craft: 0.8, cover: 0.92 },
  boss:       { react: 0.32, aim: 0.012, settle: 0.4, turn: 8.0, sight: 40, nerve: 1.0, burst: [3, 5], rest: [0.3, 0.6], craft: 0.95, cover: 0.95 },
};

const THINK_EVERY = 5;
/** After this many seconds in one corner, more noise is no longer a reason to stay in it. */
const LONG_ENOUGH = 28;
/** How far a guard will go from what they are guarding, whatever they hear or see. */
const LEASH = 22;
/** States in which the last place somebody was seen or heard is still the business in hand. */
const AFTER = new Set(['investigate', 'hunt', 'flank', 'search']);
/** Running for it. Not looking for a fight, and not to be talked into one. */
const running = (bot) => bot.state === 'flee' || bot.state === 'rally';
/** Locals get about like anybody (asked for by the user, they used to stroll): a run over the longer stretches, breath back at a walk. Friends run along. */
function brisk(raid, bot) {
  if (bot.kind !== 'scav' || bot.employer || bot.home || bot.state !== 'walk' || !bot.goal) return false;
  const a = bot.actor, l = bot.leader?.actor;
  if (l?.alive && !bot.leader.gone) return l.sprinting ? gap(l, a) > 3 : gap(l, a) > 9;
  if (bot.briskTo !== bot.goal) { bot.briskTo = bot.goal; bot.brisk = gap(bot.goal, a) > BOT.BRISK.OVER && raid.rng.chance(BOT.BRISK.CHANCE); }
  if (!bot.brisk) return false;
  return bot.blown = bot.blown ? a.stamina < BOT.BRISK.BREATH[1] : a.stamina < BOT.BRISK.BREATH[0], !bot.blown;
}

/** What they shout. The tag on the wire is an index into this; the client owns the words. */
export const SHOUT = { SPOT: 1, HURT: 2, RELOAD: 3, LOST: 4, HEARD: 5, DOWN: 6, ON_POST: 7 };

/** Their kind's temperament, give or take, and the hands their skill has given them. Bosses are themselves. */
function temper(kind, actor) {
  const s = SKILL[kind]; if (kind === 'boss') return s;
  const off = (n) => (trait(actor, n) * 2 - 1) * BOT.VARIES;
  const k = 1 - BOT.STEADIER * (actor.skill || 0);
  return { ...s, react: s.react * k, aim: s.aim * k, settle: s.settle * k, nerve: clamp(s.nerve + off(11), 0.1, 1), craft: clamp(s.craft + off(12), 0.1, 1), cover: clamp(s.cover + off(13), 0.1, 1) };
}

// Stable for a given face. These change habits, never the aim or reaction stats.
const cautious = { burst: -1, exposure: .8, hide: 1.15, reload: .55, flank: .35 };
const support = { burst: 0, exposure: 1.1, hide: 1, reload: .45, flank: .25 };
const mobile = { burst: 0, exposure: .9, hide: .9, reload: .5, flank: 1 };
function habits(actor, kind) {
  const roll = trait(actor, 17);
  return kind === 'boss' ? support : roll < .33 ? cautious : roll < .66 ? support : mobile;
}

export function makeBot(actor, { kind, squad, home = null, leader = null, rng }) {
  const pluck = kind === 'scav' ? BOT.PLUCK[0] + (BOT.PLUCK[1] - BOT.PLUCK[0]) * trait(actor, 1) : Infinity;
  return {
    actor, kind, squad, home, leader, skill: temper(kind, actor), style: habits(actor, kind), report: null,
    // Only for those who work for a player: hires.js.
    employer: null, order: null, freeUntil: 0, softly: 0, called: false,
    pluck, courage: pluck, courageAt: 0, boltedAt: -999, fetched: false, friend: null, posse: null, dash: false, corner: 0, spoils: null, pulledAt: -999,
    foe: null, blind: 0, windup: null, gesture: null, lob: null, rushAt: 0, needAt: 0, alarmAt: -999, mendAt: -999, job: null, loose: 0, spareRounds: 0, meds: 0, kg: 0, wasReloading: false,
    mindAt: -1, mind: 1, heardAt: -999, askedAt: -999, coverUntil: -999, hunted: 0, state: 'idle', until: 0, phase: rng.int(0, THINK_EVERY - 1),
    path: null, step: 0, goal: null, repath: 0,
    target: null, seen: null, notice: new Map(), onTarget: 0, lost: false,
    aim: actor.aim, look: actor.aim, wander: rng.next() * 6.28,
    burst: 0, rest: 0, pull: false, strafe: 0, strafeUntil: 0, crouch: false,
    stuck: 0, lastX: actor.x, lastY: actor.y, shoutAt: -999, hurtAt: -999,
    thirdUntil: -999, alertUntil: -999, incoming: 0, shotsAt: -999, errand: null, deafUntil: 0,
    beat: null, stop: 0, unease: 0, uneaseAt: 0, listenedAt: -999, nook: null, duckAt: 0, spots: null, volley: 0, anchor: 0, trouble: null, watch: null, lieLow: 0,
    looting: null, rummage: 0, handsIn: false, passed: new Set(), full: false, glanceAt: 0, since: 0, rattled: 0, rattledAt: -999, falls: 0, down: null, helper: null, saving: null, reviver: false, wasTeam: false, fledAt: -999, spentAt: 0, handsAt: -999, leaveAt: Infinity, leaving: null, outAt: 0, gone: false, truce: new Map(), fightEnds: 0, bodies: new Set(), wary: false, dressAt: -999,
  };
}

/** Who shoots whom. Scavengers have an understanding; everybody else is fair game. */
export function hostile(raid, a, b) {
  // Somebody on the ground is out of it. Nobody walks over and finishes them, and nobody goes on shooting. Unless they do.
  if (outOfIt(raid, a) || outOfIt(raid, b)) return false;
  return atOdds(raid, a, b);
}
/** The same, whoever is on their feet. */
function atOdds(raid, a, b) {
  const sa = raid.squads.get(a.id), sb = raid.squads.get(b.id);
  if (sa && sa === sb) return false;
  const toll=tollRelation(raid,a,b);if(toll!==undefined)return toll;
  if (a.team === TEAM.SCAVENGER && b.team === TEAM.SCAVENGER) return raid.outlaws.has(a.id) || raid.outlaws.has(b.id);
  return true;
}

/**
 * Enemies who meet each other let it go after a few seconds, or a raid would empty itself. Not with a player there as well, seen by them or not:
 * once they had made peace, both of them shot at nobody but the player (the user: "just got swarmed", and "ganged up on from
 * viper and roughnecks even though they were fighting each other"). It tells nobody where the player is. And not for a few seconds after
 * they noticed one from further off. `near` is asked for once a thought, it is the same for everybody they look at.
 */
const playerBy = (raid, a) => { for (const o of raid.world.actors.values()) if ((o.kind === 'player' || o.hired) && o.alive && o.z === a.z && gap(o, a) < RAID.THREE_WAY) return true; return false; };
function thirdParty(raid, bot, who, at) {
  if ((who?.kind === 'player' || who?.hired) && gap(bot.actor, at) < RAID.THREE_WAY) bot.thirdUntil = now(raid) + 4;
}
const threeWay = (raid, bot) => now(raid) < bot.thirdUntil || playerBy(raid, bot.actor);
const quarrel = (raid, bot, o, near = threeWay(raid, bot)) => near && !bot.employer && !o.employer;

/** When there was last any business with anybody: shot at, or somebody in view. */
const contact = (bot) => Math.max(bot.alarmAt, bot.foe ? bot.foe.at : -999);
/** 1 for another bot. For a player, and whoever works for one: how forgiving this map is, and more so if they just arrived. */
const mercy = (raid, o, bot) => (o.kind === 'player' || o.hired ? (1 + (mercyOn(raid.map) - 1) * SQUAD.ALLOWANCE ** ((raid.crew || 1) - 1)) ** (RAID.UNFORGIVING[bot.kind] ?? 1) : 1);
function arriving(raid, o) {
  const p = o.kind === 'player' && raid.drivers.get(o.id);
  return p && !p.stats.shots && (raid.world.tick - p.startTick) * SIM.DT < RAID.ARRIVAL_SECONDS ? RAID.ARRIVAL_NOTICE : 1;
}

/** Is this where somebody has only just come in? Contractors on their rounds leave it be for a while. */
// The tunnel insertions and platform remain clear of roaming enemies for
// the opening minute, including routes that merely pass through them.
export function tunnelArrival(raid, bot, p, margin=0) {
  if(raid.mapId!=='tunnels'||raid.world.tick*SIM.DT>=60||bot.actor.kind==='player'||bot.employer)return false;
  const stop=raid.map.land?.railway?.stop;
  return stop&&stop.z===p.z&&gap(stop,p)<13+margin ||
    raid.map.spawns.some(s=>(s.z||0)===(p.z||0)&&gap(s,p)<13+margin);
}
function arrivals(raid, bot, p) {
  if(tunnelArrival(raid,bot,p))return true;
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
  // A boss has the whole building. The guards have it too and a little outside, but never far from the boss.
  if (h.area) { const chief = chiefOf(raid, bot); return inside(h.area, p, slack + (bot.kind === 'guard' ? reach(h.area) : 0)) && gap(p, chief && chief !== bot ? chief.actor : h) <= LEASH + slack; }
  if(h.forest)return (p.z||0)===0 && gap(p,bot.actor)<=105+slack && gap(p,h)<=165+slack;
  bot.hold ??= raid.map.zones.filter((q) => (q.z || 0) === h.z && h.x >= q.x0 && h.x < q.x1 + 1 && h.y >= q.y0 && h.y < q.y1 + 1).sort((a, b) => size(a) - size(b))[0] || false;
  if (gap(p, h) > LEASH) return false;
  const q = bot.hold;
  return !q || p.x >= q.x0 - slack && p.x < q.x1 + 1 + slack && p.y >= q.y0 - slack && p.y < q.y1 + 1 + slack;
}

/** Kept to one small room. Somebody with a building or a wood to themselves fights in it like anybody else: `go` still sees to it that they stay. */
const posted = (bot) => !!bot.home && !bot.home.area && !bot.home.forest;

/** Is there another local there already, or on the way there? They keep out of each other's way: whoever is there first, it is theirs. */
const mobbed = (raid, bot, at) => bot.kind === 'scav' && raid.bots.some((o) => o !== bot && o.kind === 'scav' && o.actor.alive && !allied(o, bot)
  && ((o.actor.z === at.z && gap(o.actor, at) < RAID.LOCALS_APART) || (o.path && o.goal && o.goal.z === at.z && gap(o.goal, at) < RAID.LOCALS_APART)));

function go(raid, bot, goal, state, path = null) {
  // Guards guard. They will watch you go, but nobody is walked away from their post.
  if (bot.home && state !== 'walk' && state !== 'cover' && !(state === 'flee' && !canShoot(bot)) && !holds(raid, bot, goal, 1)) return false;
  if (bot.employer && strays(raid, bot, goal, state)) return false;
  path ||= findPath(navFor(raid.map), bot.actor, goal, roughGround(raid, bot));
  if (!path) return false;
  if(raid.mapId==='tunnels'&&now(raid)<60&&bot.actor.kind!=='player'&&!bot.employer){
    // A bot already on the edge of a protected zone may walk out, but no
    // path can enter (or re-enter) it from the ordinary network.
    let outside=!tunnelArrival(raid,bot,bot.actor,1);
    for(const p of path){
      if(tunnelArrival(raid,bot,p,1)){if(outside)return false;}
      else outside=true;
    }
    if(tunnelArrival(raid,bot,goal,1))return false;
  }
  Object.assign(bot, { path, step: 0, goal, state, repath: now(raid) + 2, stuck: 0 });
  return true;
}

function wait(raid, bot, seconds, state = 'idle') {
  if (bot.state !== state || bot.path) bot.since = now(raid);
  bot.path = null; bot.state = state; bot.until = now(raid) + seconds; bot.wary = false;
}

/** Stay where you are and watch where they went. Those with the nerve put a burst into it. */
/** Somebody trained goes down on a knee without thinking about it. A local does when it occurs to them. */
const kneels = (raid, bot) => bot.kind !== 'scav' || raid.rng.chance(0.5);

function pin(raid, bot, seconds, spray = 0) {
  wait(raid, bot, seconds, 'pin');
  // Nothing to lean on: down on a knee, not upright in the middle of it.
  if (!bot.nook) bot.crouch = kneels(raid, bot);
  bot.look = Math.atan2(bot.seen.y - bot.actor.y, bot.seen.x - bot.actor.x);
  // Covering somebody: longer, and more of it. Not at anybody, only at where you were, so whoever stays down is safe from it.
  if (now(raid) < bot.coverUntil && !lowOnRounds(bot)) { bot.coverUntil = -999; bot.until += raid.rng.range(...BOT.STAND.COVERS); bot.volley = raid.rng.int(...BOT.STAND.VOLLEY); return; }
  bot.volley = (bot.kind !== 'scav' || bot.posse || bot.squad) && !lowOnRounds(bot) && (now(raid) - bot.seen.at < 4 && raid.rng.chance(0.6) || spray && now(raid) - bot.seen.at < 30 && raid.rng.chance(spray)) ? raid.rng.int(3, 6) : 0;
}

/** Shot at by somebody they cannot see. Locals just run. Some contractors go backwards, shooting at where it came from. */
const flatOut = (raid, bot) => bot.kind === 'scav' || !raid.rng.chance(BOT.BACK_OFF);

/** Out of sight, and ready to lean back out if there is somewhere to lean from. */
function takeCover(raid, bot, threat, range, opts) {
  const t = now(raid); bot.lieLow = 0;
  const c = coverFrom(raid, bot, threat, range, !bot.eager && t - bot.alarmAt < 30 || stands(raid, bot) ? { ...opts, safe: true } : opts);
  if (!c || bot.home && !posted(bot) && !holds(raid, bot, c, 2)) return false;
  // A local with some nerve left does not turn their back on somebody shooting at them. They shoot back, on the way to
  // something close by, or from where they are.
  const brave = bot.kind === 'scav' && canShoot(bot) && t - bot.alarmAt < 4 && bot.courage > BOT.BRAVE;
  if (brave && c.path?.length > BOT.BACKWARDS || !go(raid, bot, c, 'cover', c.path || null)) return false;
  if (brave) bot.alertUntil = Math.max(bot.alertUntil, t + 2.5);
  if (!opts?.not) bot.corner = 0;
  // A few steps are taken shooting. Further than that, some put their head down and run.
  const far = bot.path.length > BOT.DASH || raid.map.land?.entries && bot.path.length > 1, stung = now(raid) - bot.hurtAt < 1.5;
  // With nothing in the gun there is nothing to do but run.
  // Being shot at with nobody to shoot back at, there is nothing to walk for.
  bot.dash = !brave && (!canShoot(bot) || bot.kind === 'scav' && !bot.target && t - bot.alarmAt < 3 && bot.path.length > 2 || far && (opts?.run ?? raid.rng.chance(BOT.DASHES * (stung ? 1.6 : 1))));
  bot.nook = c.peek && { lean: !!c.peek.lean, hide: { x: c.x, y: c.y, z: c.z }, peek: c.peek, from: { ...threat }, until: now(raid) + (stands(raid, bot) ? 60 : 25) };
  return true;
}

/**
 * The first thing to do about somebody with a gun is to stop standing in the open. Unless they are on top of
 * you, or you were waiting for them behind something already.
 */
function engage(raid, bot) {
  const a = bot.actor, t = now(raid);
  if (t < bot.anchor || gap(a, bot.seen) < BOT.POINT_BLANK || bot.nook && t < bot.nook.until && gap(bot.nook.hide, a) < 3) return false;
  // Nobody is shooting at them yet. The first burst from where they stand, and then move.
  if (t - bot.alarmAt > 4 && raid.rng.chance(stands(raid, bot) ? pace(bot).FIRST_SHOT : BOT.FIRST_SHOT)) return false;
  if ((bot.kind === 'scav' || !stands(raid, bot)) && !raid.rng.chance(bot.skill.cover)) return false;
  return takeCover(raid, bot, bot.seen, BOT.COVER_NEAR) || !posted(bot) && takeCover(raid, bot, bot.seen, BOT.COVER_FAR);
}

const bleedsAtAll = (h) => PARTS.some((p) => h.parts[p].bleed);
/** Now, or later? They make up their mind once each time they get behind something: 0 is not worth the time, 1 is. */
function worthIt(raid, bot, need) {
  if (bot.mindAt !== bot.since) { bot.mindAt = bot.since; bot.mind = raid.rng.next(); }
  const near = bot.seen && gap(bot.seen, bot.actor) < BOT.PRESSED ? BOT.PRESSED_LESS : 1, ago = now(raid) - contact(bot);
  const watched = raid.bots.some((m) => m !== bot && m.actor.alive && allied(m, bot) && !isDown(m) && gap(m.actor, bot.actor) < 20 && ['fight', 'pin', 'peek'].includes(m.state));
  return bot.mind < need * (0.6 + 0.4 * bot.skill.craft) * near * (ago < 4 ? 0.6 : ago > 10 ? 1.4 : 1) * (watched ? 1.4 : 1);
}
/** Not empty, and not enough to go back out with. */
function runningLow(raid, bot, w) {
  const enough = weapon(w.id).magSize * BOT.TOP_UP, most = Math.max(w.mag, bot.actor.reserve || 0);
  return most < enough ? worthIt(raid, bot, 1.1 - most / enough) : !bot.actor.reserve && worthIt(raid, bot, BOT.NO_SPARE);
}
/** Behind something, with nobody they were fighting able to see them. What cover is for. */
const tucked = (raid, bot) => bot.state === 'hide' && now(raid) - bot.since > BOT.SETTLE && !(bot.seen && bot.seen.z === bot.actor.z && sees(raid, bot.actor, bot.seen));
/** Is somebody on their side on the move, or changing a magazine, and counting on them? */
function covering(raid, bot) {
  return raid.bots.some((m) => m !== bot && m.actor.alive && allied(m, bot) && gap(m.actor, bot.actor) < 25
    && (m.state === 'cover' || m.state === 'flank' || m.state === 'fix' || m.actor.weapon?.reloading > 0));
}
/** Those of theirs in the same fight, near enough to work with. */
const mates = (raid, bot) => raid.bots.filter((m) => m !== bot && m.squad && m.squad === bot.squad && m.actor.alive && !isDown(m) && !m.gone && m.seen && gap(m.actor, bot.actor) < BOT.STAND.WAVE);
/**
 * "Cover me." One of them gets down, to load or see to a wound or for a breather, and whoever of the others has been back
 * the longest looks out in their place, and puts rounds into where they last knew you to be until the first one is done.
 * One at a time: it keeps your head down, it does not bring everybody out at once.
 */
function coverMe(raid, bot) {
  if (bot.kind === 'scav' || !bot.squad || !inIt(raid, bot)) return;
  const t = now(raid), team = mates(raid, bot);
  if (team.some((m) => t - m.askedAt < BOT.STAND.ASK || ['peek', 'pin', 'fight'].includes(m.state))) return;
  const m = team.filter((q) => q.state === 'hide' && !q.job && inIt(raid, q) && hurtLevel(q.actor.health) < 0.5 && t - q.hurtAt > 4 && !(q.actor.weapon?.reloading > 0) && q.actor.weapon?.mag > 2).sort((x, y) => (y.nook ? 1 : 0) - (x.nook ? 1 : 0) || x.since - y.since)[0];
  if (!m) return;
  m.askedAt = t; m.coverUntil = t + BOT.STAND.COVER_FOR; m.until = Math.min(m.until, t + raid.rng.range(0.4, 1.4));
}
/** Is one of theirs on the move already? Then somebody has to stay and watch, and it is them. */
const theirTurn = (raid, bot) => { const team = mates(raid, bot); return !!team.length && team.some((m) => m.path && ['cover', 'flank', 'hunt'].includes(m.state) && !m.dash); };
/** The last of a team that came as more than one. */
const lastOne = (raid, bot) => bot.kind === 'contractor' && !bot.employer && bot.wasTeam && !raid.bots.some((m) => m !== bot && m.squad === bot.squad && m.actor.alive && !m.gone);
/** Whoever they were following is dead or gone home: the longest standing of them takes over, and the rest go with them. */
function succeed(raid, bot) {
  if (!bot.leader || bot.leader.actor.alive && !bot.leader.gone) return;
  const next = raid.bots.find((m) => m.squad === bot.squad && m.actor.alive && !m.gone && !m.employer), was = bot.leader;
  if (!next) { bot.leader = null; return; }
  if (next === bot) { bot.leader = null; bot.beat ||= was.beat; bot.orders ||= was.orders; bot.stop = was.stop; bot.leaving ||= was.leaving; } else bot.leader = next;
}
/** How they go about it: BOT.STAND for whoever does this for a living, BOT.LOCAL for the rest. */
const pace = (bot) => (bot.kind === 'scav' ? BOT.LOCAL : BOT.STAND);
/** In a fight with a player, from behind something. */
const stands = (raid, bot) => !bot.eager && !!bot.foe && !raid.drivers.get(bot.foe.id)?.skill;
/** Still in it: they know about where you are, it was not long ago, and there is something in the gun. */
const inIt = (raid, bot) => stands(raid, bot) && !!bot.seen && !bot.leaving && now(raid) - Math.max(contact(bot), bot.heardAt) < (lastOne(raid, bot) ? BOT.STAND.LAST : pace(bot).HOLD) && canShoot(bot);
/** Rounds coming in from somebody they have not laid eyes on. It is a fight all the same, and the others get to hear of it. */
function underFire(raid, bot, shooter) {
  if (bot.kind === 'scav' || bot.employer || bot.target || bot.foe?.id === shooter.id || !hostile(raid, bot.actor, shooter)) return;
  bot.foe = { id: shooter.id, x: bot.seen?.x ?? bot.actor.x, y: bot.seen?.y ?? bot.actor.y, at: -999, hx: -99, hy: -99, since: now(raid) };
}
/** Somewhere else to do it from. Not nearer: they are not in a hurry. Once in a while, right round the side. */
function shift(raid, bot) {
  const s = bot.seen, a = bot.actor, S = pace(bot); bot.corner = 0;
  if (!posted(bot) && raid.rng.chance(S.ROUND * bot.skill.craft * (mates(raid, bot).length ? 2 : 1))) {
    const p = flankOf(raid, bot, s, { x: a.x, y: a.y }), path = p && quietRoute(raid, bot, p, s);
    if (path && go(raid, bot, p, 'flank', path)) { bot.nook = null; return true; }
  }
  // You have gone quiet. A bit nearer each time, from one thing to the next, until there you are or there you are not.
  // Too far off to see or be seen is not in the fight either.
  const quiet = now(raid) - contact(bot) > S.PRESS, d = gap(a, s), near = !posted(bot) && (quiet || d > S.KEEP[1] + 2);
  if (quiet && near && d < S.KEEP[0] + 3) return comeBack(raid, bot);
  return takeCover(raid, bot, s, posted(bot) ? 8 : S.SHIFT, { not: { x: a.x, y: a.y, z: a.z }, keep: near ? [quiet ? 5 : S.KEEP[0], d - 2] : S.KEEP, run: true, sly: true }) || near && comeBack(raid, bot);
}

/**
 * Behind something they cannot shoot from. Rather than sit there: up to the first place with a view of where you were, a look,
 * and back again. One of them at a time, not when they are badly hurt, and not right on top of you.
 */
function stepOut(raid, bot, hurt) {
  const a = bot.actor, s = bot.seen, S = BOT.STAND; if (bot.kind === 'scav' || posted(bot) || hurt > 0.45 || a.z !== s.z || mates(raid, bot).some((m) => ['peek', 'pin', 'fight'].includes(m.state))) return false;
  const path = findPath(navFor(raid.map), a, s); if (!path) return false;
  const k = path.findIndex((q) => q.z === s.z && sees(raid, q, s)), at = path[k];
  if (k < 0 || k > S.OUT || gap(at, s) < S.KEEP[0] || !go(raid, bot, at, 'peek', path.slice(0, k + 1))) return false;
  bot.nook = { lean: false, hide: { x: a.x, y: a.y, z: a.z }, peek: { x: at.x, y: at.y, z: at.z }, from: { ...s }, until: now(raid) + 20 };
  bot.look = Math.atan2(s.y - at.y, s.x - at.x); return true;
}

/** Is somebody they came with still about? */
const company = (raid, bot) => !!bot.posse || !!bot.squad && raid.bots.some((m) => m !== bot && m.squad === bot.squad && m.actor.alive && !isDown(m) && gap(m.actor, bot.actor) < 22);
const allied = (a, b) => !!a.squad && a.squad === b.squad || !!a.posse && a.posse === b.posse;

/** Hurt, or out of rounds in the hand: right back, out of sight, to see to it. Then round another way. */
function pullBack(raid, bot) {
  const t = now(raid); if (posted(bot) || t - bot.pulledAt < 12 || !bot.seen) return false;
  bot.pulledAt = t;
  const p = awayFrom(raid, bot, bot.seen, [8, 22]);
  if (!p || bot.home && !holds(raid, bot, p, 2) || !go(raid, bot, p, 'cover', p.path)) return false;
  bot.nook = null; bot.dash = true; bot.lieLow = raid.rng.range(3, 6); bot.target = null; bot.lost = false;
  return true;
}
/** Patched up, loaded, and not finished with them. */
function comeBack(raid, bot) {
  const s = bot.seen; if (!s || !canShoot(bot)) return false;
  const from = { x: bot.actor.x, y: bot.actor.y }, p = raid.rng.chance(bot.skill.craft) && flankOf(raid, bot, s, from), path = p && quietRoute(raid, bot, p, s);
  if (path && go(raid, bot, p, 'flank', path)) return true;
  return go(raid, bot, { x: s.x, y: s.y, z: s.z }, 'hunt', quietRoute(raid, bot, s, s));
}

// --- losing their nerve ----------------------------------------------------------------------

/** Take some of a local's courage. True when that was the last of it. */
function frighten(raid, bot, much) {
  if (bot.kind !== 'scav') return false;
  const t = now(raid);
  bot.courage = Math.min(bot.pluck, bot.courage + (t - bot.courageAt) * BOT.MENDS) - much * (company(raid, bot) ? BOT.COMPANY : 1); bot.courageAt = t;
  if (bot.courage > 0) return false;
  // Most of them find out that they would sooner stay. A few run.
  if (canShoot(bot) && !raid.rng.chance(BOT.RUNS)) { bot.courage = BOT.BRAVE + 0.2; return false; }
  return true;
}

/** That is quite enough of that. Off, out of sight, to somebody they know if there is anybody. */
function bolt(raid, bot, from) {
  const t = now(raid);
  if (bot.home || running(bot) || t - bot.boltedAt < 8) return false;
  bot.boltedAt = t; dropJob(bot);
  const friend = !bot.fetched && !raid.bots.some((b) => b.posse) && raid.rng.chance(BOT.FETCH) && friendFor(raid, bot, from);
  const p = !friend && awayFrom(raid, bot, from, BOT.RUN), path = friend ? friend.path : p?.path;
  // Nowhere to run, or only straight down the barrel. A cornered rat has all the courage it needs.
  const bare = path && canShoot(bot) && path.slice(0, 14).filter((q) => q.z === from.z && sees(raid, q, from)).length > BOT.BARE * (friend ? 2 : 1);
  if (!path || bare || !go(raid, bot, path.at(-1), friend ? 'rally' : 'flee', path)) { bot.courage = 0.5; return false; }
  bot.friend = friend ? friend.bot : null;
  bot.seen ||= { x: from.x, y: from.y, z: from.z, at: t, vx: 0, vy: 0 };
  bot.target = null; bot.lost = false; bot.nook = null; bot.errand = null; bot.looting = null; bot.spots = null; bot.crouch = false; bot.posse = null;
  return true;
}

/**
 * Nothing left to shoot with, and somebody shooting. They run: out of sight, or failing that just away. Nobody stands
 * there, and nobody walks. Once they are out of it they press loose rounds, go looking for more, or go home.
 */
function getAway(raid, bot, from) {
  const t = now(raid), a = bot.actor; if (!from) return false;
  if (bot.path && (running(bot) || bot.state === 'cover' && bot.dash)) return true;
  if (t - bot.fledAt < 1) return false;
  bot.fledAt = t; bot.trouble = { x: from.x, y: from.y }; bot.shotsAt = t;
  if (bot.employer) return takeCover(raid, bot, from, BOT.COVER_FAR);
  let path = awayFrom(raid, bot, from, BOT.RUN)?.path;
  if (!path) {
    const nav = navFor(raid.map), here = gap(a, from); let best = 3;
    for (let k = 0; k < 16; k++) {
      const p = randomPoint(nav, raid.rng, { near: a, range: BOT.RUN[1] }), better = p ? gap(p, from) - here + (p.z !== from.z || !sees(raid, p, from) ? 8 : 0) : 0;
      if (better <= best) continue;
      const way = findPath(nav, a, p); if (way && way.length < 70 && way.every((q) => q.z !== from.z || gap(q, from) > Math.min(here, 5) * 0.6)) { path = way; best = better; }
    }
  }
  if (!path || !go(raid, bot, path.at(-1), 'flee', path)) return takeCover(raid, bot, from, BOT.COVER_FAR);
  dropJob(bot); bot.friend = null; bot.seen ||= { x: from.x, y: from.y, z: from.z, at: t, vx: 0, vy: 0 };
  Object.assign(bot, { target: null, lost: false, nook: null, errand: null, looting: null, spots: null, crouch: false });
  return true;
}

/** Got to them. Breath back, a word about where it is, and then they go together, if the other one is up for it. */
function huddle(raid, bot) {
  const f = bot.friend, t = now(raid); bot.friend = null; bot.fetched = true;
  const free = f && f.actor.alive && !f.target && !f.leaving && ['idle', 'walk', 'loot', 'listen', 'hide', 'camp'].includes(f.state);
  const at = bot.seen && { x: bot.seen.x, y: bot.seen.y, z: bot.seen.z };
  if (!free || !at || raid.bots.some((b) => b.posse)) return cower(raid, bot);
  const time = raid.rng.range(...BOT.HUDDLE), up = f.pluck > BOT.PLUCK[0] + 0.15 && canShoot(f) && (canShoot(bot) || f.pluck > 0.7);
  for (const [me, you] of [[bot, f], [f, bot]]) {
    wait(raid, me, time, 'huddle'); me.look = Math.atan2(you.actor.y - me.actor.y, you.actor.x - me.actor.x); me.crouch = true;
    me.seen = { ...at, at: t, vx: 0, vy: 0 }; me.looting = null; me.nook = null;
    me.posse = up ? { at, until: t + 75, first: bot } : null;
    me.courage = Math.max(me.courage, 0.35) + (up ? 0.3 : 0); me.courageAt = t; me.fetched = true;
  }
}
/** Down in a corner, being nobody. */
function cower(raid, bot) { wait(raid, bot, raid.rng.range(...BOT.COWER), 'hide'); bot.nook = null; bot.crouch = true; bot.look = openWay(raid, bot.actor); }

/** Only just behind it, and still getting down. A glimpse of you now is no reason to come straight back out. */
const settling = (raid, bot) => bot.state === 'hide' && now(raid) - bot.since < BOT.SETTLE && !sees(raid, bot.actor, bot.seen);
function setTarget(raid, bot, other) {
  const fresh = bot.target !== other.id;
  // Back in sight. Their aim starts again, exactly as if they had lost you altogether.
  if (bot.lost) { bot.lost = false; bot.onTarget *= 0.4; }
  bot.scan = null;
  bot.target = other.id;
  // The same one again, a moment later: the gun was already up.
  const same = bot.foe && bot.foe.id === other.id && now(raid) - bot.foe.at < BOT.READY;
  // How long they have been holding the same place, seen or not.
  const held = bot.foe && bot.foe.id === other.id && now(raid) - bot.foe.at < 12 && Math.hypot(bot.foe.hx - other.x, bot.foe.hy - other.y) < 2.5 ? bot.foe : { hx: other.x, hy: other.y, since: now(raid) };
  bot.foe = { id: other.id, x: other.x, y: other.y, at: now(raid), hx: held.hx, hy: held.hy, since: held.since }; bot.blind = 0;
  bot.seen = { x: other.x, y: other.y, z: other.z, at: now(raid), vx: other.vx, vy: other.vy };
  if (fresh) {
    bot.onTarget = same ? bot.onTarget * 0.6 : 0; bot.rest = 0; bot.burst = 0; shout(raid, bot, SHOUT.SPOT); alertSquad(raid, bot, other.id, bot.seen);
    // Somebody already holding a place shoots from it instead of walking out of it.
    bot.anchor = bot.state === 'pin' || bot.state === 'listen' || bot.state === 'peek' || bot.state === 'camp' ? now(raid) + (stands(raid, bot) ? raid.rng.range(...pace(bot).ANCHOR) : raid.rng.range(4, 8)) : 0;
    bot.fightEnds = now(raid) + raid.rng.range(...RAID.BREAK_OFF);
    bot.duckAt = now(raid) + bot.style.exposure * raid.rng.range(...(stands(raid, bot) ? pace(bot).LEAN : BOT.LEAN)); bot.errand = null; bot.spots = null; bot.spoils = null;
    // Caught with nothing next to them, nobody stands and thinks. Sideways, or down.
    if (!bot.nook) { bot.strafe = bot.anchor ? 0 : raid.rng.pick([-1, 1]); bot.crouch = !!bot.anchor && kneels(raid, bot); bot.strafeUntil = now(raid) + raid.rng.range(0.5, 1.5); }
    if (!rearm(bot) && getAway(raid, bot, bot.seen)) return;
    if (bot.state !== 'cover') { dropJob(bot); if (!settling(raid, bot) && engage(raid, bot)) return; }
  }
  if (!fresh && bot.squad && now(raid) - bot.reportedAt > 5) alertSquad(raid, bot, other.id, bot.seen);
  if (bot.state !== 'cover' && bot.state !== 'fix' && !settling(raid, bot)) bot.state = 'fight';
}

// One short, delayed message per listener. Store a sector at the time of the
// call. Never read the opponent's position again when delivering the report.
function sectorOf(raid, at, t) {
  const sector = (n, limit) => clamp(Math.floor(n / 4) * 4 + 2, .5, limit - .5);
  return { x: sector(at.x, raid.map.w), y: sector(at.y, raid.map.h), z: at.z, at: t, vx: 0, vy: 0 };
}
function alertSquad(raid, bot, id, at, sound = false) {
  if (!bot.squad && !bot.posse) return;
  const t = now(raid), a = bot.actor;
  if (bot.reportedId === id && t - bot.reportedAt < 2) return;
  bot.reportedAt = t; bot.reportedId = id;
  const stand = stands(raid, bot);
  const from = { x: a.x, y: a.y, z: a.z };
  const seen = sectorOf(raid, at, t);
  const call = { from, seen, id, stand, sound, flanked: false };
  for (const m of raid.bots) {
    if (m === bot || !allied(m, bot) || !m.actor.alive || m.gone || isDown(m) || m.target || m.report || m.deafUntil > t) continue;
    const d = gap(a, m.actor);
    if (sound && (d > BOT.STAND.WAVE || m.foe?.id !== id || posted(m))) continue;
    if (d > 30 && (!stand || d > BOT.STAND.TOLD || m.kind === 'scav' || m.employer || m.eager)) continue;
    m.report = { call, due: t + .4 + .5 * trait(m.actor, 18) + d * .005 };
  }
}

function brief(raid, mate) {
  const t = now(raid), msg = mate.report;
  if (!msg || t < msg.due) return;
  mate.report = null;
  const { call } = msg, { seen, from, id, stand, sound } = call;
  if (mate.target || mate.leaving || mate.called || mate.gone || mate.deafUntil > t || running(mate) ||
      mate.job || mate.saving || mate.windup || mate.state === 'rescue' || mate.state === 'huddle' ||
      t - seen.at > 2 || mate.truce.get(id) > t || mate.alertUntil > t ||
      Math.max(contact(mate), mate.heardAt, mate.hurtAt, mate.shotsAt, mate.seen?.at ?? -999) >= seen.at) return;
  if (sound && mate.foe?.id !== id) return;
  // New reports cannot repeatedly reroll a route or interrupt a withdrawal.
  const sameArea = mate.seen?.z === seen.z && gap(mate.seen, seen) < 5;
  if (mate.state === 'cover' || mate.path && (mate.state === 'hunt' || mate.state === 'flank') &&
      (sameArea || t < mate.repath)) return;
  const busy = mate.foe?.id === id && inIt(raid, mate) && ['hide', 'peek', 'pin', 'flank', 'hunt'].includes(mate.state);
  mate.heardAt = seen.at;
  mate.seen = { ...seen };
  if (sound) {
    if (mate.nook && gap(mate.nook.from, seen) > 8) mate.nook = null;
    if (mate.state === 'hide') mate.until = Math.min(mate.until, t + raid.rng.range(1, 3));
    return;
  }
  // Associate a report with a squad pursuit, never with the shooter's own
  // recognition, ready bonus, held grenade timer or direct target lock.
  if (stand && mate.kind !== 'scav' && mate.foe?.id !== id)
    mate.foe = { id, x: seen.x, y: seen.y, at: -999, hx: -99, hy: -99, since: t };
  if (busy || mate.state === 'peek') return;
  mate.errand = null; mate.spots = null; mate.looting = null; mate.handsIn = false;
  if (gap(mate.actor, from) > 30) {
    if (['walk', 'idle', 'loot', 'investigate'].includes(mate.state)) {
      wait(raid, mate, raid.rng.range(1, 2), 'listen');
      mate.look = Math.atan2(seen.y - mate.actor.y, seen.x - mate.actor.x);
    }
    return;
  }
  if (!call.flanked && raid.rng.chance(mate.style.flank * mate.skill.craft) &&
      !raid.bots.some(m => m !== mate && allied(m, mate) && m.actor.alive && m.state === 'flank')) {
    const p = flankOf(raid, mate, seen, from), path = p && quietRoute(raid, mate, p, seen);
    if (path && go(raid, mate, p, 'flank', path)) { call.flanked = true; return; }
  }
  if (stand && mate.kind !== 'scav' && takeCover(raid, mate, seen, BOT.COVER_FAR, { keep: BOT.STAND.KEEP, run: true })) return;
  if (mate.actor.z !== seen.z || !sees(raid, mate.actor, seen)) {
    const near = randomPoint(navFor(raid.map), raid.rng, { near: from, range: 5 });
    if (near && go(raid, mate, near, 'hunt', raid.rng.chance(mate.skill.craft) ? quietRoute(raid, mate, near, seen) : null)) return;
  }
  pin(raid, mate, raid.rng.range(4, 7));
  mate.volley = 0; // Listen and watch first, no automatic fire on a callout.
}

export function hurtLevel(h) {
  const t = h.parts[PART.THORAX], d = h.parts[PART.HEAD], s = h.parts[PART.STOMACH];
  return 1 - Math.min(t.hp / t.max, d.hp / d.max, 0.3 + 0.7 * s.hp / s.max);
}

/** Working a corner: weight on one foot, gun round the edge of it, and nothing else. */
const leaning = (raid, bot) => !!bot.nook?.lean && ['peek', 'pin', 'fight'].includes(bot.state) && now(raid) < bot.nook.until && gap(bot.nook.peek, bot.actor) < 0.6;

/** Is there room for one more at this fight? A gunshot is news, not a dinner bell. */
function roomFor(raid, bot, at) {
  // A squad counts once, and squads and locals are counted apart: a local who got there first is no
  // reason for contractors to stay at home.
  const hired = bot.kind === 'contractor', most = (hired ? RAID.SQUADS : RAID.CURIOUS)[raid.map.danger];
  const party = bot.squad || `one${bot.actor.id}`, there = new Set();
  for (const b of raid.bots) {
    if (b === bot || !b.actor.alive || b.employer || (b.kind === 'contractor') !== hired) continue;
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

/**
 * In a fight with you and you have slipped away: your own feet give you away. Whoever hears them knows roughly where you are
 * now, and so do those they came with who are near enough to be waved over. Go quietly and they have nothing to go on.
 */
function keepTrack(raid, bot, s, source) {
  if (bot.foe?.id !== source.id || bot.kind === 'scav' || bot.employer || !inIt(raid, bot)) return;
  const t = now(raid), at = { x: s.x, y: s.y, z: s.z ?? bot.actor.z };
  // A hunt has a shared trail. Delay the marker too, or it bypasses the radio.
  if (!bot.pendingClue && bot.squad && raid.hunts?.has(bot.squad))
    bot.pendingClue = { id: source.id, seen: sectorOf(raid, at, t) };
  alertSquad(raid, bot, source.id, at, true);
  bot.heardAt = t;
  if (bot.seen.z === at.z && gap(bot.seen, at) < BOT.STAND.MOVED) return;
  bot.seen = { ...bot.seen, ...at, vx: 0, vy: 0 };
  if (bot.nook && gap(bot.nook.from, at) > 8) bot.nook = null;
  if (bot.state === 'hide' && !bot.job) bot.until = Math.min(bot.until, t + raid.rng.range(1, 3));
}

/** Called for every sound this bot can actually hear. */
export function hear(raid, bot, s, source) {
  if (now(raid) < bot.deafUntil || !bot.actor.alive || isDown(bot) || bot.state === 'rescue' || bot.job?.kind === 'lift' || running(bot) || bot.state === 'huddle' || bot.job?.kind === 'heal' && !bot.job.still) return;
  if (source && !hostile(raid, bot.actor, source)) return;
  if (s.kind === NOISE.VOICE || s.kind === NOISE.WOUND) return;
  thirdParty(raid, bot, source, s);
  if (bot.target) return;
  if (source) keepTrack(raid, bot, s, source);
  const loud = s.kind === NOISE.GUNSHOT || s.kind === NOISE.BLAST;
  // Lunch can wait. Rounds for an empty gun cannot, and nor does anybody start again for every shot of a fight they
  // already know about: they never got a magazine full that way.
  if (bot.state === 'fix') {
    const w = bot.actor.weapon, dry = bot.job?.kind === 'pack' && (!w || w.mag === 0 || bot.actor.reserve === 0);
    if (dry || gap(s, bot.actor) > BOT.HANDS_FULL && (!loud || now(raid) - bot.shotsAt < RAID.SAME_FIGHT_SECONDS)) { if (loud) { bot.shotsAt = now(raid); bot.trouble = { x: s.x, y: s.y }; } return; }
  }
  if (bot.state === 'fix') { bot.state = bot.job?.back || 'idle'; bot.until = 0; bot.handsAt = now(raid); dropJob(bot); }
  // Reloading, right where they were pinned a moment ago: that is the time to move.
  if (s.kind === NOISE.RELOAD && (bot.state === 'pin' || bot.state === 'cover' || bot.state === 'peek') && bot.seen && gap(s, bot.seen) < 7 && gap(bot.seen, bot.actor) < 24
    && raid.rng.chance(bot.skill.nerve * bot.skill.craft) && go(raid, bot, { x: bot.seen.x, y: bot.seen.y, z: bot.seen.z }, 'hunt')) { bot.nook = null; return; }
  // Already dealing with somebody. A noise says where to look, not to drop everything.
  if (bot.state === 'cover' || bot.state === 'peek' || bot.state === 'pin' || bot.state === 'flank' || bot.state === 'hunt') return;
  if (!loud && bot.employer) { if (gap(s, bot.actor) < 14) { bot.look = Math.atan2(s.y - bot.actor.y, s.x - bot.actor.x); bot.glanceAt = now(raid) + 1.5; } return; }
  if (!loud) { murmur(raid, bot, s); return; }
  bot.look = Math.atan2(s.y - bot.actor.y, s.x - bot.actor.x);
  // Not theirs to go and see about.
  if (bot.employer) { bot.glanceAt = now(raid) + 2; return; }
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

/**
 * A door somebody has wedged. Round by another way if there is one worth walking. Otherwise whoever was after somebody
 * steps back and watches it, as they have to come out some time, and whoever was only passing goes somewhere else.
 */
export function shutOut(raid, bot, d) {
  const a = bot?.actor, t = now(raid); if (!a || !bot.skill || !bot.path) return;
  const door = { x: d.x, y: d.y, z: a.z }, goal = bot.goal, after = ['hunt', 'investigate', 'search', 'flank'].includes(bot.state), nav = navFor(raid.map);
  // Stopped by the same one twice: the way round is no way round.
  const again = bot.barred?.some((o) => o.id === d.id && o.until > t);
  // Every one they have tried, or two of them in a row would send somebody back and forth.
  bot.barred = [...(bot.barred || []).filter((o) => o.until > t && o.id !== d.id), { ...d, ...door, until: t + BOT.BARRED }];
  const round = goal && !again && findPath(nav, a, goal, roughGround(raid, bot));
  if (round && round.length < BOT.ROUND_BY && !round.some((p) => bot.barred.some((o) => overlaps(o, p, 0.1)))) { bot.path = round; bot.step = 0; bot.stuck = 0; return; }
  if (!after) { wait(raid, bot, raid.rng.range(1, 2.5)); return; }
  const near = { x: a.x, y: a.y, z: a.z };
  for (let k = 0; k < 12; k++) {
    const p = randomPoint(nav, raid.rng, { near, range: 6 });
    if (!p || p.z !== a.z || gap(p, door) < 3 || !sees(raid, p, near) || !clearWalk(nav, a, p)) continue;
    // The fallback route must obey the same closed-door constraint as the
    // detour. Static navigation deliberately leaves operable doors open.
    const path=findPath(nav,a,p,roughGround(raid,bot));
    if (!path || path.some(q=>bot.barred.some(o=>overlaps(o,q,.1)))) continue;
    if (!go(raid, bot, p, 'camp',path)) break;
    bot.watch = door; bot.lieLow = raid.rng.range(12, 25); return;
  }
  wait(raid, bot, raid.rng.range(5, 9), 'listen'); bot.look = Math.atan2(door.y - a.y, door.x - a.x);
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
    // They have no more use for it. Once it has been quiet for a moment. What is on one of you is left for you.
    if (!bot.home && !bot.employer && !bot.full && !g.touched && raid.names.get(g.corpse)?.kind !== 'player' && raid.rng.chance(BOT.PICKINGS)) bot.spoils ||= `c${g.corpse}`;
    return true;
  }
  return false;
}

// The impact suggests a sector. Project a short distance on the victim's floor.
// An inferred direction is not a fresh sighting for aimed or suppressive fire.
const sector = (dir) => Math.round(dir / (Math.PI / 12)) * (Math.PI / 12);
function impactClue(at, dir, bot) {
  const angle = sector(dir), distance = 10 + 4 * trait(bot.actor, 24);
  return { x: at.x + Math.cos(angle) * distance, y: at.y + Math.sin(angle) * distance,
    z: at.z, at: -999, vx: 0, vy: 0 };
}

/** Somebody they were with went down in front of them. They know which way it came from. */
export function witness(raid, dead) {
  const dir = dead.killer?.dir;
  let n = 0;
  for (const bot of raid.bots) {
    const a = bot.actor;
    if (a === dead || !a.alive || a.z !== dead.z || gap(a, dead) > 18) continue;
    if (visibilityOf(raid.map, a, { id: -1, x: dead.x, y: dead.y, z: dead.z, stance: STANCE.STAND }) === SEEN.NONE) continue;
    bot.bodies.add(dead.id);
    if (n >= 2 || isDown(bot) || running(bot) || bot.job?.kind === 'heal' || hostile(raid, a, dead)) continue;
    if (bot.target || !Number.isFinite(dir) || dead.killer.bled) { frighten(raid, bot, BOT.FRIEND_DOWN); continue; }
    bot.seen = impactClue(dead, dir, bot);
    bot.look = Math.atan2(bot.seen.y - a.y, bot.seen.x - a.x); bot.errand = null; dropJob(bot);
    n++;
    if (frighten(raid, bot, BOT.FRIEND_DOWN) && bolt(raid, bot, bot.seen)) continue;
    if (!takeCover(raid, bot, bot.seen, 10)) pin(raid, bot, raid.rng.range(4, 8));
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
  bot.incoming = bearing; bot.alarmAt = t;
  bot.alertUntil = Math.max(bot.alertUntil, t + (hit ? 1.25 : .8));
}

/** Being shot tells you which way to look, and that standing still was a mistake. */
export function onHurt(raid, bot, dir, shooter) {
  if (!bot.actor.alive || isDown(bot)) return;
  bot.hurtAt = now(raid);
  dir = sector(dir);
  bot.look = dir;
  if (shooter && hostile(raid,bot.actor,shooter)) reactToFire(bot,bot.hurtAt,dir,true);
  if (raid.rng.chance(0.3)) shout(raid, bot, SHOUT.HURT);
  if (running(bot) || bot.called) return;
  if (shooter && !bot.target && bot.blind <= 0 && !lowOnRounds(bot) && hostile(raid, bot.actor, shooter)) bot.blind = raid.rng.int(...BOT.BLIND);
  if (shooter && hostile(raid, bot.actor, shooter) && frighten(raid, bot, BOT.HIT) && bolt(raid, bot, bot.target ? bot.seen : { x: bot.actor.x + Math.cos(dir) * 12, y: bot.actor.y + Math.sin(dir) * 12, z: bot.actor.z })) return;
  if (shooter && hostile(raid, bot.actor, shooter) && !rearm(bot) && getAway(raid, bot, bot.target ? bot.seen : { x: bot.actor.x + Math.cos(dir) * 12, y: bot.actor.y + Math.sin(dir) * 12, z: bot.actor.z })) return;
  // Hit at the corner: off it, that instant, and not back in a hurry.
  if (bot.state === 'fight' && stands(raid, bot) && (bot.kind !== 'scav' || raid.rng.chance(bot.skill.cover))) {
    const n = bot.nook, late = raid.rng.range(...pace(bot).STUNG);
    if (n && gap(n.hide, bot.actor) < 3 && go(raid, bot, n.hide, 'cover', [n.hide])) { bot.dash = true; bot.lieLow = late; bot.target = null; bot.lost = false; bot.seen.at = now(raid); return; }
    if (bot.seen && gap(bot.actor, bot.seen) > BOT.POINT_BLANK && (takeCover(raid, bot, bot.seen, BOT.COVER_NEAR, { run: true }) || !posted(bot) && takeCover(raid, bot, bot.seen, BOT.COVER_FAR, { run: true }))) { bot.lieLow = late; return; }
  }
  if (bot.state === 'fight' && !bot.nook && tooExposed(raid, bot) && bot.seen && takeCover(raid, bot, bot.seen, BOT.COVER_FAR)) return;
  if (!bot.target && shooter) {
    dropJob(bot);
    bot.seen = impactClue(bot.actor, dir, bot);
    bot.errand = null; underFire(raid, bot, shooter);
    if (takeCover(raid, bot, bot.seen, 9, { run: flatOut(raid, bot) }) || !posted(bot) && takeCover(raid, bot, bot.seen, 16, { run: flatOut(raid, bot) }) || bot.path) return;
    // Nowhere to go. They used to carry on as if nothing had happened, and could be shot again and again like that.
    wait(raid, bot, raid.rng.range(3, 6), 'listen'); bot.crouch = true; bot.look = dir;
  }
}

/** Caught in the open and hit: a craftier one does not wait to be hit again. */
const tooExposed = (raid, bot) => gap(bot.actor, bot.seen || bot.actor) > BOT.POINT_BLANK && raid.rng.chance(bot.skill.cover * BOT.EXPOSED);

/** How much a near miss is still on their mind, 0 to 1. */
const rattled = (raid, bot) => bot.rattled * Math.max(0, 1 - (now(raid) - bot.rattledAt) / RAID.RATTLED_FADE);

/**
 * A player's round went past close enough to hear. It says which way it came from, not from how far.
 * Nobody goes looking because of it: the gunshot itself already did that, once, in hear().
 */
export function nearMiss(raid, bot, round, shooter) {
  const a = bot.actor, t = now(raid);
  if (!a.alive || isDown(bot) || t - bot.rattledAt < 0.12 || !hostile(raid, a, shooter)) return;
  bot.rattled = Math.min(1, rattled(raid, bot) + RAID.RATTLED); bot.rattledAt = t;
  const way = Math.atan2(-round.dy, -round.dx);
  reactToFire(bot,t,way,false);
  if (running(bot) || bot.called) return;
  if (!bot.target && bot.blind <= 0 && !lowOnRounds(bot) && raid.rng.chance(bot.skill.nerve)) bot.blind = raid.rng.int(...BOT.BLIND);
  if (frighten(raid, bot, BOT.MISS) && bolt(raid, bot, bot.target ? bot.seen : { x: a.x + Math.cos(way) * 12, y: a.y + Math.sin(way) * 12, z: a.z })) return;
  if (!rearm(bot) && getAway(raid, bot, bot.target ? bot.seen : { x: a.x + Math.cos(way) * 12, y: a.y + Math.sin(way) * 12, z: a.z })) return;
  if (bot.job && bot.job.kind !== 'heal') { bot.state = 'idle'; dropJob(bot); }
  if (bot.state === 'fix' || bot.state === 'cover') return;
  // A good place to sit, until the rounds come in the open side of it. Then it is not cover, and they get out of it.
  const found = (bot.state === 'hide' || bot.state === 'camp' || bot.state === 'pin') && !bot.nook && !bot.target && sees(raid, a, { x: a.x + Math.cos(way) * 4, y: a.y + Math.sin(way) * 4, z: a.z });
  if (bot.state === 'camp' && !found) return;
  if (bot.target) {
    // Enough of it and they get down, the nervous ones sooner.
    if (bot.state === 'fight' && bot.seen && bot.rattled > 0.55 && raid.rng.chance(0.4 * (1.25 - bot.skill.nerve))) takeCover(raid, bot, bot.seen, 9);
    return;
  }
  if (!found && bot.state !== 'idle' && bot.state !== 'walk' && bot.state !== 'loot' && bot.state !== 'listen' && bot.state !== 'investigate' && bot.state !== 'search') return;
  const from = { x: a.x + Math.cos(way) * 12, y: a.y + Math.sin(way) * 12, z: a.z };
  bot.look = way; bot.errand = null; bot.looting = null;
  bot.seen = { ...from, at: -999, vx: 0, vy: 0 }; underFire(raid, bot, shooter);
  if (takeCover(raid, bot, from, 9, { run: flatOut(raid, bot) })) return;
  wait(raid, bot, raid.rng.range(3, 6), 'listen'); bot.crouch = true;
}

/** How far this one can pick a player out, and how far off that player is, both as the picture sees it. */
function sightFactor(raid, bot, night, dark) {
  const map = raid.map;
  // Night vision makes up for the dark. It does not make them see further than by day.
  if (goggled(raid, bot.actor)) return 1;
  if (map.light === 'dark' || (map.basement != null && bot.actor.z === map.basement)) return dark;
  const light = raid.daylight ?? (map.light === 'night' ? 0 : 1);
  return night + (1-night)*light;
}
function spots(raid, bot) {
  const optic = bot.actor.weapon?.mods?.optic?.id;
  return RAID.SPOTS[bot.kind] * (RAID.SPOTS_WITH[optic] || 1) * sightFactor(raid, bot, RAID.SPOTS_LIGHT.night, RAID.SPOTS_LIGHT.dark);
}
const across = (a, o) => Math.hypot((a.x - o.x) * RAID.PICTURE, a.y - o.y);

// The 4.5 m player awareness circle is not a second pair of eyes.
// Keep peripheral cues at the sides, but require near contact behind.
function perception(raid,bot,o,reach) {
  const a=bot.actor, v=visibilityOf(raid.map,a,o);
  if (v===SEEN.NONE) return v;
  if (v===SEEN.AWARE && gap(a,o)>1.5 &&
      (o.x-a.x)*Math.cos(a.aim)+(o.y-a.y)*Math.sin(a.aim)<0) return SEEN.NONE;
  // The shared foliage rule assumes switched-on equipment is visible.
  // For AI, check the unlit silhouette when the emitter itself is hidden.
  if (!o.z && raid.map.land && !o.weapon?.dark && (o.weapon?.mods?.light || o.weapon?.mods?.laser)) {
    const eye=shoulderOf(a);
    const {x,y,vx,vy,stance,alive}=o;
    if (concealed(raid.map,eye.x,eye.y,{x,y,vx,vy,stance,alive,weapon:{sinceShot:o.weapon.sinceShot}}) &&
        !illuminated(raid,bot,o,reach ?? spots(raid,bot))) return SEEN.NONE;
  }
  return v;
}

// A glimpse starts a brief sweep of a sector. No identity, coordinates,
// squad call or incoming-fire bonus until a person is actually recognised.
const canScan = new Set(['idle','walk','investigate','search','camp','hide','loot']);
function investigate(bot,t,bearing) {
  if (bot.target || bot.job || t<bot.alertUntil || (bot.scan && t<bot.scan.until)) return;
  if (!canScan.has(bot.state)) return;
  bot.scan={ at:t, until:t+1.6, bearing:Math.round(bearing/.45)*.45 };
}

function sense(raid, bot) {
  const a = bot.actor;
  const t = now(raid);
  const dark = sightFactor(raid, bot, .8, .62);
  const sight = bot.skill.sight * dark, eyes = spots(raid, bot);
  let best = null, bestScore = Infinity;
  // Eyes on the ground in front of them. Only somebody they all but run into gets their attention.
  const blind = running(bot) || bot.state === 'huddle' ? (t - bot.boltedAt < 1.2 ? 0 : BOT.POINT_BLANK) : Infinity;

  const third = bot.truce.size > 0 && threeWay(raid, bot);   // asked once, before anybody is looked at
  for (const o of raid.world.actors.values()) {
    if (o === a || !o.alive || !hostile(raid, a, o)) continue;
    if (o.kind !== 'player' && bot.truce.get(o.id) > t && !quarrel(raid, bot, raid.drivers.get(o.id) || {}, third)) continue;
    // Those who work for a player are seen from as far off as one, and see as far.
    const you = o.kind === 'player' || !!(o.hired || a.hired), d = you ? across(a, o) : gap(a, o);
    // They are warier of you than of each other, or the map empties itself before you have crossed the
    // road. But never from further off than you could have seen them.
    let far = you ? eyes * (t - bot.hurtAt < 6 ? RAID.SPOTS_STUNG : bot.target === o.id ? RAID.SPOTS_HOLD : 1) : sight * 0.45;
    // Local darkness shortens recognition distance, never hearing or close awareness.
    if (d <= far) far *= through(raid, o); // and so does fog, rain and snow
    if (raid.map.powerCuts && d<=far) far *= recognition(raid.map,o,raid.daylight);
    if (d > Math.min(far, blind)) { bot.notice.delete(o.id); continue; }
    const v = perception(raid,bot,o,eyes);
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
    const firing = o.weapon?.sinceShot < .36 && (flash?.flare ?? flash?.loud ?? weapon(o.weapon.id).hush ?? 1) > .4;
    // How forgiving the map is ends where the shooting starts: whoever is firing at them is looked for in earnest.
    const firedOn = you && t - bot.alarmAt < BOT.STUNG && Math.abs(angleDelta(bearing, bot.incoming)) < BOT.STUNG_CONE;
    // A lit floor can draw attention without outlining the person holding the lamp.
    const lens=v===SEEN.SEEN&&smartTier(o.inv?.equip)?1+.20*gloom(raid,o.z):1;
    const lit = Math.max(lens,v === SEEN.SEEN && (o.weapon?.mods?.laser || o.weapon?.mods?.light) && illuminated(raid,bot,o,eyes) ? 1 + GLINT.PLAIN * gloom(raid, a.z) : 1);
    const cue = Math.max(lit, incoming ? 1.65 : firing && v === SEEN.SEEN ? 1.38 : 1);
    const f = bot.foe, ready = you && f && f.id === o.id && t - f.at < BOT.READY && Math.hypot(f.x - o.x, f.y - o.y) < BOT.READY_ROOM ? 0.6 : 0;
    // Cloth delays initial recognition only. Never erase a known position.
    const rate = incoming || ready || bot.target===o.id ? 1 : recognitionRate(raid.map,o,d,speed);
    // A peripheral cue can prompt a turn, never positive identification.
    // A new quiet silhouette needs a second look even at arm's length.
    const prior=bot.notice.get(o.id) || 0;
    const firstGlimpse = !prior && !ready && !incoming && !firing && !firedOn;
    const limit = v===SEEN.AWARE ? .55 : firstGlimpse ? .65 : 1.2;
    const n = Math.min(limit, Math.max(ready, prior) +
      (THINK_EVERY * SIM.DT / bot.skill.react) * ease * cue * rate * arriving(raid, o) / (firedOn || you && firing && v === SEEN.SEEN && d < BOT.PLAIN ? 1 : Math.min(BOT.SLOW_EYES, mercy(raid, o, bot))));
    bot.notice.set(o.id, n);
    if (n < 1) {
      if (n>.4 && !bot.target) investigate(bot,t,bearing);
      continue;
    }
    thirdParty(raid, bot, o, o);
    const score = d * (o.id === bot.target ? 0.6 : 1) * (incoming ? .5 : 1);
    if (score < bestScore) { bestScore = score; best = o; }
  }

  if (best && bot.employer && !mayFire(raid, bot)) {
    bot.look = Math.atan2(best.y - a.y, best.x - a.x); bot.glanceAt = t + 1;
    if (bot.target) { bot.target = null; bot.lost = false; bot.state = 'idle'; bot.until = 0; }
    return;
  }
  if (best) { setTarget(raid, bot, best); return; }
  if (bot.target) {
    // Lost them. Remember where, and decide whether to go and look.
    const o = raid.world.actors.get(bot.target), done = o && (!o.alive || outOfIt(raid, o));
    if (done && raid.rng.chance(0.4)) shout(raid, bot, SHOUT.DOWN);
    // Gone behind a post for a moment is not gone. Without this, somebody at the edge of sight was lost and found
    // six times a second, and the whole fight began again each time. They cannot shoot meanwhile, or see where you went.
    if (o && !done && bot.state === 'fight' && t - bot.seen.at < RAID.HOLD_ON) { bot.lost = true; return; }
    bot.target = null; bot.lost = false;
    // On the ground and not dead means somebody is coming for them. Those who know their work wait for that.
    if (done && o.alive && bot.seen && bot.kind !== 'scav' && raid.rng.chance(bot.skill.craft)) { pin(raid, bot, raid.rng.range(...RAID.BAIT)); bot.volley = 0; return; }
    if (done) { if (o.kind !== 'player' && !bot.home && !bot.employer && raid.rng.chance(BOT.SPOILS)) { bot.spoils = `c${o.id}`; bot.passed.delete(bot.spoils); } bot.seen = null; bot.state = 'idle'; bot.until = t + raid.rng.range(1.5, 4); return; }
    if (bot.state !== 'fight') return;
    const ahead = { x: bot.seen.x + bot.seen.vx * 0.8, y: bot.seen.y + bot.seen.vy * 0.8, z: bot.seen.z };
    const with_ = raid.bots.some((b) => b !== bot && allied(b, bot) && b.state === 'flank');
    // Somebody is already on their way round: keep them looking this way.
    if (with_ || bot.nook && t < bot.nook.until || raid.rng.chance(bot.skill.craft * 0.5)) { pin(raid, bot, raid.rng.range(3, 6)); return; }
    // Out of sight is not gone. Either somewhere to watch it from, or round the side, or straight after them.
    if (gap(a, bot.seen) > 7 && raid.rng.chance(bot.skill.craft * 0.6) && takeCover(raid, bot, bot.seen, BOT.COVER_NEAR)) return;
    if (raid.rng.chance(bot.skill.nerve) && !lowOnRounds(bot) && (raid.rng.chance(bot.skill.craft * 0.6) ? comeBack(raid, bot) : go(raid, bot, ahead, 'hunt'))) return;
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
  if (next && !justSearched(raid, bot, next) && go(raid, bot, next, 'search')) return;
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
  if (lastOne(raid, bot)) return true;
  // A bag full of other people's things is what they came for.
  if (calledIt(raid, bot, raid.bots.filter((m) => m === bot || bot.squad && m.squad === bot.squad && m.actor.alive && !m.gone))) return true;
  // A cautious looter banks a good haul sooner. A greedy one risks another stop.
  const crew = bot.section?.members || [bot];
  const risk = trait(bot.actor, 31);
  const bank = bot.kind === 'scav' ? share > .16 : share > bot.leaveAt * RAID.LEAVE_EARLY;
  if (crew.some(m => m.actor.alive && !m.gone && !m.actor.health.down &&
      ((bank && m.haul > 20000 + risk*40000) || (!m.meds && hurtLevel(m.actor.health) > .65)))) return true;
  if (bot.kind === 'scav') return false;
  // Looked for rounds, and there are none to be had. That is the day over.
  if (bot.spentAt && now(raid) - bot.spentAt > BOT.SPENT) return true;
  if ((bot.section || bot).orders?.done && share > bot.leaveAt * ORDERS.DONE) return true;
  return share > bot.leaveAt || (share > bot.leaveAt * RAID.LEAVE_EARLY && (bot.full || !canShoot(bot) && !bot.loose || (hurt > 0.5 && !bot.meds)));
}

/** An arm or a leg that does not work: put it right when there is time to stand still for it, and take something for it when there is not. */
function mendLimb(raid, bot) {
  const a = bot.actor, t = now(raid), L = BOT.LIMB, last = Math.max(contact(bot), bot.hurtAt);
  if (canMend(bot) && t - last > L.QUIET && t - bot.shotsAt > L.HUSH && t - bot.mendAt > L.AGAIN
    && !raid.bots.some((m) => m !== bot && m.actor.alive && !m.gone && allied(m, bot) && gap(m.actor, a) < L.NEAR && (m.target || m.state === 'fight' || m.job?.still))) {
    // Not out in the open, if they know which way it came from.
    const from = bot.seen?.z === a.z ? bot.seen : bot.trouble && { ...bot.trouble, z: a.z };
    if (from && t - bot.dressAt > L.QUIET && gap(from, a) < 45 && sees(raid, a, from)) { bot.dressAt = t; if (takeCover(raid, bot, from, 12)) return true; }
    bot.mendAt = t;
    if (treat(raid, bot, true)) { coverMe(raid, bot); return true; }
  }
  return t - last > L.LULL && (t - last < L.STILL_ON || bot.state === 'leave') && dull(raid, bot);
}

function decide(raid, bot) {
  const a = bot.actor, t = now(raid), w = a.weapon;
  const hurt = hurtLevel(a.health);
  const bleeding = PARTS.some((p) => a.health.parts[p].bleed === BLEED.HEAVY);
  if (bot.posse && t > bot.posse.until) bot.posse = null;
  if (bot.pendingClue && t - bot.pendingClue.seen.at >= .6) {
    const { id, seen } = bot.pendingClue;
    bot.pendingClue = null;
    if (bot.foe?.id === id && t - seen.at < 2) clue(raid, bot, seen, seen.at);
  }
  if (bot.report) brief(raid, bot);
  succeed(raid, bot); if (!bot.wasTeam && bot.squad && !bot.employer && raid.bots.some((m) => m !== bot && m.squad === bot.squad)) bot.wasTeam = true;
  if (!spent(bot)) bot.spentAt = 0; else if (!bot.spentAt && !bot.target) { if (!rearm(bot)) bot.spentAt = t; }
  if (running(bot)) {
    // Whoever they are running to does not stand still either.
    const f = bot.friend;
    if (bot.path && bot.state === 'rally' && f && t > bot.repath) { if (!f.actor.alive) bot.friend = null; else if (gap(f.actor, bot.goal) > 4) go(raid, bot, { x: f.actor.x, y: f.actor.y, z: f.actor.z }, 'rally'); }
    if (bot.state === 'rally' && f && f.actor.z === a.z && gap(f.actor, a) < 3 && sees(raid, a, f.actor)) { bot.path = null; huddle(raid, bot); return; }
    if (bot.path) return;
    if (bot.state === 'rally' && f && gap(f.actor, a) < 6) huddle(raid, bot); else { bot.friend = null; cower(raid, bot); }
    return;
  }
  if (bot.state === 'huddle') {
    if (t < bot.until) return;
    bot.crouch = false;
    const p = bot.posse, first = p && p.first === bot;
    // One goes in the way it was, the other round the side.
    if (p && (first ? roomFor(raid, bot, p.at) : p.first.actor.alive)) {
      const side = !first && flankOf(raid, bot, p.at, p.first.actor), way = side && quietRoute(raid, bot, side, p.at), near = randomPoint(navFor(raid.map), raid.rng, { near: p.at, range: 5 }) || p.at;
      if (way && go(raid, bot, side, 'flank', way) || go(raid, bot, near, 'investigate')) return;
    }
    bot.posse = null; cower(raid, bot);
    return;
  }

  const foe = bot.target && raid.drivers.get(bot.target);
  if (foe?.skill && !foe.employer && !bot.employer && foe.actor.alive && (t > bot.fightEnds || hurt > 0.3) && !quarrel(raid, bot, foe)) { breakOff(raid, bot, foe); return; }

  if (bot.state === 'fight') {
    const dry = !w || w.mag === 0 || w.reloading > 0 || w.jam > 0, empty = !canShoot(bot), d = bot.seen ? gap(a, bot.seen) : 99;
    // Click. Close up, a pistol in the hand is quicker than a magazine.
    if (dry && (empty || d < 14 && (w.mag === 0 || w.jam > 0) && raid.rng.chance(bot.skill.craft)) && draw(bot, 'sidearm')) return;
    if (empty) {
      if (frighten(raid, bot, BOT.EMPTY) && bolt(raid, bot, bot.seen)) return;
      if (getAway(raid, bot, bot.seen)) return;
    }
    // Don't start another throw or wait out the exposure timer with an unusable gun.
    // Prefer the corner we just stepped out from over a fresh dash across the room.
    if (dry && !empty && !bot.windup && bot.seen && t >= (bot.reloadCoverAt ?? 0)) {
      bot.reloadCoverAt = t + .9;
      const n = bot.nook;
      const back = n && t < n.until && gap(a, n.hide) < 3 && !sees(raid, n.hide, bot.seen)
        && clearWalk(navFor(raid.map), a, n.hide) && go(raid, bot, n.hide, 'cover', [n.hide]);
      if (back || takeCover(raid, bot, bot.seen, BOT.COVER_NEAR, {safe:true, keep:[Math.max(1, d-2),d+10]})) {
        if (back) bot.dash = false;
        shout(raid, bot, SHOUT.RELOAD);
        return;
      }
    }
    if (bot.windup || (!dry && flushOut(raid, bot, () => false))) return;
    // Smoke first, if there is any, and off behind it.
    if (hurt > BOT.PULL_BACK && !posted(bot) && t - bot.pulledAt > 12 && screen(raid, bot, () => { if (a.alive) pullBack(raid, bot); })) return;
    if (hurt > BOT.PULL_BACK && raid.rng.chance(BOT.PULLS) && (bot.kind === 'scav' ? frighten(raid, bot, 0.25) && bolt(raid, bot, bot.seen) : pullBack(raid, bot))) return;
    if (!dry && hurt > 0.55 && raid.rng.chance(0.5) && bot.seen) {
      if (takeCover(raid, bot, bot.seen, 13)) return;
    }
    // Out for a burst, back in again. Only somebody with a corner to work can do it.
    if (t > bot.duckAt && bot.seen) {
      // Somebody is moving on the strength of them keeping heads down. Hold on a little.
      if (!dry && hurt < 0.35 && t - bot.hurtAt > 1.5 && raid.rng.chance(0.6) && covering(raid, bot)) { bot.duckAt = t + BOT.COVERING; return; }
      const stand = stands(raid, bot); bot.duckAt = t + bot.style.exposure * raid.rng.range(...(stand ? pace(bot).LEAN : BOT.LEAN));
      // Nobody is shooting back. No sense in hiding from that.
      if (!dry && t - bot.alarmAt > BOT.UNANSWERED && raid.rng.chance(bot.skill.nerve * (stand ? pace(bot).STAY : 1))) return;
      const n = bot.nook;
      if (n && t < n.until && gap(n.hide, a) < 3 && gap(n.from, bot.seen) < 8 && !sees(raid, n.hide, bot.seen)) { if (go(raid, bot, n.hide, 'cover', [n.hide])) return; }
      else if (d > BOT.POINT_BLANK && (stand || raid.rng.chance(bot.skill.cover)) && (takeCover(raid, bot, bot.seen, BOT.COVER_NEAR) || stand && !posted(bot) && takeCover(raid, bot, bot.seen, BOT.COVER_FAR))) return;
    }
    if (leaning(raid, bot)) { bot.strafe = 0; bot.crouch = false; bot.strafeUntil = t + 0.3; }
    else if (t > bot.strafeUntil) {
      bot.strafe = raid.rng.pick([-1, 0, 1, bot.strafe]);
      bot.strafeUntil = t + raid.rng.range(0.5, 1.5);
      bot.crouch = bot.strafe === 0 && kneels(raid, bot);
    }
    return;
  }

  if (bot.state === 'fix') return;
  if (bot.meds && !bot.target && bot.state !== 'cover' && t - bot.hurtAt > 3 && t - bot.rattledAt > 2 && (hurt > 0.35 || bleeding || t - contact(bot) > 12 || tucked(raid, bot) && bleedsAtAll(a.health) && worthIt(raid, bot, BOT.SCRATCH + hurt * 2)) && needsTreating(a.health)) {
    // Not where whoever did it can watch. Once: if there is nowhere better, a wound will not wait.
    if (bot.seen && t - bot.seen.at < 30 && t - bot.dressAt > 20 && bot.seen.z === a.z && sees(raid, a, bot.seen)) {
      bot.dressAt = t; if (takeCover(raid, bot, bot.seen, 10)) return;
    }
    if (treat(raid, bot)) { coverMe(raid, bot); return; }
  }
  if (!bot.target && bot.state !== 'cover' && !bleeding && mendLimb(raid, bot)) return;

  if (attend(raid, bot, go)) return;
  if (bot.employer) {
    const does = accompany(raid, bot, go);
    // A quiet moment, and nowhere to be.
    if (does === 'stand' && t - contact(bot) > 6 && t - bot.shotsAt > 5) drawPrimary(bot) || snack(raid, bot) || packRounds(raid, bot);
    if (does) return;
  }
  if (bot.errand && t >= bot.errand.at) {
    const at = bot.errand; bot.errand = null;
    // Somewhere near it, but not straight down the same line everybody else would take.
    if (bot.state === 'idle' && go(raid, bot, randomPoint(navFor(raid.map), raid.rng, { near: at, range: 7 }) || at, 'investigate')) return;
  }
  if ((bot.state === 'idle' || bot.state === 'walk') && !bot.errand && findBody(raid, bot)) return;
  // On your trail, and there is something newer to go by than what they set off for.
  const hunt = bot.squad && raid.hunts?.get(bot.squad);
  const following = hunt && !hunt.off && hunt.foe === bot.foe?.id;
  if (bot.path && following && bot.huntBegan === hunt.began && bot.hunted !== hunt.round &&
      (bot.state === 'investigate' || bot.state === 'search')) bot.path = null;
  if (bot.path) return;
  if (bot.windup || bot.lob && throwFromHere(raid, bot)) return;
  // Now, while they cannot see. Whoever is with them goes too.
  if (bot.rushAt && bot.seen) {
    if (t < bot.rushAt) return;
    bot.rushAt = 0; bot.nook = null;
    if (t - bot.seen.at < 20) for (const m of [bot, ...raid.bots.filter((m) => m !== bot && m.actor.alive && allied(m, bot) && m.state === 'pin' && gap(m.actor, a) < 15)]) go(raid, m, { x: bot.seen.x, y: bot.seen.y, z: bot.seen.z }, 'hunt');
    return;
  }
  if ((bot.state === 'pin' || bot.state === 'hide') && bot.seen && !bot.target && flushOut(raid, bot, (p) => go(raid, bot, p, 'flank'))) return;
  if (bot.state === 'search' && t < bot.surveyUntil && !bot.target && t >= bot.alertUntil &&
      !(following && bot.hunted !== hunt.round)) return;
  if (!(bot.state === 'listen' && t < bot.until) && t >= bot.coverUntil && !(w && w.reloading > 0) && pursue(raid, bot, { go, wait, hurtLevel, contact })) return;
  switch (bot.state) {
    case 'cover':
      // Wait here for the magazine, or for a moment, then lean out where there is a place to lean.
      wait(raid, bot, bot.lieLow || bot.style.hide * raid.rng.range(...(stands(raid, bot) ? pace(bot).DUCK : BOT.DUCK)), 'hide'); bot.lieLow = 0;
      // With no corner to lean from, watch the way in on that side, not the back of the wall.
      if (!bot.nook) bot.look = openWay(raid, a, bot.seen ? Math.atan2(bot.seen.y - a.y, bot.seen.x - a.x) : null);
      coverMe(raid, bot);
      return;
    case 'camp':
      if (bot.watch) { wait(raid, bot, bot.lieLow, 'camp'); bot.lieLow = 0; bot.look = Math.atan2(bot.watch.y - a.y, bot.watch.x - a.x); bot.watch = null; return; }
      if (t >= bot.until) wait(raid, bot, raid.rng.range(1, 3));
      return;
    case 'hide': {
      if (w && w.reloading > 0) return;
      // Nothing left in the magazines and rounds loose in a pocket: this is what the corner is for.
      if (bot.loose && w && (w.mag === 0 || runningLow(raid, bot, w)) && packRounds(raid, bot)) { coverMe(raid, bot); return; }
      if (t < bot.until) { if (!bot.nook && t - bot.since > 6 && t - contact(bot) > 15 && (snack(raid, bot) || packRounds(raid, bot))) return; return; }
      const n = bot.nook;
      if (inIt(raid, bot) && hurt < 0.75) {
        // Somebody is counting on them: out, and rounds down that way. Not a moment to go anywhere else.
        if (t < bot.coverUntil) { if (n && t < n.until && go(raid, bot, n.peek, 'peek', [n.peek])) { bot.look = Math.atan2(n.from.y - a.y, n.from.x - a.x); return; } if (stepOut(raid, bot, hurt)) return; }
        // Somebody is waiting for a head to come round this corner. It will not be this one.
        if (n && t - bot.hurtAt < pace(bot).STUNG[1] * 2) bot.corner = 9;
        // Nothing from them for a good while. Now somebody goes to see, the long way round.
        if (t - contact(bot) > pace(bot).PRESS && !posted(bot) && !theirTurn(raid, bot) && raid.rng.chance(bot.skill.nerve) && shift(raid, bot)) { coverMe(raid, bot); return; }
        if (n && t < n.until && ++bot.corner <= (bot.style === cautious || t - bot.alarmAt < 8 ? 1 : pace(bot).LOOKS) && go(raid, bot, n.peek, 'peek', [n.peek])) { bot.look = Math.atan2(n.from.y - a.y, n.from.x - a.x); return; }
        // One moves, the rest watch. Whoever has the view puts it to use.
        const stay = theirTurn(raid, bot);
        if ((!n || stay) && stepOut(raid, bot, hurt)) return;
        if (!stay && shift(raid, bot)) { coverMe(raid, bot); return; }
        if (!stay && stepOut(raid, bot, hurt)) return;
        bot.corner = 0; if (n) n.until = t + 20; wait(raid, bot, raid.rng.range(...pace(bot).DUCK), 'hide'); bot.look = Math.atan2(bot.seen.y - a.y, bot.seen.x - a.x); return;
      }
      // Twice from the same corner is once more than is good for anybody.
      if (n && bot.seen && hurt < 0.6 && bot.corner >= BOT.SAME_CORNER) {
        bot.nook = null;
        if (raid.rng.chance(bot.skill.craft) &&
            (raid.rng.chance(0.5) ? comeBack(raid, bot) : takeCover(raid, bot, bot.seen, BOT.COVER_FAR, { not: n.hide }))) return;
        // Hold the safe side when no better angle is available.
        bot.look = Math.atan2(n.from.y-a.y,n.from.x-a.x);
        wait(raid,bot,raid.rng.range(3,6),'listen');
        return;
      }
      if (n && t < n.until && hurt < 0.6 && canShoot(bot) && raid.rng.chance(0.5 + bot.skill.nerve * 0.5) && go(raid, bot, n.peek, 'peek', [n.peek])) { bot.corner++; bot.look = Math.atan2(n.from.y - a.y, n.from.x - a.x); return; }
      bot.nook = null;
      // Got away, got their breath back. Some have had enough. Some come back for you.
      if (bot.seen && t - contact(bot) < 60 && hurt < 0.45 && canShoot(bot)) {
        if (!raid.rng.chance(bot.kind === 'scav' ? BOT.BACK * bot.pluck : bot.skill.nerve) || !roomFor(raid, bot, bot.seen)) {
          // Not going after them, and not going back to work either: they know roughly where that came from.
          const s = bot.seen; bot.alarmAt = t - 40; if (bot.foe) bot.foe.at = Math.min(bot.foe.at, t - 40);
          if (!posted(bot) && raid.rng.chance(0.5) && lieInWait(raid, bot, s)) return;
          if (takeCover(raid, bot, s, BOT.COVER_NEAR)) { if (!bot.nook) bot.lieLow = raid.rng.range(5, 10); return; }
          wait(raid, bot, raid.rng.range(5, 10), 'pin'); bot.look = Math.atan2(s.y - a.y, s.x - a.x); bot.crouch = true; return;
        }
        else { bot.courage = Math.max(bot.courage, bot.pluck * 0.6); bot.courageAt = t; bot.pulledAt = bot.boltedAt = -999; if (comeBack(raid, bot)) return; } }
      wait(raid, bot, raid.rng.range(1, 3));
      return;
    }
    case 'peek': bot.seen ||= { ...bot.nook.from, at: -999, vx: 0, vy: 0 }; if (inIt(raid, bot)) pin(raid, bot, raid.rng.range(...pace(bot).LEAN), pace(bot).SPRAY); else pin(raid, bot, raid.rng.range(1.5, 3.5)); return;
    case 'pin': case 'listen':
      if (bot.wary && bot.state === 'listen' && t >= bot.glanceAt) { bot.look = openWay(raid, a); bot.glanceAt = t + raid.rng.range(1, 1.8); }
      if (t < bot.until) return;
      bot.crouch = bot.wary = false;
      if (bot.state === 'pin' && inIt(raid, bot)) { const n = bot.nook; if (n && t < n.until && go(raid, bot, n.hide, 'cover', [n.hide]) || shift(raid, bot)) return; wait(raid, bot, raid.rng.range(...pace(bot).DUCK), 'hide'); return; }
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
      if (!available(raid,bot)) {
        bot.passed.add(bot.looting);
        bot.looting = null; bot.handsIn = false;
        wait(raid,bot,.5);
        return;
      }
      if (!bot.handsIn) { bot.handsIn = true; wait(raid, bot, bot.rummage, 'loot'); raid.rustle(bot); return; }
      if (t < bot.until) return;
      raid.botLoots(bot); bot.looting = null; bot.handsIn = false; wait(raid, bot, raid.rng.range(0.5, 1.5));
      return;
    case 'leave': {
      const e = bot.leaving, mate = raid.bots.find((b) => b !== bot && b.squad === bot.squad && b.actor.alive && !b.gone);
      if (!bot.outAt) {
        if (gap(e, a) > e.radius || a.z !== e.z) { wait(raid, bot, 0.5); return; }
        bot.outAt = t + RAID.EXTRACT_SECONDS; wait(raid, bot, RAID.EXTRACT_SECONDS, 'leave');
        bot.look = Math.atan2(raid.map.h / 2 - a.y, raid.map.w / 2 - a.x);
      }
      // They wait for each other, up to a point.
      if (t >= bot.outAt && e.z === a.z && gap(a,e) <= e.radius && (!mate || mate.actor.z === e.z && gap(mate.actor, e) <= e.radius + 1 || t > bot.outAt + 25)) bot.gone = true;
      return;
    }
    default:
  }
  if (t < bot.until) return;
  // A quiet moment is for the things nobody does while being shot at.
  if (!bot.target && !bot.errand && t - contact(bot) > 20 && t - bot.shotsAt > 10 && (drawPrimary(bot) || snack(raid, bot) || packRounds(raid, bot))) return;

  // Not finished with somebody. They do not wander off in the middle of it.
  if (inIt(raid, bot) && !bot.employer) { if (!shift(raid, bot)) { wait(raid, bot, raid.rng.range(...pace(bot).DUCK), 'hide'); bot.look = Math.atan2(bot.seen.y - a.y, bot.seen.x - a.x); } return; }

  // Nothing going on. Follow the leader, drift round home, or carry on with their rounds.
  const nav = navFor(raid.map);
  bot.seen = null; bot.crouch = false; bot.corner = 0;
  const lead = bot.leader && bot.leader.actor.alive && !bot.leader.gone ? bot.leader : null;
  if (!bot.home && !bot.employer && !bot.leaving && bot.quarry == null && (lead ? lead.leaving : wantsOut(raid, bot, hurt))) bot.leaving = lead ? lead.leaving : wayOut(raid, bot, elapsedOf(raid));
  if (bot.leaving) {
    const e = bot.leaving, p = randomPoint(nav, raid.rng, { near: e, range: e.radius * 0.7 }) || e;
    bot.outAt = 0;
    if (!go(raid, bot, p, 'leave')) { bot.leaving = null; bot.until = t + 5; }
    return;
  }
  // Whoever they put down has things they could use. In a pair, one goes through the pockets and the other keeps watch.
  if (bot.spoils && lead) { lead.spoils ||= bot.spoils; bot.spoils = null; }
  if (bot.spoils) {
    const g = raid.ground.get(bot.spoils); bot.spoils = null;
    const p = g && !g.touched && gap(g, a) < 40 && lootSpot(raid,bot,g.id);
    if (p && go(raid, bot, p, 'loot', quietRoute(raid, bot, p, g))) { bot.looting = g.id; bot.rummage = 3; bot.handsIn = false; return; }
  }
  if(bot.section){
    followRoute(raid,bot,t,go,arrivals);
    return;
  }
  if (lead) {
    const l = lead.actor;
    // Friends walk side by side. People who have been shot at before leave room between them.
    const wide = bot.kind === 'contractor' && !bot.section && !bot.employer, room = wide ? BOT.STAND.SPREAD : 4.5;
    if (gap(l, a) > room || l.z !== a.z) {
      let p = null; for (let k = 0; k < 8 && wide && !p; k++) { const q = randomPoint(nav, raid.rng, { near: l, range: room - 1.5 }); if (q && q.z === l.z && gap(q, l) > 3 && !raid.bots.some((m) => m !== bot && m.squad === bot.squad && gap(m.goal || m.actor, q) < 3)) p = q; }
      go(raid, bot, p || randomPoint(nav, raid.rng, { near: l, range: 3 }) || l, 'walk');
    }
    // One looks where they are going, the other looks where they have been.
    else if (t >= bot.glanceAt) { bot.look = openWay(raid, a, l.aim + Math.PI); bot.glanceAt = t + raid.rng.range(1.8, 3.5); }
    bot.until = t + 0.8;
    return;
  }
  if (bot.home) {
    const chief = chiefOf(raid, bot);
    if(bot.home.forest && (chief===bot||!chief) && gap(bot.actor,bot.home)<12 && raid.rng.chance(.58)){
      const stops=raid.map.land.hides.filter(q=>gap(q,bot.home)>5&&gap(q,bot.home)<330);
      if(stops.length){bot.home={...bot.home,...raid.rng.pick(stops)};if(chief)gather(raid,bot);}
    }
    if (bot.home.area) {
      // Together on the same floor, and all of them on the way at once: a guarded building can be heard from the street.
      if (chief === bot && t > (bot.roundAt ??= t + raid.rng.range(...RAID.HAUNT.ROUND))) moveOn(raid, bot, t);
      if ((bot.home.z !== bot.actor.z || gap(bot.home, bot.actor) > 4) && go(raid, bot, bot.home, 'walk')) { bot.until = t + raid.rng.range(3, 7); return; }
    }
    let p = null;
    if(bot.home.forest && gap(bot.home,bot.actor)>70){
      go(raid,bot,bot.home,'walk');bot.until=t+5;return;
    }
    for (let k = 0; k < 8 && !(p && holds(raid, bot, p)); k++) p = randomPoint(nav, raid.rng, { near: bot.home, range: bot.home.forest?18:bot.home.area?4:7 });
    if (p && holds(raid, bot, p)) go(raid, bot, p, 'walk');
    // Radio checks. A guarded room can be heard from outside it, by whoever stops to listen.
    if (raid.rng.chance(0.3)) shout(raid, bot, SHOUT.ON_POST);
    bot.until = t + raid.rng.range(4, 10); return;
  }
  // It has gone quiet over there, and somebody will not be needing their things. Locals wait for that, and go and look.
  if (bot.kind === 'scav' && bot.trouble && bot.trouble !== bot.picked && t - bot.shotsAt > BOT.QUIET[0] && !bot.full) {
    const at = bot.picked = bot.trouble;
    if (t - bot.shotsAt < BOT.QUIET[1] && gap(at, a) < BOT.VULTURE_REACH && !mobbed(raid, bot, at) && raid.rng.chance(BOT.VULTURE)) {
      const p = randomPoint(nav, raid.rng, { near: { ...at, z: at.z ?? a.z }, range: 6 });
      if (p && go(raid, bot, p, 'investigate')) { bot.spots = []; return; }
    }
  }
  // They are here for the same thing you are. Contractors go from box to box; locals see what is near.
  const need = short(bot), inNeed = t > bot.needAt && (need.rounds || need.food || need.meds && hurt > 0.2 || need.limb);
  if (inNeed) bot.needAt = t + BOT.NEED_AGAIN;
  if (inNeed ? raid.rng.chance(BOT.IN_NEED) : !bot.full && raid.rng.chance(RAID.LOOTS[bot.kind] || 0)) {
    let c = lootFor(raid, bot, bot.kind === 'contractor' ? Infinity : inNeed ? BOT.NEED_REACH : RAID.LOCAL_REACH, need);
    if (c && (arrivals(raid, bot, c) || mobbed(raid, bot, c) || bot.spentAt && bot.trouble && gap(c, bot.trouble) < BOT.SPENT_ROOM)) c = null;
    const p = c && lootSpot(raid,bot,c.id);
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
  bot.orders = another(raid, bot, bot.orders, bot.kind);
  const stop = nextStop(bot.orders, t);
  if (stop) {
    if (gap(stop, a) < 2.5 && stop.z === a.z) { startWork(raid,bot,bot.orders,t); return; }
    if (arrivals(raid, bot, stop) || mobbed(raid, bot, stop) || bot.trouble && t - bot.shotsAt < RAID.LAST_ONES && gap(stop, bot.trouble) < 20) bot.orders.later = t + 40;
    else if (setOff(bot.orders)) { if (go(raid, bot, stop, 'walk')) { bot.until = t + 1; return; } }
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
function warning(raid, bot, o) {
  const f = o.kind === 'player' && raid.drivers.get(o.id)?.fight, t = now(raid);
  if (!f) return 0;
  const left = t - f.shotAt > RAID.WARNING_QUIET ? 1 : 1 - (t - f.openAt) / RAID.WARNING;
  if (left <= 0) return 0;
  const a = bot.actor;
  const returning = t - bot.alarmAt < 1.25 && Math.abs(angleDelta(Math.atan2(o.y-a.y, o.x-a.x), bot.incoming)) < .48;
  return left * RAID.WARNING_MISS * (returning ? .5 : 1);
}
/** Somebody has just fired at a player. */
function shotAt(raid, o) {
  const f = raid.drivers.get(o.id)?.fight, t = now(raid);
  if (!f) return;
  if (t - f.shotAt > RAID.WARNING_QUIET) f.openAt = t;
  f.shotAt = t;
}

/** Aim at the target with human error: wild at first, tightening the longer they look. */
function aimAt(raid, bot, o, dt, cmd) {
  const a = bot.actor;
  bot.onTarget += dt;
  bot.wander += dt * 2.3;
  const s = bot.skill;
  const moving = Math.hypot(o.vx, o.vy) * 0.12 + Math.hypot(a.vx, a.vy) * 0.08;
  // Bot against bot is a long, loud, wasteful affair. That is what you want to hear from
  // two buildings away, and it leaves somebody alive for you to meet.
  const mag = s.aim * (1 + rattled(raid, bot) * RAID.RATTLED_WILD) * (o.kind === 'player' || o.hired ? mercy(raid, o, bot) * (1 + tension(a) * STRAIN.WILD) : a.hired ? HIRE.WILD : RAID.BOT_WILD) * (1 + upClose(o, gap(o, a)) * RAID.CLOSE_WILD) * (1 + 2.6 * Math.exp(-bot.onTarget / s.settle) + moving) * (raid.map.light === 'dark' ? 1.25 : 1);
  const err = (Math.sin(bot.wander) + Math.sin(bot.wander * 2.7 + 1)) * 0.62 * mag;
  // What they are going for is settled before the round leaves: marks.js. What it hits is up to the round.
  const [x,y,h] = markOn(raid, bot, o);
  // Horizontal error already models tracking and reaction. Limit the added
  // vertical tracking drift to about a palm each way, before weapon spread.
  const drift = Math.min(mag*.35, .15/Math.max(1,gap(a,o)));
  const vertical = (Math.sin(bot.wander*1.61)+Math.sin(bot.wander*2.19+2))*.62*drift;
  cmd.pitch = incline(raid.map,a,x,y,h)+vertical;
  const miss = warning(raid, bot, o);
  return aimFromShoulder(a, x, y) + err + (miss ? Math.atan2(miss, gap(o, a)) * (a.id % 2 ? 1 : -1) : 0);
}

function squadInTheWay(raid, bot, angle, dist, wild = 0, from = bot.actor) {
  for (const o of raid.world.actors.values()) {
    // Somebody on the ground is as much in the way as anybody: a round does not go over them.
    if (o === bot.actor || !o.alive || o.z !== bot.actor.z || hostile(raid, bot.actor, o)) continue;
    const dx = o.x - from.x, dy = o.y - from.y;
    const along = dx * Math.cos(angle) + dy * Math.sin(angle);
    if (along > 0 && along < dist && Math.abs(dy * Math.cos(angle) - dx * Math.sin(angle)) < 0.6 + along * wild) return o;
  }
  return false;
}

// Give a crossing teammate a moment. If they stop in front, try a short
// lateral step with a clear lane. Keep checking the actual muzzle every tick.
function makeRoom(raid, bot, blocker, target, cmd, t) {
  const a = bot.actor;
  cmd.mx = cmd.my = 0;
  if (bot.blocker !== blocker.id || t - bot.blockedAt > .15) {
    bot.blocker = blocker.id;
    bot.moveAt = t + .18 + bot.skill.react * .3;
    bot.lane = null;
  }
  bot.blockedAt = t;
  if (leaning(raid, bot) || a.z !== target.z) return;
  if (t >= bot.moveAt) {
    bot.moveAt = t + .45;
    bot.lane = null;
    if (atOdds(raid, a, blocker) || !sees(raid, a, blocker)) return;
    const d = gap(a, target) || 1, dx = (target.x-a.x)/d, dy = (target.y-a.y)/d;
    const offset = dx*(blocker.y-a.y) - dy*(blocker.x-a.x);
    const side = Math.abs(offset) > .1 ? -Math.sign(offset) : a.id % 2 ? 1 : -1;
    for (const k of [side, -side]) {
      const p = {x:a.x-dy*k*1.5, y:a.y+dx*k*1.5, z:a.z};
      if (bot.home && !holds(raid, bot, p) || bot.employer && strays(raid, bot, p, 'fight') ||
          tunnelArrival(raid, bot, p, 1) || !clearWalk(navFor(raid.map), a, p) || !sees(raid, p, target)) continue;
      const bearing = Math.atan2(target.y-p.y,target.x-p.x);
      if (!squadInTheWay(raid, bot, bearing, gap(p,target), 0, p)) { bot.lane = p; break; }
    }
  }
  if (!bot.lane) return;
  const dist = gap(a, bot.lane);
  if (dist > .12) {
    cmd.mx = (bot.lane.x-a.x)/dist;
    cmd.my = (bot.lane.y-a.y)/dist;
  }
}

// Only defer routine planning. Motion, sounds, wound timers and combat still run every tick.
// A close encounter, even between two bots, immediately restores the usual checks.
function patrolDue(raid, bot, t) {
  const tick=raid.world.tick+bot.phase;
  if (tick % THINK_EVERY) return false;
  if (bot.employer || bot.target || bot.errand || bot.seen || t-bot.hurtAt<6 ||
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

// Stagger discretionary reloads, including commands issued on the same tick.
// Empty guns and stoppages always get immediate service.
function canTopUp(raid, bot) {
  if (bot.actor.weapon.mag <= 2) return true;
  // A brief break in sight is often a second peek. Hold the angle with
  // the rounds left unless solid cover separates us from the last sighting.
  if (bot.seen && ['pin','peek','hunt','cover','flank'].includes(bot.state) && now(raid) - bot.seen.at < 2.2 && sees(raid, bot.actor, bot.seen)) return false;
  if (!bot.squad) return true;
  return !raid.bots.some(m => m !== bot && allied(m, bot) && m.actor.alive && !m.gone &&
    !isDown(m) && bot.actor.z === m.actor.z && gap(m.actor, bot.actor) < 15 &&
    (m.actor.weapon?.reloading > 0 || m.reloadTick === raid.world.tick));
}

// Pair active guards by stable spawn order. Keep patrols within their post,
 // leave an engaged guard alone, and use normal pathfinding through doorways.
export function darkPatrol(raid,bot,t) {
  const a=bot.actor,w=a.weapon,off=unpowered(raid.map,a);
  if(w?.mods?.light) {
    w.dark=!off;
    w.lit=off?'on':'aim';
  }
  if(!off||bot.target||bot.job||!canScan.has(bot.state)||t<(bot.pairCheck||0))return;
  bot.pairCheck=t+DARK_PATROL.CHECK;
  const guards=raid.bots.filter(b=>b.kind==='guard' && b.squad===bot.squad && !b.gone && b.actor.alive && !isDown(b));
  const i=guards.indexOf(bot);
  if(i<1||!(i%2))return;
  const leader=guards[i-1],goal=leader.actor;
  if(goal.z===a.z && gap(a,goal)>DARK_PATROL.REGROUP)
    go(raid,bot,{x:goal.x,y:goal.y,z:goal.z},'investigate');
}

/** One tick of one bot. Returns its command. */
export function driveBot(raid, bot) {
  const a = bot.actor, t = now(raid), dt = SIM.DT;
  // Timers are continuous even when this bot only thinks every few ticks.
  if (a.alive && bot.work) checkWork(bot,t);
  if (bot.outAt && (bot.state !== 'leave' || isDown(bot) || !bot.leaving ||
      bot.leaving.z !== a.z || gap(bot.leaving,a) > bot.leaving.radius)) {
    bot.outAt = 0;
    if (bot.state === 'leave') wait(raid,bot,.5);
  }
  const cmd = { seq: a.lastSeq + 1, mx: 0, my: 0, aim: a.aim, buttons: 0 };
  if (!a.alive) return cmd;
  if (isDown(bot)) return fromTheFloor(raid, bot, crawl(bot, cmd), (o) => atOdds(raid, a, o) && !(bot.truce.get(o.id) > t), (o) => mercy(raid, o, bot), perception);
  if(bot.section)regroup(bot.section);
  stepKit(raid, bot);
  if (bot.job && bot.state !== 'fix') dropJob(bot);
  // They hear you open up whether or not there is anybody in front of them just then.
  if (bot.employer) mayFire(raid, bot);
  // On their way after you, they do not stop for anybody.
  if (bot.employer) calledAway(raid, bot);
  if (patrolDue(raid,bot,t)) {
    if (!bot.called) {
      sense(raid,bot);
      if (raid.players.size && !bot.job) glints(raid,bot,spots(raid,bot),THINK_EVERY,investigate,hostile);
    }
    decide(raid,bot);
    if(bot.kind==='guard')darkPatrol(raid,bot,t);
  }

  const w = a.weapon, def = w && weapon(w.id);
  let want = bot.look;
  let hurry = false;

  if (bot.state === 'fix') {
    const back = bot.job?.back || 'idle';
    if (bot.target || t - bot.hurtAt < 0.2) { dropJob(bot); bot.state = bot.target ? 'fight' : 'idle'; bot.until = Math.min(bot.until, t); }
    else if (stepJob(raid, bot, raiseUp)) { bot.state = back; bot.since = t; bot.until = t + 0.5; }
    cmd.buttons |= BTN.CROUCH;
  }

  // --- moving along a route ---------------------------------------------------------
  // Direct section paths and smoothed paths use the same boundary. Keep
  // aiming and combat decisions independent of this movement restriction.
  if(bot.path?.[bot.step]&&tunnelArrival(raid,bot,bot.path[bot.step],1)&&!tunnelArrival(raid,bot,a,1)){
    bot.path=null;bot.until=t+1;
  }
  if (bot.path && bot.state !== 'fight' && bot.state !== 'fix') {
    const nav = navFor(raid.map);
    if ((raid.world.tick + bot.phase) % 4 === 0) {
      for (let k = Math.min(bot.path.length - 1, bot.step + 5); k > bot.step; k--) {
        if (bot.path[k].z === a.z && !tunnelArrival(raid,bot,bot.path[k],1) && clearWalk(nav, a, bot.path[k])) { bot.step = k; break; }
      }
    }
    const p = bot.path[bot.step];
    const d = gap(p, a);
    if(p.z!==a.z&&!raid.map.land?.entries){
      const s=bot.path[bot.step-1]||p,ds=gap(s,a);
      if(ds>.25){cmd.mx=(s.x-a.x)/ds;cmd.my=(s.y-a.y)/ds;}
      cmd.buttons|=BTN.USE;
    }else if (p.z !== a.z) {
      // This edge links the approach tiles on opposite ends of a flight.
      // Centre the approach before walking towards the far landing.
      const start=bot.path[bot.step-1]||p;
      const x=p.x-start.x,y=p.y-start.y;
      const lateral=Math.abs((a.x-start.x)*y-(a.y-start.y)*x);
      const aligned=lateral<=.2*Math.hypot(x,y);
      const dst=start.z===a.z && !aligned && !flightAt(raid.map,a.x,a.y,a.z)?start:p;
      const range=gap(dst,a)||1;
      cmd.mx=(dst.x-a.x)/range;cmd.my=(dst.y-a.y)/range;
    } else if (d < 0.35) {
      if (++bot.step >= bot.path.length) {
        bot.path = null;
        if (bot.state === 'walk') { bot.state = 'idle'; bot.look = a.aim; }
        else if (bot.state === 'search' && !bot.target) checkedCorner(raid, bot);
      }
    } else { cmd.mx = (p.x - a.x) / d; cmd.my = (p.y - a.y) / d; }

    hurry = bot.state === 'cover' || bot.state === 'hunt' || bot.state === 'flank' || bot.state === 'rescue' || running(bot) || bot.state === 'leave' && bot.spentAt > 0 || onTheHeels(raid, bot) || onTheTrail(raid, bot) || brisk(raid, bot) || !!bot.employer && bot.state === 'walk' && keepsUp(raid, bot);
    if (cmd.mx || cmd.my) {
      // Leaning out, you look at what you are leaning out for, not at your feet.
      if (bot.state !== 'peek' && !(bot.state === 'cover' && bot.target && !bot.dash)) want = Math.atan2(cmd.my, cmd.mx);
      if (bot.state === 'search' || bot.state === 'investigate' && gap(bot.goal, a) < 10) cmd.buttons |= BTN.WALK;
      if (hurry && bot.path && !a.winded && (gap(bot.goal, a) > BOT.RUN_OVER || bot.chasing && bot.state === 'walk' || raid.map.land?.entries && bot.dash && bot.state==='cover' || bot.goal.z !== a.z)) cmd.buttons |= BTN.SPRINT;
    }
    // Not with somebody in front of them or rounds coming in, and not at a run.
    if ((cmd.mx || cmd.my) && !bot.target && t >= bot.alertUntil && !(cmd.buttons & BTN.SPRINT) && bot.state !== 'peek' && bot.state !== 'cover') {
      const side = throughDoor(raid, bot, Math.atan2(cmd.my, cmd.mx));
      if (bot.holdUp) cmd.mx = cmd.my = 0; else if (side !== null) want = side;
    }
    if (bot.section && waitsForThem(bot, t)) { cmd.mx = cmd.my = 0; cmd.buttons |= BTN.CROUCH; bot.stuck = 0; }
    if (bot.employer && bot.state === 'walk') cmd.buttons |= bot.softly;
    // Wedged on a corner or a teammate: give up on this route rather than walk on the spot.
    if (raid.world.tick % 30 === bot.phase) {
      if (!(cmd.mx || cmd.my || cmd.buttons & BTN.USE) || Math.hypot(a.x - bot.lastX, a.y - bot.lastY) >= 0.25) bot.stuck = 0;
      else if (++bot.stuck > 1) { bot.path = null; bot.stuck = 0; }
      bot.lastX = a.x; bot.lastY = a.y;
    }
  } else if (bot.state === 'idle') {
    if (bot.crouch && bot.section || bot.kind === 'contractor' && !bot.employer && t - bot.since > 1.2) cmd.buttons |= BTN.CROUCH;
    if (bot.employer) cmd.buttons |= bot.softly & BTN.CROUCH;
    // Stand and look about, at places somebody could come from. Not while a noise has their attention.
    if (t >= bot.glanceAt && !bot.errand && !bot.seen && !bot.employer && !(bot.leader?.actor.alive)) { bot.look = openWay(raid, a); bot.glanceAt = t + raid.rng.range(2, 4.5); }
    want = bot.look + Math.sin(t * 0.6 + bot.phase) * 0.7;
  } else if (bot.state === 'listen' || bot.state === 'pin' || bot.state === 'huddle') {
    want = bot.look + Math.sin(t * 0.9 + bot.phase) * 0.16;
    if (bot.crouch) cmd.buttons |= BTN.CROUCH;
  } else if (bot.state === 'loot') {
    const glance = bot.rummage > 2 && t > bot.until - 1.2 && t < bot.until - .65;
    want = bot.look + (glance ? (a.id % 2 ? .9 : -.9) : 0); cmd.buttons |= BTN.CROUCH;
  } else if (bot.state === 'leave') {
    want = bot.look + Math.sin(t * 0.7 + bot.phase) * 0.8;
  } else if (bot.state === 'hide' || bot.state === 'camp') {
    want = bot.look + Math.sin(t * 0.5 + bot.phase) * (bot.state === 'camp' ? 0.1 : 0.4);
    cmd.buttons |= BTN.CROUCH;
  }

  // Turn toward a close pass even when the path to cover runs away
  // from it. A sprint would otherwise keep the gun down.
  const alert = t < bot.alertUntil;
  const dashing = !!bot.path && (running(bot) || bot.called || bot.state === 'cover' && bot.dash);
  if (bot.scan && (t>=bot.scan.until || alert || bot.target || bot.job ||
      !canScan.has(bot.state))) bot.scan=null;
  const scanning=bot.scan && !dashing && !bot.called && !(cmd.buttons & BTN.SPRINT);
  if (scanning) {
    const age=t-bot.scan.at;
    want=age<.18 ? a.aim : bot.scan.bearing+.28*Math.sin((age-.18)*4.4);
    if (cmd.mx || cmd.my) cmd.buttons |= BTN.WALK;
  }
  if (alert && !bot.target && !dashing) {
    want = bot.incoming;
    cmd.buttons &= ~BTN.SPRINT;
  }

  // --- the fight ---------------------------------------------------------------------
  const o = bot.target && raid.world.actors.get(bot.target);
  if (o && o.alive && w && !dashing) {
    // Check only the current opponent between perception passes. If they
    // duck out of view, stop tracking and firing on this very tick.
    if (!bot.lost && (!hostile(raid,a,o) || perception(raid,bot,o) !== SEEN.SEEN)) bot.lost = true;
    want = bot.lost ? (alert ? bot.incoming : Math.atan2(bot.seen.y - a.y, bot.seen.x - a.x)) : aimAt(raid, bot, o, dt, cmd);
    const d = gap(bot.lost ? bot.seen : o, a);
    if (bot.state === 'fight') {
      const fx = Math.cos(want), fy = Math.sin(want);
      const ideal = def.pellets > 1 ? 6 : def.family === 'sniper rifle' ? 31
        : def.family === 'LMG' ? 24 : def.calibre === '9mm' || def.family === 'SMG' ? 13 : 20;
      const servicing = w.mag === 0 || w.reloading > 0 || w.jam > 0;
      const push = d < ideal * 0.35 ? -0.8 : servicing || bot.lost || t < bot.anchor ? 0 : d > ideal * 1.3 && !(bot.home && !holds(raid, bot, a)) ? 0.7 * bot.skill.nerve : 0, side = t < bot.anchor ? 0.25 : 0.9;
      cmd.mx = fx * push - fy * bot.strafe * side;
      cmd.my = fy * push + fx * bot.strafe * side;
      if (bot.crouch) cmd.buttons |= BTN.CROUCH;
    }
    cmd.buttons &= ~BTN.SPRINT;
    if (d > 9 && !(bot.path && bot.state === 'cover')) cmd.buttons |= BTN.ADS;

    const onIt = Math.abs(angleDelta(a.aim, want)) < 0.09 + 0.25 / Math.max(1, d);
    const fresh = !bot.lost && bot.notice.get(bot.target) >= 1 && t - bot.seen.at < 0.4;
    if (w.justFired && o.kind === 'player') shotAt(raid, o);
    const ready = fresh && onIt && w.mag > 0 && !w.reloading && !w.jam;
    const blocker = ready && squadInTheWay(raid, bot, a.aim, d);
    if (blocker && bot.state === 'fight') makeRoom(raid, bot, blocker, o, cmd, t);
    if (bot.rest > 0) bot.rest -= dt;
    else if (ready && !blocker) {
      const auto = w.mode === FIRE_MODE.AUTO, threes = w.mode === FIRE_MODE.BURST;
      if (bot.burst <= 0) bot.burst = auto ? Math.max(2, raid.rng.int(...bot.skill.burst) + bot.style.burst - (d > 25 ? 1 : 0)) + (d < 8 && o.kind !== 'player' ? 3 : 0) : threes ? def.burst : 1;
      if (auto && bot.burst > 3 && lowOnRounds(bot)) bot.burst = 2;
      // Feet still, gun still, then the trigger.
      if (bot.state === 'fight' && !bot.path && d > AIMING.POINT_BLANK) { cmd.mx *= AIMING.PLANT; cmd.my *= AIMING.PLANT; }
      if (tooWild(bot, cmd, d, alert || t - Math.max(bot.alarmAt, bot.hurtAt) < 3)) bot.pull = false; else { if (auto || !bot.pull) cmd.buttons |= BTN.FIRE; bot.pull = !bot.pull; }
      if (w.justFired && --bot.burst <= 0) {
        bot.rest = raid.rng.range(...bot.skill.rest) * (1 + (mercy(raid, o, bot) - 1) * BOT.PAUSE) * (auto ? 1 : threes ? 1 : 0.55) * (0.6 + d / 40 + upClose(o, d) * 0.7);
      }
    }
  }
  // A burst at the corner they went round. Only ever down a line that is open, so what comes back
  // through a doorway comes from somewhere you can see.
  if (bot.state === 'pin' && bot.volley > 0 && !bot.target && w && w.mag > def.magSize * 0.4 && !w.reloading && bot.seen?.z === a.z) {
    const d = gap(bot.seen, a);
    if (w.justFired) bot.volley--;
    else if (d < 4 || !sees(raid, a, bot.seen) || squadInTheWay(raid, bot, a.aim, d + 15, BOT.WIDE)) bot.volley = 0;
    else if (Math.abs(angleDelta(a.aim, bot.look)) < 0.22) { if (w.mode === FIRE_MODE.AUTO || !bot.pull) cmd.buttons |= BTN.FIRE; bot.pull = !bot.pull; }
  }
  // Whoever that was, some of it goes back the way it came. They have a direction and nothing else.
  if (bot.blind > 0 && !bot.target && w && !dashing) {
    if (!alert || w.mag === 0 || w.reloading > 0 || bot.job) bot.blind = 0;
    else if (w.justFired) bot.blind--;
    else if (Math.abs(angleDelta(a.aim, bot.incoming)) < 0.3) {
      if (squadInTheWay(raid, bot, a.aim, 45, BOT.WIDE) || !sees(raid, a, { x: a.x + Math.cos(a.aim) * 5, y: a.y + Math.sin(a.aim) * 5, z: a.z })) bot.blind = 0;
      else { if (w.mode === FIRE_MODE.AUTO || !bot.pull) cmd.buttons |= BTN.FIRE; bot.pull = !bot.pull; }
    }
  }
  if (w && !w.reloading && !bot.job && (w.mag === 0 || (!bot.target && !dashing && !(cmd.buttons & BTN.FIRE)
      && w.mag < def.magSize * bot.style.reload && worthReloading(bot) && canTopUp(raid, bot)))) {
    cmd.buttons |= BTN.RELOAD;
    if (a.reserve !== 0) bot.reloadTick = raid.world.tick;
  }

  a.leans = !!w && w.mag > 0 && !w.reloading && !w.jam && !(cmd.buttons & BTN.RELOAD) && leaning(raid, bot);
  if (a.leans) {
    cmd.buttons = cmd.buttons & ~(BTN.CROUCH | BTN.SPRINT) | BTN.ADS;
    if (bot.state === 'fight') cmd.mx = cmd.my = 0;
  }
  // Both hands on something else for a moment.
  if (bot.windup) {
    const way = stepWindup(raid, bot, (kind) => { if (effectOf(kind) === 'flash') { bot.rushAt = t + BOT.RUSH; wait(raid, bot, BOT.RUSH + 1, 'pin'); } });
    if (way !== null) { want = way; cmd.mx = cmd.my = 0; cmd.buttons &= ~(BTN.FIRE | BTN.ADS | BTN.RELOAD | BTN.SPRINT); }
  }
  // A stoppage waits for somebody to see to it. A gun off a dead player's body can come with one.
  if (w?.jam >= 9) cmd.buttons |= BTN.RELOAD;
  const turn = bot.skill.turn * dt * (alert ? 1.26 : scanning ? .55 : 1);
  cmd.aim = wrapAngle(a.aim + clamp(angleDelta(a.aim, want), -turn, turn));
  // Making for cover with their gun on you, sideways or backwards: at a jog, the same as you would.
  if (o && bot.state === 'cover' && bot.path && !a.leans && !(cmd.buttons & (BTN.ADS | BTN.CROUCH | BTN.WALK)) && (cmd.mx || cmd.my)
    && a.stamina > BOT.JOG_WITH && Math.abs(angleDelta(cmd.aim, Math.atan2(cmd.my, cmd.mx))) > MOVE.SPRINT_AIM_CONE + 0.05) cmd.buttons |= BTN.SPRINT;
  const flight=flightAt(raid.map,a.x,a.y,a.z);
  if(flight){
    // Finish a committed flight even if the patrol replans halfway up.
    if(bot.flight!==flight){
      bot.flight=flight;
      bot.climb=a.z===flight.lo?1:-1;
    }
    cmd.mx=flight.dx*bot.climb;cmd.my=flight.dy*bot.climb;
  }else bot.flight=null;
  cmd.pitch ??= levelAt(raid, a, bot.seen);
  return cmd;
}

// A radio tip only tells patrols where the supplies are. Do not divert
// sentries, split pairs, or move anybody who is already fighting.
/** Word of whoever they are being paid for. Not while they are at it already, or seeing to a wound. */
export function putOnTheTrail(raid, bot, at) {
  bot.trail = at; if (bot.target || ['fix', 'down', 'rescue', 'cover', 'peek', 'pin', 'fight', 'flank'].includes(bot.state)) return false;
  Object.assign(bot, { nook: null, looting: null, spoils: null, errand: null, crouch: false }); return go(raid, bot, at, 'investigate');
}
/** A long way off they run. Near where you are said to be they do not. */
const onTheTrail = (raid, bot) => { if (bot.quarry == null) return false; const l = bot.leader?.actor, a = bot.actor; if (l?.alive) return l.sprinting && gap(l, a) > 3 || gap(l, a) > 9; return bot.trail && bot.state === 'investigate' && gap(bot.trail, a) > BOUNTY.RUN; };

/** An ambush: the nearest teams take places round the pack, each from a side of its own, and wait there for whoever comes. Nobody extra: they are the ones already about. */
export function closeIn(raid, at, teams = AMBUSH.TEAMS) {
  const nav = navFor(raid.map), spots = [];
  const free = raid.bots.filter((b) => b.actor.alive && !b.home && !b.target && !b.leaving && !b.leader && !b.job && !b.employer && ['idle', 'walk', 'listen'].includes(b.state)).sort((a, b) => gap(a.actor, at) - gap(b.actor, at));
  for (const b of free.slice(0, 8)) {
    let best = null, score = Infinity;
    for (let k = 0; k < 40; k++) {
      const p = randomPoint(nav, raid.rng, { near: at, range: AMBUSH.AREA - 2 }); if (!p || gap(p, at) < AMBUSH.NEAR || spots.some((q) => gap(p, q) < 10)) continue;
      const turn = Math.min(3.2, ...spots.map((q) => Math.abs(angleDelta(Math.atan2(p.y - at.y, p.x - at.x), Math.atan2(q.y - at.y, q.x - at.x)))));
      const s = (sees(raid, p, at) ? 0 : 9) - turn * 3 - (nav.tight[p.z * nav.w * nav.h + Math.floor(p.y) * nav.w + Math.floor(p.x)] ? 4 : 0) + gap(p, b.actor) * 0.05;
      if (s < score) { score = s; best = p; }
    }
    if (!best || !go(raid, b, best, 'camp')) continue;
    b.watch = { x: at.x, y: at.y, z: at.z }; b.lieLow = raid.rng.range(AMBUSH.LASTS * 0.35, AMBUSH.LASTS * 0.7); spots.push(best);
    if (spots.length === teams) break;
  }
  return spots.length;
}

export function respondToCache(raid,at,ambush,anyone=false){
  const free=raid.bots.filter(b=>b.actor.alive&&!b.home&&!b.target&&!b.leaving&&!b.leader&&(anyone||!b.job)&&!b.employer&&
    b.actor.z===at.z&&['idle','walk','listen'].includes(b.state));
  free.sort((a,b)=>gap(a.actor,at)-gap(b.actor,at));
  let sent=0,heads=0;
  for(const b of free.slice(0,6)){
    if(gap(b.actor,at)<5)continue;
    if((ambush&&lieInWait(raid,b,at))||go(raid,b,at,'investigate')){
      // Called for by one person: about a team of them, however many walk with the first.
      heads+=1+raid.bots.filter(f=>f.leader===b&&f.actor.alive).length;
      if(++sent===(ambush?3:2)||(anyone&&heads>=3))break;
    }
  }
  return sent;
}
