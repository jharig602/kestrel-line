// A style that sets the size or place of everything called `.x` should have one kind of thing called that. A 13 pixel mark was
// once given the name of the line on the result screen that says what happened, and squashed it. Add to FINE after looking.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../client/', import.meta.url)), files = readdirSync(root, { recursive: true }).map((f) => f.replaceAll('\\', '/')), read = (f) => readFileSync(root + f, 'utf8');
const FINE = new Set(['tk']);   // a job, open or finished
const shaped = new Map(), used = new Map();
for (const f of files.filter((q) => q.endsWith('.css'))) for (const [, names, body] of read(f).replace(/\/\*[^]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) for (const s of names.split(',')) {
  const m = /^\s*\.([\w-]+)\s*$/.exec(s); if (m && /(^|[;\s])(width|height|position|clip-path)\s*:/.test(body)) shaped.set(m[1], f);
}
for (const f of files.filter((q) => q.endsWith('.js'))) for (const [, tag, list] of read(f).matchAll(/\bh\(['"`](\w+)((?:\.[\w-]+)+)/g)) for (const c of list.slice(1).split('.')) { const u = used.get(c) || new Map(); u.set(tag, f); used.set(c, u); }
const bad = [...shaped].filter(([c]) => used.get(c)?.size > 1 && !FINE.has(c)).map(([c, f]) => `.${c} in ${f} is used for ${[...used.get(c)].map(([t, q]) => `<${t}> in ${q}`).join(' and ')}`);
assert(shaped.size > 40 && used.size > 100, `read ${shaped.size} styles, ${used.size} names`); assert.deepEqual(bad, []);
console.log(`Passed styles: ${shaped.size} that set a size or place each belong to one kind of thing.`);
