/**
 * What you bring home with you. A contractor's wounds, hunger and thirst are kept between raids and mend with
 * time, faster with a better Sick Bay and Stove. A scavenger starts every run fresh.
 *
 * On a profile it is `body`: { at, food, water, parts }, true at the moment `at`. Only parts with something
 * wrong are in `parts`: { hp, knit (a break: 1 fresh, 0 whole) }. `rested()` says what it has
 * become by now, so nothing has to run while nobody is looking. The server decides; the menu shows the same sum.
 */
import { RECOVERY } from '../tuning.js';
import { PARTS } from '../items/body.js';
import { makeHealth, partMax, isVital } from '../sim/health.js';

export const wholeBody = (at = 0) => ({ at, food: 100, water: 100, parts: {} });
const pick = (list, level) => list[Math.min(list.length - 1, level || 0)];
/** Minutes from nothing to whole, for these stations. */
export const paceOf = (stations = {}) => ({ mend: pick(RECOVERY.MEND, stations.infirmary), knit: pick(RECOVERY.KNIT, stations.infirmary), feed: pick(RECOVERY.FEED, stations.stove) });

export function rested(body, now, stations) {
  const min = Math.max(0, now - body.at) / 60000, k = paceOf(stations), parts = {};
  for (const [id, q] of Object.entries(body.parts)) {
    const max = partMax(id), hp = Math.min(max, q.hp + max * min / k.mend), knit = Math.max(0, (q.knit || 0) - min / k.knit);
    if (hp < max || knit) parts[id] = { hp, knit };
  }
  const feed = (x) => Math.min(100, x + 100 * min / k.feed);
  return { at: Math.max(now, body.at), food: feed(body.food), water: feed(body.water), parts };
}

/** Minutes until there is nothing wrong with you. */
export function minutesLeft(body, stations) {
  const k = paceOf(stations);
  return Math.max(0, (100 - Math.min(body.food, body.water)) / 100 * k.feed, ...Object.entries(body.parts).map(([id, q]) => Math.max((1 - q.hp / partMax(id)) * k.mend, (q.knit || 0) * k.knit)));
}

/** Every part, in the shape a raid uses. */
export function healthOf(body) {
  const h = makeHealth();
  for (const [id, q] of Object.entries(body.parts)) Object.assign(h.parts[id], { hp: q.hp, fractured: q.knit > 0 });
  return h;
}

/** And back. `was` keeps how far a break had already knitted. */
export function bodyFrom(h, food, water, at, was = null) {
  const parts = {};
  for (const id of PARTS) {
    const q = h.parts[id], max = partMax(id), hp = Math.max(RECOVERY.LEAST, Math.min(max, q.hp));
    if (hp < max || q.fractured) parts[id] = { hp, knit: q.fractured ? was?.parts[id]?.knit || 1 : 0 };
  }
  return { at, food, water, parts };
}

/**
 * After a raid, dead or alive: as you were when it ended. Bleeding is stopped at the door, and what had nothing left has
 * RECOVERY.LEAST, so whatever was destroyed works again, barely.
 */
export const broughtHome = (actor, at) => bodyFrom(actor.health, Math.max(RECOVERY.LEAST, actor.food), Math.max(RECOVERY.LEAST, actor.water), at);

/** The parts that kill you when they go, and are close to it. */
export const inDanger = (body) => PARTS.filter((id) => isVital(id) && body.parts[id]?.hp < partMax(id) * RECOVERY.POOR);

const whole = PARTS.reduce((n, id) => n + partMax(id), 0);
export const hurtOf = (body) => Object.entries(body.parts).reduce((n, [id, q]) => n + partMax(id) - q.hp, 0);
/** 0 to 1. */
export const conditionOf = (body) => 1 - hurtOf(body) / whole;
export const isWhole = (body) => !Object.keys(body.parts).length;
/** What Ridgeway wants for putting all of it right at once. Food is your own affair. */
export const patchCost = (body) => Math.ceil(hurtOf(body) * RECOVERY.FEE + Object.values(body.parts).reduce((n, q) => n + (q.knit > 0 ? RECOVERY.FEE_BREAK : 0), 0));

/** Any save at all, made safe to use. */
export function mendBody(b) {
  if (!b || typeof b !== 'object') return wholeBody();
  const num = (x, d, hi) => (Number.isFinite(x) ? Math.max(0, Math.min(hi, x)) : d), parts = {};
  for (const id of PARTS) { const q = b.parts?.[id]; if (q && typeof q === 'object') parts[id] = { hp: Math.max(RECOVERY.LEAST, num(q.hp, partMax(id), partMax(id))), knit: num(q.knit, 0, 1) }; }
  return { at: num(b.at, 0, Infinity), food: num(b.food, 100, 100), water: num(b.water, 100, 100), parts };
}
