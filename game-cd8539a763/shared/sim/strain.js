/**
 * What a raid does to the rest of you: a racing heart, dulled hearing, an empty stomach, a dry mouth.
 *
 * Injuries are about WHERE you were hit. This is about what you have been through. Being shot at sets your
 * heart going, and hands on a racing heart are slow and clumsy until it settles. Food and water run down the
 * whole time you are out, so staying late costs something even when nobody finds you.
 *
 * Only the server moves these numbers. The client is told them (packSelf) because a reload is predicted and
 * has to take as long on both sides. Every number is in STRAIN and NEEDS. Enemies have hearts and stomachs too.
 */

import { headsetOf } from '../items/headsets.js';
import { STRAIN, NEEDS, EARS, SOUND } from '../tuning.js';
import { STANCE } from './actor.js';

const clamp01 = (x) => Math.max(0, Math.min(1, x));

/** 0 while your hands are steady, 1 when they are as bad as they get. */
export const tension = (a) => clamp01((a.pulse - STRAIN.STEADY) / (1 - STRAIN.STEADY));
/** How much longer reloading, healing and changing guns take. */
export const handsOf = (a) => 1 + tension(a) * STRAIN.SLOW;
export const bpmOf = (a) => Math.round(STRAIN.REST_BPM + a.pulse * (STRAIN.PEAK_BPM - STRAIN.REST_BPM));

/** Something happened that would frighten anybody. */
export function stress(a, much) {
  a.pulse = Math.min(1, a.pulse + much);
  a.calmIn = STRAIN.HOLD;
}

/** One tick of getting over it. Down behind something and still, it goes faster; dry, it goes slower. */
export function settle(a, dt) {
  if (a.sprinting && a.pulse < STRAIN.RUNNING) a.pulse = Math.min(STRAIN.RUNNING, a.pulse + STRAIN.RUNNING_RISE * dt);
  else if (a.calmIn > 0) a.calmIn = Math.max(0, a.calmIn - dt);
  else if (a.pulse > 0) {
    const low = a.stance !== STANCE.STAND && Math.hypot(a.vx, a.vy) < STRAIN.STILL;
    a.pulse = Math.max(0, a.pulse - STRAIN.CALM * (low ? STRAIN.CALM_LOW : 1) * (thirsty(a) ? NEEDS.DRY_CALM : 1) * dt);
  }
}

/** A gun went off `metres` away, their own being none. `loudness` is how far it carries, so a suppressor counts. */
export function deafen(a, loudness, metres = 0) {
  if (metres >= EARS.NEAR) return;
  const open = 1 - headsetOf(a.inv?.equip).guard; if (!open) return;
  a.ears = Math.min(1, a.ears + open * EARS.RING * loudness / SOUND.GUNSHOT_LOUDNESS['5.45'] * (1 - metres / EARS.NEAR));
  a.ringIn = EARS.HOLD;
}
/** One tick of them clearing. Nothing hurries it. */
export function clearEars(a, dt) {
  if (a.ringIn > 0) a.ringIn = Math.max(0, a.ringIn - dt);
  else if (a.ears > 0) a.ears = Math.max(0, a.ears - EARS.CLEAR * dt);
}

export const thirsty = (a) => a.water < NEEDS.LOW;
export const hungry = (a) => a.food < NEEDS.LOW;

/** One tick of being out here. Running it dry wears you down, but never kills you by itself. */
export function needs(a, dt) {
  const k = (a.sprinting ? NEEDS.RUNNING : 1) * (a.thrift || 1);
  a.water = Math.max(0, a.water - NEEDS.WATER * k * dt);
  a.food = Math.max(0, a.food - NEEDS.FOOD * k * dt);
  const empty = (a.water <= 0) + (a.food <= 0), gut = a.health?.parts.stomach;
  if (empty && gut && !gut.blacked && gut.hp > NEEDS.WORN_TO) gut.hp = Math.max(NEEDS.WORN_TO, gut.hp - NEEDS.WEARS * empty * dt);
}

/** Is there any point in eating this now? */
export const worthEating = (a, eat) => (eat.water > 0 && a.water < NEEDS.FULL) || (eat.food > 0 && a.food < NEEDS.FULL) || (eat.calm > 0 && a.pulse > STRAIN.STEADY);
export function swallow(a, eat) {
  a.food = Math.max(0, Math.min(100, a.food + (eat.food || 0)));
  a.water = Math.max(0, Math.min(100, a.water + (eat.water || 0)));
  a.pulse = clamp01(a.pulse - (eat.calm || 0));
}
