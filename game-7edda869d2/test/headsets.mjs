// What is worn over the ears: each its own, no free lunch, and the same rule for whoever wears it.
import assert from 'node:assert/strict';
import { HEADSETS, headsetOf, headsetLines } from '../shared/items/headsets.js';
import { ITEMS } from '../shared/items/registry.js';
import { deafen } from '../shared/sim/strain.js';
import { soundsFor, makeSound, NOISE } from '../shared/sim/sound.js';
import { loadMap } from '../shared/world/maps/index.js';
import { EARS, SOUND } from '../shared/tuning.js';

const ears = Object.values(ITEMS).filter((d) => d.slot === 'ears').map((d) => d.id).sort();
assert.deepEqual(Object.keys(HEADSETS).sort(), ears, 'every headset and nothing else');
const all = Object.entries(HEADSETS);
assert.equal(new Set(all.map(([, s]) => JSON.stringify([s.guard, s.steps, s.guns, s.place]))).size, all.length);
assert.equal(new Set(all.map(([, s]) => s.tone.join())).size, all.length, 'two sound the same');
for (const [id, s] of all) {
  assert(s.guard >= 0 && s.guard <= 1 && s.place > 0 && s.place <= 1, id + ' puts a sound outside its circle');
  assert(!(s.guard > 0.3 && s.steps >= 1), id + ' protects and costs nothing');
  assert(headsetLines(id).length >= 2); assert(ITEMS[id].desc.includes(s.says)); assert(!/clearer sound cues/.test(ITEMS[id].desc));
}
assert(all.some(([, s]) => s.guard === 1), 'none that stops it all');
const body = (id) => ({ id: 5, ears: 0, ringIn: 0, x: 0, y: 0, z: 0, inv: { equip: { ears: id ? { id } : null } } });
const shots = (id) => { const a = body(id); for (let i = 0; i < 12; i++) deafen(a, SOUND.GUNSHOT_LOUDNESS['5.45']); return a.ears; };
const bare = shots(null); assert(bare > 0.4);
for (const [id, s] of all) assert(Math.abs(shots(id) - bare * (1 - s.guard)) < 1e-9, id);
assert.equal(shots('wear-horizon-muffs'), 0);
// Somebody walking, and a shot, a little way off in the open.
const map = loadMap('blackpine'), at = map.spawns[0];
const hear = (id, kind) => { const a = { ...body(id), x: at.x, y: at.y, z: at.z || 0 }; return soundsFor(map, a, [{ ...makeSound(kind, at.x + 3, at.y, at.z || 0, 14, 9, 10), id: 77 }])[0]; };
for (const [id, s] of all) {
  const step = hear(id, NOISE.FOOTSTEP), b = hear(null, NOISE.FOOTSTEP), shot = hear(id, NOISE.GUNSHOT), c = hear(null, NOISE.GUNSHOT);
  assert(Math.abs(step.strength - Math.min(1, b.strength * s.steps)) < 1e-9, id); assert(Math.abs(shot.strength - Math.min(1, c.strength * s.guns)) < 1e-9, id);
  const off = Math.hypot(step.x - at.x - 3, step.y - at.y); assert(off <= SOUND.MAX_FUZZ * (1 - step.strength) * Math.SQRT2 + 1e-9);
}
assert.equal(headsetOf({}).steps, 1); assert(EARS.NOTICED > 0);
console.log(`Headsets: ${all.length}, each its own sound`);
