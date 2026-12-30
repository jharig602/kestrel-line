import { stepTravel } from './travel.js';
/**
 * The world: everything one raid consists of, and the single function that advances it.
 *
 * The server owns the authoritative world. Each client owns a shadow world containing
 * only what it has been told about, and re-steps its own actor inside it to predict.
 * Both call stepWorld, which is why this module must stay free of anything the browser
 * cannot do and anything Node cannot do.
 *
 * DETERMINISM RULES, in force from here down:
 *   1. Actors step in a stable order (sorted id), never Map insertion order. Insertion
 *      order differs between a server that spawned bots first and a client that learned
 *      about them in snapshot order.
 *   2. All randomness comes from world.rng, which is seeded per raid and carried in
 *      snapshots. Never Math.random.
 *   3. No wall-clock reads. The only clock is world.tick.
 */

import { SIM, RAID, MOVE, ACTION, SOUND, BODY } from '../tuning.js';
import { wallsOf, surfaceAt } from '../world/floors.js';
import { stairNear, stairTarget, standable } from '../world/maps/index.js';
import { circleFits } from './grid.js';
import { BTN, held } from './commands.js';
import { makeRng } from '../core/rng.js';
import { stepActor } from './movement.js';
import { emptyCommand } from './commands.js';
import { makeSound, strideFor, footstepLoudness, NOISE } from './sound.js';
import { tickHealth, regenerate, mobilityOf, canSprint, limpOf } from './health.js';
import { bulkOf } from '../items/armour.js';
import { stepWeapon } from './weapon.js';
import { stepProjectiles } from './ballistics.js';

export function makeWorld({ map, seed = 1 }) {
  return {
    tick: 0,
    seed,
    rng: makeRng(seed),
    map,
    grid: map.grid,
    /** id -> actor */
    actors: new Map(),
    /** Cached sorted id list; invalidated whenever the actor set changes. */
    _order: null,
    /**
     * Sounds emitted during the CURRENT tick, cleared at the start of the next one.
     *
     * Deliberately not a rolling buffer. A sound is an event, not a state: it is
     * broadcast to whoever could hear it at the moment it happened and then it is gone.
     * Keeping history here would tempt something into re-reading it later and quietly
     * turn a one-off noise into a persistent marker on the map.
     */
    sounds: [],
    /**
     * Rounds currently in flight. Stepped after the actors, and compacted by
     * stepProjectiles rather than spliced during iteration.
     */
    projectiles: [],
    /** Ticks remaining in the raid. Counts down from RAID.DURATION. */
    ticksLeft: Math.round(RAID.DURATION * SIM.HZ),
    /** running | over */
    phase: 'running',
  };
}

export function addActor(world, actor) {
  world.actors.set(actor.id, actor);
  world._order = null;
  return actor;
}

export function removeActor(world, id) {
  world.actors.delete(id);
  world._order = null;
}

/** Stable iteration order. See determinism rule 1. */
export function actorOrder(world) {
  if (!world._order) {
    world._order = [...world.actors.keys()].sort((a, b) => a - b);
  }
  return world._order;
}

/**
 * Advance the world one tick.
 *
 * `commandFor(actor)` supplies each actor's intent for this tick: off the wire for a
 * player, out of a behaviour tree for a bot (M6/M7), or an empty command when a client
 * has gone quiet. Returning nothing is legal and means "no input" - it must never mean
 * "skip this actor", or a lagging player would stop being subject to physics.
 *
 * `hooks` is how the SERVER attaches consequences - firing, damage, death - without the
 * sim needing to know they exist. The client passes none, which is exactly why its
 * prediction never invents a bullet or a corpse.
 *
 * Order within a tick matters and is deliberate:
 *   1. bleeds, so someone who is about to die from a wound does so before they can act;
 *   2. injury effects flattened onto the actor, so movement uses this tick's mobility;
 *   3. movement and footsteps;
 *   4. triggers - after movement, so spread reflects where you actually ended up;
 *   5. projectiles LAST, so a round fired this tick starts from the muzzle position the
 *      shooter has now rather than the one they had at the start of the tick.
 */
export function stepWorld(world, commandFor, dt = SIM.DT, hooks = {}) {
  const order = actorOrder(world);
  world.sounds.length = 0;
  const shots = [];

  for (let i = 0; i < order.length; i++) {
    const a = world.actors.get(order[i]);
    if (!a) continue;
    const cmd = commandFor(a) || emptyCommand(a.lastSeq, a.aim);

    if (a.health) {
      if (a.pain > 0) a.pain = Math.max(0, a.pain - dt);
      if (a.stim > 0) { a.stim = Math.max(0, a.stim - dt); regenerate(a.health, ACTION.STIM_REGEN * dt); }
      tickHealth(a.health, dt, world.rng);
      if (!a.health.alive && a.alive) {
        a.alive = false;
        if (hooks.onDeath) hooks.onDeath(a, { cause: a.health.causeOfDeath, by: a.health.killedBy });
      }
      // Painkillers do not mend anything. They stop you noticing, which is worth a lot.
      const numb = a.pain > 0;
      // Magazine changes occupy the hands but allow the normal reload movement.
      const slowed = a.busy && !a.changingMag;
      a.mobility = (numb ? 1 : mobilityOf(a.health))
        * (1 - bulkOf(a.loadout) - a.bagBulk) * (a.pinned ? 0 : a.health.down ? ACTION.DOWN_MOBILITY : slowed ? ACTION.MOBILITY : 1);
      a.fallen = !!a.health.down;
      a.noSprint = slowed || a.health.down || !(numb || canSprint(a.health));
    }

    const px = a.x, py = a.y;
    // Each actor moves on ITS OWN floor. This is the only line movement needed to become
    // vertical - a hole in the deck was already written into the wall grid as MAT.VOID, so
    // collision keeps people off the balcony edge without knowing floors exist.
    if(world.map.land?.entries){
      const z=a.z;
      stepTravel(a,cmd,world.map,dt);
      if(z!==a.z)a.stepDist=0;
    }else{
      stepActor(a,cmd,wallsOf(world.map,a.z),dt);
      stepStairs(world,a,cmd,dt);
    }

    emitFootsteps(world, a, cmd, Math.hypot(a.x - px, a.y - py));

    if (a.alive && a.weapon) {
      if (stepWeapon(a, cmd, dt) > 0) shots.push({ actor: a, cmd });
      if (a.weapon.loaded && hooks.onLoad) hooks.onLoad(a);
    }
  }

  // Firing is collected and then resolved, rather than resolved inline, so that every shot
  // in a tick sees the same world - otherwise the actor with the lowest id would shoot at
  // a world nobody else was standing in yet.
  for (const s of shots) if (hooks.onFire) hooks.onFire(s.actor, s.cmd);

  if (world.projectiles.length) {
    const events = stepProjectiles(world, hooks.onActorHit, dt, hooks.onSegment);
    if (hooks.onProjectileEvent) for (const e of events) hooks.onProjectileEvent(e);
  }

  world.tick++;
  if (world.phase === 'running') {
    world.ticksLeft--;
    if (world.ticksLeft <= 0) { world.ticksLeft = 0; world.phase = 'over'; }
  }
  return world;
}

/**
 * Footsteps, emitted per METRE TRAVELLED rather than per unit of time.
 *
 * Distance is what a stride actually is, and tying it to distance means a player who
 * shuffles back and forth in a doorway makes exactly as much noise as the ground they
 * covered - where a timer would let them stand still and rattle, or creep at a crawl in
 * total silence while still moving. A body that is barely moving makes no step at all.
 */
function emitFootsteps(world, a, cmd, moved) {
  if (!a.alive || moved < 1e-6) return;

  // Below the stillness threshold this is drift against a wall, not walking.
  if (moved / SIM.DT < MOVE.STILL_EPSILON) return;

  a.stepDist = (a.stepDist || 0) + moved;
  const stride = a.stairHeight ? .25 : strideFor(a.stance);
  if (a.stepDist < stride) return;

  a.stepDist %= stride;
  world.sounds.push(makeSound(
    NOISE.FOOTSTEP, a.x, a.y, a.z,
    footstepLoudness(a, cmd) * (a.quiet || 1) * (a.health ? limpOf(a.health) : 1) * SOUND.SURFACE[surfaceAt(world.map, a.x, a.y, a.z)], a.id, world.tick,
  ));
}

/**
 * Changing floor.
 *
 * A deliberate keypress rather than an automatic transition on stepping onto the tile.
 * Automatic reads better in the abstract and is miserable in practice: you arrive on the
 * far floor standing on the matching stair, so it immediately sends you back. A cooldown
 * would paper over that, but a stair you can stand on and choose to take is also simply
 * clearer - and going up a floor in this game is a commitment, which is pillar 4.
 *
 * One press is one trip. Holding the key used to take you up and then straight back down.
 */
function stepStairs(world, a, cmd, dt) {
  if (a.stairCooldown > 0) a.stairCooldown = Math.max(0, a.stairCooldown - dt);
  if (!held(cmd, BTN.USE)) { a.stairHeld = false; return; }
  if (!a.alive || a.stairCooldown > 0 || a.stairHeld || a.mobility === 0) return;

  const stair = stairNear(world.map, a.x, a.y, a.z);
  if (!stair) return;

  const to = stairTarget(world.map,a.z,stair.dir), floor = world.map.floors[to];
  if (!floor) return;
  // You arrive on the stair itself. Keeping your exact spot meant a shoulder over the stairwell
  // made the whole thing silently refuse. maps.js checks that every stair has room at both ends.
  const fits = (x, y) => standable(world.map, x, y, to) && circleFits(floor.walls, x, y, BODY.RADIUS);
  if (!fits(stair.x, stair.y)) return;
  if (Math.max(Math.abs(a.x - stair.x), Math.abs(a.y - stair.y)) > 0.5 || !fits(a.x, a.y)) { a.x = stair.x; a.y = stair.y; }

  a.z = to; a.peek = 0;
  a.stairHeld = true;
  a.stairCooldown = MOVE.STAIR_COOLDOWN;
  // Arriving on a new floor with the velocity you had is fine, but the footstep accumulator
  // is not - carrying it over emits a step at the moment of transition on the wrong floor.
  a.stepDist = 0;
}

/** Seconds left in the raid, for the HUD. */
export function secondsLeft(world) { return world.ticksLeft / SIM.HZ; }
