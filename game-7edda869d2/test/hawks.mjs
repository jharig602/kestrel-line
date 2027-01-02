// The third side: who is one, what they wear, what their tag says, and the choice at the start of a new game.
import assert from 'node:assert/strict';
import { mapIds } from '../shared/world/maps/index.js';
import { RAID } from '../shared/tuning.js';
import { hawkTeam, hawkLook, mayChoose, chooseSide, sideWord, wearsHawk } from '../shared/data/hawks.js';
import { outfitOf } from '../shared/data/fabric.js';
import { createRaid } from '../server/raid.js';
import { newProfile } from '../server/profiles.js';

for (const id of mapIds()) {
  assert(id in RAID.HAWKS, id + ' has no share of Hawks');
  let n = 0; for (let s = 1; s <= 2000; s++) n += hawkTeam(id, s * 7919, s % 9);
  assert(Math.abs(n / 2000 - RAID.HAWKS[id]) < 0.05, `${id}: ${n / 2000}`);
}
assert.equal(hawkTeam('relay', 55, 3), hawkTeam('relay', 55, 3));
const looks = new Set();
for (let f = 0; f < 200; f++) { const l = hawkLook(f); assert(wearsHawk(l)); assert.deepEqual(l, hawkLook(f)); looks.add(l.join()); }
assert(looks.size > 30, 'they all look alike');

// Whole teams, never a mixed one, and only contractors.
let hawks = 0, vipers = 0;
for (const [map, seed] of [['garrison', 11], ['relay', 12], ['quarry', 13], ['freight', 14], ['checkpoint', 15]]) {
  const raid = createRaid(map, seed, { populate: true });
  const sides = new Map();
  for (const b of raid.bots) {
    const a = b.actor;
    if (a.kind !== 'contractor') { assert(!a.hawk, a.kind + ' as a Hawk'); continue; }
    a.hawk ? hawks++ : vipers++;
    assert.equal(!!a.hawk, wearsHawk(outfitOf(a)), 'cloth and side differ');
    if (!sides.has(b.squad)) sides.set(b.squad, !!a.hawk);
    assert.equal(sides.get(b.squad), !!a.hawk, 'a mixed team');
    if (map === 'garrison') assert(a.hawk, 'somebody else holds Hawksgate');
  }
}
assert(hawks > 5 && vipers > 5, `${hawks} Hawks, ${vipers} Vipers`);

const p = newProfile('Viper 512');
assert(mayChoose(p) && !p.faction);
assert(chooseSide(p, 'weasel')); assert(mayChoose(p));
assert.equal(chooseSide(p, 'hawk'), null); assert.equal(p.faction, 'hawk'); assert.equal(p.name, 'Hawk 512');
assert(chooseSide(p, 'viper'), 'changed sides'); assert.equal(p.faction, 'hawk');
const q = newProfile('Robin'); assert.equal(chooseSide(q, 'viper'), null); assert.equal(q.faction, null); assert.equal(q.name, 'Robin');
const old = { xp: 900, stats: { raids: 4 } }; assert(!mayChoose(old)); assert(chooseSide(old, 'hawk')); assert(!old.faction);
assert.equal(sideWord('contractor', true), 'Hawk'); assert.equal(sideWord('contractor'), 'Viper'); assert.equal(sideWord('scav', true), 'Weasel');
console.log(`Hawks: ${hawks} beside ${vipers} Vipers, whole teams, own cloth; chosen once at the start`);
process.exit(0);
