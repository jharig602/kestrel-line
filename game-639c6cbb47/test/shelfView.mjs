// Handlers remember whether you like pictures or a list.
import assert from 'node:assert/strict';
globalThis.location ??= { search: '' }; globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {} }); globalThis.document ??= { documentElement: { classList: { toggle() {}, add() {} } }, addEventListener() {} }; globalThis.window ??= globalThis; globalThis.addEventListener ??= () => {};
const kept = new Map(); globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) };
const fresh = (n) => import(`../client/ui/stock.js?${n}`);
let s = await fresh(1); assert.equal(s.shelfView(), 'grid', 'pictures until you say otherwise');
s.setShelfView('list'); assert.equal(s.shelfView(), 'list'); s = await fresh(2); assert.equal(s.shelfView(), 'list', 'and the next time you play');
s.setShelfView('grid'); s = await fresh(3); assert.equal(s.shelfView(), 'grid');
kept.set('kestrel.shelf', 'nonsense'); s = await fresh(4); assert.equal(s.shelfView(), 'grid');
globalThis.localStorage = { getItem() { throw Error('no'); }, setItem() { throw Error('no'); } }; s = await fresh(5); assert.equal(s.shelfView(), 'grid'); s.setShelfView('list'); assert.equal(s.shelfView(), 'list', 'for this visit, where nothing can be kept');
console.log('Passed shelfView: handlers keep the view you chose.');
