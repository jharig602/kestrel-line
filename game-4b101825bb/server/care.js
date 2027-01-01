/** Looking after yourself between raids: your own medicine and food, or Ridgeway's bill. */
import { itemDef } from '../shared/items/registry.js';
import { locate, takeItem } from '../shared/items/inventory.js';
import { applyMed, neediest, usedUp } from '../shared/sim/medicine.js';
import { swallow, worthEating } from '../shared/sim/strain.js';
import { rested, healthOf, bodyFrom, isWhole, patchCost } from '../shared/data/recovery.js';

/** Bring the body up to date. Do this before anything that changes it, or how fast it mends. */
export const settle = (p, now = Date.now()) => (p.body = rested(p.body, now, p.stations));

/**
 * Use one item until it has nothing left to do, or there is nothing left of it. Nobody is in a hurry here.
 * It trains First Aid exactly as it would in a raid.
 */
export function treat(p, uid) {
  const ctx = { inv: p.inv, stash: p.stash }, at = locate(ctx, uid), def = at && itemDef(at.item.id);
  if (!def) return 'That is no longer there';
  if (def.type !== 'med' || def.buff || def.revive) return 'Save that for a raid';
  const was = settle(p), h = healthOf(was);
  let part = neediest(def, h);
  if (!part) return 'Nothing for it to fix';
  let healed = 0;
  for (let i = 0; part && !usedUp(at.item) && i < 100; i++) { healed += applyMed(def, at.item, h, part) || 0; part = neediest(def, h); }
  p.body = bodyFrom(h, was.food, was.water, was.at, was);
  p.skills.medic = (p.skills.medic || 0) + healed;
  if (usedUp(at.item)) takeItem(ctx, uid);
  return null;
}

export function eat(p, uid) {
  const ctx = { inv: p.inv, stash: p.stash }, at = locate(ctx, uid), def = at && itemDef(at.item.id);
  if (!def) return 'That is no longer there';
  if (!def.eat) return 'You cannot eat that';
  const b = settle(p), you = { food: b.food, water: b.water, pulse: 0 };
  if (!worthEating(you, def.eat)) return def.eat.food > 0 ? 'You are not hungry' : 'You are not thirsty';
  swallow(you, def.eat); b.food = you.food; b.water = you.water;
  at.item.left = (at.item.left ?? def.uses ?? 1) - 1;
  if (at.item.left <= 0) takeItem(ctx, uid);
  return null;
}

/** Everything put right at once, for money. Far cheaper than medicine, but somebody else did it: no First Aid. */
export function patch(p) {
  const b = settle(p), cost = patchCost(b);
  if (isWhole(b)) return 'There is nothing wrong with you';
  if (p.money < cost) return 'You cannot afford that';
  p.money -= cost; b.parts = {};
  return null;
}
