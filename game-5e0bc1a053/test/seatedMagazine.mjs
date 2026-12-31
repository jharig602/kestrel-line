// Loose rounds go into a magazine in somebody's hand, never into the one in the gun, and that is as true for them as it is for you.
import assert from 'node:assert/strict';
import { createRaid, tickRaid } from '../server/raid.js';
import { packRounds, stepJob, takeStock } from '../server/ai/supplies.js';
import { capacityOf, itemDef, makeItem } from '../shared/items/registry.js';
import { gridsIn, locate, everyItem, addToGrid, findSpot } from '../shared/items/inventory.js';
import { AMMO } from '../shared/items/ammo.js';
import { WEAPONS } from '../shared/items/weapons.js';

let tried = 0, shells = 0;
for (let seed = 1; seed < 9; seed++) {
  const raid = createRaid('checkpoint', seed * 419, { populate: true }); tickRaid(raid);
  for (const bot of raid.bots) {
    const a = bot.actor, w = a.weapon; if (!a.alive || !w || !a.inv) continue;
    const cal = WEAPONS[w.id].calibre, id = Object.keys(AMMO).find((k) => AMMO[k].calibre === cal);
    // Nothing but the gun and loose rounds: no spare to fall back on.
    for (const [, g] of gridsIn({ inv: a.inv })) g.items = g.items.filter(({ item }) => itemDef(item.id).type !== 'magazine' && itemDef(item.id).type !== 'ammo');
    if (!addToGrid(a.inv.pockets, makeItem(id, { n: 12 })) || !findSpot(a.inv.pockets, { id: itemDef(w.id).magId || id })) continue;
    w.mag = 0; delete w.layers; w.reloading = 0; w.jam = 0; bot.job = null; bot.handsAt = -99; takeStock(bot);
    const total = () => [...everyItem({ inv: a.inv })].reduce((n, i) => n + (i.id === id ? i.n : i.mag || 0), 0), before = total();
    if (!itemDef(w.id).magId) { packRounds(raid, bot); assert(!bot.job, 'a tube is filled by reloading it'); shells++; continue; }
    const seat = w.magazine.uid; assert(packRounds(raid, bot), w.id);
    assert.equal(w.magazine, null, 'it comes out first'); assert.equal(bot.job.uid, seat); assert(locate({ inv: a.inv }, seat).entry);
    for (let k = 0; bot.job && k < 900; k++) stepJob(raid, bot);
    const mag = locate({ inv: a.inv }, seat).item; assert(mag.mag > 0 && mag.mag <= capacityOf(mag)); assert.equal(w.mag, 0, 'nothing got into the gun by itself');
    assert.equal(a.reserve, mag.mag, 'and now there is something to reload with'); assert.equal(total(), before);
    // With rounds still in the gun they leave it alone.
    const spare = locate({ inv: a.inv }, seat); spare.grid.items.splice(spare.grid.items.indexOf(spare.entry), 1); w.magazine = { id: mag.id, uid: seat }; w.mag = capacityOf(w) - 1; takeStock(bot);
    assert(!packRounds(raid, bot), 'no topping up what is in the gun'); tried++;
  }
}
assert(tried > 20, `enough of them (${tried})`);
console.log(`${tried} enemies with one magazine take it out, load it and have it to put back; ${shells} with a tube or a cylinder reload as before.`);
process.exit(0);
