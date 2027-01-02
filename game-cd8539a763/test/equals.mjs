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
  assert(now.chance >= before.chance, `${map.id} has its boss as often as ${order[i - 1].id}`);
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
      for (const slot of ['primary', 'body', 'helmet']) worth += ITEMS[actor.inv.equip[slot]?.id]?.rarity || 0; n++;
    }
  }
  gear[id] = worth / n;
}
// Round your own level, or the map's if that is more. Teams are mixed: mostly close to each other, now and then a beginner or a veteran.
const about = (id, level) => {
  const all = [], spread = [];
  for (let seed = 1; seed <= 72; seed++) {
    const teams = new Map(); for (const b of createRaid(id, seed * 13, { populate: true, level }).bots) if (b.kind === 'contractor') { all.push(b.actor.level); teams.set(b.squad, [...teams.get(b.squad) || [], b.actor.level]); }
    for (const t of teams.values()) if (t.length > 1) spread.push(Math.max(...t) - Math.min(...t));
  }
  assert(all.every((l) => Number.isInteger(l) && l >= 1));
  return { mean: all.reduce((n, l) => n + l, 0) / all.length, near: all.filter((l) => Math.abs(l - level) <= 4).length / all.length, below: all.filter((l) => l < level - 2).length / all.length, above: all.filter((l) => l > level + 2).length / all.length, spread: spread.reduce((n, s) => n + s, 0) / spread.length };
};
for (const level of [8, 16]) { const q = about('checkpoint', level); assert(Math.abs(q.mean - level) < 1.2 && q.near > 0.7 && q.below > 0.08 && q.above > 0.08 && q.spread > 1.5, `level ${level}: ${JSON.stringify(q)}`); }
const rookie = about('checkpoint', 1), deep = about('tunnels', 1);
assert(rookie.mean < 5 && deep.mean > 12, `a beginner meets beginners at the Checkpoint (${rookie.mean.toFixed(1)}) and nobody's idea of one in the Tunnels (${deep.mean.toFixed(1)})`);
const counts = order.map((map) => threat(map).contractors); assert(counts.every(([a, b], i) => b > a && a >= (order[i].id === 'tram' ? 2 : 6) && b <= 14), `a range on every map: ${counts}`);

assert(seen.scav > 10 && seen.contractor > 60);
assert(gear.tunnels > gear.checkpoint, `better levels, better gear (${gear.checkpoint.toFixed(2)} and ${gear.tunnels.toFixed(2)})`);
console.log(`equals: ${seen.contractor} contractors and ${seen.scav} locals by one rule; contractor gear ${gear.checkpoint.toFixed(2)} on the first map, ${gear.tunnels.toFixed(2)} in the Tunnels`);
