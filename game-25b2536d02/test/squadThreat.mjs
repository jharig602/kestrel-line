// More of you: better equipped contractors who are less forgiving, and the boss at home more often. Not a crowd.
import assert from 'node:assert/strict';
import { createRaid } from '../server/raid.js';
import { everyItem } from '../shared/items/inventory.js';
import { valueOf } from '../shared/items/registry.js';
import { SQUAD } from '../shared/tuning.js';

const look = (map, crew, n = 72) => {
  let men = 0, locals = 0, worth = 0, boss = 0;
  for (let seed = 1; seed <= n; seed++) {
    const raid = createRaid(map, seed * 311, { populate: true, more: (crew - 1) * SQUAD.MORE, crew }), hired = raid.bots.filter((b) => b.kind === 'contractor');
    men += hired.length; locals += raid.bots.filter((b) => b.kind === 'scav').length; boss += raid.bots.some((b) => b.kind === 'boss');
    for (const b of hired) for (const it of [b.actor.inv.equip.primary, b.actor.inv.equip.body, b.actor.inv.equip.helmet]) if (it) worth += valueOf(it);
  }
  return { men: men / n, locals: locals / n, worth: worth / men, boss: boss / n };
};
for (const map of ['checkpoint', 'resort']) {
  const one = look(map, 1), two = look(map, 2), four = look(map, 4);
  assert(Math.abs(two.men - one.men - SQUAD.MORE) < 1e-9); assert(Math.abs(four.men - one.men - 3 * SQUAD.MORE) < 1e-9); assert(Math.abs(four.locals - one.locals) < 1.5, 'no more locals for a squad');
  assert(four.worth > one.worth * 1.05, `better kit (${Math.round(one.worth)} to ${Math.round(four.worth)})`); assert(four.boss > one.boss && four.boss <= 1, `the boss is in more often (${one.boss.toFixed(2)} to ${four.boss.toFixed(2)})`);
  console.log(`${map}: ${one.men}, ${two.men} and ${four.men} contractors for 1, 2 and 4 of you, kit worth ${Math.round(one.worth)}, ${Math.round(two.worth)} and ${Math.round(four.worth)}, boss in ${Math.round(one.boss * 100)}, ${Math.round(two.boss * 100)} and ${Math.round(four.boss * 100)}%.`);
}
assert.equal(createRaid('checkpoint', 5, { populate: true }).crew, 1, 'alone unless it says otherwise'); assert.equal(createRaid('checkpoint', 5, { crew: 99 }).crew, SQUAD.MOST);
