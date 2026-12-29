// Same hands for everybody. What a map forgives you is the same whoever is shooting, and later maps have more in them. A level is worth the same skills to all; only a contractor's buys better gear.
import assert from 'node:assert/strict';
import { createRaid, tickRaid } from '../server/raid.js';
import { SKILL } from '../server/ai/brain.js';
import { mercyOn, threat } from '../shared/data/threat.js';
import { mapIds, mapDef } from '../shared/world/maps/index.js';
import { trainingOf, SKILLS } from '../shared/data/training.js';
import { ITEMS } from '../shared/items/registry.js';
import { BOT } from '../shared/tuning.js';

for (const k of ['react', 'aim', 'settle']) assert(SKILL.scav[k] === SKILL.contractor[k] && SKILL.guard[k] === SKILL.contractor[k], `${k} is the same for all`);
const order = mapIds().map(mapDef).sort((a, b) => a.level - b.level);
order.forEach((map, i) => {
  assert(mercyOn(map) > 1, `${map.id} still goes a little easier on people than on bots`);
  if (!i) return;
  const now = threat(map), before = threat(order[i - 1]);
  assert(now.contractors >= before.contractors && now.chance >= before.chance, `${map.id} has as many contractors as ${order[i - 1].id}, and its boss as often`);
});

const gear = {}, seen = { scav: 0, contractor: 0 };
for (const id of ['checkpoint', 'tunnels']) {
  let worth = 0, n = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const raid = createRaid(id, seed * 7, { populate: true }); tickRaid(raid);
    for (const { kind, actor, skill } of raid.bots) {
      if (kind === 'boss') continue;
      const k = 1 - BOT.STEADIER * actor.skill, own = Object.fromEntries(Object.entries(SKILLS).map(([s, d]) => [s, d.per * actor.skill ** 2]));
      assert(actor.skill >= 0 && actor.skill <= 10); assert.deepEqual(actor.training, trainingOf(own), 'the skills you would have at that level');
      assert(Math.abs(skill.aim - SKILL.contractor.aim * k) < 1e-12, 'one rule from level to hands');
      if (kind in seen) seen[kind]++;
      if (kind !== 'contractor') { assert.equal(actor.level ?? 1, 1, 'locals wear no tag'); continue; }
      assert(actor.level >= mapDef(id).level && actor.level < mapDef(id).level + 10);
      for (const slot of ['primary', 'body', 'helmet']) worth += ITEMS[actor.inv.equip[slot]?.id]?.rarity || 0; n++;
    }
  }
  gear[id] = worth / n;
}
assert(seen.scav > 10 && seen.contractor > 60);
assert(gear.tunnels > gear.checkpoint, `better levels, better gear (${gear.checkpoint.toFixed(2)} and ${gear.tunnels.toFixed(2)})`);
console.log(`equals: ${seen.contractor} contractors and ${seen.scav} locals by one rule; contractor gear ${gear.checkpoint.toFixed(2)} on the first map, ${gear.tunnels.toFixed(2)} in the Tunnels`);
