import assert from 'node:assert/strict';
import { makeRng } from '../shared/core/rng.js';
import { EVENT, packEvent, unpackEvent } from '../shared/net/protocol.js';
import { MAT } from '../shared/sim/materials.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { confirmations, reloadCues } from '../client/combatCues.js';
import { GUNS, shot, hushed } from '../client/synth.js';
import { readLayout } from '../client/ui/controlLayout.js';
import { wallImpact } from '../server/combat.js';

const hit = { kind: EVENT.HIT, mine: true };
const armor = { ...hit, blocked: true }, kill = { ...hit, killed: true };
assert.equal(confirmations([{ ...hit, mine: false }]).marker, null);
assert.equal(confirmations([armor, { ...hit, deflected: true }]).marker, 'armor');
assert.equal(confirmations([armor, hit, armor]).marker, 'hit');
assert.equal(confirmations([hit, kill, armor, hit]).marker, 'kill');
assert.equal(confirmations([{ kind: EVENT.HIT, onMe: true }]).hurt, true);

const raid = { events: [], world: { tick: 1, sounds: [] } };
wallImpact(raid, { ownerId: 1, dx: 1, dy: 0 }, { x: 4, y: 2, mat: { id: MAT.GLASS } });
assert.equal(raid.world.sounds[0].tag, MAT.GLASS);
const impact = unpackEvent(packEvent({ ...raid.events[0], strength: .65 }));
assert.equal(impact.mat, MAT.GLASS);
assert.ok(Math.abs(impact.strength - .65) < .005);
assert.equal(unpackEvent([EVENT.IMPACT, 0, 0, 0, 4, 0]).strength, 0);
assert.equal(confirmations([{ ...impact, strength: .3 }, impact]).impact, impact);
assert.equal(confirmations([raid.events[0]]).impact, null);

const phases = [], track = reloadCues((id, phase) => phases.push([id, phase]));
const load = (id, mag, time, shells) => track({ id, mag, reloading: time }, shells);
for (const t of [4, 3.3, 2.6, 2.9, 1.35, .2, 0]) load('carbine-rime', 2, t, false);
assert.deepEqual(phases.splice(0), [0, 1, 2, 3].map(n => ['carbine-rime', n]));
for (const mag of [0, 1]) for (const t of [.63, .32, .08]) load('shotgun-bell', mag, t, true);
assert.deepEqual(phases.splice(0), [0, 1, 2, 0, 1, 2].map(n => ['shotgun-bell', n]));
load('smg-pipit', 4, 1.8, false);
track(null);
load('rifle-signal', 1, 2.4, false);
assert.deepEqual(phases, [['smg-pipit', 0], ['rifle-signal', 0]]);

assert.equal(readLayout('{').size, 100);
assert.deepEqual(readLayout('{"size":300,"opacity":0,"mirror":"no","points":{"tc-aim":[-1,3],"tc-fire":[null,0],"bad":[1,1]}}'),
  { size: 120, opacity: 45, mirror: false, points: { 'tc-aim': [0, 1] } });

const ids = Object.keys(WEAPONS);
assert.equal(new Set(ids.map(id => GUNS[id].mix.join())).size, ids.length);
// Same seed, per model, so a different take cannot disguise a shared sound.
function similarity(a,b) {
  let xy=0, xx=0, yy=0;
  for (let i=0;i<Math.min(a.length,b.length);i++) {
    xy+=a[i]*b[i]; xx+=a[i]*a[i]; yy+=b[i]*b[i];
  }
  return Math.abs(xy / Math.sqrt(xx*yy));
}
for (const rate of [44100, 48000]) for (const render of [shot,hushed]) {
  const previous = new Map();
  for (const id of ids) {
    const samples = render(rate, makeRng(71), id);
    let energy = 0, peak = 0;
    for (const x of samples) { energy += x * x; peak = Math.max(peak, Math.abs(x)); }
    assert.ok(peak <= 1 && Math.sqrt(energy / samples.length) > .002, id);
    for (const [other,sound] of previous) {
      assert(similarity(samples,sound)<.95,render.name+' sounds alike: '+id+' / '+other);
    }
    previous.set(id,samples);
  }
}
console.log('Passed hit priorities, impact audio, reload timing, layout validation and ' + (4 * ids.length) + ' audio renders.');
