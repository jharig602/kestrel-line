// Run with node test/aiEvidence.mjs. Compare commands before the server advances physics.
import { RAID } from '../shared/tuning.js';
import assert from 'node:assert/strict';
import { createRaid, joinRaid, spawnBot, hire } from '../server/raid.js';
import { driveBot, hear, onHurt, witness } from '../server/ai/brain.js';
import { accompany } from '../server/ai/hires.js';
import { newProfile } from '../server/profiles.js';
import { makeItem } from '../shared/items/registry.js';
import { BTN } from '../shared/sim/commands.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { NOISE } from '../shared/sim/sound.js';
import { MAT } from '../shared/sim/materials.js';

function scene() {
  const raid = createRaid('checkpoint', 6, { populate: false, startMinute: 720, startDay: 150 });
  const bot = spawnBot(raid, 'contractor', { x: 174.5, y: 32.5, z: 0 }, 'patrol', { level: 10, face: 3 });
  const p = joinRaid(raid, { id: 1, send() {}, rtt: 0, close() {} }, 'Test', { inv: newProfile('x').inv });
  const a = bot.actor, o = p.actor, floor = raid.map.floors[0];
  Object.assign(bot, { look: 0, phase: 0, state: 'idle', until: 50, glanceAt: 50, job: null, path: null, orders: null });
  a.aim = 0;
  Object.assign(o, { x: 184.5, y: 32.5, z: 0, aim: 0, face: 3 });
  o.weapon.mods = {};
  p.startTick = -9999;
  floor.walls = { ...floor.walls, cells: floor.walls.cells.slice() };
  function wall(x) {
    for (let i = 30; i <= 35; i++) floor.walls.cells[i * floor.walls.w + x] = MAT.CONCRETE;
  }
  return { raid, bot, p, a, o, wall };
}

// The bot already sees the player. Changing only the player's view cannot change the opener.
{
  const { raid, bot, p, a, o } = scene();
  raid.world.tick = 1;
  Object.assign(bot, { state: 'fight', target: o.id, seen: { x: o.x, y: o.y, z: 0, at: 0, vx: 0, vy: 0 },
    onTarget: 1, wander: 1, mark: { id: o.id, stance: o.stance, until: 1, head: false, up: .5, pick: .5 } });
  bot.notice.set(o.id, 1);
  const check = aim => {
    o.aim = aim;
    const cmd = driveBot(raid, { ...bot });
    return [cmd.aim, cmd.buttons & BTN.FIRE];
  };
  const opening = check(0);
  assert.equal(visibilityOf(raid.map, o, a), SEEN.NONE);
  assert.deepEqual(check(Math.PI), opening);
  assert.equal(visibilityOf(raid.map, o, a), SEEN.SEEN);
  p.fight.shotAt = 0;
  p.fight.openAt = -3;
  const steady = check(0);
  assert.deepEqual(check(Math.PI), steady);
  assert.notEqual(steady[0], opening[0], 'the opening allowance still fades');
}

// Lose a moving target between five-tick scans, including on the trigger tick.
{
  const { raid, bot, a, o, wall } = scene();
  a.health.down = true;
  a.floorGun = true;
  a.weapon = makeItem('pistol-mk3');
  a.weapon.mag = 8;
  bot.floor = { fall: bot.falls, brave: true, next: 10, off: 0, at: null };
  driveBot(raid, bot);
  assert.equal(bot.floor.at, o.id);
  wall(179);
  bot.floor.next = 0;
  for (let i = 1; i <= 5; i++) {
    raid.world.tick = i;
    o.y += .08;
    assert.equal(visibilityOf(raid.map, a, o), SEEN.NONE);
    assert.equal(driveBot(raid, bot).buttons & BTN.FIRE, 0);
    assert.equal(bot.floor.at, null);
  }
}

// A hire gets a fixed direction from the owner's hit, even if the attacker moves.
{
  const { raid, p, a, o, wall } = scene();
  Object.assign(o, { x: 174.5, y: 32.5 });
  const ally = hire(raid, p, { level: 5 });
  Object.assign(ally.actor, { x: 172.7, y: 32.5, z: 0, aim: 0 });
  ally.glanceAt = 100;
  wall(179);
  a.x = 184.5;
  raid.onHit(o, { ownerId: a.id }, { damage: 1, part: 'chest' }, .31);
  for (const y of [32.5, 33.1, 31.9]) {
    a.y = y;
    assert.equal(visibilityOf(raid.map, ally.actor, a), SEEN.NONE);
    assert.equal(accompany(raid, ally, () => false), 'stand');
    assert.equal(ally.look, .3);
  }
}

// There is no truce with a player close by, seen or not (the owner's rule), and nobody learns where they are from that.
// One further off changes nothing until they are noticed, and then only for a few seconds.
{
  const { raid, bot, a, o, wall } = scene();
  const enemy = spawnBot(raid, 'scav', { x: 181.5, y: 32.5, z: 0 }, 'other', { level: 10, face: 3 });
  wall(173);
  bot.truce.set(enemy.actor.id, 99);
  bot.notice.set(enemy.actor.id, 1.2);
  const check = () => {
    const copy = { ...bot, notice: new Map(bot.notice) };
    driveBot(raid, copy);
    return copy.target;
  };
  for (const x of [110.5, 171.5]) {
    o.x = x;
    assert.equal(visibilityOf(raid.map, a, o), SEEN.NONE);
    assert.equal(check(), Math.hypot(o.x - a.x, o.y - a.y) < RAID.THREE_WAY ? enemy.actor.id : null);
    assert.notEqual(bot.seen?.x, o.x);
  }
  hear(raid, bot, { x: o.x, y: o.y, z: o.z, kind: NOISE.GUNSHOT }, o);
  assert.equal(check(), enemy.actor.id);
  o.x = 110.5; assert.equal(check(), enemy.actor.id);
  raid.world.tick = 150;
  assert.equal(check(), null);
}

// A hit or a witnessed casualty suggests a direction, never the shooter's floor or distance.
{
  const { raid, bot, a, o } = scene();
  Object.assign(o, { x: 213, y: 16, z: 1 });
  onHurt(raid, bot, .04, o);
  assert.equal(bot.target, null);
  assert.equal(bot.seen.z, a.z);
  assert.equal(bot.seen.y, a.y);
  assert(bot.seen.x > a.x && bot.seen.x <= a.x + 14);
}
for (const bled of [false, true]) {
  const { raid, bot, a, o } = scene();
  const dead = spawnBot(raid, 'contractor', { x: 177.5, y: 32.5, z: 0 }, 'patrol').actor;
  dead.alive = false;
  dead.killer = { id: o.id, dir: .04, bled };
  Object.assign(o, { x: 213, y: 16, z: 1 });
  witness(raid, dead);
  assert(bot.bodies.has(dead.id));
  if (bled) assert.equal(bot.seen, null);
  else {
    assert.equal(bot.seen.z, a.z);
    assert.equal(bot.seen.y, dead.y);
    assert(bot.seen.x > dead.x && bot.seen.x <= dead.x + 14);
  }
}
console.log('Opening shots, floor visibility, hire bearings, truce and impact clues passed.');
