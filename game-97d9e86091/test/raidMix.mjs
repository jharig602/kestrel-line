import assert from 'node:assert/strict';
import { phoneMix, reflections } from '../client/raidMix.js';
import { NOISE } from '../shared/sim/sound.js';
import { PLACES } from '../client/synth.js';

const mix = phoneMix();
const shots = Array.from({ length: 24 }, (_, i) => Object.freeze({ kind: NOISE.GUNSHOT, strength: i / 24 }));
const packet = Object.freeze(shots);
assert.deepEqual(mix(packet, 2), shots.slice(-3).reverse());
assert.equal(mix(packet, 2).length, 0);
assert.equal(mix(packet, 2.026).length, 1);
const rest = Object.values(NOISE).filter(kind => kind !== NOISE.GUNSHOT).map(kind => ({ kind, tag: 1, strength: .5 }));
assert.deepEqual(mix(rest, 2.026), rest);
assert.equal(mix(rest.filter(e => e.kind === NOISE.VOICE), 2.1).length, 0);
assert.equal(mix(packet, 3).length, 3);
assert.deepEqual(mix(rest, 3), rest);
assert.equal(mix([{kind: NOISE.VOICE, tag: 0}], 5).length, 0);
const taps = [];
const node = () => ({ connect() {}, frequency: {}, Q: {}, gain: {} });
for (const name of Object.keys(PLACES)) {
  const ac = { createBiquadFilter: node, createGain: node, createDelay(max) {
    const delayTime = {}; taps.push({ max, delayTime }); return { ...node(), delayTime };
  } };
  reflections(ac, name, node(), node());
}
assert.equal(taps.length, Object.keys(PLACES).length * 2);
for (const {max, delayTime} of taps) assert(delayTime.value > 0 && delayTime.value < max);
console.log('Passed delayed multiplayer audio bursts, cue isolation, recovery, HUD preservation and mobile reflections.');
{
  // A computer has more room than a phone, but a whole firefight in one go still has an end.
  const many = Array.from({ length: 60 }, (_, i) => ({ kind: NOISE.GUNSHOT, tag: 0, strength: 1 - i / 100 })), phone = phoneMix()(many, 1), desk = phoneMix(3)(many, 1);
  assert(phone.length === 3 && desk.length === 9 && desk[0].strength === 1, `${phone.length} and ${desk.length}, the loudest first`);
}
