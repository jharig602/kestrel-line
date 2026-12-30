import assert from 'node:assert/strict';
import { readdirSync, statSync } from 'node:fs';
import { loops, maps, lairs } from '../client/score.js';

const dir = new URL('../client/score/', import.meta.url);
const tracks = [...Object.keys(loops), ...maps.flatMap(map => [map+'-a', map+'-b']), ...lairs.map(id => 'theme-'+id)];
const files = readdirSync(dir).filter(f => f.endsWith('.mp3'));
assert.deepEqual(files.sort(), tracks.map(id => id+'.mp3').sort());
let total = 0;
for (const file of files) {
  const bytes = statSync(new URL(file, dir)).size;
  assert.ok(bytes > 0, file+' is empty');
  total += bytes;
}
for (const legacy of ['checkpoint.mp3','field-shelter-loop.mp3','freight.mp3']) {
  assert.ok(!readdirSync(new URL('../',dir)).includes(legacy), 'Unused recording '+legacy);
}
console.log(files.length+' recordings, '+total+' bytes');
