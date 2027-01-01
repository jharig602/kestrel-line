/**
 * Contractors who work for you. In a fight they have the same head as any other contractor (brain.js); this is what
 * they do the rest of the time, and what they are not allowed to do because of whom they are with.
 *
 *   follow    a few metres back and to one side, one each side if there are two. They run when you run, go quietly when
 *             you do, look where you are not looking, and get out from in front of your gun
 *   hold      stay by one spot, and come no further from it than HIRE.ROOM to fight
 *   quiet     do not shoot first: not until you have, or somebody has shot at you or at them
 *
 * They open no boxes, though they gear up from what you have been through (gearing.js), go to no noises of their own accord, and never leave you further behind than TETHER.
 * Nobody hires anybody yet: raid.js `hire` puts one in. The Bivouac, who they are and what they carry comes on top.
 */
import { HIRE, SIM } from '../../shared/tuning.js';
import { BTN } from '../../shared/sim/commands.js';
import { STANCE } from '../../shared/sim/actor.js';
import { angleDelta } from '../../shared/core/mathx.js';
import { navFor, randomPoint, clearWalk, snap, pointOf } from './nav.js';
import { openWay } from './tactics.js';
import { inReach, lootSpot } from './reach.js';
import { pickings } from './gearing.js';

const now = (raid) => raid.world.tick * SIM.DT, gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const inIt = (p) => p && !p.over && p.actor.alive;
export const hiresOf = (raid, p) => raid.bots.filter((b) => b.employer && b.squad === p.side);

/** Whoever they are with: the one who took them on, or failing that one of the others, or nobody. */
export function employerOf(raid, bot) {
  if (!inIt(bot.employer)) { const q = [...raid.players.values()].find((x) => x.side === bot.squad && inIt(x)); if (q) bot.employer = q; else return null; }
  return bot.employer;
}

/** What you tell them. `id` is which one; without it, all of yours. */
export function order(raid, p, m) {
  const mine = hiresOf(raid, p).filter((b) => m.id == null || b.actor.id === m.id); if (!mine.length) return 'Nobody here works for you';
  if (m.do === 'quiet') { for (const b of mine) { b.order.quiet = !!m.on; if (m.on) b.freeUntil = 0; } return null; }
  if (m.do !== 'follow' && m.do !== 'hold') return 'They do not know what you mean';
  for (const b of mine) {
    const a = b.actor; b.order.hold = m.do === 'hold' ? { x: a.x, y: a.y, z: a.z, look: p.actor.aim } : null;
    if (!b.target && b.state !== 'rescue' && b.state !== 'fix' && b.state !== 'down') Object.assign(b, { path: null, state: 'idle', until: 0, nook: null });
  }
  return null;
}

/** May they shoot at somebody who has done nothing yet? */
export function mayFire(raid, bot) {
  if (!bot.order.quiet) return true;
  const t = now(raid), p = employerOf(raid, bot), w = p?.actor.weapon;
  if (t - Math.max(bot.hurtAt, bot.alarmAt) < 1 || p && (p.stats.shots && w?.sinceShot < 1 || t - p.fight.lastTick * SIM.DT < 1)) bot.freeUntil = t + HIRE.FREED;
  return t < bot.freeUntil;
}

/** Is that too far from whoever they are with, or from where they were told to stay? */
export function strays(raid, bot, goal, state) {
  if (state === 'walk' || state === 'rescue' || state === 'leave') return false;
  const p = employerOf(raid, bot), at = bot.order.hold || p?.actor; if (!at) return false;
  return (goal.z || 0) !== at.z || gap(goal, at) > (bot.order.hold ? HIRE.ROOM : HIRE.TETHER);
}

// Only movement follows the file. The player still owns the orders,
// threat response, revive decisions and maximum separation.
export function followActor(raid,bot,p){
  const ahead=[];
  for(const other of raid.bots){
    if(other===bot)break;
    if(other.employer!==p || other.order?.hold || other.gone || !other.actor.alive ||
       other.actor.health?.down || other.down || other.state==='down')continue;
    if(other.actor.z===p.actor.z && gap(other.actor,p.actor)<HIRE.TETHER)ahead.push(other.actor);
  }
  // Two abreast behind the first two: five in single file were strung out over fifteen metres.
  return ahead.at(-2) || ahead[0] || p.actor;
}

// Find a connected standing spot behind the guide. A stationary contractor
// may be watching the rear, so use the direction of travel from the player.
function fileSpot(raid,guide,owner,side){
  const nav=navFor(raid.map);
  const way=Math.hypot(guide.vx,guide.vy)>.5?Math.atan2(guide.vy,guide.vx):
    guide===owner?owner.aim:Math.atan2(owner.y-guide.y,owner.x-guide.x);
  for(const turn of [0,.62,-.62,1.25,-1.25,1.86,-1.86,Math.PI]){
    const angle=way+turn*side;
    const cell=snap(nav,guide.x-2.45*Math.cos(angle),guide.y-2.45*Math.sin(angle),guide.z,1);
    if(cell<0)continue;
    const q=pointOf(nav,cell);
    if(q.z===guide.z && gap(q,guide)>1.75 && gap(q,owner)>1.75 &&
       gap(q,owner)<6.4 && clearWalk(nav,guide,q))return q;
  }
  return null;
}

const fast = (l) => l.sprinting || l.jogging;
/**
 * You are off, and they are not. Whatever they were shooting at, they leave it and come: nobody stays behind to finish a
 * fight you have walked out of. Until they are back with you, or you have stopped and they are near enough. Every tick.
 */
export function calledAway(raid, bot) {
  const p = employerOf(raid, bot), was = bot.called, a = bot.actor; if (!p || bot.order.hold) return bot.called = false;
  const l = p.actor, d = gap(l, a), away = l.z !== a.z, o = bot.target && raid.world.actors.get(bot.target);
  bot.youRan = l.sprinting ? (bot.youRan || 0) + SIM.DT : Math.max(0, (bot.youRan || 0) - SIM.DT * 2);
  if (l.health.down || o && o.alive && !bot.lost && o.z === a.z && gap(o, a) < HIRE.UPON) return bot.called = false;
  if (was) bot.called = away || d > (l.sprinting ? HIRE.KEEP : HIRE.DROPPED);
  else bot.called = d > HIRE.TETHER * 1.2 || bot.youRan > HIRE.GONE && (away || d > HIRE.DROPPED);
  if (bot.called && (bot.target || BUSY.has(bot.state) || bot.state === 'fight')) Object.assign(bot, { target: null, lost: false, blind: 0, volley: 0, nook: null, path: null, state: 'idle', until: 0, crouch: false, windup: null, lob: null, rushAt: 0 });
  return bot.called;
}
/** As quick on their feet as you are, and quicker while they have ground to make up. */
export function legs(bot, along) {
  const a = bot.actor, l = bot.employer?.actor; if (!a.training) return;
  bot.own ??= a.training.speed || 1;
  a.training.speed = along && l ? Math.max(bot.own, l.training?.speed || 1) * (l.z !== a.z || gap(l, a) > HIRE.CATCH ? HIRE.QUICKER : 1) : bot.own;
}

/** Is it time to run? When you do, unless they are at your heels; and once they have dropped behind, until they are back with you. */
export function keepsUp(raid, bot) {
  const l = followActor(raid,bot,bot.employer), d = gap(l, bot.actor), away = l.z !== bot.actor.z;
  if (bot.softly || bot.order.hold) return bot.chasing = false;
  // Behind somebody else of yours it adds up, so they start sooner, and it is you they must not lose.
  const y = bot.employer.actor;
  if (l !== y) return bot.chasing = away || d > (fast(y) || bot.called ? HIRE.PRESS : bot.chasing ? HIRE.FILE : HIRE.FILE + 1) || gap(y, bot.actor) > (bot.chasing ? HIRE.KEEP : HIRE.RUN) + HIRE.FILE;
  return bot.chasing = fast(l) || bot.called ? away || d > HIRE.HEEL : away || d > (bot.chasing ? HIRE.KEEP : HIRE.RUN);
}

const BUSY = new Set(['cover', 'peek', 'pin', 'hide', 'hunt', 'flank', 'listen', 'camp', 'search', 'investigate']);
/** What they do when nobody needs shooting or picking up. null: carry on as brain.js would. 'stand': nothing at all to do. */
export function accompany(raid, bot, go) {
  const t = now(raid), a = bot.actor, p = employerOf(raid, bot);
  // Nobody left to work for. Home, like anybody else.
  if (!p) { bot.leaveAt = 0; bot.softly = 0; return null; }
  const l = p.actor, hold = bot.order.hold, at = hold || l, d = gap(a, at), away = a.z !== at.z || d > (hold ? HIRE.ROOM : HIRE.TETHER);
  bot.errand = bot.spoils = bot.looting = null;
  // Somebody in front of them comes first.
  if (bot.target) return null;
  if (BUSY.has(bot.state) && !away && !bot.called && t - Math.max(bot.alarmAt, bot.foe?.at ?? -999, bot.hurtAt) < HIRE.WATCHFUL) return null;
  if (BUSY.has(bot.state) || bot.state === 'loot' || bot.state === 'leave') Object.assign(bot, { state: 'idle', path: null, nook: null, crouch: false, until: 0, leaving: null });
  bot.seen = null;

  if (hold) {
    const does = gearing(raid, bot, hold, t, go); if (does) return does;
    if (a.z !== hold.z || d > 1.2) { if (!bot.path) go(raid, bot, { x: hold.x, y: hold.y, z: hold.z }, 'walk'); bot.softly = 0; return 'go'; }
    still(bot, t); bot.crouch = true; bot.softly = BTN.CROUCH;
    if (t >= bot.glanceAt) { bot.look = raid.rng.chance(0.6) ? hold.look : openWay(raid, a); bot.glanceAt = t + raid.rng.range(2, 4); }
    return 'stand';
  }

  const at2 = gearing(raid, bot, l, t, go); if (at2) return at2;
  bot.softly = l.stance !== STANCE.STAND ? BTN.CROUCH : p.last.buttons & BTN.WALK ? BTN.WALK : 0;
  const roster=hiresOf(raid,p),n=roster.indexOf(bot),side=n%2?-1:1;
  const guide=followActor(raid,bot,p),moving=Math.hypot(guide.vx,guide.vy)>.5;
  const chained=guide!==l,dist=gap(a,guide);
  if(bot.followId!==guide.id){
    if(bot.state==='walk')bot.path=null;
    bot.followId=guide.id;
  }
  const close=dist<1.36 || d<1.36;
  const paired=chained || roster.some(b=>b!==bot && b.employer===p && b.actor.alive && !b.order.hold && !b.actor.health.down);
  const stopAt=paired?(moving?(chained?HIRE.TOUCH:2.55):3.18):fast(l)?HIRE.HEEL:HIRE.KEEP+(moving?0:1.5);
  // In front of the gun is no place to be.
  const inFront = l.z === a.z && d < HIRE.LINE && (p.last.buttons & BTN.ADS || l.weapon?.sinceShot < 1.5) && Math.abs(Math.sin(angleDelta(l.aim, Math.atan2(a.y - l.y, a.x - l.x)))) * d < 1 && Math.cos(angleDelta(l.aim, Math.atan2(a.y - l.y, a.x - l.x))) > 0;
  if (!inFront && a.z===l.z && dist<stopAt && (!chained || d<6.4) && (!close || moving)) {
    still(bot, t);
    const blow = t - p.fight.lastTick * SIM.DT < 3 && raid.world.actors.get(p.fight.blows.at(-1)?.id);
    // Where they were shot at from, which is what the red arc tells you; what you are shooting at; or else behind you.
    if (blow) bot.look = Math.atan2(blow.y - a.y, blow.x - a.x);
    else if (l.weapon?.sinceShot < 3 && p.stats.shots) bot.look = l.aim;
    else if (t >= bot.glanceAt) { bot.look = openWay(raid, a, l.aim + (n % 2 ? -1.6 : Math.PI)); bot.glanceAt = t + raid.rng.range(1.6, 3.2); }
    return 'stand';
  }
  // Spread out again after a choke point without pushing or teleporting.
  if(bot.path && t<bot.repath-1.6)return 'go';
  const open=bot.path && bot.goal.z===guide.z && !inFront && !close;
  if(open && gap(bot.goal,guide)<HIRE.KEEP+.5 && (!fast(guide)||gap(bot.goal,a)>HIRE.HEEL))return 'go';
  if(fast(guide) && guide.z===a.z && !inFront){
    const v=Math.hypot(guide.vx,guide.vy)||1;
    // To either side of whoever is in front, where there is room: two making for one point run inside each other.
    for(const wide of paired?[HIRE.WIDE*side,0]:[0]){
      const at={x:guide.x+guide.vx*HIRE.AHEAD-guide.vy/v*wide,y:guide.y+guide.vy*HIRE.AHEAD+guide.vx/v*wide,z:guide.z};
      if(clearWalk(navFor(raid.map),guide,at) && go(raid,bot,at,'walk'))return 'go';
    }
  }
  const spot=inFront?place(raid,l,l.aim,side,true):
    (paired||close?fileSpot(raid,guide,l,side):null) ||
    place(raid,guide,moving?Math.atan2(guide.vy,guide.vx):guide.aim,side,false);
  if(!go(raid,bot,spot,'walk') && !go(raid,bot,{x:guide.x,y:guide.y,z:guide.z},'walk')){
    still(bot,t);bot.until=t+1;
  }
  return 'go';
}
/** Something better lying about, now that it is quiet and you are not off somewhere. See gearing.js. */
function gearing(raid, bot, at, t, go) {
  const G = HIRE.GEAR, a = bot.actor, l = bot.employer.actor, quiet = t - Math.max(bot.alarmAt, bot.hurtAt, bot.shotsAt, bot.foe?.at ?? -999) > G.CALM;
  if (!quiet || bot.called || fast(l) || a.z !== at.z || l.health.down || gap(a, at) > HIRE.TETHER) { bot.picking = null; return null; }
  if (!bot.picking) { if (t < (bot.pickAt || 0)) return null; bot.pickAt = t + 1; bot.picking = pickings(raid, bot, at); if (!bot.picking) return null; bot.picking.off = t + 12; }
  const q = bot.picking;
  if (t > q.off || gap(q, at) > G.REACH + 3) { bot.picking = null; bot.pickAt = t + 10; return null; }
  if (!inReach(raid,a,raid.containers.get(q.id) || raid.ground.get(q.id))) {
    q.until = null;
    if (!bot.path) {
      const spot = lootSpot(raid,bot,q.id);
      if (!spot || !go(raid,bot,spot,'walk')) { bot.picking = null; bot.pickAt = t+10; return null; }
    }
    bot.softly = BTN.WALK;
    return 'go';
  }
  still(bot, t); bot.crouch = true; bot.softly = BTN.CROUCH; bot.look = Math.atan2(q.y - a.y, q.x - a.x);
  if (!q.until) { q.until = t + G.TIME; q.off = t + G.TIME + 2; bot.looting = q.id; raid.rustle(bot); bot.looting = null; }
  else if (t >= q.until) { raid.gearUp(bot, q.id); bot.picking = null; bot.pickAt = t + 2; }
  return 'go';
}
function still(bot, t) { bot.path = null; bot.state = 'idle'; bot.crouch = false; bot.until = t + 0.3; }

/** Behind and to one side, if that is somewhere you can walk straight to from where they are. Else anywhere close, but not in front. */
function place(raid, l, way, side, beside) {
  const nav = navFor(raid.map), back = beside ? 0.6 : 2, out = beside ? 2.2 : 1.6;
  for (const s of [side, -side]) {
    const at = { x: l.x - Math.cos(way) * back - Math.sin(way) * s * out, y: l.y - Math.sin(way) * back + Math.cos(way) * s * out, z: l.z };
    const p = randomPoint(nav, raid.rng, { near: at, range: 0.8 }); if (p && p.z === l.z && gap(p, at) < 1 && clearWalk(nav, l, p)) return p;
  }
  let best = null, score = Infinity;
  for (let k = 0; k < 6; k++) { const p = randomPoint(nav, raid.rng, { near: l, range: 2.8 }); if (!p || p.z !== l.z || !clearWalk(nav, l, p)) continue; const s = Math.cos(angleDelta(l.aim, Math.atan2(p.y - l.y, p.x - l.x))); if (s < score) { score = s; best = p; } }
  return best || { x: l.x, y: l.y, z: l.z };
}
