// The Windows app's copy of a save: offered when it is further along, never put back unasked, and nothing at all in a browser.
import assert from 'node:assert/strict';
import { keepFile, worthOffering, fileToOffer, refuseFile, tellMedals, inApp } from '../client/appSide.js';
import { newProfile, saveProfile, useStore } from '../server/profiles.js';
import { SAVE, packSave } from '../client/backup.js';
import { HONORS } from '../shared/data/honors.js';
const m = new Map(), store = { get length() { return m.size; }, key: (i) => [...m.keys()][i], getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
useStore({ read: (f) => store.getItem(SAVE + f), write: (f, v) => store.setItem(SAVE + f, v) });
const p = newProfile('Alder'); const copy = (raids, at) => { p.stats.raids = raids; saveProfile(p); return packSave(store, p.id, at); };
const early = copy(2, 1e12), late = copy(9, 2e12);

assert.equal(inApp(), false); assert.equal(keepFile(store, p.id, 'a'), false); assert.equal(await fileToOffer(store, { id: p.id, raids: 0 }), null); tellMedals(['out']);

const same = (n) => worthOffering([early, late], { id: p.id, raids: n });
assert.equal(same(4).who.raids, 9); assert.equal(same(9), null, 'as far along as this one'); assert.equal(same(12), null, 'never one that is behind');
const other = 'b'.repeat(32); assert.equal(worthOffering([early, late], { id: other, raids: 0 }).who.raids, 9, 'a new computer'); assert.equal(worthOffering([late], { id: other, raids: 1 }), null, 'somebody else has begun here');
assert.equal(worthOffering(['', '{', 7, '{"kind":"x"}'], { id: other, raids: 0 }), null); assert.equal(worthOffering(null, { id: other, raids: 0 }), null);

const kept = [], medals = []; globalThis.kestrelApp = { keep: (t) => kept.push(t), kept: async () => [late], medals: (l) => medals.push(l) };
assert.ok(keepFile(store, p.id, 'x/1', false, 1000)); assert.ok(!keepFile(store, p.id, 'x/1', false, 2000), 'not with every click'); assert.ok(keepFile(store, p.id, 'x/2', false, 3000), 'after a raid'); assert.ok(keepFile(store, p.id, 'x/2', true, 3100), 'when it closes'); assert.ok(keepFile(store, p.id, 'x/2', false, 99000));
assert.equal(kept.length, 4); assert.equal(JSON.parse(kept[0]).id, p.id); assert.ok(!keepFile(store, 'nobody', 'q', true));
const row = await fileToOffer(store, { id: p.id, raids: 3 }); assert.equal(row.who.raids, 9); refuseFile(store, row); assert.equal(await fileToOffer(store, { id: p.id, raids: 3 }), null, 'asked once');
tellMedals(['out', 'local']); tellMedals(['out', 'local']); tellMedals([]); assert.deepEqual(medals, [['out', 'local']]);
globalThis.kestrelApp = { keep() { throw Error('no'); }, kept: async () => { throw Error('no'); }, medals() { throw Error('no'); } }; assert.ok(!keepFile(store, p.id, 'z', true)); assert.equal(await fileToOffer(store, { id: p.id, raids: 0 }), null); tellMedals(['x']);
// Steam's names are made from these, and can never change once somebody has one.
assert.ok(HONORS.every((a) => /^[a-z]{2,12}$/.test(a.id)) && new Set(HONORS.map((a) => a.id)).size === HONORS.length);
console.log('The app\'s copy of a save passed');
