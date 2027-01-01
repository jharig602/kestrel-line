// A boss's music: on the ground round where they live, further out than the guards, and only if they are there and alive.
import assert from 'node:assert/strict';
import { LAIR } from '../shared/tuning.js';
import { makeInventory } from '../shared/items/inventory.js';
import { BOSSES } from '../shared/data/threat.js';
import { createRaid, joinRaid } from '../server/raid.js';
import { stepLairs, themeOf } from '../server/lairs.js';
assert.equal(new Set(Object.keys(BOSSES).map(themeOf)).size, 10, 'one piece each, and one between the two Vales');
let with_ = 0, without = 0;
for (const id of ['checkpoint', 'freight', 'blackpine', 'resort', 'tunnels', 'quarry']) for (let seed = 1; seed <= 6; seed++) {
  const raid = createRaid(id, seed * 13, { populate: true }), log = [], p = joinRaid(raid, { id: 1, send: (m) => { if ('lair' in m) log.push(m.lair); } }, 'Goer', { inv: makeInventory(), profileId: 'goer' }), a = p.actor;
  const boss = raid.bots.find((b) => b.kind === 'boss'); log.length = 0; p.lair = null;
  if (!boss) { without++; for (const h of raid.map.haunts || []) { Object.assign(a, { x: (h.x0 + h.x1) / 2, y: (h.y0 + h.y1) / 2, z: 0 }); stepLairs(raid); } assert.deepEqual(log, [], 'nobody home, no music'); continue; }
  with_++; const q = boss.home.area || { x0: boss.home.x, x1: boss.home.x, y0: boss.home.y, y1: boss.home.y }, camp = boss.home.area ? 0 : LAIR.CAMP, y = (q.y0 + q.y1) / 2, at = (d) => { Object.assign(a, { x: q.x0 - d - camp, y, z: 0 }); stepLairs(raid); return p.lair; };
  boss.actor.x = q.x0; boss.actor.y = y; const mine = themeOf(boss.actor.bossId);
  if (raid.bots.filter((b) => b.kind === 'boss').length > 1 && mine !== 'vales') continue;
  assert.equal(at(LAIR.OUT + 30), null); assert.equal(at(LAIR.IN + 3), null, 'not yet'); assert.equal(at(LAIR.IN - 2), mine, `${id}: there it is`);
  assert.equal(at(LAIR.OUT - 3), mine, 'and not on and off at the edge'); assert.equal(at(LAIR.OUT + 4), null); assert.equal(at(3), mine);
  for (const b of raid.bots) if (b.kind === 'boss') b.actor.alive = false; assert.equal(at(3), null, 'dead: it stops'); assert.deepEqual(log, [mine, null, mine, null], 'told once each time');
}
// Live events have theirs too: the hunt wherever you are, the rest where they happen. A boss goes before all of them.
{
  const raid = createRaid('checkpoint', 4, {}), p = joinRaid(raid, { id: 1, send() {} }, 'Goer', { inv: makeInventory(), profileId: 'goer' }), a = p.actor, hears = (e, d = 0) => { raid.incident = e && { point: { x: a.x + d, y: a.y, z: a.z }, ...e }; stepLairs(raid); return p.lair; };
  assert.equal(hears({ kind: 'hunted', side: p.side }, 90), 'hunted'); assert.equal(hears({ kind: 'hunted', side: 'somebody else' }), null, 'not your trouble');
  assert.equal(hears({ kind: 'drop' }, 60), null); assert.equal(hears({ kind: 'drop' }, 20), 'event'); assert.equal(hears({ kind: 'blizzard', point: null }), null);
  const area = { x: a.x + 30, y: a.y, z: 0, r: 28 }; assert.equal(hears({ kind: 'ambush', area }), 'ambush'); assert.equal(hears(null), null);
  raid.bots.push({ kind: 'boss', actor: { alive: true, bossId: 'echo', x: a.x + 5, y: a.y }, home: { x: a.x + 5, y: a.y } }); assert.equal(hears({ kind: 'hunted', side: p.side }), 'echo');
}
// The nearer the hunter the louder it is, never silent and never louder than anything else, and not a message for every step they take.
{
  const { nerves } = await import('../client/score.js'), raid = createRaid('checkpoint', 4, {}), log = [], p = joinRaid(raid, { id: 1, send(m) { if ('lair' in m) log.push(m); } }, 'Goer', { inv: makeInventory(), profileId: 'goer' }), a = p.actor, b = { actor: { alive: true, x: a.x + 160, y: a.y, z: a.z } };
  raid.incident = { kind: 'hunted', side: p.side, hunters: [b] }; const heard = []; for (let d = 160; d >= 4; d -= 1) { b.actor.x = a.x + d; stepLairs(raid); heard.push(nerves(p.lairClose)); }
  assert.equal(heard[0], 0.3); assert(Math.abs(heard.at(-1) - 1) < 1e-9); assert(heard.every((v, i) => !i || v >= heard[i - 1])); assert(log.length <= LAIR.STEPS + 1, `${log.length} messages`);
  b.actor.x = a.x + 160; stepLairs(raid); assert.equal(nerves(p.lairClose), 0.3, 'and it fades as they fall behind'); b.actor.x = a.x + 20; b.actor.z = a.z + 1; stepLairs(raid); assert(p.lairClose < 1);
  raid.incident = null; stepLairs(raid); assert.equal(log.at(-1).lair, null);
}
{ const { songFor } = await import('../client/score.js'), have = ['boss', 'echo', 'hunted']; assert.deepEqual(['echo', 'warden', 'hunted', 'ambush', null].map((id) => songFor(id, have)), ['echo', 'boss', 'hunted', 'hunted', null]); assert.equal(songFor('warden', []), null); }

assert(with_ > 5 && without > 5); console.log(`${with_} raids with a boss and ${without} without.`); process.exit(0);
