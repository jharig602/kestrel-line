// Shot at with your hands on a pickup: the first pull of the trigger fires, a single-shot gun too, and the loot stays where it was.
import assert from 'node:assert/strict';
import { createRaid, joinRaid, tickRaid, raidAsk, acceptCommands } from '../server/raid.js';
import { makeItem } from '../shared/items/registry.js';
import { newProfile } from '../server/profiles.js';
import { BTN } from '../shared/sim/commands.js';

const log = console.log; console.log = () => {};
const first = (busy) => {
  const raid = createRaid('checkpoint', 731, { populate: false, startMinute: 720, startDay: 172 }), conn = { id: 1, rtt: 0, send() {}, close() {} };
  const p = joinRaid(raid, conn, 'you', { inv: newProfile('x').inv }), { x, y, z } = p.actor; p.actor.weapon.mode = 'semi';
  raid.ground.set('g1', { x, y, z, id: 'g1', item: makeItem('l-tape') });
  for (let k = 0; k < 40; k++) tickRaid(raid);
  if (busy) { assert.equal(raidAsk(raid, conn, { op: 'search', id: 'g1' }), null); tickRaid(raid); tickRaid(raid); assert.equal(p.action?.kind, 'transfer'); }
  let k = 0; for (; k < 60 && !p.stats.shots; k++) { acceptCommands(raid, conn, [{ seq: k + 1, mx: 0, my: 0, aim: 0, buttons: BTN.FIRE }]); tickRaid(raid); }
  if (busy) assert(raid.ground.has('g1') && !p.action, 'and the thing is still on the ground');
  return k;
};
const free = first(false), busy = first(true); console.log = log;
assert(free <= 2, `empty hands: ${free} ticks`); assert(busy <= 4, `hands on a pickup: ${busy} ticks`);
console.log(`The first pull fires after ${free} tick with empty hands and ${busy} with a pickup half done.`);
