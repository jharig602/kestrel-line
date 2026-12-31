// Looting may be put off, never refused, by whatever the hands are doing, and a box always opens. Medicine that is poured together, the way out paid
// with what is in the pockets, and the Bivouac built from what the Viper carries: all asked for by the user, 2026-12-29.
import assert from 'node:assert/strict';
import { createRaid, joinRaid, tickRaid, raidAsk, acceptCommands, extractBlocked, leaveRaid, rejoin } from '../server/raid.js';
import { makeKit } from '../server/loot.js';
import { makeRng } from '../shared/core/rng.js';
import { BTN } from '../shared/sim/commands.js';
import { SIM, ACTION } from '../shared/tuning.js';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { addToGrid, makeInvGrid, moveItem, everyItem, countCarried, locate, cashOn, pourable, addToGrid as put } from '../shared/items/inventory.js';
import { newProfile, useStore } from '../server/profiles.js';
import { upgrade, addParts } from '../server/economy.js';
import { buildable } from '../client/ui/notices.js';
import { nextOf, PROJECTS } from '../shared/data/projects.js';
import { sectorNav, indexOf, pointOf } from '../shared/world/nav.js';
import { canTouch } from '../shared/sim/vision.js';
useStore({ read: () => null, write() {} });

/** One player beside the boxes `n`, which hold two small things each. */
function scene(gun = 'shotgun-bell') {
  const r = createRaid('checkpoint', 11, { populate: false }), notes = [], c = { id: 1, send: (m) => { if (m.text) notes.push(m.text); } };
  const inv = makeKit('contractor', makeRng(4), null, 0, 0); inv.equip.primary = makeItem(gun); inv.equip.sidearm = makeItem('pistol-mk3'); inv.equip.backpack = makeItem('bag-freight'); inv.bag = makeInvGrid(...itemDef('bag-freight').grid);
  inv.pockets.items = []; if (inv.equip.body?.pack) inv.equip.body.pack.items = [];
  addToGrid(inv.bag, makeItem(itemDef(gun).ammoId || inv.equip.primary.ammoId, { n: 20 }));
  const p = joinRaid(r, c, 'T', { inv, role: 'pmc', squad: 's', profileId: 'me', perks: { money: 0 } }), a = p.actor, nav = sectorNav(r.map, a.sector); let seq = 0;
  const reach = (q) => { for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const i = indexOf(nav, q.x + x, q.y + y, q.z), at = nav.main[i] && pointOf(nav, i); if (at && canTouch(r.map, at, q, ACTION.REACH - 0.2)) return at; } return null; };
  const box = [...r.containers.values()].find((q) => !q.locked && q.kind !== 'safe' && !q.evidence && reach(q)), at = reach(box);
  Object.assign(a, at); box.grid = makeInvGrid(4, 4); const loot = ['l-screws', 'l-tape'].map((id) => { const it = makeItem(id, { fir: true }); addToGrid(box.grid, it); return it; }); (box.seenBy = new Set()).add(a.id);
  const s = { r, p, a, c, box, loot, notes, held: 0, ask: (m) => raidAsk(r, s.c, m), has: (it) => !!locate({ inv: p.inv }, it.uid) || countCarried(p.inv, it.id) > 0 };
  s.go = (secs) => { for (let i = 0; i < secs * SIM.HZ; i++) { acceptCommands(r, s.c, [{ seq: ++seq, mx: 0, my: 0, aim: 0, buttons: s.held }]); tickRaid(r); } };
  s.fresh = () => { seq = 0; };
  return s;
}
const both = (s, what) => { for (const it of s.loot) assert(s.has(it), what + ': ' + it.id + ' was never taken. ' + s.notes.join(' / ')); };

{ // Shells are going in one at a time. The one in hand goes in, and then the loot comes.
  const s = scene(); assert.equal(s.ask({ op: 'search', id: s.box.id }), null); s.a.weapon.mag = 0; s.held = BTN.RELOAD; s.go(0.1); s.held = 0; assert(s.a.weapon.reloading > 0, 'not reloading');
  for (const it of s.loot) assert.equal(s.ask({ op: 'take', uid: it.uid }), null, 'refused in the middle of a reload'); s.go(5); both(s, 'shotgun'); assert(s.a.weapon.mag >= 1 && s.a.weapon.mag < 4, 'shells ' + s.a.weapon.mag);
}
{ // The same with the reload button held down all the while.
  const s = scene(); s.ask({ op: 'search', id: s.box.id }); s.a.weapon.mag = 0; s.held = BTN.RELOAD; s.go(0.3); s.ask({ op: 'takeAll' }); s.go(3); s.held = 0; s.ask({ op: 'takeAll' }); s.go(4); both(s, 'held down');
}
{ // Changing guns: a box opens after it, and what was asked for comes too.
  const s = scene(); s.ask({ op: 'switch', slot: 'sidearm' }); assert.equal(s.p.action.kind, 'switch'); assert.equal(s.ask({ op: 'search', id: s.box.id }), null); s.go(12); assert.equal(s.p.open, s.box.id, 'it never opened');
  s.ask({ op: 'switch', slot: 'primary' }); assert.equal(s.ask({ op: 'take', uid: s.loot[0].uid }), null); assert.equal(s.ask({ op: 'take', uid: s.loot[1].uid }), null); s.go(14); assert.equal(s.a.hand, 'primary'); both(s, 'changing guns');
}
{ // Loading loose rounds gives way at once. A bandage is finished first.
  const s = scene(); s.ask({ op: 'search', id: s.box.id }); s.p.action = null; const med = makeItem('med-bandage'); addToGrid(s.p.inv.bag, med); s.a.health.parts.stomach.bleed = 1;
  assert.equal(s.ask({ op: 'heal', uid: med.uid, part: 'stomach' }), null); assert.equal(s.p.action?.kind, 'heal'); assert.equal(s.ask({ op: 'take', uid: s.loot[0].uid }), null); assert.equal(s.p.action?.kind, 'heal'); s.go(8);
  assert(s.has(s.loot[0])); assert.equal(med.left, 1);
  // Closing the box, or saying stop, forgets it all.
  s.a.weapon.mag = 0; s.held = BTN.RELOAD; s.go(0.1); s.held = 0; s.ask({ op: 'take', uid: s.loot[1].uid }); s.ask({ op: 'close' }); s.go(4); assert(!s.has(s.loot[1]));
}
{ // The dispatch radio, with a box open, pressed twice: it is sent all the same, and the box can be gone through afterwards.
  const s = scene(), radio = { id: 'radio-x', x: s.a.x, y: s.a.y, z: s.a.z || 0, at: { x: s.a.x, y: s.a.y, z: s.a.z || 0 } }; s.r.relays = new Map([[radio.id, radio]]);
  s.p.courier = { legs: ['x0', radio.id, 'x2'].map((id) => ({ id, at: radio.at })), stage: 1 }; s.p.open = 'other'; s.r.containers.set('other', { ...s.box, id: 'other', grid: makeInvGrid(2, 2) });
  assert.equal(s.ask({ op: 'search', id: radio.id }), null, 'refused with a box open'); assert.equal(s.p.action?.kind, 'relay'); s.go(1); assert.equal(s.ask({ op: 'search', id: radio.id }), null, 'refused the second time'); assert.equal(s.p.action?.kind, 'relay');
  // A box they have looked in before opens at once. What they were at stops, or nothing in it could be taken.
  assert.equal(s.ask({ op: 'search', id: 'other' }), null); s.r.containers.get('other').seenBy.add(s.a.id); s.ask({ op: 'search', id: 'other' }); assert.equal(s.p.action, null);
  s.ask({ op: 'search', id: radio.id }); s.go(6.5); assert.equal(s.p.courier.stage, 2); s.ask({ op: 'search', id: s.box.id }); s.go(6); assert.equal(s.p.open, s.box.id, 'the box never opened'); assert.equal(s.ask({ op: 'takeAll' }), null); s.go(3); both(s, 'radio');
}
{ // Out of water and food, and bleeding: it hurts all the time, and every thing in the box can still be taken. A bullet stops it.
  for (const worn of ['dry', 'bleeding', 'shot']) {
    const s = scene(); s.ask({ op: 'search', id: s.box.id }); s.go(4); assert.equal(s.p.open, s.box.id);
    if (worn === 'dry') s.a.water = s.a.food = 0; if (worn === 'bleeding') s.a.health.parts.leftThigh.bleed = s.a.health.parts.rightThigh.bleed = 2;
    const before = s.p.stats.taken; s.go(0.2); if (worn !== 'shot') assert(s.p.stats.taken > before, worn + ' does hurt');
    s.notes.length = 0; assert.equal(s.ask({ op: 'takeAll' }), null); s.go(0.1); if (worn === 'shot') s.a.health.parts.leftThigh.hp -= 9; s.go(4);
    if (worn === 'shot') { assert(!s.has(s.loot[1]) || !s.has(s.loot[0])); assert(s.notes.includes('Loot queue interrupted')); }
    else { assert(s.has(s.loot[0]) && s.has(s.loot[1]), worn + ': ' + s.notes.join()); assert(!s.notes.some((t) => /interrupted/.test(t))); }
  }
}
{ // A gun that sticks while it is being reloaded, one put away half way, and a time that is not a number: none of them for ever.
  const s = scene(); s.ask({ op: 'search', id: s.box.id }); s.a.weapon.reloading = 3; s.a.weapon.jam = 9; s.go(0.2); assert.equal(s.a.weapon.reloading, 0); s.ask({ op: 'takeAll' }); s.go(4); both(s, 'jammed');
  const t = scene(), gun = t.a.weapon; gun.reloading = 3; t.p.inv.equip.primary = null; addToGrid(t.p.inv.bag, gun); t.ask({ op: 'drop', uid: 'nothing' }); moveItem({ inv: t.p.inv }, t.p.inv.equip.sidearm.uid, { c: 'bag' }); t.ask({ op: 'move', uid: gun.uid, to: { c: 'bag' } }); assert.equal(gun.reloading, 0);
}
{ // Somebody whose line dropped with a box open comes back to a page that shows none.
  const s = scene(); s.ask({ op: 'search', id: s.box.id }); leaveRaid(s.r, s.c, { linger: true }); for (let i = 0; i < 9; i++) tickRaid(s.r); const c = { id: 2, send() {} }; assert(rejoin(s.r, 'me', c)); assert.equal(s.p.open, null);
}
{ // Two half used bandages are one whole one, at home and out there.
  const s = scene(), [a, b, full] = [1, 1, 2].map((left) => makeItem('med-bandage', { left, fir: true })), g = s.p.inv.bag; for (const it of [a, b, full]) addToGrid(g, it); const on = (it) => { const q = locate({ inv: s.p.inv }, it.uid); return { c: 'bag', x: q.entry.x, y: q.entry.y }; };
  assert.equal(s.ask({ op: 'move', uid: b.uid, to: on(full) }), 'That one is full'); assert.equal(s.ask({ op: 'move', uid: b.uid, to: on(a) }), null); assert.equal(a.left, 2); assert(!locate({ inv: s.p.inv }, b.uid)); assert(a.fir);
  // More than fits stays where it was. What was not found out there takes the stamp away. Never by itself, and never another medicine, a gun or a whole roll into nothing.
  const [c, d] = [4, 3].map((left, i) => makeItem('med-dressings', { left, fir: !i })); addToGrid(g, c); addToGrid(g, d); assert.equal(s.ask({ op: 'move', uid: d.uid, to: on(c) }), null); assert.deepEqual([c.left, d.left, c.fir], [5, 2, false]);
  assert(!pourable(a, c) && !pourable(makeItem('med-tourniquet'), makeItem('med-tourniquet')) && !pourable(a, a)); const grid = makeInvGrid(4, 1), x = makeItem('med-bandage', { left: 1 }), y = makeItem('med-bandage', { left: 1 }); put(grid, x); put(grid, y); assert.equal(grid.items.length, 2);
  // Out of a box, onto one in the bag.
  const e = makeItem('med-dressings', { left: 2, fir: true }); addToGrid(s.box.grid, e); s.ask({ op: 'search', id: s.box.id }); assert.equal(s.ask({ op: 'move', uid: e.uid, to: on(d) }), null); s.go(2); assert.equal(d.left, 4); assert(!s.box.grid.items.some((q) => q.item === e));
}
{ // A way out that costs money takes it out of the pockets as well.
  const s = scene(), e = s.r.map.extracts.find((q) => q.require?.fee && !q.require.after), fee = e.require.fee; s.p.perks.money = 0; assert(extractBlocked(s.r, s.p, e)); const wallet = makeItem('wallet'); wallet.cash = Math.floor(fee / 2); addToGrid(s.p.inv.bag, wallet);
  assert.equal(cashOn(s.p.inv), wallet.cash); assert(extractBlocked(s.r, s.p, e), 'half of it was enough'); s.p.perks.money = fee - wallet.cash; assert.equal(extractBlocked(s.r, s.p, e), null, 'the account and the pockets together'); s.p.perks.money = 0; addToGrid(s.p.inv.pockets, makeItem('cash', { n: fee - wallet.cash })); assert.equal(extractBlocked(s.r, s.p, e), null);
}
{ // Built from what is in the stash first, and then from what the Viper has on them. Only what was found in a raid.
  const p = newProfile('T'), st = PROJECTS.find((q) => Object.values(nextOf(p, q)?.[1] || {}).some((n) => n > 1)), [money, needs] = nextOf(p, st), [first, n] = Object.entries(needs).find(([, k]) => k > 1); p.money = money; p.stash.items = []; p.inv.pockets.items = []; p.inv.bag = makeInvGrid(9, 9);
  for (const [id, k] of Object.entries(needs)) for (let i = 0; i < k; i++) addToGrid(id === first && i === 0 ? p.stash : p.inv.bag, makeItem(id, { fir: false }));
  assert(!buildable(p).has(st.id)); assert(upgrade(p, st.id)); assert(addParts(p, st.id, first)); for (const it of everyItem({ inv: p.inv, stash: p.stash })) it.fir = true;
  assert(buildable(p).has(st.id), 'the page does not count what the Viper carries'); assert.equal(upgrade(p, st.id), null); assert.equal(p.stations[st.id], 1); assert.equal(p.money, 0); for (const id of Object.keys(needs)) assert.equal([...everyItem({ inv: { ...p.inv, equip: {} }, stash: p.stash })].filter((it) => it.id === id).length, 0, id + ' left over ' + n);
  const q = newProfile('U'); q.stash.items = []; const [a, b] = [makeItem(first, { fir: true }), makeItem(first, { fir: true })]; q.inv.pockets.items = []; addToGrid(q.stash, a); addToGrid(q.inv.pockets, b); q.stations[st.id] = 0;
  assert.equal(addParts(q, st.id, first), null); assert.equal(q.parts[st.id][first], 2);
}
console.log('looting waits its turn, medicine is poured together, exits and the Bivouac use what is carried');
