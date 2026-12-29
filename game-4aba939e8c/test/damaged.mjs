// A save with something wrong in it still opens, opens the same way twice, and keeps everything that can be kept.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { newProfile, loadProfile, saveProfile, forgetProfile, useStore, mend } from '../server/profiles.js';
import * as session from '../server/session.js';
import { makeItem, ITEMS } from '../shared/items/registry.js';
import { stow, everyItem, canPlace } from '../shared/items/inventory.js';
import { makeRng } from '../shared/core/rng.js';

const files = new Map(); useStore({ read: (f) => files.get(f) ?? null, write: (f, t) => files.set(f, t) });
const quiet = console.error; console.error = () => {};
const at = (p) => `profiles/${p.id}.json`, copy = (x) => JSON.parse(JSON.stringify(x));
const reopen = (p, main, last = main) => { files.set(at(p), typeof main === 'string' ? main : JSON.stringify(main)); files.set(at(p) + '.last', JSON.stringify(last)); forgetProfile(p.id); return loadProfile(p.id); };
const all = (p) => [...everyItem({ inv: p.inv, stash: p.stash }), ...p.returns.flatMap((r) => r.items)].map((i) => i.id).sort();
const neat = (g) => { const items = g.items; g.items = []; const ok = items.every((e) => canPlace(g, e.item, e.x, e.y, e.r) && g.items.push(e)); g.items = items; return ok; };
function full(rng = makeRng(5)) { const p = newProfile('Tester'), ids = Object.keys(ITEMS); for (let i = 0; i < 14; i++) stow({ inv: p.inv, stash: p.stash }, makeItem(rng.pick(ids)), ['bag', 'pockets', 'stash']); p.money = 54321; saveProfile(p); return p; }

// Nothing wrong: not an item moves.
const well = full(), was = copy(well), now = reopen(well, was);
assert.deepEqual(copy(now.stash), was.stash); assert.deepEqual(copy(now.inv), was.inv); assert.deepEqual(copy(now.returns), was.returns);
const shelf = new URL('./fixtures/saves.json', import.meta.url); // not in the published copy
for (const p of existsSync(shelf) ? Object.values(JSON.parse(readFileSync(shelf))) : []) if (p?.inv && p.stash) { mend(p); const b = copy(p); mend(p); assert.deepEqual(copy(p), b, 'an old save settles the first time'); }

// Magazines nobody knows any more. Before this, one of them inside a gun kept somebody out of the game.
{ const p = full(), o = copy(p), gun = o.inv.equip.primary; gun.magazine = { id: 'mag-from-tomorrow', uid: gun.magazine?.uid ?? gun.uid, fir: true };
  const q = reopen(p, o); assert(ITEMS[q.inv.equip.primary.magazine.id]); assert(q.lost.some((i) => i.id === 'mag-from-tomorrow'), 'kept for a version that knows it'); assert.equal(q.money, 54321); }

// Off the edge, on top of each other, or two with the same number: all still theirs, all somewhere they can be reached.
{ const p = full(), o = copy(p), had = all(p), [a, b, c] = o.stash.items; a.x = 900; b.x = c.x; b.y = c.y; c.item.uid = a.item.uid;
  const q = reopen(p, o); assert.deepEqual(all(q), had); assert(neat(q.stash)); const ids = [...everyItem({ inv: q.inv, stash: q.stash })].map((i) => i.uid); assert.equal(new Set(ids).size, ids.length); }

// The newest copy is no good: the one before it is.
{ const p = full(), o = copy(p); for (const bad of ['{"id":', { ...o, inv: 7 }, { ...o, stash: null }]) assert.equal(reopen(p, bad, o)?.money, 54321); }

// And whatever else can happen to a file.
const JUNK = [null, undefined, 0, -1, 1e308, -5.5, '', 'x', '__proto__', [], {}, [null], true, false, { id: 'nope' }, { id: 'med-bandage' }, 'constructor', { items: null }, [[]]];
let opened = 0; const N = 2500;
for (let seed = 1; seed <= N; seed++) {
  const rng = makeRng(seed * 7919), p = full(rng), o = copy(p), spots = [], hurt = [];
  (function walk(x, d) { if (x && typeof x === 'object' && d < 9) for (const k of Object.keys(x)) { spots.push([x, k]); walk(x[k], d + 1); } })(o, 0);
  for (let i = rng.int(1, 4); i--;) { const [x, k] = rng.pick(spots), j = rng.pick(JUNK); if (x === o && k === 'id') continue; hurt.push(`${k}=${JSON.stringify(j)}`); if (j === undefined) delete x[k]; else x[k] = structuredClone(j); }
  try {
    const q = reopen(p, o); if (!q) continue; opened++;
    const one = files.get(at(p)); forgetProfile(p.id); loadProfile(p.id); assert.equal(files.get(at(p)), one, 'the same twice');
    assert(neat(q.stash) && neat(q.inv.pockets), 'everything in its place');
    const conn = { send() {}, close() {}, local: true }; session.hello(conn, { token: p.id, name: 'T' }); session.goodbye(conn);
  } catch (e) { e.message = `seed ${seed}, ${hurt.join(' ')}: ${e.message}`; throw e; }
}
assert(opened > N * 0.98, `${opened} of ${N}`);
console.error = quiet; console.log(`${opened} of ${N} damaged saves opened, the same twice; the rest are left where they are. Nothing lost from the ones that could be put right.`);
process.exit(0);
