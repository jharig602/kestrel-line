// Tidy sorts what is in every box and bag too, or only the one you ask for, and never loses or moves out a thing.
import assert from 'node:assert/strict';
import { newProfile } from '../server/profiles.js';
import { tidy, tidyPack } from '../shared/items/tidy.js';
import { consolidate } from '../shared/data/logistics.js';
import { itemDef, makeItem } from '../shared/items/registry.js';
import { addToGrid, canPlace, everyItem, makeInvGrid } from '../shared/items/inventory.js';

const cells = (g) => g.items.map((e) => [e.item.uid, e.x, e.y]).sort((a, b) => a[0] < b[0] ? -1 : 1);
const sound = (g) => { const out = makeInvGrid(g.w, g.h); for (const e of g.items) { assert(canPlace(out, e.item, e.x, e.y, e.r), 'nothing on top of anything'); out.items.push(e); } };
const low = (g) => Math.max(...g.items.map((e) => e.y));
const fill = () => {
  const p = newProfile('Sorter'); p.stash = makeInvGrid(10, 30); p.insured = [];
  const boxes = ['case-trunk', 'bag-day'].map((id) => { const it = makeItem(id); it.pack = makeInvGrid(...itemDef(id).grid); assert(addToGrid(p.stash, it)); return it; });
  for (const it of boxes) for (const [k, id] of ['l-water', 'l-tape', 'l-kettle', 'l-tape'].entries()) { const one = makeItem(id, { fir: true }), x = it.pack.w - 1 - k; if (canPlace(it.pack, one, x, it.pack.h - 1, 0)) it.pack.items.push({ item: one, x, y: it.pack.h - 1, r: 0 }); }
  return [p, ...boxes];
};
{
  const [p, trunk, bag] = fill(), all = [...everyItem(p)].map((i) => i.uid).sort(), was = [trunk, bag].map((b) => b.pack.items.length); assert(was.every((n) => n > 1));
  const other = cells(bag.pack); assert.equal(tidyPack(p, trunk.uid), null); assert.deepEqual(cells(bag.pack), other, 'only the one asked for'); assert.equal(trunk.pack.items.length, was[0]); assert.equal(low(trunk.pack), 0);
  tidy(p); const now = p.stash.items.map((e) => e.item), t2 = now.find((i) => i.uid === trunk.uid), b2 = now.find((i) => i.uid === bag.uid);
  for (const b of [t2, b2]) { sound(b.pack); assert.equal(low(b.pack), 0, 'at the top, close together'); }
  assert.deepEqual([...everyItem(p)].map((i) => i.uid).sort(), all);
  const once = structuredClone(p.stash); tidy(p); assert.deepEqual(p.stash, once, 'again changes nothing');
}
{
  // Locked things stay in their place, and a locked box is left alone altogether.
  const [p, trunk, bag] = fill(), stay = trunk.pack.items[0], at = [stay.x, stay.y]; p.logistics = { ...p.logistics, locks: [stay.item.uid, bag.uid] };
  const shut = cells(bag.pack); assert.equal(tidyPack(p, bag.uid), 'It is locked'); tidy(p);
  const t2 = p.stash.items.find((e) => e.item.uid === trunk.uid).item, e = t2.pack.items.find((q) => q.item.uid === stay.item.uid); assert.deepEqual([e.x, e.y], at); sound(t2.pack);
  assert.deepEqual(cells(p.stash.items.find((q) => q.item.uid === bag.uid).item.pack), shut);
  assert(tidyPack(p, 'nothing'));
}
{
  // Half stacks in one box come together, and those in the next box are no part of it.
  const [p, trunk, bag] = fill(), id = '545-standard'; for (const b of [trunk, bag]) { b.pack.items = []; for (const x of [0, 2]) b.pack.items.push({ item: makeItem(id, { n: 10 }), x, y: 0, r: 0 }); }
  consolidate(p, trunk.uid); tidyPack(p, trunk.uid); assert.deepEqual([trunk, bag].map((b) => b.pack.items.map((e) => e.item.n)), [[20], [10, 10]]);
}
{
  // Food in the crate goes to the chest made for food, loose or already filed, until that is full. Then the crate will do.
  const p = newProfile('Cook'); p.stash = makeInvGrid(10, 40); p.insured = []; const put = (id) => { const it = makeItem(id, { fir: true }); assert(addToGrid(p.stash, it)); return it; };
  const crate = put('case-junk'); put('case-trunk'); put('l-tin'); put('l-tape'); tidy(p); const has = (box, id) => p.stash.items.find((e) => e.item.uid === box.uid).item.pack?.items.filter((e) => e.item.id === id).length || 0;
  assert.equal(has(crate, 'l-tin'), 1); const chest = put('box-pantry-chest'); put('l-oats'); tidy(p);
  assert.deepEqual([has(chest, 'l-tin'), has(chest, 'l-oats'), has(crate, 'l-tin'), has(crate, 'l-tape')], [1, 1, 0, 1]);
  // One locked thing in the chest does not close it.
  p.logistics = { ...p.logistics, locks: [p.stash.items.find((e) => e.item.uid === chest.uid).item.pack.items[0].item.uid] }; put('l-water'); tidy(p); assert.equal(has(chest, 'l-water'), 1);
  for (let k = 0; k < 60; k++) put('l-tin'); const all = [...everyItem(p)].length; tidy(p); assert.equal([...everyItem(p)].length, all); assert(has(chest, 'l-tin') > 20 && has(crate, 'l-tin') > 0);
}
{
  // The Dispensary Box is for what you can use. Parts go in the crate, and so do those that were in the box from before.
  const p = newProfile('Medic'); p.stash = makeInvGrid(10, 40); p.insured = []; const put = (id) => { const it = makeItem(id, { fir: true }); assert(addToGrid(p.stash, it)); return it; };
  const box = put('case-med'), crate = put('case-junk'), old = makeItem('l-saline', { fir: true }); box.pack = makeInvGrid(...itemDef('case-med').grid); assert(addToGrid(box.pack, old)); put('l-antibiotic'); put('med-tin'); tidy(p);
  const ids = (b) => p.stash.items.find((e) => e.item.uid === b.uid).item.pack.items.map((e) => e.item.id).sort(); assert.deepEqual([ids(box), ids(crate)], [['med-tin'], ['l-antibiotic', 'l-saline']]);
}
console.log('boxes and bags sorted, one at a time or all together');
