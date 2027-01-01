// Bags in bags: what goes in, what does not, that everything in there counts, and that it is still there after a save and a raid.
import assert from 'node:assert/strict';
import { itemDef, makeItem, weightOf } from '../shared/items/registry.js';
import * as I from '../shared/items/inventory.js';
import { newProfile, mend } from '../server/profiles.js';
import { tidy, tidyPack } from '../shared/items/tidy.js';
import { consolidate, surplus } from '../shared/data/logistics.js';

const fill = (id, ...what) => { const b = makeItem(id); b.pack = I.makeInvGrid(...itemDef(id).grid); for (const w of what) assert(I.addToGrid(b.pack, w)); return b; };
const fresh = () => { const p = newProfile('Bags'); p.stash = I.makeInvGrid(10, 40); p.inv.equip.backpack = null; p.inv.bag = null; for (const g of [p.inv.pockets, p.inv.secure]) g.items = []; return p; };
const ctx = (p) => ({ inv: p.inv, stash: p.stash });
{
  const p = fresh(), c = ctx(p), tape = makeItem('l-tape', { fir: true }), small = fill('bag-ticket', tape), day = fill('bag-day'), big = fill('bag-freight');
  for (const b of [small, day, big]) assert(I.addToGrid(p.stash, b));
  const kg = [small, day, big, tape].reduce((n, it) => n + weightOf(it), 0);
  assert.equal(I.moveItem(c, small.uid, { c: `pack:${day.uid}` }), null, 'a full one goes in');
  assert.equal(I.moveItem(c, day.uid, { c: `pack:${big.uid}` }), null); assert.equal(p.stash.items.length, 1);
  const was = JSON.stringify(p.stash);
  assert.match(I.moveItem(c, big.uid, { c: `pack:${small.uid}` }), /inside itself/); assert.match(I.moveItem(c, day.uid, { c: `pack:${day.uid}`, x: 0, y: 0 }), /inside itself/);
  assert.equal(JSON.stringify(p.stash), was, 'nothing moved');
  assert.equal(I.partsFound(p, 'l-tape'), 1, 'it counts three bags down'); assert.equal([...I.everyItem(c)].length, 4 + [...I.everyItem({ inv: p.inv })].length);
  // On your back with everything in it, and it weighs the same.
  assert.equal(I.moveItem(c, big.uid, { c: 'equip', slot: 'backpack' }), null); const before = I.carriedWeight({ ...p.inv, pockets: null, secure: null });
  assert(before >= kg - 1e-6, `${before} of ${kg} kg`);
  assert.match(I.moveItem(c, big.uid, { c: `pack:${day.uid}` }), /inside itself/, 'nor the one on your back into what is in it');
  // The one that is two down cannot be put on in place of the one it is in.
  assert.match(I.moveItem(c, small.uid, { c: 'equip', slot: 'backpack' }), /other bag/);
  const back = mend(JSON.parse(JSON.stringify(p))) || p, deep = I.locate(ctx(back), tape.uid) || I.locate(c, tape.uid); assert(deep?.item, 'there after a save');
  assert.equal(I.usePart(p, 'l-tape', 1), 1); assert.equal(I.locate(c, tape.uid), null);
  assert.equal(I.moveItem(c, tape.uid, { c: 'bag' }), 'That is no longer there');
}
{ // NEST deep and no deeper, counted from both ends.
  const p = fresh(), c = ctx(p), bags = Array.from({ length: I.NEST + 1 }, () => fill('bag-ticket'));
  I.addToGrid(bags[0].pack, makeItem('l-tape')); for (const b of bags) assert(I.addToGrid(p.stash, b));
  for (let i = 1; i < I.NEST; i++) assert.equal(I.moveItem(c, bags[i - 1].uid, { c: `pack:${bags[i].uid}` }), null, `${i}`);
  assert.match(I.moveItem(c, bags[I.NEST - 1].uid, { c: `pack:${bags[I.NEST].uid}` }), /deep/);
  assert(!I.fitsOpenPack(c, I.locate(c, bags[I.NEST - 1].uid), bags[I.NEST]));
  p.inv.bag = I.makeInvGrid(8, 8); p.inv.equip.backpack = makeItem('bag-portage');
  assert.match(I.moveItem(c, bags[I.NEST - 1].uid, { c: 'bag' }), /deep/); assert(!I.stow({ inv: { ...p.inv, pockets: I.makeInvGrid(1, 1), secure: null } }, structuredClone(bags[I.NEST - 1])));
  // A case is a shelf: a bag in the locker is no deeper than one beside it.
  const locker = fill('safe-armour-1'); assert(I.addToGrid(p.stash, locker)); assert.equal(I.moveItem(c, bags[I.NEST - 1].uid, { c: `pack:${locker.uid}` }), null);
  assert.equal(I.moveItem(c, bags[I.NEST].uid, { c: 'secure' }), 'The secure container is too small for that');
}
{ // A save somebody wrote by hand does not go on for ever.
  const p = fresh(); let b = fill('bag-ticket', makeItem('l-tape')); for (let i = 0; i < 400; i++) { const up = fill('bag-ticket'); up.pack.items.push({ item: b, x: 0, y: 0, r: 0 }); b = up; }
  p.stash.items.push({ item: b, x: 0, y: 0, r: 0 }); mend(p); assert([...I.everyItem({ stash: p.stash })].length <= I.NEST + 3);
}
{ // Locked means what is in it too, however deep. Sorting and topping up reach the rest.
  const p = fresh(), a = makeItem('545-standard', { n: 5 }), b = makeItem('545-standard', { n: 6 }), inner = fill('bag-sling', a), outer = fill('bag-day', inner), open = fill('bag-day', b);
  for (const q of [outer, open]) assert(I.addToGrid(p.stash, q));
  p.logistics.locks = [outer.uid]; consolidate(p); assert.deepEqual([a.n, b.n], [5, 6]); assert(!surplus(p).some((r) => r.uid === a.uid));
  p.logistics.locks = []; consolidate(p); assert.equal(a.n % 100 + b.n % 100, 11); assert.equal([...I.everyItem({ stash: p.stash })].filter((i) => i.id === '545-standard').length, 1);
  assert.equal(tidyPack(p, inner.uid), null); assert.equal(tidy(p), null); assert(I.locate({ stash: p.stash }, inner.uid));
}
{ // Squeezed: a bag in a bag never holds more than the room it takes, however it gets there, so a stack of them is worth no extra room.
  const p = fresh(), c = ctx(p), day = fill('bag-day'), sat = fill('bag-ticket', ...Array.from({ length: 5 }, () => makeItem('l-tape'))), one = sat.pack.items[0].item, tin = makeItem('l-tape');
  for (const q of [day, sat, tin]) assert(I.addToGrid(p.stash, q)); assert.equal(I.squeezed(c, sat.uid), null);
  assert.match(I.moveItem(c, sat.uid, { c: `pack:${day.uid}` }), /Squeezed.*4 slots/); assert(!I.fitsOpenPack(c, I.locate(c, sat.uid), day));
  assert.equal(I.moveItem(c, one.uid, { c: 'stash' }), null); assert.equal(I.moveItem(c, sat.uid, { c: `pack:${day.uid}` }), null); assert.deepEqual(I.squeezed(c, sat.uid), [4, 4]);
  for (const to of [{}, { x: 2, y: 2 }]) assert.match(I.moveItem(c, tin.uid, { c: `pack:${sat.uid}`, ...to }), /Squeezed/);
  // Moved about inside it, or onto a stack that is there, it is no fuller.
  assert.equal(I.moveItem(c, sat.pack.items[0].item.uid, { c: `pack:${sat.uid}`, x: 2, y: 2 }), null);
  assert.equal(I.moveItem(c, sat.pack.items[0].item.uid, { c: 'stash' }), null); const few = makeItem('545-standard', { n: 5 }), more = makeItem('545-standard', { n: 7 });
  for (const q of [few, more]) assert(I.addToGrid(p.stash, q) || q.n === 0); const left = [...I.everyItem({ stash: p.stash })].find((i) => i.id === few.id);
  assert.equal(I.moveItem(c, left.uid, { c: `pack:${sat.uid}` }), null); const last = makeItem('545-standard', { n: 3 }); assert(I.addToGrid(p.stash, last));
  assert.equal(I.moveItem(c, last.uid, { c: `pack:${sat.uid}` }), null); assert.deepEqual(I.squeezed(c, sat.uid), [4, 4]);
  // Picked up off the ground too full to squeeze in, it stays there.
  const crammed = fill('bag-ticket', ...Array.from({ length: 9 }, () => makeItem('l-tape'))), inv = { ...p.inv, bag: I.makeInvGrid(8, 8), pockets: I.makeInvGrid(1, 1), secure: null }; inv.equip = { ...inv.equip, backpack: makeItem('bag-portage') };
  assert(!I.stow({ inv }, crammed)); crammed.pack.items.length = 4; assert(I.stow({ inv }, crammed));
}
console.log('Passed bags in bags: in, not in themselves, five deep, weight, counting, saves, locks and sorting.');
