/**
 * What is in the furniture (shared/world/furniture.js). Small, ordinary things that belong there, and often nothing: the prizes are in the boxes and safes.
 * It has dice of its own, from the raid's number and which piece it is, so no box anywhere rolls differently because of it.
 */
import { makeRng } from '../shared/core/rng.js';
import { FURNITURE } from '../shared/tuning.js';
import { itemsWhere, makeItem, itemDef } from '../shared/items/registry.js';
import { addToGrid, makeInvGrid } from '../shared/items/inventory.js';

/** [tag or id, weight, least, most] */
const GOODS = {
  goods: [['house', 40], ['tool', 26], ['electronics', 12], ['food', 12], ['med', 6]],
  paper: [['l-matches', 14], ['l-candle', 14], ['house', 34], ['electronics', 14], ['doc', 7], ['cash', 14, 30, 260]],
  food: [['food', 86], ['house', 14]],
  parts: [['tool', 66], ['electronics', 26], ['house', 8]],
  kit: [['ammo', 40], ['house', 16], ['tool', 18], ['med', 14], ['military', 6]],
  desk: [['house', 38], ['electronics', 22], ['food', 14], ['cash', 18, 30, 320], ['doc', 5], ['key', 0.5]],
  bed: [['house', 52], ['food', 18], ['med', 14], ['cash', 14, 20, 240]],
  sofa: [['cash', 46, 10, 160], ['house', 40], ['food', 14]],
  medical: [['med', 58], ['medical', 42]],
  sport: [['house', 60], ['food', 20], ['med', 12], ['tool', 8]],
  garden: [['tool', 44], ['house', 32], ['food', 24]],
  bath: [['med', 46], ['l-soap', 24], ['l-razor', 12], ['medical', 18]],
  clothes: [['house', 66], ['cash', 16, 20, 260], ['food', 12], ['med', 6]],
  till: [['cash', 54, 60, 700], ['house', 30], ['food', 16]],
  electric: [['electronics', 82], ['tool', 18]],
  keys: [['key', 8], ['house', 72], ['cash', 20, 20, 160]],
};
const pools = new Map();
const pool = (tag) => { if (!pools.has(tag)) pools.set(tag, itemsWhere((d) => (d.tag === tag || d.type === tag) && !d.lineSupply && !d.fieldStock && !d.evidence && !d.extraFind && !d.big && !d.sources && !d.region && d.rarity < 3)); return pools.get(tag); };

export function fillFurniture(c, seed, mapId) {
  let key = seed ^ 0x51f0a3c7; for (const ch of `${mapId}/${c.id}`) key = Math.imul(key ^ ch.charCodeAt(0), 16777619);
  const rng = makeRng(key), g = makeInvGrid(c.gw, c.gh); if (rng.chance(1 - (1 - FURNITURE.EMPTY) * (c.share ?? 1))) return g;
  for (let i = 1 + Number(rng.chance(FURNITURE.SECOND)); i > 0; i--) {
    const [what, , lo, hi] = rng.weighted(GOODS[c.goods].map((r) => [r, r[1]]));
    if (what === 'cash') { addToGrid(g, makeItem('cash', { n: rng.int(lo, hi), fir: true })); continue; }
    const from = what.startsWith('l-') ? [itemDef(what)] : pool(what).filter((d) => d.w <= c.gw && d.h <= c.gh || d.h <= c.gw && d.w <= c.gh); if (!from.length) continue;
    const id = rng.weighted(from.map((d) => [d.id, FURNITURE.RARITY[d.rarity]])), d = itemDef(id);
    addToGrid(g, makeItem(id, { fir: true, ...(d.type === 'ammo' ? { n: rng.int(5, Math.min(18, d.stack)) } : {}) }));
  }
  return g;
}
