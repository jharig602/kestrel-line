// Enemies look through the same weather as the one that is drawn (asked for by the user).
import assert from 'node:assert/strict';
import { createRaid, joinRaid, tickRaid } from '../server/raid.js';
import { air, outdoors, thickness, through } from '../server/ai/murk.js';
import { surfaceForecast } from '../client/accumulation.js';
import { forecast } from '../shared/world/weather.js';
import { DAY_RATE } from '../shared/world/day.js';
import { MURK, RAID, SIM } from '../shared/tuning.js';
import { YEAR_S } from '../shared/world/year.js';
import { S2C } from '../shared/net/protocol.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { newProfile } from '../server/profiles.js';

const D = 86400 / DAY_RATE, year = forecast({ id: 'checkpoint' }, 0, 0, 0);
/** Whole-district controls. The moving edge is tested separately in stormBand. */
function moment(name) {
  for (let c = 0; c < YEAR_S; c += 40) {
    const day = Math.floor(c / D), minute = (c - day * D) * DAY_RATE / 60;
    if (minute > 660 && minute < 780 && Array.from({length:20},(_,i)=>20*i-160).every(t=>year(c+t).name===name)) return { startDay: day, startMinute: minute };
  }
  assert.fail(name);
}
const clear = moment('Clear'), storm = moment('Blizzard'), fog = moment('Fog');

// The host and the page work out the same sky from what a player is told on arrival, squalls and all.
for (const when of [clear, storm, fog]) {
  const raid = createRaid('checkpoint', 41, { ...when }); let hello;
  joinRaid(raid, { id: 1, send(m) { if (m.t === S2C.WELCOME) hello = m; } }, 'Test', {});
  const page = surfaceForecast(raid.map, hello.seed, hello.startMinute, hello.startDay, hello.weatherHistory);
  for (const tick of [0, 30 * SIM.HZ, 200 * SIM.HZ]) { raid.world.tick = tick; assert.equal(air(raid), thickness(page(tick * SIM.DT, raid.squallEnd))); }
  raid.squallEnd = 230; assert.equal(air(raid), thickness(page(200, 230))); assert(air(raid) > 0.8, 'a squall that was called out counts');
}
// One still blowing from the raid before.
{
  const raid = createRaid('checkpoint', 41, { ...clear }); assert(air(raid) < 0.2); raid.murk = null;
  raid.weatherHistory = [40]; assert(air(raid) > 0.8);
  const page = surfaceForecast(raid.map, 41, clear.startMinute, clear.startDay, [40]); assert(Math.abs(air(raid) - thickness(page(0))) < 1e-6);
}
// Outside it takes a third in the worst of it. In a room, in the Tunnels and in clear air it takes nothing.
{
  const raid = createRaid('checkpoint', 41, { ...storm }), f = raid.map.floors[0], spot = (want) => { for (let i = 0; i < f.w * f.h; i++) { const p = { x: i % f.w + 0.5, y: Math.floor(i / f.w) + 0.5, z: 0 }; if (outdoors(raid.map, p) === want) return p; } };
  const k = through(raid, spot(true)); assert(k >= 1 - MURK.MOST - 1e-9 && k < 0.72, String(k)); assert.equal(through(raid, spot(false)), 1);
  assert(through(createRaid('checkpoint', 41, { ...clear }), spot(true)) > 0.95);
  const under = createRaid('tunnels', 41, { ...storm }); assert.equal(air(under), 0);
  for (const kind of ['scav', 'contractor']) assert(RAID.SPOTS[kind] * (1 - MURK.MOST) > 8.5, 'nobody goes blind');
}
/** Somebody standing in the open in front of an enemy: is he noticed in six seconds? */
function noticed(when, off) {
  let n = 0;
  for (let k = 0; k < 6; k++) {
    const raid = createRaid('checkpoint', 60 + k, { ...when, populate: true }); tickRaid(raid); raid.queue = null; raid.nextWave = null;
    const p = joinRaid(raid, { id: 1, rtt: 0, send() {}, close() {} }, 'Test', { inv: newProfile('x').inv }), you = p.actor, bot = raid.bots.find((b) => b.kind === 'contractor'), a = bot.actor;
    for (const b of raid.bots) if (b !== bot) b.actor.alive = false;
    if (a.weapon?.mods) delete a.weapon.mods.optic;
    raid.world.tick += 60 * SIM.HZ; // past the grace of having just come in
    const f = raid.map.floors[0]; let at;
    for (let i = k * 997; !at; i++) { assert(i < 200000); const x = 20 + (i * 7) % (f.w - 40) + 0.5, y = 24 + (i * 13) % (f.h - 48) + 0.5, from = { ...a, x, y, z: 0, aim: -Math.PI / 2 }; if (outdoors(raid.map, from) && [7, 14.5].every((s) => outdoors(raid.map, { x, y: y - s, z: 0 }) && visibilityOf(raid.map, from, { ...you, x, y: y - s, z: 0 }) === SEEN.SEEN)) at = [x, y]; }
    let hit = false;
    for (let i = 0; i < 6 * SIM.HZ && !hit; i++) {
      Object.assign(you, { x: at[0], y: at[1] - off, z: 0, vx: 0, vy: 0 }); Object.assign(a, { x: at[0], y: at[1], z: 0, aim: -Math.PI / 2 }); bot.look = -Math.PI / 2; bot.state = 'listen'; bot.until = 1e9;
      tickRaid(raid); hit = bot.target === you.id;
    }
    n += hit;
  }
  return n;
}
const seen = { clearFar: noticed(clear, 14.5), stormFar: noticed(storm, 14.5), stormNear: noticed(storm, 7) };
assert.equal(seen.stormFar, 0, JSON.stringify(seen)); assert(seen.clearFar >= 4 && seen.stormNear >= 4, JSON.stringify(seen));
console.log('noticed out of six:', JSON.stringify(seen));
