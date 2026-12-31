/**
 * What a scavenger brought home and has not decided about yet: `profile.haul`, a list of items. It is in the save, so
 * closing the page loses nothing. The page and the server both work it out with these.
 */
import { itemDef, valueOf } from '../items/registry.js';
import { addToGrid } from '../items/inventory.js';
import { CURRENCIES, rateOf } from './money.js';
import { bestOffer } from './traders.js';
import { wanted } from './wanted.js';
import { canteenRate } from './projects.js';

/** Maren feeds everybody, so anything is worth something to somebody at the canteen: one rate, whatever it is. Except money, which is money. Known faces get a better one. */
export const canteenPrice = (it, p) => it.funds?.length
  ? canteenPrice({...it,funds:undefined},p) + it.funds.reduce((v,e)=>v+canteenPrice(e.item,p),0)
  : CURRENCIES.includes(it.id) ? Math.round((it.n || 1) * rateOf(it.id)) : Math.round((valueOf(it) + (it.keys || []).reduce((n, k) => n + valueOf(k), 0)) * canteenRate(p));

const size = (it) => { const d = itemDef(it.id); return d.w * d.h; };
/** The stash with these in it, biggest first, and whatever there was no room for. Changes neither. */
export function packed(stash, items) {
  const g = structuredClone(stash);
  return { stash: g, over: [...items].sort((a, b) => size(b) - size(a)).filter((it) => !addToGrid(g, structuredClone(it))) };
}

/** What this is needed for, a job or an upgrade, by name, or null. */
export const wantedFor = (p, it) => wanted(p)(it)[0]?.name ?? null;

// Mail items keep their original IDs. Waiting parcels never enter a transaction.
export function mailItems(p, now) {
  const ready = p.haul.map(item=>({item,source:'Roughneck',op:'haul'}));
  for (const r of p.returns) if (r.at <= now) {
    const source = r.from === 'Marchetti' ? 'Insurance' : r.from;
    for (const item of r.items) ready.push({item,source,op:'collect'});
  }
  return ready;
}

// Maren keeps her standing offer on scavenger finds. Prefer an unlocked handler
// when they pay more, and never sell a container with anything still inside.
export function mailQuote(p, item, scav) {
  if (item.pack?.items?.length || item.funds?.length || item.cash || item.keys?.length) return null;
  const best = bestOffer(p,item);
  const price = scav || !best ? canteenPrice(item,p) : 0;
  return price > (best?.price || 0) ? {price,name:'Maren'} :
    best ? {price:best.price,name:best.trader.name,id:best.trader.id} : null;
}
