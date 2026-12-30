// The start page when the browser remembered an old one, whose files are gone. Runs the page's own script with a pretend browser.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
// Beside the game in the source, one folder up from it on the site.
const at = ['../index.html', '../../index.html'].map((f) => new URL(f, import.meta.url)).find((f) => existsSync(f));
assert(at, 'no start page to test');
const html = readFileSync(at, 'utf8').replaceAll('\r\n', '\n').replace(/\.\/game-\w+\/client\//g, './client/');
const script = html.match(/<script type="module">\n([\s\S]*?)<\/script>/)[1];
const pageOf = (v) => html.replaceAll('./client/', `./${v}/client/`);
async function open({ mine, served, works = false, store = new Map(), offline = false, noStore = false }) {
  const said = { h1: 'KESTREL LINE', p: 'loading' }, cls = new Set(); let reloads = 0, asked = null;
  const boot = { classList: { add: (c) => cls.add(c), remove: (c) => cls.delete(c) }, querySelector: (q) => ({ set textContent(t) { said[q] = t; } }) };
  const body = script.replaceAll('./client/', `./${mine}/client/`).replace('import(main)', 'load(main)');
  assert(body.includes('load(main)'));
  const env = { document: { getElementById: () => boot }, location: { href: 'https://x.test/k/?a=1#squad', reload: () => reloads++ },
    sessionStorage: { getItem: (k) => { if (noStore) throw new Error('no'); return store.get(k) ?? null; }, setItem: (k, v) => { if (noStore) throw new Error('no'); store.set(k, v); } },
    fetch: async (url, o) => { asked = [url, o.cache]; if (offline) throw new Error('offline'); return { ok: true, text: async () => pageOf(served) }; },
    load: async () => { if (!works) throw new Error('Failed to fetch dynamically imported module'); } };
  new Function(...Object.keys(env), body)(...Object.values(env));
  await new Promise((r) => setTimeout(r, 15));
  return { said, reloads, asked, store, started: cls.has('gone') };
}
let r = await open({ mine: 'game-1', served: 'game-1', works: true }); assert(r.started); assert.equal(r.reloads, 0); assert.equal(r.asked, null, 'nothing extra when all is well');
r = await open({ mine: 'game-1', served: 'game-2' }); assert.equal(r.reloads, 1); assert.deepEqual(r.asked, ['https://x.test/k/?a=1', 'reload']); assert.match(r.said.p, /newer version/);
r = await open({ mine: 'game-1', served: 'game-2', store: r.store }); assert.equal(r.reloads, 0, 'never round and round'); assert.match(r.said.p, /Refresh this page/);
r = await open({ mine: 'game-1', served: 'game-3', store: r.store }); assert.equal(r.reloads, 1, 'a later version is a new try');
r = await open({ mine: 'game-1', served: 'game-1' }); assert.equal(r.reloads, 0); assert.match(r.said.p, /dynamically imported/, 'a real fault is shown as it is');
r = await open({ mine: 'game-1', served: 'game-2', offline: true }); assert.equal(r.reloads, 0); assert.match(r.said.p, /connection/);
r = await open({ mine: 'game-1', served: 'game-2', noStore: true }); assert.equal(r.reloads, 0); assert.match(r.said.p, /Refresh this page/);
console.log('Start page: fine');
