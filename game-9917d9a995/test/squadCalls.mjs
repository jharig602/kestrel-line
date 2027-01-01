// Run with node test/squadCalls.mjs. Use actual perception and command generation.
import assert from 'node:assert/strict';
import { createRaid, joinRaid, spawnBot } from '../server/raid.js';
import { newProfile } from '../server/profiles.js';
import { NOISE } from '../shared/sim/sound.js';
import { driveBot, hear } from '../server/ai/brain.js';
import { BTN } from '../shared/sim/commands.js';
import { SIM } from '../shared/tuning.js';
import { makeItem } from '../shared/items/registry.js';

function scene() {
  const raid = createRaid('checkpoint', 6, { populate: false, startMinute: 720, startDay: 150 });
  const add = (x, face, aim) => {
    const bot = spawnBot(raid, 'contractor', { x, y: 32.5, z: 0 }, 'patrol', { level: 10, face });
    Object.assign(bot, { phase: 0, state: 'idle', until: 50, glanceAt: 50, look: aim });
    bot.actor.aim = aim;
    return bot;
  };
  const caller = add(184.5, 3, Math.PI), mate = add(185.5, 8, 0);
  const p = joinRaid(raid, { id: 1, send() {}, close() {}, rtt: 0 }, 'Test', { inv: newProfile('x').inv });
  Object.assign(p.actor, { x: 174.5, y: 32.5, z: 0, aim: 0, face: 3, vx: 2 });
  p.actor.weapon.mods = {};
  p.startTick = -9999;
  caller.notice.set(p.actor.id, 1);
  driveBot(raid, caller);
  assert.equal(caller.target, p.actor.id);
  assert(mate.report);
  return { raid, caller, mate, p, add };
}
function receive(raid, mate) {
  raid.world.tick = Math.round(1.5 * SIM.HZ);
  while (mate.report && raid.world.tick < 2 * SIM.HZ) {
    const cmd = driveBot(raid, mate);
    assert(!(cmd.buttons & BTN.FIRE));
    raid.world.tick++;
  }
  assert(!mate.report);
}
{
  const { raid, mate, caller, p } = scene();
  const { x, y } = p.actor;
  p.actor.y += 8;
  caller.seen.y += 8;
  for (let i = 0; i < 10; i++) {
    raid.world.tick = i;
    driveBot(raid, mate);
    assert.equal(mate.seen, null, 'no immediate transmission or fallback');
  }
  receive(raid, mate);
  const d = Math.hypot(mate.seen.x - x, mate.seen.y - y);
  assert(d > 0 && d <= Math.sqrt(8), 'approximate original sector');
  assert.equal(mate.seen.vx, 0);
  assert.equal(mate.seen.vy, 0);
  assert.equal(mate.target, null);
  assert(!mate.notice.get(p.actor.id));
  assert(mate.foe.at < -100, 'report gives no personal sighting credit');
}
{
  const { raid, mate, caller, p } = scene();
  receive(raid, mate);
  const last = mate.seen;
  const hunt = { foe: p.actor.id, clue: { ...last }, round: 1 };
  raid.hunts = new Map([[caller.squad, hunt]]);
  raid.world.tick = 3 * SIM.HZ;
  caller.target = null;
  caller.state = 'pin';
  const step = { kind: NOISE.FOOTSTEP, x: 164.5, y: 35.5, z: 0 };
  hear(raid, caller, step, p.actor);
  assert.equal(caller.seen.x, step.x, 'listener acts on own hearing');
  assert.equal(mate.seen, last, 'partner needs the call');
  assert.equal(hunt.clue.at, 0, 'shared hunt cannot bypass report delay');
  caller.state = 'listen'; caller.until = 50; caller.path = null;
  p.actor.x = 20;
  raid.world.tick = 4 * SIM.HZ;
  driveBot(raid, caller);
  assert.equal(hunt.clue.at, 3);
  assert.notEqual(hunt.clue.x, step.x);
}
for (const state of ['hunt', 'flank', 'cover']) {
  const { raid, mate } = scene();
  const goal = { x: 189.5, y: 32.5, z: 0 };
  Object.assign(mate, { goal, path: [goal], state, repath: 2 });
  receive(raid, mate);
  assert.equal(mate.goal, goal);
  assert.equal(mate.state, state);
}
{
  const { raid, mate } = scene();
  const local = { x: 183, y: 36, z: 0, at: 1, vx: 0, vy: 0 };
  mate.seen = local;
  receive(raid, mate);
  assert.equal(mate.seen, local, 'direct evidence wins');
}
{
  const { raid, caller, mate, add } = scene();
  assert.deepEqual(add(187, 8, 0).style, mate.style);
  const styles = Array.from({ length: 20 }, (_, i) => add(200 + i, i, 0).style);
  assert.equal(new Set(styles.map(s => s.reload)).size, 3);
  raid.world.tick = 1; // only the commands, no planning
  for (const b of [caller, mate]) {
    Object.assign(b, { target: null, state: 'idle', path: null });
    b.actor.reserve = 24;
    b.actor.weapon = makeItem('pistol-mk3');
    b.actor.weapon.mag = 4;
  }
  assert(driveBot(raid, caller).buttons & BTN.RELOAD);
  assert(!(driveBot(raid, mate).buttons & BTN.RELOAD), 'keep a gun up');
  caller.actor.weapon.reloading = 1;
  raid.world.tick++;
  assert(!(driveBot(raid, mate).buttons & BTN.RELOAD));
  mate.actor.weapon.mag = 0;
  assert(driveBot(raid, mate).buttons & BTN.RELOAD, 'empty gun must still reload');
  raid.world.tick++;
  caller.actor.weapon.reloading = 0;
  mate.actor.reserve = 0;
  driveBot(raid, mate);
  assert(driveBot(raid, caller).buttons & BTN.RELOAD, 'a dry ally cannot block top-ups');
}
console.log('Delayed sector reports, no remote recognition, protected routes, personal evidence, stable styles and staggered reloads passed.');
