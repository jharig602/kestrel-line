/**
 * Combat: what the server does when somebody pulls a trigger.
 *
 * Everything here is a consequence hook handed to `stepWorld`. The simulation itself does
 * not know that damage exists - it reports that a round left a barrel and that a round met
 * a body, and this file decides what those mean. That separation is what lets the client
 * run the identical `stepWorld` to predict its own movement and trigger timing without ever
 * inventing a bullet, a wound or a corpse.
 */

import { onFire as fire, onSegment as segment, wallImpact } from '../shared/sim/shots.js';
export { wallImpact, onProjectileEvent } from '../shared/sim/shots.js';
import { SIM, RAID, STRAIN } from '../shared/tuning.js';
import { stepProjectile } from '../shared/sim/ballistics.js';
import { muzzleOf } from '../shared/sim/weapon.js';
import { resolveHit } from '../shared/rules/damage.js';
import { PARTS } from '../shared/items/armour.js';
import { EVENT } from '../shared/net/protocol.js';
import { withWorldAt, rewindTicksFor } from './rewind.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { crossFloorSight } from '../shared/sim/portal.js';
import { angleDelta } from '../shared/core/mathx.js';
import { nearMiss } from './ai/brain.js';
import { stress } from '../shared/sim/strain.js';

/**
 * A shot has been fired. Spawn the round (or the pellets), then catch it up through the
 * lag-compensation window before handing it to the live world.
 */
export function onFire(raid, actor, cmd) {
  const player = playerFor(raid, actor);
  const rewind = player ? rewindTicksFor(player.conn) : 0;
  fire(raid, actor, cmd, aimedFloor(raid, actor), rewind ? p => catchUp(raid,p,rewind) : null);
}

export function onSegment(raid) { return segment(raid, passing); }

/**
 * Whoever a round goes past without hitting notices it, once for each round. A player's rattles a bot;
 * anybody's sets a player's heart going.
 */
function passing(raid, p) {
  const shooter = raid.world.actors.get(p.ownerId);
  const dx = p.x - p.fromX, dy = p.y - p.fromY, l = dx * dx + dy * dy;
  if (!l) return;
  const by = (a, reach) => {
    if (a.id === p.ownerId || a.z !== p.fromZ || p.past?.has(a.id)) return false;
    const k = ((a.x - p.fromX) * dx + (a.y - p.fromY) * dy) / l;
    if (k < 0 || k > 1 || Math.hypot(a.x - p.fromX - dx * k, a.y - p.fromY - dy * k) > reach) return false;
    (p.past ||= new Set()).add(a.id);
    return true;
  };
  for (const q of raid.players?.values() || []) if (q.actor.alive && by(q.actor, STRAIN.NEAR)) stress(q.actor, STRAIN.NEAR_MISS);
  if (!raid.bots?.length || shooter?.kind !== 'player' && !shooter?.hired) return;
  for (const bot of raid.bots) if (by(bot.actor, RAID.NEAR_MISS)) { stress(bot.actor, STRAIN.NEAR_MISS); nearMiss(raid, bot, p, shooter); }
}

/**
 * Fast-forward a freshly fired round through the shooter's lag window.
 *
 * For each tick of rewind, the world is put back to how it looked then and the round is
 * stepped once. By the time this returns, the round has caught up to the present having
 * been resolved against the positions its target actually occupied.
 *
 * With zero rewind - a local player, or a perfect connection - this does nothing at all and
 * the round simply joins the live world.
 */
function catchUp(raid, p, rewindTicks) {
  for (let back = rewindTicks; back > 0 && p.alive; back--) {
    const tick = raid.world.tick - back;
    withWorldAt(raid, tick, p.ownerId, () => {
      const out = stepProjectile(raid.world, p, SIM.DT);
      onSegment(raid)(p);
      if (out && out.kind === 'actor') {
        resolveAgainst(raid, out.actor, p, out.x, out.y);
      } else if (out && (out.kind === 'wall' || out.kind === 'ricochet')) {
        wallImpact(raid, p, out);
      }
    });
  }
}

/** The hook stepProjectiles calls when a round meets a body in the live world. */
export function onActorHit(raid) {
  return (target, projectile) => resolveAgainst(raid, target, projectile, projectile.x, projectile.y);
}

function resolveAgainst(raid, target, projectile, x, y) {
  if (!target.health) return null;

  const wasAlive = target.health.alive;
  // The first hit a bot lands on somebody tells them they are in a fight. It does not end it.
  const f = raid.drivers.get(target.id)?.fight, tick = raid.world.tick;
  projectile.spares = f && raid.world.actors.get(projectile.ownerId)?.kind !== 'player' && (f.runTick === tick || tick - f.lastTick > RAID.WARNING_QUIET * SIM.HZ) ? RAID.WARNING_SPARES : null;

  const record = resolveHit(target, projectile, raid.world.rng);
  return recordHit(raid, target, projectile, x, y, wasAlive, record);
}

export function recordHit(raid, target, projectile, x, y, wasAlive, record) {

  const dir = Math.atan2(-projectile.dy, -projectile.dx);
  raid.events.push({
    kind: EVENT.HIT,
    x, y, z: target.z, dir,
    part: PARTS.indexOf(record.part),
    damage: record.damage,
    blocked: record.blocked,
    fragmented: record.fragmented,
    deflected: record.deflected,
    killed: record.killed,
    targetId: target.id,
    shooterId: projectile.ownerId,
  });

  if (raid.onHit) raid.onHit(target, projectile, record, dir);

  // The whole account, for the person it happened to and the person who did it. Kept for a
  // wound that bleeds as well: dying of it a minute later is still being killed by somebody.
  const from = raid.world.actors.get(projectile.ownerId);
  const shot = {
    id: projectile.ownerId, name: from?.name, kind: from?.kind, boss: from?.bossId || null, weaponId: projectile.weaponId, ammoId: projectile.ammoId, part: record.part,
    metres: Math.hypot(target.x - projectile.shotX, target.y - projectile.shotY),
    blocked: record.blocked, throughCover: projectile.throughCover,
  };
  if (record.bleed || !target.wound) target.wound = shot;

  if (target.health.down) target.fellTo ||= shot;

  if (wasAlive && !target.health.alive) {
    target.alive = false;
    target.killer = shot;
    raid.events.push({
      kind: EVENT.DEATH,
      x: target.x, y: target.y, z: target.z,
      actorId: target.id,
      part: PARTS.indexOf(record.part),
      killerId: projectile.ownerId,
    });
  }

  return record;
}

export function onDeath(raid) {
  return (actor, info) => {
    // Whoever put them on the ground did it, even if it was the cold that finished it.
    if (!actor.killer && actor.fellTo) actor.killer = { ...actor.fellTo, bled: true };
    if (!actor.killer && actor.wound) actor.killer = { ...actor.wound, bled: true };
    // Bleeding out with nobody around still produces a death event, so the victim's client
    // can show them what finished them off.
    raid.events.push({
      kind: EVENT.DEATH,
      x: actor.x, y: actor.y, z: actor.z,
      actorId: actor.id,
      part: PARTS.indexOf(info.cause),
      killerId: actor.killer?.id || info.by || null,
    });
  };
}

/**
 * Which storey this shot is aimed at.
 *
 * THE PROBLEM: a top-down or isometric camera gives the player no way to aim downward, so
 * there is no input to bind vertical aim to. Manual pitch has nowhere to live.
 *
 * THE ANSWER: the server reads what the shooter was looking at. If the thing nearest their
 * crosshair is somebody on another floor - and it is somebody they can genuinely perceive,
 * by the same query that decides the fog - the round is routed up or down through the hole
 * they were seen through. Otherwise it stays on their floor.
 *
 * "You can shoot what you can see" is not a shortcut here, it is the only coherent rule
 * available, and it has the pleasant property of making the server the single authority on
 * both halves of the question.
 */
function aimedFloor(raid, actor) {
  let best = null;
  let bestAngle = Infinity;

  for (const other of raid.world.actors.values()) {
    if (other === actor || !other.alive) continue;
    if ((other.z || 0) === (actor.z || 0)) continue;
    // Only somebody the shooter could actually see. Routing a round down at a target the
    // fog was hiding would be an aimbot the server built itself.
    if (visibilityOf(raid.world.map, actor, other) === SEEN.NONE) continue;

    const off = Math.abs(angleDelta(actor.aim, Math.atan2(other.y - actor.y, other.x - actor.x)));
    if (off < bestAngle) { bestAngle = off; best = other; }
  }

  // Has to be roughly under the crosshair, not merely somewhere in the cone - otherwise
  // every shot fired anywhere near a stairwell would dive through it.
  const hole = best && bestAngle < 0.25 && crossFloorSight(raid.world.map.floors, actor, best);
  const [mx, my] = muzzleOf(actor,raid.world.map.floors[actor.z].walls);
  return hole ? { targetZ: best.z, crossAt: Math.hypot(hole.x - mx, hole.y - my) } : null;
}

function playerFor(raid, actor) {
  for (const p of raid.players.values()) if (p.actor === actor) return p;
  return null;
}
