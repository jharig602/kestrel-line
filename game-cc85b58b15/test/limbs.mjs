// Enemies put a destroyed limb back together, when it is quiet and standing still, and take something for the pain when it is not.
import assert from 'node:assert/strict';
import { createRaid, tickRaid } from '../server/raid.js';
import { hear } from '../server/ai/brain.js';
import { takeStock } from '../server/ai/supplies.js';
import { carriedGrids, stow } from '../shared/items/inventory.js';
import { itemDef, makeItem } from '../shared/items/registry.js';
import { PART } from '../shared/items/body.js';
import { SIM } from '../shared/tuning.js';

const LEG = PART.LEFT_THIGH;
const now = (r) => r.world.tick * SIM.DT;
/** One contractor alone on the map with a leg gone, and what is in their pockets. */
function hurt(seed, meds) {
  const r = createRaid('checkpoint', seed, { populate: true, level: 12, boss: false }), bot = r.bots.find((b) => b.kind === 'contractor');
  for (const b of r.bots) if (b !== bot) { b.actor.x = b.actor.y = -999; b.actor.alive = false; b.gone = true; r.world.actors.delete(b.actor.id); }
  r.bots = [bot]; bot.section = null; bot.squad = null;
  for (const g of carriedGrids(bot.actor.inv)) g.items = g.items.filter((q) => itemDef(q.item.id).type !== 'med');
  for (const id of meds) stow({ inv: bot.actor.inv }, makeItem(id), ['pockets', 'bag', 'backpack']);
  Object.assign(bot.actor.health.parts[LEG], { blacked: true, hp: 0 }); takeStock(bot);
  return { r, bot, a: bot.actor, leg: bot.actor.health.parts[LEG] };
}
const run = (h, s, each) => { for (let k = 0; k < s / SIM.DT; k++) { tickRaid(h.r); if (each?.(k) === true) return true; } return false; };

{ // Quiet: they stop, do not move a foot, and the leg works again.
  const h = hurt(5, ['med-mend']); let still = 0, moved = 0, x, y;
  run(h, 90, () => { if (h.bot.job?.still) { if (still++ > 3) moved = Math.max(moved, Math.hypot(h.a.x - x, h.a.y - y)); else ({ x, y } = h.a); assert(h.a.pinned); } return !h.leg.blacked; });
  assert(!h.leg.blacked, 'the leg is mended'); assert(still * SIM.DT > 8, 'and it takes a while: ' + still * SIM.DT); assert(moved < 0.05, 'without moving: ' + moved); assert(!h.a.pinned || h.bot.job);
}
{ // Just out of a fight it is too soon for that, and there are painkillers.
  const h = hurt(5, ['med-mend', 'med-pills']); h.bot.alarmAt = h.bot.hurtAt = now(h.r);
  run(h, 20, () => { assert(!h.bot.job?.still, 'not within seconds of a fight'); return h.a.pain > 0; });
  assert(h.a.pain > 0, 'something for the pain'); assert(h.leg.blacked);
}
{ // Somebody close by while their hands are full: they put it down at once.
  const h = hurt(5, ['med-mend']); assert(run(h, 60, () => !!h.bot.job?.still && h.bot.job.left < 8), 'started');
  hear(h.r, h.bot, { kind: 'step', x: h.a.x + 5, y: h.a.y, z: h.a.z, loudness: 1 }, null);
  assert(!h.bot.job && !h.a.pinned && h.leg.blacked, 'dropped it');
}
{ // Neither on them: nothing happens, and they look for one.
  const h = hurt(5, []); run(h, 30, () => h.bot.job?.kind === 'heal'); assert(h.leg.blacked && !(h.a.pain > 0));
}
console.log('limbs ok');
