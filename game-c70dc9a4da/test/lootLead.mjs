// With a controller the pointer starts on the first thing in a box and goes on to the next as you take them. And where windows open.
import assert from 'node:assert/strict';
import { nextOf, makeLead } from '../client/ui/lootLead.js';
globalThis.location ??= { search: '' }; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {}; globalThis.document ??= { documentElement: { classList: { toggle() {}, add() {} } }, addEventListener() {} };
const { besideLids } = await import('../client/ui/inv.js');
const tile = (uid, x, y) => ({ _inventoryUid: uid, getBoundingClientRect: () => ({ left: x, top: y, width: 40, height: 40 }) });
{
  const a = { x: 0, y: 2 }, b = { x: 50, y: 0 }, c = { x: 0, y: 48 };
  assert.equal(nextOf([c, b, a]), a, 'left to right, a pixel up or down is the same row'); assert.equal(nextOf([c, b, a], a), b); assert.equal(nextOf([c, a], b), c); assert.equal(nextOf([a, b], c), a, 'and round again'); assert.equal(nextOf([]), null);
}
{
  let on = null, moves = 0, list = [], q = new Set(); const pointer = { onto: (e) => { on = e._inventoryUid; }, moves: () => moves }, lead = makeLead({ pointer, items: () => list, queued: (u) => q.has(u), cell: () => 44 });
  lead.opened(); lead.drawn(); assert.equal(on, null, 'a body with nothing to show yet'); const [a, b, c] = list = [tile('a', 0, 0), tile('b', 44, 0), tile('c', 0, 44)]; lead.drawn(); assert.equal(on, 'a'); on = null; lead.drawn(); assert.equal(on, null, 'once, not every time it is drawn');
  lead.took(a); assert.equal(on, 'b'); lead.took(b); assert.equal(on, 'c'); on = null; lead.took(c); assert.equal(on, null, 'none left'); list = [...list, tile('d', 44, 44)]; lead.drawn(); assert.equal(on, 'd', 'and then more is found');
  lead.opened(); on = null; moves++; lead.drawn(); assert.equal(on, null, 'you moved it first'); lead.opened(); q.add('a'); lead.drawn(); assert.equal(on, 'b', 'not one that is on its way already');
}
{ // Windows side by side, wherever the screen has room, and never off it.
  for (const [W, H, n] of [[1920, 1080, 4], [3840, 1080, 4], [1280, 800, 4], [740, 390, 2]]) { const got = []; for (let k = 0; k < n; k++) { const w = 230 + k * 20, hh = 200, s = besideLids(w, hh, got, W, H); assert(s.x >= 0 && s.y >= 0 && s.x + w <= W && s.y + hh <= H, `${W} ${k}`); got.push({ left: s.x, top: s.y, right: s.x + w, bottom: s.y + hh }); }
    for (const a of got) for (const b of got) if (a !== b) assert(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top, `apart on ${W}x${H}`); }
  const tight = besideLids(500, 300, [{ left: 100, top: 20, right: 600, bottom: 320 }], 700, 340); assert(tight.x !== 100 && tight.x + 500 <= 700);
}
console.log('Passed lootLead: the pointer goes to the next thing, and boxes open beside each other.');
