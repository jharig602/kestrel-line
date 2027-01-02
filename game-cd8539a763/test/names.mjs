// Something imported and then hidden by a local of the same name is called by mistake, silently. "Save a copy" loaded a magazine.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const root = fileURLToPath(new URL('../', import.meta.url)), FINE = new Set(['client/render/level.js roof']), bad = [], all = []; let files = 0;
for (const dir of ['client', 'server', 'shared']) for (const f of readdirSync(root + dir, { recursive: true })) {
  if (!f.endsWith('.js')) continue;
  const name = `${dir}/${f.replaceAll('\\', '/')}`, text = readFileSync(`${root}${dir}/${f}`, 'utf8'), body = text.replace(/^import[^;]*;/gm, ''); files++; all.push([name, text, body]);
  for (const [, list] of text.matchAll(/^import\s*\{([^}]*)\}/gm)) for (const part of list.split(',')) {
    const n = part.trim().split(' as ').at(-1).trim();
    if (n && new RegExp(`\\bfunction\\s+${n}\\s*\\(|\\b(const|let|var)\\s+${n}\\s*=`).test(body) && !FINE.has(`${name} ${n}`)) bad.push(`${name} ${n}`);
  }
}
assert(files > 60, `read ${files} files`); assert.deepEqual(bad, []);
// The page's own file runs in no test, so at least it has to read: a name used twice is a game that does not start.
execFileSync(process.execPath, ['--check', `${root}client/main.js`]);
// And something called that was never brought in: only ever found out by whoever opens that page. The raid bag came up empty.
// A marked, static GLSL block calls the shader built-in clamp. Keep checking
// every JS call in that same file, including any interpolated templates.
const shaderBuiltins = t => t.replace(/\/\*\s*glsl\s*\*\/\s*`[^`$]*`/g,
  block => block.replace(/\bclamp\(/g, 'glslClamp('));
assert.equal(shaderBuiltins('/* glsl */`clamp(x,0.,1.)`; clamp(y,0,1)'), '/* glsl */`glslClamp(x,0.,1.)`; clamp(y,0,1)');
const bare = (t) => shaderBuiltins(t).replace(/\/\*[^]*?\*\/|(^|\s)\/\/.*$/gm, ' ');
const known = new Set(all.flatMap(([, text]) => [...text.matchAll(/^export (?:async )?(?:function\*?|const|let|class) (\w+)/gm)].map((m) => m[1]))), missing = [];
for (const [name, text, body] of all) {
  const code = bare(body), brought = new Set([...text.matchAll(/^import([^;]*);/gm)].flatMap((m) => m[1].match(/\w+/g)));
  for (const n of new Set([...code.matchAll(/(?<![.\w$'"`-])(\w+)\(/g)].map((m) => m[1]))) {
    if (known.has(n) && !(n === 'clamp' && /glow|surface|impactLight|stormAir|wallFinish|fsr1|temporal|portraitFinish/.test(name)) /* a shader has its own */ && !brought.has(n) && !new RegExp(`(function\\*?|const|let|var|class)\\s+${n}\\b|[,{(]\\s*${n}\\s*[,})=:]|(?:^|,)\\s*(async )?${n}\\([^)]*\\)\\s*\\{|,\\s*${n}\\s*=`, 'm').test(code)) missing.push(`${name} ${n}`);
  }
}
assert.deepEqual(missing, []);
// And a name written into a piece of text that is nowhere else in the file: what it was once called. No box would open.
const gone = all.flatMap(([name, text]) => [...new Set([...text.matchAll(/\$\{(\w+)\}/g)].map((m) => m[1]))].filter((n) => !/^\d/.test(n) && !new RegExp(`(?<!\\$\\{)\\b${n}\\b`).test(text)).map((n) => `${name} ${n}`));
assert.deepEqual(gone, []);
console.log(`Passed names: nothing imported is hidden by a local, and nothing called is missing, in ${files} files.`);
