// Something imported and then hidden by a local of the same name is called by mistake, silently. "Save a copy" loaded a magazine.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url)), FINE = new Set(['client/render/level.js roof']), bad = []; let files = 0;
for (const dir of ['client', 'server', 'shared']) for (const f of readdirSync(root + dir, { recursive: true })) {
  if (!f.endsWith('.js')) continue;
  const name = `${dir}/${f.replaceAll('\\', '/')}`, text = readFileSync(`${root}${dir}/${f}`, 'utf8'), body = text.replace(/^import[^;]*;/gm, ''); files++;
  for (const [, list] of text.matchAll(/^import\s*\{([^}]*)\}/gm)) for (const part of list.split(',')) {
    const n = part.trim().split(' as ').at(-1).trim();
    if (n && new RegExp(`\\bfunction\\s+${n}\\s*\\(|\\b(const|let|var)\\s+${n}\\s*=`).test(body) && !FINE.has(`${name} ${n}`)) bad.push(`${name} ${n}`);
  }
}
assert(files > 60, `read ${files} files`); assert.deepEqual(bad, []);
console.log(`Passed names: nothing imported is hidden by a local in ${files} files.`);
