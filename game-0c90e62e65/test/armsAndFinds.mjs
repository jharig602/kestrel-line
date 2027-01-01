// Gun safes, pistol cases and big finds (asked for by the user). Same places every raid for the safes, own dice for all of it, and nothing in a wall.
import assert from 'node:assert/strict';
import { FINDS } from '../shared/tuning.js';
import { BIG_FINDS } from '../shared/items/bigFinds.js';
import { itemDef, makeItem } from '../shared/items/registry.js';
import { loadMap, mapIds } from '../shared/world/maps/index.js';
import { indoors } from '../shared/world/floors.js';
import { navFor, randomPoint } from '../shared/world/nav.js';
import { makeRng } from '../shared/core/rng.js';
import { fillContainer } from '../server/loot.js';
import { fleaTradable } from '../server/economy.js';
import { bigFinds } from '../server/bigFinds.js';
import { bestOffer } from '../shared/data/traders.js';
import { newProfile } from '../server/profiles.js';
const p = newProfile('Any'); let guns = 0, safes = 0, pistols = 0, cases = 0; const seen = new Set();
for (const id of mapIds()) {
  const map = loadMap(id), tier = map.danger - 1, arms = map.containers.filter((c) => c.arms);
  assert.equal(arms.filter((c) => c.arms === 'safe').length, FINDS.ON[id]?.GUN_SAFES ?? FINDS.GUN_SAFES[tier], id); assert.equal(arms.filter((c) => c.arms === 'pistol').length, FINDS.ON[id]?.PISTOL_CASES ?? FINDS.PISTOL_CASES[tier], id);
  for (const c of arms) for (let seed = 1; seed <= 40; seed++) {
    const a = makeRng(seed), b = makeRng(seed), g = fillContainer(c, a, map.danger, null, { mapId: id, seed, map }); fillContainer({ ...c, arms: null }, b, map.danger, null, { mapId: id, seed, map }); assert.equal(a.next(), b.next(), 'no other box may roll differently for it');
    const has = g.items.filter((e) => itemDef(e.item.id).type === 'weapon'); assert(g.items.every((e) => e.item.fir));
    if (c.arms === 'safe') { safes++; guns += Number(has.some((e) => !itemDef(e.item.id).sidearm)); } else { cases++; pistols += Number(has.length > 0); assert(has.every((e) => itemDef(e.item.id).sidearm)); }
  }
  let n = 0; const spot = (zone, rng) => randomPoint(navFor(map), rng, { zone });
  for (let seed = 1; seed <= 150; seed++) {
    const out = bigFinds(map, seed * 7919, spot); assert.deepEqual(out.map((f) => [f.item.id, f.x, f.y]), bigFinds(map, seed * 7919, spot).map((f) => [f.item.id, f.x, f.y]));
    for (const f of out) { n++; seen.add(f.item.id); assert(BIG_FINDS.find((b) => b[0] === f.item.id)[7].split(' ').includes(id)); assert(indoors(map.floors[f.z], f.x, f.y, map.w)); }
  }
  assert(Math.abs(n / 150 - (FINDS.ON[id]?.HEAVY ?? FINDS.HEAVY[tier]) - FINDS.STORY[tier]) < 0.35, `${id} ${n / 150}`);
}
assert(Math.abs(guns / safes - FINDS.GUN) < 0.12, `long guns in safes ${guns / safes}`); assert(Math.abs(pistols / cases - FINDS.PISTOL) < 0.08, `pistols ${pistols / cases}`); assert.equal(seen.size, BIG_FINDS.length);
// A beginner can sell every one of them, nobody buys them by the dozen, and lifting one is a decision.
for (const [id, , w, h, , kg] of BIG_FINDS) { assert(bestOffer(p, makeItem(id, { fir: true })), id); assert(!fleaTradable(itemDef(id))); assert(kg >= 6 && w * h >= 4, id); }
console.log(BIG_FINDS.length, 'big finds, guns in', Math.round(100 * guns / safes) + '% of gun safes and', Math.round(100 * pistols / cases) + '% of pistol cases.'); process.exit(0);
