// Every gun says which class it is, and it is the one the missions count.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { WEAPONS } from '../shared/items/weapons.js';
import { classOf, classes, className } from '../shared/data/training.js';
for (const id of Object.keys(WEAPONS)) if (classOf(id)) { assert(classes[classOf(id)], id); assert.equal(`${className(id)}s`, classes[classOf(id)], id); }
assert.deepEqual(Object.keys(WEAPONS).filter((id) => className(id) === 'Sniper rifle').sort(), ['rifle-ash', 'rifle-cirque', 'rifle-curlew', 'rifle-gannet', 'rifle-skua', 'rifle-spire', 'rifle-thistle']); assert.equal(className('nothing'), ''); assert.equal(className('smg-rattle'), 'SMG');
for (const f of ['inv', 'tradeValues', 'stock']) assert(/className\(/.test(fs.readFileSync(new URL(`../client/ui/${f}.js`, import.meta.url), 'utf8')), f);
console.log('Gun classes passed');
