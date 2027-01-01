// The Bunk Room: hand over gear, somebody moves in, comes along, and misses a few raids if you leave them out there.
import assert from 'node:assert/strict';
import { STATIONS } from '../shared/data/traders.js';
import { CREW } from '../shared/tuning.js';
import { S2C, readSnapshot } from '../shared/net/protocol.js';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { addToGrid, everyItem } from '../shared/items/inventory.js';
import { going, hurryCost } from '../shared/data/crew.js';
import { newProfile, useStore, loadProfile, saveProfile, mend } from '../server/profiles.js';
import { hello, ask } from '../server/session.js';
import { comeBack } from '../server/crew.js';
import { tickRaid } from '../server/raid.js';
import { damagePart } from '../shared/sim/health.js';
import { forgetSquads } from '../server/squads.js';

const files = new Map(); useStore({ read: (k) => files.get(k) ?? null, write: (k, v) => files.set(k, v), has: (k) => files.has(k), list: () => [...files.keys()] });
let i = 0; const conn = () => { const sent = []; return { id: Math.random(), rtt: 0, sent, send(m) { sent.push(m); }, close() {} }; };
const does = (c, op, a = {}) => { ask(c, { i: ++i, op, ...a }); return c.sent.filter((m) => m.t === S2C.ANSWER).at(-1).err || null; }, last = (c, t) => c.sent.filter((m) => m.t === t).at(-1);
const sign = (name, crew = 0) => { const p = newProfile(name), c = conn(); p.stations.crew = crew; mend(p); saveProfile(p); hello(c, { token: p.id, name: '' }); return { c, p: c.profile }; };
const spec = STATIONS.find((s) => s.id === 'crew');

{ // A save from before has nobody, and stays as it was. Then a bunk is built, for the gear and nothing less.
  const { c, p } = sign('Bunks'); assert.deepEqual(p.crew, []); p.money = 5e6; p.stash.h = 60; assert(does(c, 'upgrade', { id: 'crew' }), 'not for nothing');
  for (let n = 0; n < spec.cost.length; n++) {
    for (const [id, k] of Object.entries(spec.cost[n][1])) for (let i = 0; i < k; i++) assert(addToGrid(p.stash, Object.assign(makeItem(id), { fir: true })), itemDef(id).name);
    // Not a bag with somebody's things in it.
    assert.equal(does(c, 'upgrade', { id: 'crew' }), null); assert.equal(p.crew.length, CREW.SEATS[n + 1]); for (const id of Object.keys(spec.cost[n][1])) assert(!p.stash.items.some((e) => e.item.id === id && e.item.fir), 'handed over');
  }
  const names = p.crew.map((q) => q.name); assert.equal(new Set(names).size, 3); saveProfile(p); useStore({ read: (k) => files.get(k) ?? null, write: (k, v) => files.set(k, v) }); assert.deepEqual(loadProfile(p.id).crew.map((q) => q.name), names, 'the same people next time');
  for (const bad of [null, 'x', [null, 3, { name: 5 }], [{ name: 'Fenn', out: -4, face: 'q' }, { name: 'Fenn' }, { name: 'a' }, { name: 'b' }]]) { const q = { ...structuredClone(p), crew: bad }; mend(q); assert(q.crew.length === 3 && q.crew.every((w) => w.name && w.out >= 0 && Number.isFinite(w.face)), 'any list is made good'); } }

const out = (c) => c.raid.players.get(c.id), hired = (c) => c.raid.bots.filter((b) => b.employer);
{ // Alone: both of them, in the seats asked for, in their own things. They are on the screen as yours.
  const { c, p } = sign('Alone', 2); assert.equal(does(c, 'deploy', { map: 'checkpoint', role: 'pmc' }), null); let team = hired(c); assert.deepEqual(team.map((b) => b.name), p.crew.map((q) => q.name)); assert(team.every((b) => b.reviver && ![...everyItem({ inv: b.inv })].some((it) => it.fir)), 'something to get you up with, and nothing found in raid');
  for (let k = 0; k < 6; k++) tickRaid(c.raid); let s = readSnapshot(last(c, S2C.SNAPSHOT)); assert.equal(s.hires.length, 2); assert(s.mates.every((m) => s.hires.some((h) => h.id === m.id))); assert(s.mates.every((m) => s.actors.find((a) => a.id === m.id)?.perception === 2), 'plain to see, though they start behind you'); assert.equal(does(c, 'order', { do: 'hold' }), null); for (let k = 0; k < 6; k++) tickRaid(c.raid); s = readSnapshot(last(c, S2C.SNAPSHOT)); assert(s.hires.every((h) => h.hold && !h.quiet));
  // One of them dies. What is left on the body is what was in the pockets.
  const [lost, kept] = team; lost.actor.health.mercy = false; damagePart(lost.actor.health, 'head', 999, c.raid.rng); for (let k = 0; k < 3; k++) tickRaid(c.raid); const g = c.raid.ground.get(`c${lost.actor.id}`); assert(g && !g.grid.parts.primary.items.length && !g.grid.parts.body.items.length);
  const me = out(c); me.actor.health.mercy = false; kept.actor.health.mercy = false; damagePart(me.actor.health, 'head', 999, c.raid.rng); for (let k = 0; k < 3; k++) tickRaid(c.raid);
  assert.deepEqual(p.last.detail.crew, [{ name: lost.name, home: false, out: 3 }, { name: kept.name, home: true }]); assert.deepEqual(p.crew.map((q) => q.out), [3, 0]); does(c, 'leave');
  // Next time only the other one. Three raids worth the name, and they are back.
  assert.equal(does(c, 'deploy', { map: 'checkpoint', role: 'pmc' }), 'Take a weapon. Any weapon'); p.inv.equip.primary = makeItem('carbine-line'); assert.equal(does(c, 'deploy', { map: 'checkpoint', role: 'pmc' }), null); assert.deepEqual(hired(c).map((b) => b.name), [kept.name]);
  for (const [seconds, left] of [[60, 3], [400, 2], [400, 1], [400, 0], [400, 0]]) { comeBack(p, { hires: [{ name: kept.name, home: true }] }, { seconds }); assert.equal(p.crew[0].out, left); }
  // The Sick Bay, and Ridgeway.
  p.stations.infirmary = 2; comeBack(p, { hires: [{ name: lost.name, home: false }] }, { seconds: 10 }); assert.equal(p.crew[0].out, 1); c.raid = null; p.money = 0; assert(does(c, 'crewCare', { n: 0 })); p.money = hurryCost(p.crew[0]); assert.equal(does(c, 'crewCare', { n: 0 }), null); assert.equal(p.money, 0); assert.equal(p.crew[0].out, 0); assert(does(c, 'crewCare', { n: 0 }) && does(c, 'crewCare', { n: 7 }) && does(c, 'crewStay', {}));
  assert.equal(does(c, 'crewStay', { n: 0, on: true }), null); assert.deepEqual(going(p).map((q) => q.name), [kept.name]); }
{ // At neutral reputation one scavenger comes. With friends, as many as make it four, one each in turn from the leader on. Two never have one name.
  const { c } = sign('Coat', 2); assert.equal(does(c, 'deploy', { map: 'checkpoint', role: 'scav' }), null); assert.equal(hired(c).length, 1); assert.equal(hired(c)[0].kind,'scav');
  for (const [n, come, beds] of [[2, 2, 2], [2, 2, 1], [3, 1, 2], [4, 0, 3], [5, 0, 3]]) for (const order of [0, 1]) { forgetSquads(); const all = Array.from({ length: n }, (_, k) => sign(`F${k}`, beds)); does(all[0].c, 'squad', { do: 'make' }); const code = last(all[0].c, S2C.SQUAD).code; for (const { c: f } of all.slice(1)) { does(f, 'squad', { do: 'join', code }); does(f, 'squad', { do: 'ready', on: true }); }
    assert.equal(does(all[0].c, 'squad', { do: 'go' }), null); for (const { c: f } of order ? [...all].reverse() : all) assert.equal(does(f, 'deploy', { map: 'checkpoint', role: 'pmc', squad: true }), null);
    const team = all[0].c.raid.bots.filter((b) => b.employer); assert.equal(team.length, come, `${n} players`); if (come) assert.equal(team[0].name, all[0].p.crew[0].name, 'the leader’s');
    if (n === 2) for (const q of all) assert.deepEqual(team.filter((b) => b.employer.profileId === q.p.id).length, 1, 'one each, and they work for whoever brought them'); } }
{ // A friend without a Bunk Room, or whose people are all at home: the seat goes to somebody who can fill it.
  for (const [beds, friendBeds, split] of [[2, 0, [2, 0]], [0, 2, [0, 2]], [3, 3, [1, 1]]]) { forgetSquads(); const all = [sign('Lead', beds), sign('Friend', friendBeds)]; does(all[0].c, 'squad', { do: 'make' }); does(all[1].c, 'squad', { do: 'join', code: last(all[0].c, S2C.SQUAD).code }); does(all[1].c, 'squad', { do: 'ready', on: true });
    assert.equal(last(all[0].c, S2C.SQUAD).crew.length, 2); assert.equal(does(all[0].c, 'squad', { do: 'go' }), null); for (const { c } of all) assert.equal(does(c, 'deploy', { map: 'checkpoint', role: 'pmc', squad: true }), null);
    const team = all[0].c.raid.bots.filter((b) => b.employer); assert.deepEqual(all.map(({ p }) => team.filter((b) => b.employer.profileId === p.id).length), split); } }
console.log('Bunk Room: built for gear, up to four of you with friends or without, and a few raids off for whoever is left behind.');
