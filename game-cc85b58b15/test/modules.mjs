// Every module parses, and finds what it imports by name. The page is only ever put together in a browser, so nothing else here would notice.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
if (!vm.SourceTextModule) { const r = spawnSync(process.execPath, ['--experimental-vm-modules', '--no-warnings', fileURLToPath(import.meta.url)], { stdio: 'inherit' }); process.exit(r.status ?? 1); }

const root = join(dirname(fileURLToPath(import.meta.url)), '..'), made = new Map();
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(join(dir, e.name)) : /\.m?js$/.test(e.name) ? [join(dir, e.name)] : []);
const load = (file) => { if (!made.has(file)) made.set(file, new vm.SourceTextModule(readFileSync(file, 'utf8'), { identifier: relative(root, file) })); return made.get(file); };
const outside = new Map();
/** Something from a package or from node: whatever it really has. */
async function other(name) { if (!outside.has(name)) { const real = await import(name), keys = Object.keys(real); outside.set(name, new vm.SyntheticModule(keys, function () { for (const k of keys) this.setExport(k, real[k]); }, { identifier: name })); } return outside.get(name); }
const link = async (name, from) => { if (!name.startsWith('.')) return other(name); const file = join(root, dirname(from.identifier), name); assert(existsSync(file), `${from.identifier} imports ${name}, which is not there`); return load(file); };
const files = ['client', 'server', 'shared'].flatMap((d) => walk(join(root, d)));
for (const f of files) load(f);
for (const f of files) { const m = load(f); if (m.status === 'unlinked') await m.link(link); }
console.log(`${files.length} modules parse and find what they import.`);
