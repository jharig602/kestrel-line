// Goggles, boots, mittens and the like found as loot can be worn, do something, and stay good for whatever wanted them.
import { headsetLines } from '../shared/items/headsets.js';
import assert from 'node:assert/strict';
import { newProfile } from '../server/profiles.js';
import { foundWear } from '../shared/items/foundWear.js';
import { itemDef, makeItem } from '../shared/items/registry.js';
import { isWear, wearEffect, visibleWear } from '../shared/items/lineSupply.js';
import { moveItem, fitsSlot, stow } from '../shared/items/inventory.js';
import { footstepLoudness } from '../shared/sim/sound.js';
import { exposure } from '../server/incidents.js';
import { insuranceQuote } from '../server/economy.js';
import { shape } from '../client/render/people.js';
import { ITEMS } from '../shared/items/registry.js';

for (const [id, [slot, kind, effect]] of Object.entries(foundWear)) {
  const p = newProfile('W'), inv = p.inv; for (const s of ['ears', 'face', 'eyes', 'hands', 'feet', 'helmet']) inv.equip[s] = null;
  const it = makeItem(id, { fir: true }), d = itemDef(id); assert.equal(d.type, 'loot', 'still loot'); assert(isWear(d) && (slot === 'ears' ? headsetLines(id).length >= 2 : d.desc.includes(effect + '%')));
  assert(stow({ inv }, it)); assert(!inv.equip[slot], 'found, not put on'); const before = insuranceQuote(p);
  assert.equal(moveItem({ inv, stash: p.stash }, it.uid, { c: 'equip', slot }), null); assert.equal(inv.equip[slot].uid, it.uid);
  assert.equal(wearEffect(inv.equip, slot, kind), effect / 100); assert(insuranceQuote(p) >= before); assert(visibleWear(inv.equip).includes(id));
  for (const s of ['ears', 'face', 'eyes', 'hands', 'feet']) assert.equal(fitsSlot(s, it), s === slot);
  assert(shape([1, 'contractor', null, null, null, null, null, 0, [], 7, null, null, visibleWear(inv.equip)], false));
}
const steps = (id) => footstepLoudness({ stance: 0, sprinting: false, vx: 2, vy: 0, inv: { equip: { feet: id && { id } } } }, { mx: 1, my: 0, buttons: 0, speed: 1 });
assert(steps('st-boots') < steps(null) || steps(null) === 0);
assert.equal(Object.values(ITEMS).filter(isWear).length, 25 + Object.keys(foundWear).length);
console.log(Object.keys(foundWear).length, 'found things can be worn');
