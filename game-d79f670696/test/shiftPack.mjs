// Shift-click with a bag or a case open: into it, and never onto the ground or to a handler instead.
import assert from 'node:assert/strict';
const box = { left: 0, top: 0, right: 200, bottom: 200, width: 200, height: 200 }, art = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : art), apply: () => art, set: () => true });
class El extends EventTarget {
  nodeType = 1; style = {}; dataset = {}; kids = []; isConnected = true; parentNode = {}; offsetWidth = 200; offsetHeight = 200; scrollTop = 0;
  classList = { add() {}, toggle() {}, remove() {}, contains: () => false };
  setAttribute() {} append(...k) { this.kids.push(...k); } replaceWith() {} remove() {} contains() { return false; } setPointerCapture() {} querySelector() { return null; } querySelectorAll() { return []; }
  getBoundingClientRect() { return box; } getContext() { return art; } toDataURL() { return ''; } closest() { return null; }
}
Object.assign(globalThis, { localStorage: { getItem: () => null, setItem() {} }, window: new EventTarget(), innerWidth: 1200, innerHeight: 800, location: { search: '' }, matchMedia: () => ({ matches: false, addEventListener() {} }), requestAnimationFrame() {},
  document: { body: new El(), documentElement: new El(), createElement: () => new El(), createTextNode: () => new El(), elementFromPoint: () => null, querySelectorAll: () => [] } });
const { gridEl, itemTile, setHost, closePack, openFor } = await import('../client/ui/inv.js');
const { makeItem } = await import('../shared/items/registry.js');
const { addToGrid, makeInvGrid, makeInventory, moveItem, locate } = await import('../shared/items/inventory.js');

const ctx = { inv: makeInventory(), stash: makeInvGrid(10, 30) }, add = (g, id, o) => { const it = makeItem(id, o); assert(addToGrid(g, it), id); return it; };
const bag = add(ctx.stash, 'bag-day'), rounds = add(ctx.stash, 'case-rounds'), ammo = add(ctx.stash, '9mm-ball'), tape = add(ctx.stash, 'l-tape'), mine = add(ctx.inv.pockets, 'l-water');
let did = []; const host = (more = {}) => ({ ctx: () => ctx, menu: () => [], fills: true, quick: (uid) => did.push(['quick', uid]), move: (uid, to) => { did.push(['move', uid, to.c]); return moveItem(ctx, uid, to); }, ...more });
const shift = (it) => { did = []; const at = locate(ctx, it.uid); itemTile(it, 0, at?.c).onpointerdown(Object.assign(new Event('pointerdown'), { button: 0, shiftKey: true, pointerId: 1, pointerType: 'mouse' })); return did[0]; };
const open = (it) => { const at = locate(ctx, it.uid); gridEl(at.grid, at.c).kids.find((e) => e.ondblclick && e._inventoryUid === it.uid).ondblclick(); };

setHost(host(), () => {}); assert.deepEqual(shift(tape), ['quick', tape.uid], 'nothing open: as it always was');
open(bag); assert.deepEqual(shift(tape), ['move', tape.uid, 'pack:' + bag.uid]); assert.equal(locate(ctx, tape.uid).c, 'pack:' + bag.uid, 'and it is in there');
assert.deepEqual(shift(tape), ['quick', tape.uid], 'out of the open bag the way it always came');
assert.deepEqual(shift(mine), ['move', mine.uid, 'pack:' + bag.uid], 'from your pockets too');
assert.deepEqual(shift(bag), ['quick', bag.uid], 'not into itself');
// Two open: the one on top, if it would have it.
open(rounds); assert.equal(openFor(ammo.uid).uid, rounds.uid); const soap = add(ctx.stash, 'l-soap'); assert.equal(openFor(soap.uid).uid, bag.uid, 'soap is not for the case of rounds');
closePack(bag.uid); assert.equal(openFor(soap.uid), null, 'at home it goes where it would have gone'); assert.deepEqual(shift(soap), ['quick', soap.uid]);
// In a raid with nothing to put it in, that would be the ground.
setHost(host({ drops: () => true }), () => {}); open(rounds); assert.equal(shift(soap)[0], 'move', 'refused, and not dropped'); assert.equal(locate(ctx, soap.uid).c, 'stash');
closePack(); assert.deepEqual(shift(soap), ['quick', soap.uid], 'with nothing open it is still how you drop things');
// Full: it says so and stays where it is.
setHost(host({ drops: () => true }), () => {}); open(bag); for (let n = 0; addToGrid(locate(ctx, bag.uid).item.pack, makeItem('l-pliers')); n++) assert(n < 200);
assert.equal(shift(soap)[0], 'move'); assert.equal(locate(ctx, soap.uid).c, 'stash');
// Handlers and the Exchange say on the page what a shift-click does there.
setHost(host({ fills: false }), () => {}); open(rounds); assert.deepEqual(shift(ammo), ['quick', ammo.uid]);
// Looting: theirs comes to you, or into a bag of yours that is open. Yours goes into theirs if that is what is open.
closePack(); const crate = ctx.loot = makeInvGrid(8, 8), theirs = add(crate, 'bag-day'), coin = add(crate, 'l-doge'), own = add(ctx.inv.pockets, 'case-rounds') && null;
setHost(host(), () => {}); open(theirs); assert.deepEqual(shift(coin), ['quick', coin.uid], 'theirs is taken'); assert.equal(openFor(soap.uid).uid, theirs.uid);
assert.equal(own, null); console.log('Shift-click into an open bag: fine'); process.exit(0);
