/**
 * What a scavenger brought home and has not decided about yet: `profile.haul`, a list of items. It is in the save, so
 * closing the page loses nothing. The page and the server both work it out with these.
 */
import { SCAVENGER } from '../tuning.js';
import { itemDef, valueOf } from '../items/registry.js';
import { addToGrid } from '../items/inventory.js';
import { CURRENCIES, rateOf } from './money.js';
import { wanted } from './wanted.js';

/** Maren feeds everybody, so anything is worth something to somebody at the canteen: one rate, whatever it is. Except money, which is money. */
export const canteenPrice = (it) => it.funds?.length
  ? canteenPrice({...it,funds:undefined}) + it.funds.reduce((v,e)=>v+canteenPrice(e.item),0)
  : CURRENCIES.includes(it.id) ? Math.round((it.n || 1) * rateOf(it.id)) : Math.round((valueOf(it) + (it.keys || []).reduce((n, k) => n + valueOf(k), 0)) * SCAVENGER.CANTEEN);

const size = (it) => { const d = itemDef(it.id); return d.w * d.h; };
/** The stash with these in it, biggest first, and whatever there was no room for. Changes neither. */
export function packed(stash, items) {
  const g = structuredClone(stash);
  return { stash: g, over: [...items].sort((a, b) => size(b) - size(a)).filter((it) => !addToGrid(g, structuredClone(it))) };
}

/** What this is needed for, a job or an upgrade, by name, or null. */
export const wantedFor = (p, it) => wanted(p)(it)[0]?.name ?? null;
