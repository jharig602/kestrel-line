/** Every kind of money there is besides marks, which are the number in `profile.money`. All of these are things: found, carried, and lost. */
import { MONEY } from '../tuning.js';
import { itemDef } from '../items/registry.js';
import { everyItem } from '../items/inventory.js';

export const CURRENCIES = ['usd', 'eur', 'l-doge', 'l-btc', 'l-eth'];
/** Paper and small coins change at what they say on them. The big ones go for what Marchetti at their best would give. */
export const rateOf = (id) => itemDef(id).price * (itemDef(id).type === 'money' ? 1 : MONEY.BIG_COINS);
/** What somebody has of each, on them and in the stash, and what that comes to in marks. */
export function purse(p) {
  const n = Object.fromEntries(CURRENCIES.map((id) => [id, 0]));
  for (const it of everyItem({ inv: p.inv, stash: p.stash })) if (it.id in n) n[it.id] += it.n || 1;
  return CURRENCIES.map((id) => ({ id, n: n[id], worth: Math.round(n[id] * rateOf(id)) }));
}
