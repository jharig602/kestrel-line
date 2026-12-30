/**
 * Going down, and being got up again, for everybody who is not a player. The same rules as in server/mates.js: what would
 * have killed them puts them on the ground instead, unless it was their head, while somebody of theirs is near enough to
 * come and one of the two carries something made for it. It takes as long, uses the thing up, and they are easily stopped
 * from doing it. Whoever is down can be finished off, or watched: somebody is coming.
 *
 * brain.js asks `attend` whether there is somebody to go to. Everything else happens in `stepAid`, once a tick.
 */
import { AID, SIM, SQUAD } from '../../shared/tuning.js';
import { S2C } from '../../shared/net/protocol.js';
import { BTN } from '../../shared/sim/commands.js';
import { PARTS } from '../../shared/items/armour.js';
import { isVital } from '../../shared/sim/health.js';
import { itemDef } from '../../shared/items/registry.js';
import { floorsApart } from '../../shared/world/maps/index.js';
import { canTouch, visibilityOf, SEEN } from '../../shared/sim/vision.js';
import { coverFrom, quietRoute } from './tactics.js';
import { navFor, randomPoint, findPath } from './nav.js';
import { draw, dropJob, lift, reviver, spend } from './supplies.js';
import { holster, reach } from './floor.js';

const now = (raid) => raid.world.tick * SIM.DT, gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const isDown = (b) => b.actor.alive && !!b.actor.health?.down;
/** A player and their hires are one lot, wherever they are. */
const sideOf = (b) => (b.conn ? b.side : b.squad), ours = (raid, b) => [...raid.bots, ...raid.players.values()].filter((q) => q !== b && !q.over && sideOf(q) === sideOf(b));
const able = (b) => b.actor.alive && !b.actor.health?.down && !b.gone;
/** Somebody who would come. Contractors and guards have their own people. Locals have whoever is about. */
const kin = (raid, a, b) => a !== b && (a.squad && a.squad === b.squad || !a.employer && !b.employer && a.kind === 'scav' && b.kind === 'scav' && !raid.outlaws.has(a.actor.id) && !raid.outlaws.has(b.actor.id));
const near = (raid, a, b, far) => gap(a.actor, b.actor) < far && floorsApart(raid.map, a.actor.z, b.actor.z) < 2;
const clock = (b) => (b.employer ? SQUAD : AID).DOWN;
const crewOf = (raid, bot, far = AID.NEAR) => bot.employer ? ours(raid, bot).filter(able) : raid.bots.filter((b) => kin(raid, bot, b) && able(b) && near(raid, bot, b, far));
/** Is this one on their way, or at it? */
const helping = (h, b) => !!h && able(h) && h.saving === b && (h.state === 'rescue' || h.job?.kind === 'lift');

export function stepAid(raid) {
  for (const b of raid.bots) {
    const h = b.actor.health; if (!b.actor.alive || !h) continue;
    if (!h.down) {
      b.down = null; if (b.actor.floorFor) holster(b.actor, (slot) => draw(b, slot));
      // Whether they would go down or simply die, worked out now and then: it only changes when people move.
      if (b.state === 'down') { b.state = 'idle'; b.until = 0; }
      if ((raid.world.tick + b.phase) % 6 === 0) { const crew = b.falls < clock(b).length && b.kind !== 'boss' ? crewOf(raid, b) : []; h.mercy = crew.some((q) => q.reviver || b.reviver); }
      continue;
    }
    if (!b.down) fall(raid, b);
    reach(b.actor, (slot) => draw(b, slot));
    if (!(helping(b.helper, b) && b.helper.job) && !(b.employer && ours(raid, b).some((q) => q.action?.kind === 'lift' && q.action.id === b.actor.id))) b.down.left -= SIM.DT;
    if (b.down.left > 0 && crewOf(raid, b, AID.NEAR * 1.6).length) continue;
    h.down = false; h.alive = false; h.causeOfDeath ||= 'thorax';
  }
}

function fall(raid, b) {
  const a = b.actor;
  b.down = { left: clock(b)[b.falls++] }; dropJob(b); a.leans = false;
  Object.assign(b, { state: 'down', path: null, target: null, lost: false, windup: null, lob: null, rushAt: 0, errand: null, looting: null, handsIn: false, nook: null, saving: null, helper: null, blind: 0, volley: 0, posse: null, friend: null });
  if (b.employer) for (const q of ours(raid, b)) q.conn?.send({ t: S2C.NOTE, text: `${a.name} is down. Get to them` });
  // Out of sight, if it is only a few metres. They crawl it.
  const c = b.seen && coverFrom(raid, b, b.seen, 5); if (c) { b.path = findPath(navFor(raid.map), a, c); b.step = 0; }
  // Whoever did it should not take it for the end of them.
  const by = a.fellTo && raid.drivers.get(a.fellTo.id);
  if (by?.conn && !by.over && visibilityOf(raid.map, by.actor, a) === SEEN.SEEN) by.conn.send({ t: S2C.NOTE, text: 'They are down, not dead. Somebody may come for them', soft: true });
}

/** What somebody on the ground does: crawls, if there is anywhere to crawl to. */
export function crawl(bot, cmd) {
  const a = bot.actor; cmd.buttons = BTN.PRONE;
  while (bot.path && bot.step < bot.path.length && gap(bot.path[bot.step], a) < 0.35) bot.step++;
  const p = bot.path?.[bot.step]; if (!p || p.z !== a.z) { bot.path = null; return cmd; }
  const d = gap(p, a); cmd.mx = (p.x - a.x) / d; cmd.my = (p.y - a.y) / d;
  return cmd;
}

const FREE = new Set(['idle', 'walk', 'loot', 'listen', 'hide', 'camp', 'pin', 'leave', 'search', 'investigate']);
/** Is there one of theirs to see to? True when that is what they are doing now. `go` is brain.js's. */
export function attend(raid, bot, go) {
  const t = now(raid), a = bot.actor;
  if (bot.state === 'rescue') {
    const b = bot.saving;
    if (!b || !isDown(b)) { bot.saving = null; bot.path = null; bot.state = 'idle'; bot.until = t + 0.5; return false; }
    if (bot.path) return true;
    if (gap(a, b.actor) < AID.REACH && canTouch(raid.map, a, b.actor, AID.REACH) && lift(raid, bot, b)) return true;
    bot.saving = null; bot.state = 'idle'; bot.until = t + 1; bot.saveAt = t + 3; return false;
  }
  if (bot.target || bot.job || bot.windup || !FREE.has(bot.state) || t < (bot.saveAt || 0) || t - Math.max(bot.hurtAt, bot.rattledAt, bot.alarmAt) < AID.CALM) return false;
  for (const b of bot.employer ? ours(raid, bot) : raid.bots) {
    // Somebody who bled out a moment ago is not written down as down until the end of the tick.
    if (!isDown(b) || !b.down || !bot.employer && (!kin(raid, bot, b) || !near(raid, bot, b, AID.NEAR)) || !(bot.reviver || b.reviver) || helping(b.helper, b)) continue;
    // They make up their mind about it once.
    if (b.down.asked?.has(bot)) { if (!b.down.asked.get(bot)) continue; } else { const yes = !!bot.employer || raid.rng.chance(AID.COMES[bot.kind] ?? 0); (b.down.asked ||= new Map()).set(bot, yes); if (!yes) continue; }
    const p = randomPoint(navFor(raid.map), raid.rng, { near: b.actor, range: AID.REACH * 0.6 }) || b.actor, to = { x: p.x, y: p.y, z: p.z };
    if (!go(raid, bot, to, 'rescue', bot.seen && quietRoute(raid, bot, to, bot.seen))) { bot.saveAt = t + 3; continue; }
    b.helper = bot; bot.saving = b; bot.errand = null; bot.looting = null; bot.nook = null; bot.crouch = false;
    return true;
  }
  return false;
}

/** The end of the job. False if there is nothing left to do it with, or nobody to do it to. */
export function raiseUp(raid, bot, b) {
  const it = b && isDown(b) && (reviver(bot) || reviver(b)); if (!it) return false;
  const share = itemDef(it.id).revive, h = b.actor.health; spend(raid, reviver(bot) ? bot : b, it);
  h.down = false; h.grace = 0; b.down = null; b.helper = bot.saving = null; b.actor.fellTo = null;
  for (const part of PARTS) if (isVital(part)) h.parts[part].hp = Math.max(h.parts[part].hp, h.parts[part].max * share);
  raid.lifted = (raid.lifted || 0) + 1;
  if (b.conn) { b.conn.send({ t: S2C.NOTE, text: `${bot.actor.name} got you up. You are in a bad way`, soft: true }); return true; }
  Object.assign(b, { state: 'idle', path: null, until: now(raid) + 0.5, seen: bot.seen && { ...bot.seen }, crouch: true });
  if (b.section) b.leader = b.section.leader === b ? null : b.section.leader;
  return true;
}
