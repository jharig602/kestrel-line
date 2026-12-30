// Missions that ask HOW somebody was stopped: before they fired, in a fight you began, with a gun taken off another of them.
import assert from 'node:assert/strict';
import { createRaid, joinRaid, tickRaid, acceptCommands } from '../server/raid.js';
import { newProfile } from '../server/profiles.js';
import { settleContracts, board } from '../server/contracts.js';
import { DAILY, WEEKLY } from '../shared/data/missions.js';
import { makeItem } from '../shared/items/registry.js';
import { navFor, randomPoint } from '../shared/world/nav.js';
import { BTN } from '../shared/sim/commands.js';

const whole = (a) => { for (const q of Object.values(a.health.parts)) Object.assign(q, { hp: q.max, bleed: 0, blacked: false, fractured: false }); };
const raid = createRaid('checkpoint', 21, { populate: true, level: 12 }), conn = { id: 1, rtt: 40, send() {}, close() {} };
const p = joinRaid(raid, conn, 'you', { inv: newProfile('x').inv, level: 5 }), a = p.actor, nav = navFor(raid.map); let seq = 0;
const gun = makeItem('carbine-line'); p.inv.equip.primary = gun; a.weapon = gun; a.hand = 'primary';
/** Open fire near one of them, and they are hit for good a moment later. `loud`: they have just been shooting. */
function stop(bot, { loud = false } = {}) {
  const b = bot.actor, at = randomPoint(nav, raid.rng, { near: b, range: 9 }), n = p.stats.kills.length, shots = p.stats.shots; raid.world.tick += 40 * 30;
  if (loud) b.firedAt = raid.world.tick;
  for (let k = 0; k < 30; k++) {
    whole(a); whole(b); Object.assign(a, { x: at.x, y: at.y, z: at.z }); b.weapon.mag = 0; b.weapon.jam = 9; Object.assign(a.weapon, { mag: 20, jam: 0, cooldown: 0 });
    acceptCommands(raid, conn, [{ seq: ++seq, mx: 0, my: 0, aim: 0, buttons: BTN.ADS | (k > 10 && k % 8 < 3 ? BTN.FIRE : 0) }]); tickRaid(raid);
  }
  assert(p.stats.shots > shots, 'fired'); assert(b.alive);
  b.killer = { id: a.id, name: a.name, kind: 'player', weaponId: a.weapon.id, part: 'thorax', metres: 5 }; b.health.alive = b.alive = false; tickRaid(raid);
  assert.equal(p.stats.kills.length, n + 1, 'counted'); return p.stats.kills.at(-1);
}
const others = () => raid.bots.filter((b) => b.kind === 'contractor' && b.actor.alive && b.actor.weapon);
const keep = others().slice(0, 4); for (const b of raid.bots) if (!keep.includes(b)) { b.actor.alive = false; b.actor.buried = true; } raid.bots = keep; raid.locals = 0;
for (const b of keep) Object.assign(b, { squad: raid.nextSquad++, section: null, leader: null }); // nobody to get them up again

const quiet = stop(keep[0]); assert(quiet.cold && quiet.first && !quiet.taken, JSON.stringify(quiet)); assert.equal(quiet.up, keep[0].actor.level > 5);
const loud = stop(keep[1], { loud: true }); assert(!loud.cold && !loud.first, 'they had been shooting first: ' + JSON.stringify(loud));
// Theirs, off the body, and into your hands.
const body = [...raid.ground.values()].find((g) => g.corpse === keep[1].actor.id), theirs = keep[1].actor.weapon; assert(body && raid.foeGuns.has(theirs.uid));
p.inv.equip.primary = theirs; a.weapon = theirs; const back = stop(keep[2]); assert(back.taken, 'with one of their own');
// One just like it from home is not the same thing.
const own = makeItem(theirs.id); p.inv.equip.primary = own; a.weapon = own; assert(!stop(keep[3]).taken, 'your own does not count');

// What they pay for. None of them for hiding by an exit until a clock runs out.
const kill = (o) => ({ kind: 'contractor', weapon: 'carbine-line', metres: 12, t: 60, part: 'thorax', ...o }), kinds = Object.fromEntries([...DAILY, ...WEEKLY].map((m) => [m[0], m[6]]));
const worth = (id, kills, more = {}) => kinds[id]({ s: { kills, events: [], loot: [], zones: [], looted: 0, opened: 0, healed: 0, shots: 1, ...more }, out: true, r: { seconds: 3000, map: 'checkpoint', team: [] }, player: { lightRun: true, inv: { equip: {} } } });
assert.equal(worth('cold', [kill({ cold: true }), kill()]), 1); assert.equal(worth('borrowed', [kill({ taken: true })]), 1); assert.equal(worth('opener', [kill({ first: true }), kill({ first: true })]), 2);
assert.equal(worth('double', [kill({ t: 10 }), kill({ t: 19 })]), 1); assert.equal(worth('double', [kill({ t: 10 }), kill({ t: 31 })]), 0); assert.equal(worth('above', [kill({ above: true })]), 1);
assert.equal(worth('head', [kill({ part: 'head' })]), 1); assert.equal(worth('spree', Array(5).fill(kill())), 5); assert.equal(worth('upwards', [kill({ up: true })]), 1); assert.equal(worth('light', Array(3).fill(kill())), 1);
for (const [id, name, text, , , , f] of [...DAILY, ...WEEKLY]) if (id !== 'survive') assert(!Number(worth(id, [], { shots: 0 }).length ?? worth(id, [], { shots: 0 })) || ['streak', 'tour'].includes(id), `${name} (${text}) pays for doing nothing`), f;
assert.equal(new Set([...DAILY, ...WEEKLY].map((m) => m[0])).size, DAILY.length + WEEKLY.length);
{ const q = newProfile('m'), job = board(q); assert(job.length >= 7); }
console.log('how they were stopped: ok', DAILY.length, 'daily,', WEEKLY.length, 'weekly');
