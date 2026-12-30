/**
 * The next borrowed coat, settled as soon as the last one is spent, so that it can be looked at before going (the user asked for it).
 *
 * Nothing is saved: it is worked out from whose save this is and how many times they have been out as a Roughneck, so looking again, reloading
 * or an update never rolls another. A better level or coat rack counts straight away, and may change what is in it.
 */
import { makeRng } from '../shared/core/rng.js';
import { coatOf } from '../shared/data/sides.js';
import { makeKit } from './loot.js';
import { perksOf } from './profiles.js';
import { SCAVENGER } from '../shared/tuning.js';
import { itemDef, makeItem } from '../shared/items/registry.js';
import { carriedGrids, stow } from '../shared/items/inventory.js';

const seedOf = (p) => (Math.imul((p.created / 1000) | 0, 2654435761) ^ Math.imul((p.created % 1000) + 1, 40503) ^ Math.imul(p.sides.scav.raids + 1, 1597334677)) >>> 0;

/** A new one every time it is called, the same but for the items' own numbers: what is worn out there is never the thing on the page. */
export function nextCoat(p) {
  const { grade, finds } = coatOf(p), rng = makeRng(seedOf(p)), pockets = perksOf(p, 'scav').pockets;
  const face = rng.int(0, 0xffffffff), inv = makeKit('scav', rng, null, grade, finds);
  if (pockets) [inv.pockets.w, inv.pockets.h] = pockets;
  const at = Math.min(5, grade), had = carriedGrids(inv).flatMap((g) => g.items.map((q) => itemDef(q.item.id))), better = at >= SCAVENGER.SURGERY[0] && rng.chance(SCAVENGER.SURGERY[1]);
  // Something for a leg that will not carry them, or the raid ends there.
  for (const [there, id, [often, left]] of [[(d) => d.fixes?.includes('blacked'), better ? 'med-surgery' : 'med-mend', SCAVENGER.MEND[at]], [(d) => d.buff === 'pain', 'med-pills', SCAVENGER.PILLS[at]]])
    if (rng.chance(often) && !had.some(there)) stow({ inv }, makeItem(id, { left, fir: true }), ['pockets', 'bag']);
  return { inv, face };
}

const shown = new WeakMap();
/** The one on the page. Kept until it would be a different one, since the page is told after every little thing. */
export function coatShown(p) {
  const { grade, finds } = coatOf(p), key = [seedOf(p), grade, finds, perksOf(p, 'scav').pockets].join('/');
  if (shown.get(p)?.key !== key) shown.set(p, { key, coat: nextCoat(p) });
  return shown.get(p).coat;
}
