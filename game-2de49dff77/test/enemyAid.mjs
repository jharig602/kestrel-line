// Contractors get each other up. Same thing in their pocket as in yours, same seconds, and you can stop them.
import assert from 'node:assert/strict';
import { createRaid, tickRaid, joinRaid } from '../server/raid.js';
import { navFor, randomPoint } from '../server/ai/nav.js';
import { takeStock } from '../server/ai/supplies.js';
import { onHurt, hostile } from '../server/ai/brain.js';
import { recordHit } from '../server/combat.js';
import { damagePart } from '../shared/sim/health.js';
import { newProfile } from '../server/profiles.js';
import { everyItem, takeItem, stow } from '../shared/items/inventory.js';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { AID, SIM } from '../shared/tuning.js';

const run = (raid, s, till = () => false) => { for (let k = 0; k < s * SIM.HZ; k++) { tickRaid(raid); if (till()) return k * SIM.DT; } return null; };
const kits = (b) => [...everyItem({ inv: b.actor.inv })].filter((q) => itemDef(q.id).revive);
/** So many contractors of one squad, a few metres apart on a quiet map, and you a long way off. Only the first carries a kit. */
function scene(n, kit = 1, seed = 5) {
  const raid = createRaid('checkpoint', seed * 977, { populate: true }); tickRaid(raid);
  const conn = { id: 1, rtt: 40, sent: [], send(m) { this.sent.push(m); }, close() {} }, p = joinRaid(raid, conn, 'you', { inv: newProfile('x').inv });
  const team = raid.bots.filter((b) => b.kind === 'contractor').slice(0, n); for (const b of raid.bots) if (!team.includes(b)) { raid.world.actors.delete(b.actor.id); raid.drivers.delete(b.actor.id); }
  raid.world._order = null; raid.bots = [...team]; raid.nextWave = 0; raid.queue = raid.incident = null; const at = randomPoint(navFor(raid.map), raid.rng, { near: { x: 75, y: 75, z: 0 }, range: 8 });
  team.forEach((b, k) => { const q = randomPoint(navFor(raid.map), raid.rng, { near: at, range: 7 }); Object.assign(b.actor, { x: q.x, y: q.y, z: q.z }); Object.assign(b, { squad: 99, leader: k ? team[0] : null, section: null, path: null, state: 'idle', until: 1e9, target: null, leaveAt: Infinity }); raid.squads.set(b.actor.id, 99);
    for (const it of kits(b)) takeItem({ inv: b.actor.inv }, it.uid); if (k === 0 && kit) { b.actor.inv.pockets.items = []; assert(stow({ inv: b.actor.inv }, makeItem('med-kick'), ['pockets', 'bag'])); } takeStock(b); });
  Object.assign(p.actor, { x: 2.5, y: 30.5 }); run(raid, 0.5); return { raid, team, p, conn };
}
const shot = (raid, p, b, part = 'thorax') => { const was = b.actor.health.alive, r = damagePart(b.actor.health, part, 999, raid.rng), g = { ownerId: p.actor.id, weaponId: 'carbine-line', ammoId: '545-standard', dx: 1, dy: 0, shotX: p.actor.x, shotY: p.actor.y }; recordHit(raid, b.actor, g, b.actor.x, b.actor.y, was, { part, damage: r.dealt, killed: r.killed }); };
/** Contractors who always would, so that this is about what happens and not about luck. */
AID.COMES.contractor = 1;

{ const { raid, team: [a, b], p } = scene(2);
  assert(b.actor.health.mercy, 'somebody could come for them'); shot(raid, p, b); run(raid, 0.1);
  assert(b.actor.health.down && b.actor.alive && b.state === 'down', 'down, not dead'); assert(!hostile(raid, a.actor, b.actor)); assert.equal(p.stats.kills.length, 0, 'nor anybody’s kill yet');
  let began = null; const up = run(raid, 40, () => { if (a.job?.kind === 'lift') began ??= raid.world.tick; return !b.actor.health.down; });
  assert(up !== null && b.actor.alive, 'they come, and get them up'); assert((raid.world.tick - began) * SIM.DT >= itemDef('med-kick').time * 0.8, 'and it takes as long as it does you');
  assert.equal(kits(a).length, 0, 'it is used up'); run(raid, 0.5); shot(raid, p, b); run(raid, 0.2); assert(!b.actor.alive, 'once'); assert.equal(p.stats.kills.length, 1); }

{ const { raid, team: [, b], p } = scene(2, 0); shot(raid, p, b); run(raid, 0.2); assert(!b.actor.alive, 'with nothing to do it with, they die'); assert.equal(p.stats.kills.length, 1); }
{ const { raid, team: [, b], p } = scene(2); shot(raid, p, b, 'head'); run(raid, 0.2); assert(!b.actor.alive, 'nobody gets up from a head'); }

{ const { raid, team: [a, b], p } = scene(2); shot(raid, p, b);
  assert(run(raid, 40, () => a.job?.kind === 'lift') !== null); onHurt(raid, a, 0, p.actor); run(raid, 0.3); assert(!a.job && b.actor.health.down, 'a round into whoever is helping stops it');
  shot(raid, p, b); run(raid, 0.2); assert(!b.actor.alive, 'whoever is down can be finished off'); assert.equal(p.stats.kills.length, 1); }

{ const { raid, team: [a, b, c], p } = scene(3); shot(raid, p, b); shot(raid, p, c); run(raid, 0.1); assert(b.actor.health.down && c.actor.health.down);
  a.actor.health.mercy = false; shot(raid, p, a); run(raid, 0.3); assert(![a, b, c].some((q) => q.actor.alive), 'with nobody left to come, it is over for all of them'); assert.equal(p.stats.kills.length, 3); }
// Whoever thinks first on the very tick somebody goes down: every place in the order.
for (let k = 0; k < 6; k++) { const { raid, team: [, b], p } = scene(3); run(raid, k * SIM.DT); shot(raid, p, b); tickRaid(raid); assert(b.down); }
console.log('Enemy aid: they go down, get each other up once, use the kit, and can be stopped, finished off or left with nobody.');
