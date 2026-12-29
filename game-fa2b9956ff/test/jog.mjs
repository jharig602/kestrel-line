// Sprint held while you face some other way than you go is a jog: quicker than a walk, slower than a sprint, gun up. The same for them.
import assert from 'node:assert/strict';
import { makeActor } from '../shared/sim/actor.js';
import { stepActor } from '../shared/sim/movement.js';
import { makeGrid } from '../shared/sim/grid.js';
import { makeRng } from '../shared/core/rng.js';

import { footstepLoudness } from '../shared/sim/sound.js';
import { BTN } from '../shared/sim/commands.js';
import { MOVE, SIM, SOUND } from '../shared/tuning.js';

const grid = makeGrid(200, 40);
function go(kind, off, buttons, seconds = 2, over = {}) {
  const a = Object.assign(makeActor({ id: 1, kind, x: 100, y: 20 }), over);
  for (let k = 0; k < seconds * SIM.HZ; k++) { a.x = 100; a.y = 20; stepActor(a, { seq: k, mx: 1, my: 0, aim: off, buttons }, grid, SIM.DT); }
  return { a, v: Math.hypot(a.vx, a.vy) };
}
for (const kind of ['player', 'scav', 'contractor']) {
  const run = go(kind, 0, BTN.SPRINT), side = go(kind, Math.PI / 2, BTN.SPRINT), back = go(kind, Math.PI, BTN.SPRINT);
  assert(run.a.sprinting && !run.a.jogging && Math.abs(run.v - MOVE.SPEED_SPRINT) < 0.01, kind + ' sprints forwards');
  for (const [name, q, off] of [['sideways', side, Math.PI / 2], ['backwards', back, Math.PI]]) {
    const walk = go(kind, off, 0);
    assert(q.a.jogging && !q.a.sprinting, `${kind} jogs ${name}`);
    assert(q.v > walk.v * 1.3 && q.v > MOVE.SPEED_WALK && q.v < MOVE.SPEED_SPRINT * 0.75, `${kind} ${name}: ${walk.v.toFixed(2)} walking, ${q.v.toFixed(2)} at a jog`);
    assert(q.a.stamina < 1 && q.a.stamina > run.a.stamina, 'it costs some breath, not as much as a sprint');
  }
  assert(back.v < side.v, 'backwards is the slowest');
  for (const [buttons, over] of [[BTN.SPRINT | BTN.ADS, {}], [BTN.SPRINT | BTN.CROUCH, {}], [BTN.SPRINT, { noSprint: true }], [BTN.SPRINT, { winded: true, stamina: 0 }], [BTN.SPRINT | BTN.WALK, {}]])
    assert(!go(kind, Math.PI, buttons, 0.5, over).a.jogging, 'not down the sights, crouched, on a broken leg, out of breath or on tiptoe');
}
const j = go('player', Math.PI, BTN.SPRINT).a; assert(footstepLoudness(j, { buttons: BTN.SPRINT }) === SOUND.LOUD_JOG && SOUND.LOUD_WALK < SOUND.LOUD_JOG && SOUND.LOUD_JOG < SOUND.LOUD_SPRINT, 'and it is heard');
console.log(`Jog: ${go('player', Math.PI / 2, BTN.SPRINT).v.toFixed(2)} m/s sideways, ${go('player', Math.PI, BTN.SPRINT).v.toFixed(2)} backwards (walking ${go('player', Math.PI / 2, 0).v.toFixed(2)} and ${go('player', Math.PI, 0).v.toFixed(2)}).`);
