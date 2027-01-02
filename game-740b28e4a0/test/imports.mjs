// Every name a page brings in from one of our own files is one that file gives out. Otherwise the game does not start, and no other test notices.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, normalize } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url)), cache = new Map(), bad = []; let n = 0;
const bare = (t) => t.replace(/\/\*[^]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
function gives(file) {
  if (cache.has(file)) return cache.get(file);
  const out = new Set(); cache.set(file, out); const t = bare(readFileSync(file, 'utf8'));
  for (const m of t.matchAll(/^\s*export\s+(?:async\s+)?(?:function\*?|class)\s+([\w$]+)/gm)) out.add(m[1]);
  for (const m of t.matchAll(/(?:^|;)\s*export\s+(?:const|let|var)\s+([\w$]+)/gm)) out.add(m[1]);
  // Several in one line: export const a = 1, b = 2. Every word before an equals sign is near enough.
  for (const m of t.matchAll(/^\s*export\s+(?:const|let|var)\s+([^]*?)(?=\n(?:export|import|function|const|let|var|class|\/\/|\/\*)|$(?![^]))/gm)) for (const w of m[1].matchAll(/[\w$]+/g)) out.add(w[0]);
  for (const m of t.matchAll(/export\s*\{([^}]*)\}(?:\s*from\s*['"]([^'"]+)['"])?/g)) for (const p of m[1].split(',')) { const w = p.trim().split(/\s+as\s+/).at(-1); if (w) out.add(w); }
  for (const m of t.matchAll(/export\s*\*\s*from\s*['"](\.[^'"]+)['"]/g)) for (const w of gives(normalize(join(dirname(file), m[1])))) out.add(w);
  if (/export\s+default/.test(t)) out.add('default');
  return out;
}
for (const dir of ['client', 'server', 'shared']) for (const f of readdirSync(root + dir, { recursive: true })) {
  if (!f.endsWith('.js') || /vendor|three/.test(f)) continue;
  const file = join(root, dir, f), t = bare(readFileSync(file, 'utf8'));
  for (const m of t.matchAll(/^\s*(?:import|export)\s*(?:[\w$]+\s*,\s*)?\{([^}]*)\}\s*from\s*['"](\.[^'"]+)['"]/gm)) {
    const from = normalize(join(dirname(file), m[2])); if (/vendor|three/.test(from)) continue;
    if (!existsSync(from)) { bad.push(`${dir}/${f}: no file ${m[2]}`); continue; }
    for (const p of m[1].split(',')) { const w = p.trim().split(/\s+as\s+/)[0]; if (!w) continue; n++; if (!gives(from).has(w)) bad.push(`${dir}/${f}: ${w} is not in ${m[2]}`); }
  }
}
assert(n > 2000, `read ${n} names`); assert.deepEqual(bad, []);
console.log(`Imports: ${n} names, and every one is there`);
