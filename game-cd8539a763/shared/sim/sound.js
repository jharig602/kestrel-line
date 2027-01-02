import { headsetOf } from '../items/headsets.js';
import { wearEffect } from '../items/lineSupply.js';
import { ARMOUR_ITEMS } from '../items/armour.js';
/**
 * Sound events.
 *
 * Sound is the other half of the information game, and it is the thing that makes the
 * awareness radius worth having: sight tells you where somebody is, sound tells you that
 * somebody is, which is a much more common and much more useful piece of knowledge.
 *
 * A sound is a one-tick event with a position and a LOUDNESS expressed as a radius in
 * metres - the distance at which it is just audible across open ground. Walls attenuate
 * it, so the same sprint carries down a road and dies inside a building.
 *
 * HEARING IS FUZZED, ON THE SERVER. A heard sound gives you a direction and a rough
 * distance, never a map pin. That is how hearing works, and because the displacement is
 * applied before the event goes on the wire, a modified client cannot recover a true
 * position it was never sent. The displacement is deterministic per (event, listener) so
 * a single sound does not shimmer, and two listeners get honestly different answers.
 */

import { SOUND, EARS, THIN_WALL } from '../tuning.js';
import { STANCE } from './actor.js';
import { BTN, held } from './commands.js';
import { traverse } from './grid.js';
import { isOpaque } from './materials.js';
import { floorSoundCost } from './portal.js';
import { wallsOf, surfaceAt, SURFACES } from '../world/floors.js';

export const NOISE = {
  FOOTSTEP: 0,
  GUNSHOT: 1,
  IMPACT: 2,
  RELOAD: 3,
  HANDLING: 4,
  VOICE: 5,
  CRACK: 6,
  BLAST: 7,
  WOUND: 8,
  DOOR: 9,
  POWER: 10,
  THROW: 11,
  LAND: 12,
};

// Only a sound and a rough direction travel to other players, never an actor ID or HP.
export const WOUND = { GRUNT: 0, BREATH: 1, SELF: 2 };

/**
 * How far a gunshot carries, by calibre.
 *
 * Enormous compared to a footstep, and that asymmetry is the point: moving carefully keeps
 * you hidden, and the moment you fire, everyone on that half of the map knows roughly where
 * you are. Firing is the loudest decision in the game and it should feel like one.
 *
 * Suppressors multiply this down at M4, which is what makes them worth their durability
 * cost and their weight.
 */
export function gunshotLoudness(calibre) {
  return SOUND.GUNSHOT_LOUDNESS[calibre] || SOUND.GUNSHOT_LOUDNESS.default;
}

/** Metres of travel between footsteps for a stance. */
export function strideFor(stance) {
  if (stance === STANCE.PRONE) return SOUND.STRIDE_PRONE;
  if (stance === STANCE.CROUCH) return SOUND.STRIDE_CROUCH;
  return SOUND.STRIDE_STAND;
}

/**
 * How loud one footstep is, in metres of carry.
 *
 * This is the whole risk/reward of movement in one function: sprinting is nearly four
 * times as loud as walking slowly, so crossing open ground fast is a decision that other
 * people get to hear you make.
 */
export function footstepLoudness(actor,cmd){
  return stepVolume(actor,cmd)*(1-wearEffect(actor.inv?.equip,'feet'));
}
function stepVolume(actor, cmd) {
  if (actor.stance === STANCE.PRONE) return SOUND.LOUD_PRONE;
  if (actor.stance === STANCE.CROUCH) return SOUND.LOUD_CROUCH;
  if (actor.sprinting) return SOUND.LOUD_SPRINT;
  if (actor.jogging) return SOUND.LOUD_JOG;
  if (cmd && held(cmd, BTN.WALK)) return SOUND.LOUD_SLOW;
  return SOUND.LOUD_WALK;
}

// Low bits describe the object and wall contact. Sample the floor before
// listener jitter, so a nearby doorway cannot turn a wood impact into snow.
export const CONTACT = { FRAG:0, CAN:1, DROP:2, GEAR:3, SOFT:4, WALL:8 };
export function landingSound(world, point, object, blocked=false) {
  const {x,y,z}=point;
  const floor=Math.max(0,SURFACES.indexOf(surfaceAt(world.map,x,y,z)));
  const radius=blocked ? 17 : [15,15,8,9,4][object];
  const ev=makeSound(NOISE.LAND,x,y,z,radius,-1,world.tick);
  ev.tag=(floor<<4) | (blocked ? CONTACT.WALL : 0) | object;
  return ev;
}

let nextSoundId = 1;

export function makeSound(kind, x, y, z, loudness, sourceId, tick) {
  return { id: nextSoundId++, kind, x, y, z: z || 0, loudness, sourceId, tick };
}

/**
 * How strongly a listener at (hx, hy) hears an event: 0 for inaudible, up to 1 at the
 * source.
 *
 * ATTENUATION IS BY DISTANCE TRAVELLED THROUGH SOLID MATERIAL, NOT BY TILES CROSSED.
 *
 * That distinction is not pedantry, it is the difference between working and not. Counting
 * tiles was the obvious implementation and it is badly wrong on any ray that is not
 * perpendicular to the wall: a shallow path across a single one-metre wall clips three
 * tiles of that same wall, so the penalty came out as 0.55^3 instead of 0.55, and someone
 * sprinting five metres away on the other side of one sheet of metal was silent. It took a
 * live two-player test to notice, because every unit test had been written with
 * conveniently axis-aligned geometry.
 *
 * Measuring the path length through material is also the physically right answer - it is
 * Beer-Lambert absorption - and it keeps the good property for free: a glancing path
 * through a wall really does pass through more material than a square-on one, and so is
 * attenuated more. Just continuously, rather than in tile-sized cliffs.
 */
export function audibility(map, listener, ev) {
  const hx = listener.x, hy = listener.y;
  const dx = ev.x - hx, dy = ev.y - hy;
  const d = Math.hypot(dx, dy);
  if (d > ev.loudness) return 0;

  // A DECK ATTENUATES LIKE MATERIAL, and a hole in it costs nothing - which is why an open
  // stairwell carries a firefight through a whole building and a sealed ceiling does not.
  // Expressed in the same metres-of-material unit as the horizontal path, so there is one
  // attenuation model rather than two that can disagree.
  const floorCost = floorSoundCost(map.floors, listener, ev);
  if (floorCost >= SOUND.MAX_SOLID_METRES) return 0;

  if (d < 1e-6) {
    const eff = ev.loudness * Math.pow(SOUND.WALL_ATTENUATION, floorCost);
    return eff > 0 ? 1 : 0;
  }

  // The horizontal path is measured on the LISTENER's floor. An approximation when the two
  // are on different storeys - the true path is partly on each - but the floor itself
  // dominates the attenuation, and measuring it from where the listener stands is the half
  // that decides whether they hear anything at all.
  const grid = wallsOf(map, listener.z || 0);
  const inv = 1 / d;
  let solid = 0;          // metres of opaque material on the path
  let prevDist = 0;
  let prevOpaque = 0;
  let first = true;

  traverse(grid, hx, hy, dx * inv, dy * inv, d, (tx, ty, mat, dist) => {
    // Each callback reports entering a NEW tile, so the span just completed belongs to the
    // PREVIOUS tile - which is why the opacity used here is the one carried forward.
    if (!first && prevOpaque) solid += (dist - prevDist) * prevOpaque;
    first = false;
    prevDist = dist;
    prevOpaque = !isOpaque(mat) ? 0 : grid.parts?.[ty * grid.w + tx] ? THIN_WALL : 1;
    return solid < SOUND.MAX_SOLID_METRES;
  });
  // The final partial tile, between the last boundary crossing and the source itself.
  if (prevOpaque) solid += (d - prevDist) * prevOpaque;

  const effective = ev.loudness * Math.pow(SOUND.WALL_ATTENUATION, solid + floorCost);
  if (d > effective) return 0;
  return 1 - d / effective;
}

/**
 * Deterministic per-pair jitter in [-1, 1). A hash, not a PRNG stream, so it does not
 * depend on evaluation order - two listeners can be resolved in either order and each
 * still gets its own stable answer.
 */
function hashUnit(a, b, salt) {
  let h = (a * 0x27d4eb2d) ^ (b * 0x165667b1) ^ (salt * 0x9e3779b9);
  h = Math.imul(h ^ (h >>> 15), h | 1);
  h ^= h + Math.imul(h ^ (h >>> 7), h | 61);
  return (((h ^ (h >>> 14)) >>> 0) / 2147483648) - 1;
}

/**
 * The event as one listener perceives it: displaced by an amount that grows as the sound
 * gets fainter. A footstep right beside you is placed almost exactly; one at the limit of
 * hearing is a direction and little more.
 *
 * Dulled hearing adds to that, by the same amount near or far: an amount that depended on the distance would
 * give the distance away. The client knows how dulled it is and draws the circle that much wider,
 * so what it adds never puts the sound outside it.
 */
export function heardAs(ev, listenerId, strength, ears = 0, place = 1) {
  const spread = SOUND.MAX_FUZZ * (1 - strength) * place;
  const turn = hashUnit(ev.id, listenerId, 3) * Math.PI, off = Math.sqrt((hashUnit(ev.id, listenerId, 4) + 1) / 2) * ears * EARS.FUZZ;
  return {
    id: ev.id,
    kind: ev.kind,
    x: ev.x + hashUnit(ev.id, listenerId, 1) * spread + Math.cos(turn) * off,
    y: ev.y + hashUnit(ev.id, listenerId, 2) * spread + Math.sin(turn) * off,
    z: ev.z,
    // Which gun, which surface, which shout: what the ear can actually tell.
    tag: ev.tag || 0,
    ...(ev.kind===NOISE.GUNSHOT && ev.tone!=null ? {tone:ev.tone} : {}),
    strength,
  };
}

/** Every sound from this tick that `listener` can hear, already fuzzed for them. */
export function soundsFor(map, listener, events) {
  const set=headsetOf(listener.inv?.equip), loud=k=>k===NOISE.GUNSHOT||k===NOISE.CRACK||k===NOISE.BLAST;
  const hearing=1-(ARMOUR_ITEMS[listener.loadout?.helmet?.id]?.hearing || 0);
  const out = [];
  for (const ev of events) {
    if (ev.sourceId === listener.id) continue;      // you do not report your own footsteps
    const s = Math.min(1,audibility(map, listener, ev)*hearing*(loud(ev.kind)?set.guns:set.steps)), ears = listener.ears || 0;
    if (s > (ev.kind === NOISE.GUNSHOT ? 0 : ears * EARS.DEAF)) out.push(heardAs(ev, listener.id, s, ears, set.place));
  }
  return out;
}
