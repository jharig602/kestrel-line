// Which keepsake turns up is luck and nothing else (asked for by the user): repeats come, whatever somebody already has, and the second shelf is rarer.
import assert from 'node:assert/strict';
import { makeRng } from '../shared/core/rng.js';
import { SHELF, STREAMERS } from '../shared/items/streamers.js';
import { FINDS, RAID } from '../shared/tuning.js';
import { addToGrid, locate } from '../shared/items/inventory.js';
import { makeItem } from '../shared/items/registry.js';
import { bestOffer } from '../shared/data/traders.js';
import { useStore, newProfile } from '../server/profiles.js';
import { fillContainer } from '../server/loot.js';
import { sellBest } from '../server/economy.js';

const ids = STREAMERS.map(([id]) => id), box = { kind: 'safe', gw: 10, gh: 10 }, rng = makeRng(412), count = Object.fromEntries(ids.map((id) => [id, 0]));
let total = 0; const N = 24000;
for (let i = 0; i < N; i++) for (const { item } of fillContainer(box, rng, 1).items) if (item.id in count) { assert(item.fir); count[item.id]++; total++; }
const first = ids.slice(0, SHELF).map((id) => count[id]), second = ids.slice(SHELF).map((id) => count[id]), mean = (a) => a.reduce((n, x) => n + x, 0) / a.length;
assert(Math.abs(total / N - RAID.KEEPSAKE.safe) < .02, `as many as before: ${total / N}`);
assert(Math.min(...second) > 0, 'any of them can turn up'); assert(Math.abs(mean(second) / mean(first) - FINDS.SHELF) < .04, `rarer: ${mean(second) / mean(first)}`);
assert(Math.max(...first) < 1.35 * Math.min(...first), 'none of the first is likelier than another');
// The same whoever opens it.
const a = makeRng(7), b = makeRng(7); for (let i = 0; i < 300; i++) assert.deepEqual(fillContainer(box, a, 1, ['st-peanut']).items.map((q) => q.item.id), fillContainer(box, b, 1).items.map((q) => q.item.id));
// A repeat can be sold and the other one kept.
useStore({ read: () => null, write() {} });
const p = newProfile('Collector'), keep = makeItem(ids[0], { fir: true }), sell = makeItem(ids[0], { fir: true }); p.traders.marchetti.rep = 1; assert(addToGrid(p.stash, keep) && addToGrid(p.stash, sell));
const offer = bestOffer(p, sell), cash = p.money; assert(offer.price > 0); assert(!sellBest(p, sell.uid, offer.price)); assert.equal(p.money, cash + offer.price); assert(!locate(p, sell.uid) && locate(p, keep.uid));
console.log(total, 'keepsakes: all', ids.length, 'turn up, repeats come, the second shelf', (mean(second) / mean(first)).toFixed(2), 'as often.');
