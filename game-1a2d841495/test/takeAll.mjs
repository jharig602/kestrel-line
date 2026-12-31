// Take all: everything there is room for, in the time it takes by hand, and nothing lost or made on the way.
import assert from 'node:assert/strict';
import { createRaid, joinRaid, tickRaid, raidAsk } from '../server/raid.js';
import { makeItem, valueOf } from '../shared/items/registry.js';
import { makeInventory, addToGrid, makeInvGrid, everyItem, locate } from '../shared/items/inventory.js';
import { S2C } from '../shared/net/protocol.js';

const raid = createRaid('checkpoint', 733, { populate: false }), notes = [];
const conn = { id: 1, send(m) { if (m.t === S2C.NOTE) notes.push(m.text); if (m.t === 'act') this.act = m.a; } };
const p = joinRaid(raid, conn, 'Rook', { inv: makeInventory() }); p.actor.food = p.actor.water = 1e6;
const pos = (({ x, y, z }) => ({ x, y, z }))(p.actor), ask = (op, more = {}) => raidAsk(raid, conn, { op, ...more });
const put = (g, id, o) => { const it = makeItem(id, o); assert(addToGrid(g, it), id); return it; };
const boxed = (id, w = 9, hh = 6) => { const b = { ...pos, id, grid: makeInvGrid(w, hh), name: 'Crate', seenBy: new Set([p.actor.id]) }; raid.containers.set(id, b); p.open = id; return b; };
const finish = () => { let n = 0; for (; n < 3000 && p.action; n++) tickRaid(raid); assert(!p.action); return n / 30; };
const mine = (it) => !!locate({ inv: p.inv }, it.uid), here = (b, it) => !!locate({ loot: b.grid }, it.uid);

{ // A few things: all of them, what is needed first, and no quicker than one at a time.
  const b = boxed('one'), all = ['l-tape', 'l-water', 'med-bandage', 'l-tape'].map((id) => put(b.grid, id));
  assert.equal(ask('takeAll', { first: [all[1].uid] }), null); assert.equal(conn.act.order[0], all[1].uid, 'what you need goes first'); assert.equal(conn.act.order.length, 4);
  assert(all.every((it) => here(b, it)), 'nothing moves until its turn'); const took = finish(); assert(took >= 4 * 0.25 - 0.1, `it takes its time: ${took}`);
  assert.equal(b.grid.items.length, 0); assert.equal(ask('takeAll'), 'Nothing here');
}
{ // Letting go in the middle leaves the rest, and asking twice does not queue anything twice.
  const b = boxed('two'), all = ['l-tape', 'l-water', 'l-tape'].map((id) => put(b.grid, id));
  assert.equal(ask('takeAll'), null); assert.equal(ask('takeAll'), 'Already queued'); while (p.action.queue.length === 2) tickRaid(raid);
  assert.equal(ask('cancel'), null); for (let i = 0; i < 60; i++) tickRaid(raid); assert.equal(b.grid.items.length, 2); assert.equal(all.filter((it) => here(b, it)).length, 2);
  assert.equal(ask('takeAll'), null); p.actor.x += 9; for (let i = 0; i < 90; i++) tickRaid(raid); assert.equal(b.grid.items.length, 2, 'not from across the street'); p.actor.x -= 9; p.action = null; p.actor.busy = false; p.open = 'two';
  assert.equal(ask('takeAll'), null); finish(); assert.equal(b.grid.items.length, 0);
}
{ // Too much: what is worth most for its room, the rest stays where it is, and you are told.
  for (const g of [p.inv.pockets, p.inv.bag, p.inv.secure]) if (g) g.items.length = 0;
  const b = boxed('three', 12, 12), all = []; for (let k = 0; k < 40; k++) all.push(put(b.grid, k % 2 ? 'l-tape' : 'med-bandage'));
  const total = () => [...everyItem({ inv: p.inv, loot: b.grid })].reduce((n, it) => n + (it.n || 1), 0), before = total(); notes.length = 0;
  assert.equal(ask('takeAll'), null); assert(notes.some((t) => /^No room for \d+ of them$/.test(t)), notes.join()); finish(); assert.equal(total(), before, 'nothing lost, nothing made'); assert(b.grid.items.length > 0 && b.grid.items.length < 40);
  assert(!notes.some((t) => /stopped/.test(t)), 'it planned for what fits: ' + notes.join()); assert.equal(ask('takeAll'), 'No room for anything here');
}
{ // A bag with things in it, when you have one already: into yours as it is, or what is in it when it is too full for that. With none, you put it on.
  const q = makeInventory(); Object.assign(p.inv, q); const b = boxed('four'), bag = put(b.grid, 'bag-sling'); bag.pack = makeInvGrid(4, 4); const inIt = put(bag.pack, 'l-tape');
  const bare = !p.inv.equip.backpack; assert.equal(ask('takeAll'), null); finish(); assert(mine(inIt)); assert.equal(bare, mine(bag));
  for (let k = 0; k < 8; k++) addToGrid(p.inv.pockets, makeItem('l-tape')); // no room left in the pockets for a bag
  const b2 = boxed('five'), bag2 = put(b2.grid, 'bag-sling'); bag2.pack = makeInvGrid(4, 3); const in2 = put(bag2.pack, 'l-water'); for (let k = 0; k < 6; k++) put(bag2.pack, 'l-tape'); assert.equal(ask('takeAll'), null); finish(); assert(mine(in2) && here(b2, bag2) && !bag2.pack.items.length);
}
{ // Hands that are doing something else, and rubbish from the other end.
  const b = boxed('six'); put(b.grid, 'l-tape'); for (const first of [null, 5, 'x', [{}, null], Array(5000).fill('u')]) { ask('takeAll', { first }); ask('cancel'); } p.open = null; assert.equal(ask('takeAll'), 'Too far away');
}
console.log('Passed takeAll: order, time, cancelling, no room, bags in boxes and bad requests.');
