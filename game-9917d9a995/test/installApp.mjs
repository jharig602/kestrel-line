// The page can be installed from the browser: what the browser wants for that is there, and leads back to the game.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { canInstall, installApp } from '../client/installApp.js';
const here = new URL('../client/app/', import.meta.url), m = JSON.parse(readFileSync(new URL('app.webmanifest', here), 'utf8'));
const live = 'https://example.test/kestrel-line/game-0123456789/client/app/app.webmanifest';
assert.equal(new URL(m.start_url, live).pathname, '/kestrel-line/'); assert.equal(new URL(m.scope, live).pathname, '/kestrel-line/');
// The same app after every release, though the folder has another name each time.
assert.equal(m.id, '/kestrel-line/'); assert.equal(m.display, 'standalone');
for (const i of m.icons) { const b = readFileSync(new URL(i.src, here)); assert.equal(`${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`, i.sizes); }
assert(m.icons.some((i) => i.sizes === '512x512'));
const page = new URL('../index.html', import.meta.url);
if (existsSync(page)) { const t = readFileSync(page, 'utf8'); assert(t.includes('app/app.webmanifest') && t.includes('kestrelInstall')); }
const w = {}; assert(!canInstall(w)); assert.equal(await installApp(w), false);
let asked = 0; const ask = (outcome) => { w.kestrelInstall = { prompt: async () => { asked++; }, userChoice: Promise.resolve({ outcome }) }; };
ask('accepted'); assert(canInstall(w)); assert.equal(await installApp(w), true); assert(!canInstall(w));
ask('dismissed'); assert.equal(await installApp(w), false); assert.equal(asked, 2);
console.log('Installing from the browser: manifest, icons, addresses and the question passed.');
