// What there is to stay for: four events, the strongbox, leads and a Weasel's job. And the twenty-five minutes, with Weasels coming in late.
import assert from 'node:assert/strict';
import { SIM, RAID, STAY } from '../shared/tuning.js';
import { mapIds } from '../shared/world/maps/index.js';
import { BTN, emptyCommand } from '../shared/sim/commands.js';
import { makeInventory } from '../shared/items/inventory.js';
import { valueOf } from '../shared/items/registry.js';
import { createRaid, joinRaid, tickRaid, raidAsk } from '../server/raid.js';
import { stepStay, foundIt, maybeLead, jobDid, jobDone, timeLock } from '../server/stay.js';
import { tookPart } from '../server/errands.js';
import { S2C } from '../shared/net/protocol.js';

const enter = (raid, id = 1, role = 'pmc', squad = null) => { const log = [], conn = { id, log, send(m) { log.push(m); } }; return joinRaid(raid, conn, 'Goer ' + id, { role, squad, inv: role === 'scav' ? null : makeInventory(), profileId: 'g' + id }); };
const rows = (p) => p.conn.log.filter((m) => m.stay).at(-1)?.stay || [], words = (p) => p.conn.log.filter((m) => m.text).map((m) => m.text), at = (raid, s) => { raid.world.tick = Math.round(s * SIM.HZ); stepStay(raid); };
const jobs = {}; let boxes = 0;
for (const id of mapIds()) for (let seed = 1; seed <= 6; seed++) {
  const raid = createRaid(id, seed * 13, { populate: true }), late = createRaid(id, seed * 13, { populate: true, late: true });
  // The events.
  for (const r of [raid, late]) {
    const q = r.queue, end = r.world.ticksLeft / SIM.HZ; assert(id === 'tram' ? q.length >= 1 && q.length <= 4 : q.length === 4, `${id}: ${q.length} events`); /* twelve minutes have room for fewer */ assert.equal(new Set(q.map((e) => e.kind)).size, q.length);
    for (const [i, e] of q.entries()) { assert(e.at <= end - STAY.LAST_EVENT); if (i) assert(e.at >= q[i - 1].until + 15, 'one at a time'); }
    assert(!q.slice(0, 2).some((e) => e.kind === 'airlift')); assert(q.at(-1).at < 1050, `the last at ${q.at(-1).at}`);
  }
  // The clock, and what is over when a Weasel comes in.
  const k = id === 'tram' ? 12 / 25 : 1; assert.equal(raid.world.ticksLeft, 25 * k * 60 * SIM.HZ); assert(late.late >= RAID.LATE[0] * k * SIM.HZ - 1 && late.late <= RAID.LATE[1] * k * SIM.HZ + 1); assert.equal(late.world.ticksLeft + late.late, raid.world.ticksLeft);
  const of = (r, kind) => r.bots.filter((b) => b.kind === kind).length; assert(of(late, 'contractor') <= of(raid, 'contractor')); assert(of(late, 'scav') >= of(raid, 'scav')); assert(late.bots.every((b) => b.actor.alive));
  // The strongbox: everybody is told, nobody gets in early, and it is worth the wait.
  const r = seed % 2 ? raid : late, p = enter(r, 1, r === late ? 'scav' : 'pmc'); at(r, 6); const b = r.timed; if (b.done) continue; boxes++;
  const c = r.containers.get(b.id); assert(!rows(p).some((q) => q.id === 'box')); at(r, STAY.BOX.TELL + 1); assert(rows(p).some((q) => q.id === 'box' && q.opens)); assert(words(p).some((w) => w.includes(b.place)));
  assert(c.locked && /Opens in/.test(timeLock(r, c))); const worth = c.grid.items.reduce((n, q) => n + valueOf(q.item), 0), want = STAY.BOX.WORTH[r.map.danger - 1]; assert(worth > want * 0.7 && worth < want * 1.5, `${id}: ${worth} for ${want}`);
  if (p.role === 'scav') { assert(p.job); jobs[p.job.kind] = (jobs[p.job.kind] || 0) + 1; }
  at(r, b.opens + 1); assert.equal(timeLock(r, c), null); assert(!c.locked); foundIt(r, p, c); stepStay(r); assert(b.done && !rows(p).some((q) => q.id === 'box')); assert(p.stats.events.includes('strongbox'));
}
assert(boxes >= 44, `${boxes} strongboxes in 48 raids`);
// The whole way through the game's own door: too early, then in time.
{
  const raid = createRaid('checkpoint', 26, { populate: true }); raid.bots.length = 0; const p = enter(raid); at(raid, 6); const b = raid.timed, c = raid.containers.get(b.id);
  const go = () => { Object.assign(p.actor, { x: c.x, y: c.y, z: c.z }); return raidAsk(raid, p.conn, { op: 'search', id: c.id }); };
  assert.match(go() || '', /Time lock/); raid.world.tick = Math.round((b.opens + 1) * SIM.HZ); assert.equal(go(), null); assert.equal(p.action?.kind, 'search');
}
// Leads: for the side that earned it, one at a time, no more than there may be, and across the map.
{
  const raid = createRaid('freight', 5, { populate: true }), p = enter(raid, 1, 'pmc', 'aa'), q = enter(raid, 2, 'pmc', 'aa'), o = enter(raid, 3, 'pmc', 'bb'); at(raid, 6); let n = 0;
  while (true) { const l = maybeLead(raid, p, 1, 'Test'); if (!l) break; n++; stepStay(raid); assert.equal(maybeLead(raid, p, 1, 'Test'), null); assert(rows(q).some((r) => r.id.startsWith('lead'))); assert(!rows(o).some((r) => r.id.startsWith('lead')));
    const c = raid.containers.get(l.id); assert(Math.hypot(c.x - p.actor.x, c.y - p.actor.y) > 40); c.locked = null; const keep = raid.luck.chance; raid.luck.chance = () => false; foundIt(raid, q, c); raid.luck.chance = keep; }
  assert.equal(n, STAY.LEAD.MOST);
  tookPart(raid, o, 'drop'); assert(o.stats.events.includes('drop'));
}
// A job is paid for only when it is done and they are home.
{
  const raid = createRaid('mill', 3, { populate: true, late: true }), p = enter(raid, 1, 'scav'); at(raid, 6); at(raid, STAY.JOB.TELL + 1); p.job = { kind: 'viper', n: 2, have: 0, name: 'x', text: 'y' };
  jobDid(raid, p, 'viper'); jobDid(raid, p, 'search'); assert.equal(p.job.have, 1); const a = {}, b = {}, d = {}; jobDone(raid, p, 'extracted', a); assert.equal(a.job.done, false); jobDid(raid, p, 'viper'); jobDone(raid, p, 'killed', b); assert.equal(b.job.money, 0); jobDone(raid, p, 'extracted', d); assert(d.job.done && d.job.money > 0 && d.job.rep === 1);
}
// And it all runs by itself for a while.
for (const late of [false, true]) { const raid = createRaid('quarry', 9, { populate: true, late }), p = enter(raid, 1, late ? 'scav' : 'pmc'); for (let i = 0; i < SIM.HZ * 40; i++) tickRaid(raid); assert(raid.timed && (!late || p.job || !p.actor.alive)); const w = p.conn.log.find((m) => m.t === S2C.WELCOME); assert.equal(w.total + w.late, raid.map.durationTicks); }
console.log(`${boxes} strongboxes in 48 raids; jobs`, jobs); process.exit(0);
