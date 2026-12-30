// Down with a pistol: it comes out, it shoots badly and loads slowly, and whoever uses it is fair game again. Enemies the same.
import assert from 'node:assert/strict';
import { createRaid, joinRaid, tickRaid, acceptCommands } from '../server/raid.js';
import { hostile } from '../server/ai/brain.js';
import { newProfile } from '../server/profiles.js';
import { makeItem } from '../shared/items/registry.js';
import { stow } from '../shared/items/inventory.js';
import { damagePart } from '../shared/sim/health.js';
import { spreadOf, reloadWork } from '../shared/sim/weapon.js';
import { navFor, randomPoint } from '../server/ai/nav.js';
import { sees } from '../server/ai/tactics.js';
import { BTN } from '../shared/sim/commands.js';
import { FLOOR, SIM } from '../shared/tuning.js';

const conn = (id) => ({ id, rtt: 40, log: [], send(m) { this.log.push(m); }, close() {} });
function kit(pistol) {
  const inv = newProfile('x').inv; inv.equip.primary = makeItem('carbine-line', { mag: 20 }); inv.equip.sidearm = pistol ? makeItem('pistol-mk3', { mag: 10 }) : null;
  stow({ inv }, makeItem('med-kick'), ['pockets', 'bag']); if (pistol) stow({ inv }, makeItem(inv.equip.sidearm.magazine.id, { mag: 10, ammoId: inv.equip.sidearm.ammoId }), ['pockets', 'bag']); return inv;
}
/** Two friends and nobody else about; the first is knocked down. */
function fallen(pistol) {
  const raid = createRaid('checkpoint', 9, { populate: false }), A = conn(1), B = conn(2), p = joinRaid(raid, A, 'a', { inv: kit(pistol), squad: 's' }), q = joinRaid(raid, B, 'b', { inv: kit(true), squad: 's' });
  const at = p.actor; let seq = 0; const step = (n, buttons = 0, aim = 0) => { for (let k = 0; k < n; k++) { acceptCommands(raid, A, [{ seq: ++seq, mx: 0, my: 0, aim, buttons: typeof buttons === 'function' ? buttons(k) : buttons }]); tickRaid(raid); } };
  Object.assign(q.actor, { x: at.x + 1, y: at.y, z: at.z }); step(20); assert(at.health.mercy, 'somebody would come'); damagePart(at.health, 'thorax', 999, raid.rng, { blunt: true }); step(1); assert(at.health.down, 'down');
  return { raid, p, q, a: at, A, step };
}
{
  const f = fallen(true), { a, p, step } = f; const up = { ...a, fallen: false, stance: 0 };
  step(10, BTN.FIRE); assert.equal(p.stats.shots, 0, 'not while they are getting it out'); step(Math.ceil(FLOOR.DRAW / SIM.DT)); assert.equal(a.hand, 'sidearm'); assert(a.weapon.id === 'pistol-mk3');
  assert(f.A.log.some((m) => /Pistol out/.test(m.text || '')));
  assert(spreadOf(a, { buttons: BTN.PRONE }) > spreadOf({ ...up, weapon: a.weapon }, { buttons: 0 }) * 1.5 + 0.03, 'a much wider circle'); assert(reloadWork(a, a.weapon) > reloadWork({ ...a, fallen: false }, a.weapon) * 2);
  const other = { id: 999, team: 1, health: {}, alive: true }; assert(!hostile(f.raid, other, a), 'left alone');
  step(60, (k) => (k % 20 < 5 ? BTN.FIRE | BTN.ADS : 0)); assert(p.stats.shots >= 1 && p.stats.shots <= 4, 'shots ' + p.stats.shots); assert(hostile(f.raid, other, a), 'until they shoot');
  const n = p.stats.shots; a.weapon.mag = 0; a.weapon.reloading = 0; step(3, BTN.RELOAD); assert(a.weapon.reloading > 0, 'and loads it');
  step(Math.ceil(FLOOR.MARKED / SIM.DT) + 40); assert(!hostile(f.raid, other, a), 'and is forgotten again'); assert.equal(p.stats.shots, n);
  a.health.down = false; for (const q of Object.values(a.health.parts)) q.hp = q.max; step(3); assert.equal(a.hand, 'primary', 'up, and the big one back'); assert(!a.fallen);
}
{ const { a, p, step } = fallen(false); step(150, (k) => (k % 10 < 5 ? BTN.FIRE : 0)); assert.equal(p.stats.shots, 0, 'no pistol, no shooting'); assert.equal(a.hand, 'primary'); }
// Enemies: some of them shoot back from the ground, not often and not well, and never at the moment they fall.
let brave = 0, shots = 0, hits = 0, tries = 0, soon = 99;
for (let seed = 1; seed <= 60 && tries < 24; seed++) {
  const raid = createRaid('checkpoint', seed, { populate: true, level: 12 }), c = conn(1), p = joinRaid(raid, c, 'you', { inv: kit(true) }), a = p.actor, bot = raid.bots.find((b) => b.kind === 'contractor' && raid.bots.some((m) => m !== b && m.squad === b.squad)); if (!bot) continue;
  const mate = raid.bots.find((m) => m !== bot && m.squad === bot.squad), b = bot.actor; for (const o of raid.bots) if (o !== bot && o !== mate) { o.actor.alive = false; o.actor.buried = true; } raid.bots = [bot, mate]; raid.locals = 0;
  b.inv.equip.sidearm = makeItem('pistol-mk3', { mag: 12 }); stow({ inv: b.inv }, makeItem('med-kick'), ['pockets', 'bag', 'backpack']); const nav = navFor(raid.map); let at = null;
  for (let k = 0; k < 300 && !at; k++) { const q = randomPoint(nav, raid.rng, { near: b, range: 9 }); if (q && q.z === b.z && Math.hypot(q.x - b.x, q.y - b.y) > 5 && sees(raid, q, b)) at = q; } if (!at) continue;
  a.x = a.y = 2; Object.assign(bot, { reviver: true }); for (let k = 0; k < 12; k++) tickRaid(raid); b.health.mercy = true; damagePart(b.health, 'thorax', 999, raid.rng, { blunt: true }); if (!b.health.down) continue; tries++; bot.seen = { x: at.x, y: at.y, z: at.z, vx: 0, vy: 0, at: raid.world.tick * SIM.DT };
  const spot = { x: b.x, y: b.y }; Object.assign(mate.actor, {}); let own = 0, taken = p.fight.taken, was = b.firedAt ?? -1;
  for (let k = 0; k < 15 * 30 && b.alive && b.health.down; k++) { Object.assign(a, { x: at.x, y: at.y, z: at.z }); for (const q of Object.values(a.health.parts)) q.hp = q.max; a.health.alive = a.alive = true; bot.reviver = mate.reviver = false; mate.actor.weapon.mag = 0; mate.actor.reserve = 0; Object.assign(mate.actor, { x: b.x + (b.x - at.x) / 9, y: b.y + (b.y - at.y) / 9 }); Object.assign(b, spot); bot.down && (bot.down.left = 30); tickRaid(raid); if ((b.firedAt ?? -1) !== was) { was = b.firedAt; own++; soon = Math.min(soon, k * SIM.DT); } }
  shots += own; hits += p.fight.taken - taken; brave += own > 0;
}
console.log(`floor: ${brave} of ${tries} downed enemies shot back, ${shots} shots, ${hits} hits, first after ${soon.toFixed(1)} s`);
assert(tries >= 10 && brave >= tries * 0.3 && brave < tries, 'some do, some do not'); assert(soon >= FLOOR.DRAW); assert(shots / brave < 14); assert(hits < shots * 0.7, 'and most miss');
