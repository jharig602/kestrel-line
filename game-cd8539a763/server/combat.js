import { ground, gunHeight } from '../shared/sim/anatomy.js';
import { shoulderOf } from '../shared/sim/actor.js';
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
import { setLight } from './burning.js';
import { ammo } from '../shared/items/ammo.js';
import { PARTS } from '../shared/items/armour.js';
import { EVENT } from '../shared/net/protocol.js';
import { withWorldAt, rewindTicksFor } from './rewind.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { crossFloorSight } from '../shared/sim/portal.js';
import { angleDelta } from '../shared/core/mathx.js';
import { nearMiss } from './ai/brain.js';
import { stress } from '../shared/sim/strain.js';
import { tollHit } from './toll.js';

/**
 * A shot has been fired. Spawn the round (or the pellets), then catch it up through the
 * lag-compensation window before handing it to the live world.
 */
export function onFire(raid, actor, cmd) {
  const player = playerFor(raid, actor);
  const rewind = player ? rewindTicksFor(player.conn) : 0;
  // Share one audio identity across pellets, independent of skill credits.
  const passListeners = new Set();
  fire(raid, actor, cmd, aimedFloor(raid, actor, cmd.pitch), p => {
    p.passListeners = passListeners;
    if (rewind) catchUp(raid,p,rewind);
  });
}

export function onSegment(raid) { return segment(raid, passing); }

/**
 * Whoever a round goes past without hitting notices it, once for each round. A player's rattles a bot;
 * anybody's sets a player's heart going.
 */
function passing(raid, p, event) {
  // Server-only metadata. packEvent sends just the visible trace.
  event.passListeners = p.passListeners;
  if (p.height != null) {
    event.slope = p.slope;
    event.endHeight = p.height + p.slope * p.travelled;
  }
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
  const record = resolveHit(target, projectile, raid.world.rng);
  if (ammo(projectile.ammoId).burn) setLight(raid, target, projectile, record);
  return recordHit(raid, target, projectile, x, y, wasAlive, record);
}

export function recordHit(raid, target, projectile, x, y, wasAlive, record) {
  if(raid.toll){const attacker=raid.world.actors.get(projectile.ownerId);if(attacker)tollHit(raid,target,attacker);}
  // Contacts take precedence over nearby pellets of the same discharge.
  projectile.passListeners?.add(target.id);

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
    target.killer = { ...shot, dir }; // The fatal impact gives witnesses a bearing even if the shooter moves.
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

// Elevation alone cannot authorize a floor change. Require a visible actor
// and an actual opening. Do not divert a level shot toward an upstairs actor
// who happens to stand along the same compass bearing.
function aimedFloor(raid, actor, pitch) {
  const from = shoulderOf(actor);
  let best = null;
  let bestAngle = Infinity;

  for (const other of raid.world.actors.values()) {
    if (other === actor || !other.alive) continue;
    if ((other.z || 0) === (actor.z || 0)) continue;
    const dx = other.x-from.x, dy = other.y-from.y;
    if (pitch != null) {
      const height = gunHeight(raid.world.map,actor) + Math.hypot(dx,dy)*Math.tan(pitch);
      const relative = height-ground(raid.world.map,other);
      if (relative < -.3 || relative > 2.3) continue;
    }
    // Only somebody the shooter could actually see. Routing a round down at a target the
    // fog was hiding would be an aimbot the server built itself.
    if (visibilityOf(raid.world.map, actor, other) === SEEN.NONE) continue;

    const off = Math.abs(angleDelta(actor.aim, Math.atan2(dy,dx)));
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
