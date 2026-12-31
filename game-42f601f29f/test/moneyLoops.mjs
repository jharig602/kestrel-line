import { shipments } from '../shared/data/dispatch.js';
// No buying, crafting or trading in from a shelf and selling for more, on any day of the calendar.
import assert from 'node:assert/strict';
import { TRADERS, bestOffer } from '../shared/data/traders.js'; import { RECIPES, yieldOf } from '../shared/data/workshop.js'; import { QUESTS } from '../shared/data/quests.js'; import { newProfile } from '../server/profiles.js'; import { rotation, askPrice } from '../shared/data/rotation.js'; import { makeItem, itemDef } from '../shared/items/registry.js';
const p = newProfile('Rich'); for (const t of Object.values(p.traders)) { t.rep = 99; t.spent = 1e8; } for (const q of QUESTS) p.quests[q.id] = { s: 'done', g: [] };
const best = { stations: { water: 5, pantry: 5 } }, sold = new Set(TRADERS.flatMap((t) => t.stock.flatMap((r) => r.slice(1)))), found = new Map(); const add = (k, day, a, b) => { const f = found.get(k) || { days: 0, best: 0, a, b }; f.days++; if (b - a > f.best) Object.assign(f, { best: b - a, a, b, day }); found.set(k, f); };
for (let day = 0; day < 420; day++) { const r = rotation(day * 864e5 + 1), ask = (id, n = 1) => sold.has(id) ? askPrice(4, id, n, r) : Infinity;
  for(const o of shipments(p,day*864e5+1)){
    const cost=o.cost||Object.entries(o.trade).reduce((n,[id,count])=>n+ask(id,count),0);
    const value=bestOffer(p,makeItem(o.id),r)?.price||0;
    if(value>cost)add('shipment '+o.id,day,cost,value);
  }
  for (const id of sold) { const n = itemDef(id).stack, o = bestOffer(p, makeItem(id, { n, mag: 0, fir: false }), r); if (o && o.price > ask(id, n)) add('flip ' + id, day, ask(id, n), o.price); const x = itemDef(id).exchange, e = x && bestOffer(p, makeItem(x, { fir: false }), r); if (e && e.price > ask(id)) add('trade in ' + id, day, ask(id), e.price); }
  for (const q of RECIPES) { const cost = Object.entries(q.needs).reduce((a, [k, n]) => a + ask(k, n), 0), o = bestOffer(p, makeItem(q.id, { n: q.n, mag: 0, fir: false }), r), made = o && o.price * yieldOf(best, q).length; if (o && made > cost) add('craft ' + q.id, day, cost, made); } }
assert.deepEqual([...found], [], 'money for nothing'); console.log(`${sold.size} things on the shelves and ${RECIPES.length} recipes over 420 days: nothing sells for more than it costs.`); process.exit(0);
