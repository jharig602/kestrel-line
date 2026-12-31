// Somebody who works for you puts on better things as you go, after you have looked, and not while anything is going on. Vipers and Roughnecks.
import assert from 'node:assert/strict';
import { createRaid, tickRaid, joinRaid, raidAsk, acceptCommands, hire } from '../server/raid.js';
import { navFor, randomPoint, clearWalk } from '../server/ai/nav.js';
import { newProfile } from '../server/profiles.js';
import { makeInvGrid, makeInventory, layOut, stow, everyItem } from '../shared/items/inventory.js';
import { makeItem } from '../shared/items/registry.js';
import { armourItem } from '../shared/items/armour.js';
import { weapon } from '../shared/items/weapons.js';
import { HIRE, SIM } from '../shared/tuning.js';

function out(role, seed) {
  const raid = createRaid('checkpoint', seed * 977, { populate: true }); tickRaid(raid);
  for (const b of raid.bots) { raid.world.actors.delete(b.actor.id); raid.drivers.delete(b.actor.id); } raid.bots = []; raid.world._order = null; raid.nextWave = 0; raid.queue = raid.incident = null;
  const conn = { id: 1, rtt: 40, sent: [], send(m) { this.sent.push(m); }, close() {} }, p = joinRaid(raid, conn, 'you', { role, inv: role === 'scav' ? null : newProfile('x').inv }); p.exits = [];
  let seq = 0; const does = { mx: 0, my: 0, aim: p.actor.aim, buttons: 0 };
  const run = (s, till = () => false) => { for (let k = 0; k < s * SIM.HZ; k++) { raid.nextWave = 0; raid.locals = 0; for (const b of raid.bots) if (!b.employer) b.actor.alive && (b.actor.x = b.actor.y = 1); acceptCommands(raid, conn, [{ seq: ++seq, ...does }]); tickRaid(raid); if (till()) return k * SIM.DT; } return null; };
  const h = hire(raid, p, { level: 4 }); assert(h); run(0.3); return { raid, p, conn, run, h, does };
}
/** A body two or three metres off, with that on it. */
function body(s, fill) {
  const inv = makeInventory(); fill(inv); const nav = navFor(s.raid.map); let at = null;
  for (let k = 0; k < 4000 && !at; k++) { const q = randomPoint(nav, s.raid.rng, { near: s.p.actor, range: 3 }); if (q && q.z === s.p.actor.z && Math.hypot(q.x - s.p.actor.x, q.y - s.p.actor.y) > 1 && Math.hypot(q.x - s.p.actor.x, q.y - s.p.actor.y) < 1.8 && clearWalk(nav, s.p.actor, q)) at = q; } assert(at);
  const id = 'c9000'; s.raid.names.set(9000, { name: 'Somebody', kind: 'contractor' }); s.raid.ground.set(id, { id, x: at.x, y: at.y, z: at.z, corpse: 9000, name: 'Body: Somebody', grid: layOut(inv), touched: false }); return id;
}
const rich = (inv) => { inv.equip.body = makeItem(PLATE); inv.equip.primary = makeItem(GUN, { mag: weapon(GUN).magSize }); for (let k = 0; k < 2; k++) stow({ inv }, makeItem(inv.equip.primary.magazine.id, { mag: weapon(GUN).magSize, ammoId: inv.equip.primary.ammoId }), ['pockets', 'bag']); };
const { ITEMS } = await import('../shared/items/registry.js'), PLATE = Object.keys(ITEMS).filter((k) => ITEMS[k].type === 'body').sort((a, b) => armourItem(b).class - armourItem(a).class)[0];
const GUN = Object.keys(ITEMS).filter((k) => ITEMS[k].type === 'weapon' && !ITEMS[k].sidearm && ITEMS[k].magId && weapon(k).magSize >= 25 && weapon(k).magSize <= 40).sort((a, b) => ITEMS[b].price - ITEMS[a].price)[0];

for (const [role, seed] of [['pmc', 3], ['scav', 5]]) {
  const s = out(role, seed), { raid, p, h, conn, run } = s, e = h.actor.inv.equip, first = e.primary.uid; for (const it of Object.values(e)) if (it) assert(h.issued.has(it.uid)); e.body = null;
  const id = body(s, rich); h.alarmAt = h.hurtAt = h.shotsAt = -999;
  assert.equal(run(HIRE.GEAR.LEFT - 4, () => e.primary.uid !== first), null, 'nobody has looked at it yet');
  assert.equal(raidAsk(raid, conn, { op: 'search', id }) ?? null, null); run(1); assert.equal(p.open, id); assert.equal(run(12, () => e.primary.uid !== first), null, 'and it is open');
  raidAsk(raid, conn, { op: 'close' }); const took = run(30, () => e.primary.uid !== first); assert(took !== null && took >= HIRE.GEAR.AFTER, `${role}: after you have (${took})`);
  assert.equal(e.primary.id, GUN); assert.equal(e.body?.id, PLATE); assert.equal(h.actor.weapon, e.primary, 'in their hands'); assert(h.spareRounds >= weapon(GUN).magSize, 'and rounds for it'); assert(h.reviver, 'still able to get you up');
  assert(conn.sent.some((m) => m.text?.includes(' took ')), 'and you are told');
  const c = raid.ground.get(id), left = [...everyItem({ loot: c.grid })]; assert(!left.some((it) => h.issued.has(it.uid)), 'what they were issued is not left to sell'); assert(!left.some((it) => it.id === GUN));
  // And if they fall, what they found is there, and what they were given is not.
  const helmet = e.helmet?.uid; h.actor.health.alive = false; h.actor.alive = false; h.actor.health.causeOfDeath = 'head'; run(0.3);
  const mine = [...raid.ground.values()].find((g) => g.corpse === h.actor.id); assert(mine); const has = [...everyItem({ loot: mine.grid })]; assert(has.some((it) => it.id === GUN) && has.some((it) => it.id === PLATE)); assert(!has.some((it) => it.uid === helmet || it.uid === first));
}
{ // Not in a fight, and not for something worse.
  const s = out('pmc', 7), { raid, h, run } = s, e = h.actor.inv.equip, was = e.primary.uid, id = body(s, (inv) => { inv.equip.primary = makeItem(e.primary.id, { mag: 5 }); }); raid.ground.get(id).lainAt = -99; assert.equal(run(15, () => e.primary.uid !== was), null, 'no better than theirs');
  raid.ground.delete(id); const again = body(s, rich); raid.ground.get(again).lainAt = -99; assert.equal(run(6, () => { h.alarmAt = raid.world.tick * SIM.DT; return e.primary.uid !== was; }), null, 'not while somebody is shooting'); assert(run(25, () => e.primary.uid !== was) !== null, 'when it is quiet');
}
{ // Anybody: better armour goes on and worse does not, and the magazines in the old vest come along. They used to put on whatever they found.
  const s = out('pmc', 9), { raid, h, run } = s, a = h.actor, e = a.inv.equip, all = Object.keys(ITEMS).filter((k) => ITEMS[k].type === 'body').sort((p, q) => armourItem(p).class - armourItem(q).class), WORST = all[0]; h.employer = null;
  const vest = e.body = makeItem(PLATE), low = body(s, (inv) => { inv.equip.body = makeItem(WORST); }); h.looting = low; Object.assign(a, { x: raid.ground.get(low).x, y: raid.ground.get(low).y }); raid.botLoots(h); assert.equal(e.body, vest, 'not for something worse'); raid.ground.delete(low);
  e.body = makeItem(WORST); const rounds = makeItem('545-standard', { n: 30 }); e.body.pack = { ...makeInvGrid(3, 2), items: [{ item: rounds, x: 0, y: 0, r: 0 }] }; const high = body(s, (inv) => { inv.equip.body = makeItem(PLATE); }); h.passed.clear(); h.looting = high; Object.assign(a, { x: raid.ground.get(high).x, y: raid.ground.get(high).y }); raid.botLoots(h);
  assert.equal(e.body.id, PLATE); assert([...everyItem({ inv: a.inv })].some((it) => it === rounds || it.id === '545-standard' && it.n >= 30), 'with what was in the old one');
}
console.log('Hired Vipers and Roughnecks gear up after you, tell you, keep nothing you had open, and leave what they found when they fall.');
