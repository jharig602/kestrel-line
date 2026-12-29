// An aimed first shot goes where it is pointed, sights are worth having, and it is the same for enemies.
import assert from 'node:assert/strict';
import { WEAPONS, carryWeapon } from '../shared/items/weapons.js';
import { AMMO } from '../shared/items/ammo.js';
import { stepWeapon, spreadOf } from '../shared/sim/weapon.js';
import { BTN } from '../shared/sim/commands.js';
import { STANCE } from '../shared/sim/actor.js';

const DT = 1 / 30, near = (a, b, why) => assert(Math.abs(a - b) < 1e-9, `${why}: ${a} against ${b}`);
const plain = (id) => Object.values(AMMO).find((r) => r.calibre === WEAPONS[id].calibre).id;
function holding(id, { mods = {}, kind = 'player', vx = 0 } = {}) {
  const weapon = carryWeapon(id, plain(id)); weapon.mag = 90;
  weapon.mods = Object.fromEntries(Object.entries(mods).map(([slot, mod]) => [slot, { id: mod }]));
  return { kind, weapon, alive: true, vx, vy: 0, stance: STANCE.STAND, reserve: null, aim: 0 };
}
/** The cone each of the next rounds leaves in, trigger worked as fast as the gun allows. */
function rounds(a, n) {
  const out = []; let down = false;
  for (let k = 0; out.length < n && k < 900; k++) {
    const pull = a.weapon.mode === 'auto' || !down; down = pull;
    const cmd = { buttons: BTN.ADS | (pull ? BTN.FIRE : 0) };
    if (stepWeapon(a, cmd, DT)) out.push(spreadOf(a, cmd, a.weapon.ammoId));
  }
  assert.equal(out.length, n); return out;
}
const mean = (a) => a.reduce((n, x) => n + x, 0) / a.length;

for (const id of Object.keys(WEAPONS)) {
  const a = holding(id), ring = spreadOf(a, { buttons: BTN.ADS });
  near(rounds(a, 1)[0], ring, `${id}: the first round leaves inside the ring on the screen`);
  a.weapon.justFired = false;
  assert(spreadOf(a, { buttons: BTN.ADS }) > ring, `${id}: and it kicks afterwards`);
}
// Rifles reach across a street. A body is about 32 cm either side of the middle.
for (const id of ['rifle-kestrel', 'rifle-rampart', 'rifle-pike', 'carbine-marker', 'carbine-line', 'carbine-summit']) {
  assert(rounds(holding(id), 1)[0] < Math.asin(0.32 / 20), `${id}: a steady first shot at 20 metres is a hit`);
}
const [first, , , , fifth] = rounds(holding('carbine-marker'), 5);
assert(fifth > first * 3, 'holding the trigger down still climbs');

const burst = (mods, vx) => mean(rounds(holding('carbine-marker', { mods, vx }), 5));
for (const optic of ['mod-reflex', 'mod-halo', 'mod-prism', 'mod-scope', 'mod-alpine']) {
  assert(burst({ optic }) < burst({}) * 0.93, `${optic}: steadies a burst`);
  assert(burst({ optic }, 1.7) < burst({}, 1.7), `${optic}: and does not make walking worse`);
}
assert(burst({ optic: 'mod-scope' }) < burst({ optic: 'mod-reflex' }), 'the dear one more than the cheap one');

// One rule for everybody.
const mine = rounds(holding('carbine-marker'), 5), theirs = rounds(holding('carbine-marker', { kind: 'contractor' }), 5);
mine.forEach((s, i) => near(theirs[i], s, 'the same gun in an enemy\'s hands'));
console.log('aim: first shots, bursts, sights and enemies ok');
