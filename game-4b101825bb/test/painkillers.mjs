// Painkillers without opening the bag: one key, the heal button held on a controller, a button of their own on a phone.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeItem, itemDef } from '../shared/items/registry.js';
import { addToGrid, makeInvGrid, painkillers } from '../shared/items/inventory.js';
import { createRaid, joinRaid, tickRaid, raidAsk } from '../server/raid.js';
import { troubles } from '../shared/sim/health.js';
import { SIM } from '../shared/tuning.js';

const raid = createRaid('checkpoint', 5, { populate: false }), conn = { id: 1, rtt: 0, send() {}, close() {} };
const inv = { equip: { backpack: makeItem('bag-day') }, pockets: makeInvGrid(4, 1), rig: null, bag: makeInvGrid(5, 5), secure: makeInvGrid(2, 2) };
const full = makeItem('med-pills'), begun = makeItem('med-pills'); begun.left = 1; for (const it of [full, begun]) addToGrid(inv.bag, it);
const p = joinRaid(raid, conn, 'x', { inv }), a = p.actor; tickRaid(raid);
const run = (s) => { for (let i = 0; i < s * SIM.HZ; i++) tickRaid(raid); };
Object.assign(a.health.parts.leftThigh, { hp: 0, blacked: true }); assert(troubles(a.health).length);

assert.equal(painkillers(p.inv), begun, 'the strip that is nearly empty goes first');
assert.equal(raidAsk(raid, conn, { op: 'heal', pain: true }), null); assert.equal(p.action.kind, 'heal');
assert.equal(raidAsk(raid, conn, { op: 'heal', pain: true }), null, 'pressing it twice takes one'); run(4);
assert(a.pain > 100 && a.health.parts.leftThigh.blacked, 'it helps, and mends nothing'); assert.equal(painkillers(p.inv), full, 'the empty strip is gone');
assert.match(raidAsk(raid, conn, { op: 'heal', pain: true }), /still working/); assert.equal(full.left, itemDef('med-pills').uses, 'none wasted');
a.pain = 9; assert.equal(raidAsk(raid, conn, { op: 'heal', pain: true }), null); run(4); assert(a.pain > 100); assert.equal(full.left, itemDef('med-pills').uses - 1);
a.pain = 0; p.inv.bag.items = []; assert.equal(raidAsk(raid, conn, { op: 'heal', pain: true }), 'You have no painkillers'); assert.equal(painkillers(null), null);
// The heal key is for wounds, and never takes them by itself.
addToGrid(p.inv.bag, makeItem('med-pills')); raidAsk(raid, conn, { op: 'heal' }); run(3); assert.equal(a.pain, 0);

const read = (f) => readFileSync(new URL('../client/' + f, import.meta.url), 'utf8');
assert.match(read('input.js'), /KeyJ: 'pills'/); assert.match(read('main.js'), /case 'pills': doing\('heal', \{ pain: true \}\)/); assert.match(read('ui/menu.js'), /\['J', 'take painkillers'\]/);
console.log('Passed painkillers: one key, the open strip first, none wasted.');
