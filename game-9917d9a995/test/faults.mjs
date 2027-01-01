// What is kept of an error says where it came from and nothing about who had it.
import assert from 'node:assert/strict';
import { makeFaults, plain } from '../client/faults.js';
const m = new Map(), store = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; let t = 1.8e12;
const f = makeFaults(store, { now: () => t, build: 'v1 game-aaaa' }), id = 'a3f09b7c11d24e6f8a90bc12de34f567';
f.place(() => `raid checkpoint ${id}`);
const e = Object.assign(new Error(`no save profiles/${id}.json for sam.lee@example.com`), { stack: `Error: x\n    at draw (https://host.example/kestrel-line/game-aaaa/client/ui/hud.js:12:5)\n    at C:\\Users\\samlee\\thing\\a.js:1:2\n    at open (https://host.example/#friend=AbCdEfGhIjKlMnOpQrStUvWxYz0123456789)` });
f.note(e); const text = f.text('Browser 1500x850');
assert.match(text, /client\/ui\/hud\.js:12:5/); for (const s of [id, 'samlee', 'sam.lee', 'friend=', 'AbCdEf', 'host.example']) assert.ok(!text.includes(s), s);
for (let i = 0; i < 250; i++) f.note(e); assert.equal(f.count, 1); assert.match(f.text(), /x251/); assert.equal(JSON.parse([...m.values()][0])[0].n, 100, 'not written down with every picture');
for (let i = 0; i < 40; i++) f.note(new Error(`other ${i}`)); assert.equal(f.count, 12);
assert.equal(makeFaults(store).count, 12, 'still there after a restart'); f.clear(); assert.equal(makeFaults(store).count, 0);
f.place(() => { throw Error('too early'); }); f.note(undefined); f.note('words'); f.note({ odd: 1 }); assert.equal(f.count, 3);
assert.equal(makeFaults({ getItem: () => '{', setItem() { throw Error('full'); } }).note('x').n, 1);
assert.ok(plain('y'.repeat(20) + ' z'.repeat(5000)).length <= 900); console.log('Problem reports passed');
