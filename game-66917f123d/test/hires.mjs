// Somebody who works for you: keeps up, keeps out of the way, does as told, and gets you up. And you them.
import assert from 'node:assert/strict';
import { createRaid, tickRaid, joinRaid, raidAsk, acceptCommands, hire } from '../server/raid.js';
import { navFor, randomPoint, findPath, clearWalk } from '../server/ai/nav.js';
import { hostile } from '../server/ai/brain.js';
import { hiresOf } from '../server/ai/hires.js';
import { takeStock, reviver } from '../server/ai/supplies.js';
import { recordHit } from '../server/combat.js';
import { damagePart } from '../shared/sim/health.js';
import { visibilityOf, SEEN } from '../shared/sim/vision.js';
import { newProfile } from '../server/profiles.js';
import { stow, takeItem, everyItem } from '../shared/items/inventory.js';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { BTN } from '../shared/sim/commands.js';
import { S2C, readSnapshot } from '../shared/net/protocol.js';
import { HIRE, SIM } from '../shared/tuning.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** You and so many who work for you on an empty map. */
function out(n, map = 'checkpoint', seed = 3, role = 'pmc') {
  const raid = createRaid(map, seed * 977, { populate: true }); tickRaid(raid);
  for (const b of raid.bots) { raid.world.actors.delete(b.actor.id); raid.drivers.delete(b.actor.id); } const spare = raid.bots; raid.bots = []; raid.world._order = null; raid.nextWave = 0; raid.queue = raid.incident = null;
  const conn = { id: 1, rtt: 40, sent: [], send(m) { this.sent.push(m); }, close() {} }, p = joinRaid(raid, conn, 'you', { role, inv: role==='scav'?null:newProfile('x').inv }); p.exits = [];
  let seq = 0; const does = { mx: 0, my: 0, aim: p.actor.aim, buttons: 0 };
  const step = () => { acceptCommands(raid, conn, [{ seq: ++seq, ...does }]); tickRaid(raid); }, run = (s, till = () => false) => { for (let k = 0; k < s * SIM.HZ; k++) { step(); if (till()) return k * SIM.DT; } return null; };
  const team = Array.from({ length: n }, () => hire(raid, p, { level: 8 })); assert(team.every(Boolean)); run(0.2);
  /** Walk there, as you would. */
  const walk = (to, buttons, each) => { const path = findPath(navFor(raid.map), p.actor, to); assert(path); let i = 0; for (let k = 0; k < 120 * SIM.HZ && i < path.length; k++) { const q = path[i], a = p.actor, d = gap(q, a); if (q.z !== a.z) { does.mx = does.my = 0; does.buttons = BTN.USE; } else if (d < 0.35) { i++; continue; } else { does.mx = (q.x - a.x) / d; does.my = (q.y - a.y) / d; does.aim = Math.atan2(does.my, does.mx); does.buttons = buttons; } step(); each?.(); } does.mx = does.my = does.buttons = 0; };
  return { raid, p, conn, team, run, step, does, walk, spare };
}
const kit = (inv, on) => { for (const it of [...everyItem({ inv })].filter((q) => itemDef(q.id).revive)) takeItem({ inv }, it.uid); if (on) { inv.pockets.items = []; assert(stow({ inv }, makeItem('med-kick'), ['pockets', 'bag'])); } };
const fell = (raid, by, a, part = 'thorax') => { const was = a.health.alive, r = damagePart(a.health, part, 999, raid.rng); recordHit(raid, a, { ownerId: by.id, weaponId: 'carbine-line', ammoId: '545-standard', dx: 1, dy: 0, shotX: by.x, shotY: by.y }, a.x, a.y, was, { part, damage: r.dealt, killed: r.killed }); };
/** An enemy who does nothing but stand there, in plain view of the lot of you. */
function stranger(s, far = 9) {
  const b = s.spare.find((q) => q.kind === 'contractor' && !q.used), nav = navFor(s.raid.map); b.used = true;
  for (let k = 0; k < 4000; k++) { const q = randomPoint(nav, s.raid.rng, { near: s.p.actor, range: far + 3 }); if (!q || q.z !== s.p.actor.z || gap(q, s.p.actor) < far - 2 || !clearWalk(nav, s.p.actor, q) || !s.team.every((h) => clearWalk(nav, h.actor, q))) continue; Object.assign(b.actor, { x: q.x, y: q.y, z: q.z, weapon: null, inv: b.actor.inv }); b.actor.inv.equip.primary = b.actor.inv.equip.sidearm = null; s.raid.world.actors.set(b.actor.id, b.actor); s.raid.world._order = null; return b.actor; }
  throw new Error('nowhere to stand');
}

// Keeping up, over a long walk with a floor in it, and nobody in your line.
for (const map of ['checkpoint', 'mill', 'tunnels']) {
  const s = out(2, map), { raid, p, team } = s, nav = navFor(raid.map), far = [], stand = [];
  for (let leg = 0; leg < 3; leg++) { let to; do to = randomPoint(nav, raid.rng); while (gap(to, p.actor) < 25 || !findPath(nav, p.actor, to)); s.walk(to, leg === 1 ? BTN.SPRINT : 0, () => { if (raid.world.tick % 10 === 0) for (const b of team) far.push(b.actor.z === p.actor.z ? gap(b.actor, p.actor) : 12); }); s.run(10); for (const b of team) stand.push(b.actor.z === p.actor.z ? gap(b.actor, p.actor) : 99); }
  far.sort((a, b) => a - b); assert(stand.every((d) => d < 7), `${map}: beside you when you stop (${stand.map((d) => d.toFixed(1))})`); assert(far[Math.floor(far.length * 0.9)] < 18, `${map}: near you on the way (${far[Math.floor(far.length * 0.9)].toFixed(1)})`);
  assert(team.every((b) => !hostile(raid, b.actor, p.actor) && !hostile(raid, p.actor, b.actor)));
}
{ // Aim at one of them and they get out from in front.
  const s = out(1), { p, team: [b] } = s; s.run(1); s.does.aim = Math.atan2(b.actor.y - p.actor.y, b.actor.x - p.actor.x); s.does.buttons = BTN.ADS; s.run(4);
  const off = Math.atan2(b.actor.y - p.actor.y, b.actor.x - p.actor.x) - p.actor.aim; assert(Math.cos(off) < 0 || Math.abs(Math.sin(off)) * gap(b.actor, p.actor) > 0.8, 'out of your line'); }
{ // Hold here, and come along again.
  const s = out(2), { raid, p, conn, team: [a, b] } = s, was = { x: a.actor.x, y: a.actor.y }; assert.equal(raidAsk(raid, conn, { op: 'order', do: 'hold', id: a.actor.id }), null); assert(raidAsk(raid, conn, { op: 'order', do: 'dance' }));
  let to; do to = randomPoint(navFor(raid.map), raid.rng, { near: p.actor, range: 34 }); while (gap(to, p.actor) < 22 || to.z !== p.actor.z || !findPath(navFor(raid.map), p.actor, to)); s.walk(to, 0); s.run(4);
  assert(gap(a.actor, was) < 2 && gap(b.actor, p.actor) < 7, 'one stays, the other comes'); raidAsk(raid, conn, { op: 'order', do: 'follow' }); s.run(25); assert(gap(a.actor, p.actor) < 7, 'and then both'); }
{ // Hold fire, until somebody starts.
  const s = out(1), { raid, p, conn, team: [b] } = s; raidAsk(raid, conn, { op: 'order', do: 'quiet', on: true }); const o = stranger(s); s.run(5); assert(!b.target && b.actor.weapon.mag > 0 && o.health.parts.thorax.hp === o.health.parts.thorax.max, 'they wait');
  s.does.aim = Math.atan2(o.y - p.actor.y, o.x - p.actor.x) + 0.5; s.run(0.6); s.does.buttons = BTN.FIRE; s.step(); s.does.buttons = 0; assert(s.run(12, () => b.target === o.id || !o.alive) !== null, 'and then they do not'); }
for(const role of ['pmc','scav']){ // They get you up, with what they have on them.
  const s = out(1,'checkpoint',3,role), { raid, p, conn, team: [b] } = s; kit(p.inv, false); raid.refresh(p); if(role==='pmc')kit(b.actor.inv, true); takeStock(b); s.run(0.3); assert(p.actor.health.mercy, 'you go down, not out'); fell(raid, { id: 0, x: 0, y: 0 }, p.actor); s.run(0.2); assert(p.actor.health.down && !p.over);
  assert.equal(readSnapshot(conn.sent.filter((m) => m.t === S2C.SNAPSHOT).at(-1)).down.helped, false); let seen = false; assert(s.run(40, () => { seen ||= !!readSnapshot(conn.sent.filter((m) => m.t === S2C.SNAPSHOT).at(-1)).down?.helped; return !p.actor.health.down; }) !== null && p.actor.alive, 'up'); assert(seen); assert(!reviver(b), 'and it is used up'); }
{ // The other way round: the button that gets a friend up gets them up. They count as one of yours on the screen.
  const s = out(1), { raid, p, conn, team: [b] } = s; kit(b.actor.inv, false); takeStock(b); kit(p.inv, true); raid.refresh(p); s.run(0.3); const row = () => readSnapshot(conn.sent.filter((m) => m.t === S2C.SNAPSHOT).at(-1)).mates.find((q) => q.id === b.actor.id); assert.equal(row().how, 0); fell(raid, { id: 0, x: 0, y: 0 }, b.actor); s.run(0.2); assert.equal(row().how, 3);
  Object.assign(b.actor, { x: p.actor.x + 0.6, y: p.actor.y }); if (visibilityOf(raid.map, p.actor, b.actor) === SEEN.NONE) Object.assign(b.actor, { x: p.actor.x - 0.6 }); b.path = null; assert.equal(raidAsk(raid, conn, { op: 'help', id: b.actor.id }), null); s.run(itemDef('med-kick').time + 1.5); assert(b.actor.alive && !b.actor.health.down && b.state !== 'down', 'up'); assert.equal(p.stats.lifts, 1);
  // Shooting your own is worth nothing.
  b.actor.health.mercy = false; b.falls = 9; fell(raid, p.actor, b.actor, 'head'); s.run(0.2); assert(!b.actor.alive); assert.equal(p.stats.kills.length, 0); assert.equal(hiresOf(raid, p).length, 0); let end; raid.onEnd = () => { end = p.hires; }; raidAsk(raid, conn, { op: 'leave' }); p.actor.health.mercy = false; fell(raid, { id: 0, x: 0, y: 0 }, p.actor, 'head'); s.run(0.3); assert.deepEqual(end, [{ name: b.name, home: false }], 'and it is written down who did not come home'); }
console.log('Hires: keep up, stay out of the way, hold, hold fire, get you up and are got up.');
