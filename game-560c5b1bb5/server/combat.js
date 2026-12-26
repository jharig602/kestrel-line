/**
 * Combat: what the server does when somebody pulls a trigger.
 *
 * Everything here is a consequence hook handed to `stepWorld`. The simulation itself does
 * not know that damage exists - it reports that a round left a barrel and that a round met
 * a body, and this file decides what those mean. That separation is what lets the client
 * run the identical `stepWorld` to predict its own movement and trigger timing without ever
 * inventing a bullet, a wound or a corpse.
 */

import { SOUND, SIM, ACTION, RAID, STRAIN } from '../shared/tuning.js';
import { makeProjectile, stepProjectile } from '../shared/sim/ballistics.js';
import { makeSound, gunshotLoudness, NOISE } from '../shared/sim/sound.js';
import { spreadOf, muzzleOf } from '../shared/sim/weapon.js';
import { resolveHit } from '../shared/rules/damage.js';
import { weapon, gunTag, modEffects, jamChance, WEAR_PER_SHOT } from '../shared/items/weapons.js';
import { itemDef } from '../shared/items/registry.js';
import { ammo } from '../shared/items/ammo.js';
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
  const world = raid.world;
  const def = weapon(actor.weapon.id);
  const [mx, my] = muzzleOf(actor);
  const spread = spreadOf(actor, cmd);

  // A gunshot is the loudest thing in the game by a wide margin: firing tells most of the
  // map roughly where you are. A suppressor is the one thing that changes that.
  const w = actor.weapon;
  const loud = modEffects(w, itemDef).loud;
  world.sounds.push(Object.assign(
    makeSound(NOISE.GUNSHOT, mx, my, actor.z, gunshotLoudness(def.calibre) * loud, actor.id, world.tick),
    { tag: gunTag(def.id, loud < 0.6) },
  ));

  // Wear, and the stoppages that come with it. Both are the server's roll.
  w.durability = Math.max(0, w.durability - WEAR_PER_SHOT);
  if (world.rng.chance(jamChance(w))) w.jam = ACTION.JAM_TIME;

  const player = playerFor(raid, actor);
  const rewind = player ? rewindTicksFor(player.conn) : 0;
  const other = aimedFloor(raid, actor);

  for (let i = 0; i < def.pellets; i++) {
    // Each pellet gets its own roll, which is what makes a shotgun a shotgun rather than a
    // rifle that fires eight identical rounds along one line.
    const angle = actor.aim + (world.rng.next() * 2 - 1) * spread;
    const p = makeProjectile({
      x: mx, y: my, z: actor.z, angle,
      ammoId: actor.weapon.ammoId,
      ownerId: actor.id,
      velocityFactor: def.velocityFactor,
      tick: world.tick,
      ...other,
    });

    p.weaponId = w.id;
    p.shotX = mx; p.shotY = my;
    catchUp(raid, p, rewind);
    if (p.alive) world.projectiles.push(p);
  }
}

/** One tick of a round's flight. The raid clips this to what each player can see. */
export function onSegment(raid) {
  return (p) => {
    raid.events.push({
      kind: EVENT.SHOT, x: p.fromX, y: p.fromY, z: p.fromZ, x2: p.x, y2: p.y,
      tracer: ammo(p.ammoId).tracer, shooterId: p.ownerId, first: !p.drawn,
    });
    p.drawn = true;
    passing(raid, p);
  };
}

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
  if (!raid.bots?.length || shooter?.kind !== 'player') return;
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

/** A round striking geometry: a mark on the wall, and a small noise. */
export function wallImpact(raid, projectile, out) {
  raid.events.push({
    kind: EVENT.IMPACT,
    x: out.x, y: out.y, z: projectile.z || 0, dir: Math.atan2(-projectile.dy, -projectile.dx),
    mat: out.mat ? out.mat.id : 0,
    shooterId: projectile.ownerId,
  });
  const sound = makeSound(NOISE.IMPACT, out.x, out.y, projectile.z || 0,
    SOUND.IMPACT_LOUDNESS, projectile.ownerId, raid.world.tick);
  sound.tag = out.mat?.id || 0;
  raid.world.sounds.push(sound);
}

/** The hook stepProjectiles calls for every non-body outcome. */
export function onProjectileEvent(raid) {
  return (e) => {
    if (e.kind === 'impact') {
      wallImpact(raid, e.projectile, { x: e.x, y: e.y, mat: { id: e.mat } });
    }
    // 'hit' events were already recorded by onActorHit; 'spent' rounds simply stop.
  };
}

export function onDeath(raid) {
  return (actor, info) => {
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
  const [mx, my] = muzzleOf(actor);
  return hole ? { targetZ: best.z, crossAt: Math.hypot(hole.x - mx, hole.y - my) } : null;
}

function playerFor(raid, actor) {
  for (const p of raid.players.values()) if (p.actor === actor) return p;
  return null;
}
