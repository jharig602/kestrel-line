/**
 * The Gun Safe and the Armor Locker: a case in the stash that belongs to a station. `settle(p)` puts them right for the levels there are, with everything still inside.
 * Called when a save is opened and when something is built, so nothing has to be saved about them.
 */
import { LOCKERS, rung } from '../shared/tuning.js';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { addToGrid, makeInvGrid } from '../shared/items/inventory.js';

export function settleLockers(p) {
  for (const [id, k] of Object.entries(LOCKERS)) {
    const level = Math.min(k.ROWS.length - 1, p.stations?.[k.station] || 0), want = `safe-${id}-${level}`, is = (it) => it.id.startsWith(`safe-${id}-`);
    if (!level) continue;
    const it = p.stash.items.map((e) => e.item).find(is) || p.returns.flatMap((r) => r.items).find(is);
    if (!it) {
      const made = makeItem(want); made.pack = makeInvGrid(10, rung(k.ROWS, level));
      // With a full stash it waits in the mail.
      if (!addToGrid(p.stash, made)) p.returns.push({ at: 0, from: 'Workshop', items: [made] });
      continue;
    }
    if (it.id !== want && Number(it.id.split('-')[2]) < level) it.id = want;
    const [w, h] = itemDef(it.id).grid; it.pack ||= makeInvGrid(w, h); it.pack.w = w; it.pack.h = Math.max(it.pack.h, h);
  }
}
