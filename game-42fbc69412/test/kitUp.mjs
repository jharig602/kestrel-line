// Kit up takes from the boxes in the stash as well, everything you can wear, and whatever the gun can fire (the user: "kit up doesnt grab from boxes").
import assert from 'node:assert/strict';
import { kitUp } from '../client/ui/kitUp.js';
import { dumpRules } from '../shared/items/dump.js';
import { makeInventory, makeInvGrid, addToGrid, everyItem, EQUIP_SLOTS } from '../shared/items/inventory.js';
import { makeItem, itemDef, itemsWhere } from '../shared/items/registry.js';
import { hello, ask as server } from '../server/session.js';
import { useStore } from '../server/profiles.js';
useStore({ read: () => null, write() {} });
const worn = EQUIP_SLOTS.slice(6).map((slot) => itemsWhere((d) => d.slot === slot && d.kind !== 'night')[0]).map((d) => d.id || d);
assert(worn.length >= 5);

async function dress(boxed, rules, extra = () => {}) {
  const said = [], conn = { send: (m) => said.push(m), close() {} }; hello(conn, { name: 'Test' });
  const p = conn.profile; assert(p, 'a profile'); p.inv = makeInventory(); p.stash = makeInvGrid(10, 60);
  const put = (box, id, o) => {
    let g = p.stash;
    if (boxed) { let b = p.stash.items.find((e) => e.item.id === box)?.item; if (!b) { b = makeItem(box); b.pack = makeInvGrid(...itemDef(box).grid); assert(addToGrid(p.stash, b)); } g = b.pack; }
    const it = makeItem(id, o); assert(addToGrid(g, it), id); return it;
  };
  for (const id of ['bag-line', 'rig-quartermaster', 'helm-signals', ...worn]) put('safe-armour-3', id);
  put('safe-arms-2', 'carbine-line', { ammoId: '545-ap' }); put('safe-arms-2', 'pistol-mk3');
  put('safe-arms-2', 'mag-carbine-line', { mag: 0 }); put('safe-arms-2', 'mag-carbine-line', { mag: 20, ammoId: '545-ap' });
  put('case-rounds', '545-standard', { n: 60 }); put('case-rounds', '9mm-ball', { n: 40 });
  for (const id of ['med-bandage', 'med-splint', 'med-tourniquet']) put('case-med', id);
  extra(put);
  const count = () => [...everyItem({ inv: p.inv, stash: p.stash })].length, before = count();
  await kitUp(() => p, async (op, m) => { said.length = 0; server(conn, { ...m, op }); const r = said.find((q) => 'err' in q) || {}; return { err: r.err || null }; }, dumpRules(rules), false);
  assert.equal(count(), before, 'nothing lost or doubled'); return p;
}
for (const boxed of [false, true]) {
  const p = await dress(boxed), on = [...everyItem({ inv: p.inv })], e = p.inv.equip, where = boxed ? ' from a box' : '';
  assert.equal(e.primary?.id, 'carbine-line', 'a gun' + where); assert.equal(e.sidearm?.id, 'pistol-mk3'); assert.equal(e.body?.id, 'rig-quartermaster'); assert.equal(e.backpack?.id, 'bag-line');
  for (const slot of EQUIP_SLOTS.slice(6)) assert(e[slot], slot + where);
  assert.equal(on.filter((i) => i.id === 'mag-carbine-line').length, 2, 'the loaded magazine and the empty one' + where);
  assert(on.some((i) => i.id === '545-standard') && on.some((i) => i.id === '9mm-ball'), 'rounds it can fire, whatever it was loaded with' + where);
  for (const id of ['med-bandage', 'med-splint', 'med-tourniquet']) assert(on.some((i) => i.id === id), id + where);
}
{ // One spare: the loaded one, not the empty one next to it. All: not every empty one there is.
  const mags = (p) => [...everyItem({ inv: p.inv })].filter((i) => i.id === 'mag-carbine-line').map((i) => i.mag || 0);
  assert.deepEqual(mags(await dress(true, { mags: 1 })), [20]); assert.deepEqual(mags(await dress(true, { mags: 99 })), [20]); assert.deepEqual(mags(await dress(true, { mags: 0 })), []);
}
console.log('Passed kit up: the same kit from boxes as from a loose stash.');
process.exit(0);
