// Behind cover, whether to see to a scratch or press a few rounds in depends on what is going on: how bad, how few, how near, who is with them.
import assert from 'node:assert/strict';
import { createRaid, tickRaid, joinRaid } from '../server/raid.js';
import { newProfile } from '../server/profiles.js';
import { sees } from '../server/ai/tactics.js';
import { BLEED } from '../shared/sim/health.js';
import { SIM } from '../shared/tuning.js';

/** Share of them who have started on it within three seconds of getting out of sight. */
function share({ far = 25, bleed = null, mag = null, ago = 6 }) {
  let did = 0, of = 0;
  for (let seed = 1; seed <= 70 && of < 40; seed++) {
    const raid = createRaid('checkpoint', seed * 613, { populate: true, startMinute: 720, startDay: 172 }), p = joinRaid(raid, { id: 1, rtt: 0, send() {}, close() {} }, 'you', { inv: newProfile('x').inv }); tickRaid(raid);
    const bot = raid.bots.find((b) => b.kind === 'contractor' && b.actor.alive && b.actor.weapon?.magazine && b.meds && b.loose > 5); if (!bot) continue;
    const b = bot.actor, a = p.actor; for (const o of raid.bots) if (o !== bot) o.actor.alive = false;
    // Somewhere on that side of them that they cannot see from here.
    let seen = null; for (let k = 0; k < 64 && !seen; k++) { const q = { x: b.x + Math.cos(k / 10) * far, y: b.y + Math.sin(k / 10) * far, z: b.z }; if (q.x > 2 && q.y > 2 && q.x < raid.map.w - 2 && q.y < raid.map.h - 2 && !sees(raid, b, q)) seen = q; }
    if (!seen) continue; of++;
    const t = raid.world.tick * SIM.DT; a.x = a.y = 2;
    if (bleed) b.health.parts.leftThigh.bleed = bleed;
    if (mag !== null) { b.weapon.mag = mag; for (const e of [b.inv.pockets, b.inv.bag, b.inv.equip.body?.pack]) for (const i of e?.items || []) if (i.item.mag !== undefined && i.item.id.includes('mag')) i.item.mag = 0; b.reserve = 0; }
    Object.assign(bot, { state: 'hide', since: t - 1, until: t + 30, path: null, target: null, job: null, nook: null, seen: { ...seen, at: t - ago, vx: 0, vy: 0 }, foe: { id: a.id, at: t - ago }, alarmAt: t - ago, hurtAt: t - 9, rattledAt: -999, handsAt: -999 });
    for (let k = 0; k < 90; k++) { tickRaid(raid); if (bot.job) { did++; break; } }
  }
  assert(of >= 15, `enough to go by (${of})`); return did / of;
}
const pc = (x) => `${Math.round(x * 100)}%`, light = share({ bleed: BLEED.LIGHT }), near = share({ bleed: BLEED.LIGHT, far: 8 }), heavy = share({ bleed: BLEED.HEAVY }), one = share({ mag: 1 }), none = share({ mag: 0 }), plenty = share({ mag: 14 }), well = share({});
console.log(`Behind cover: ${pc(light)} see to a light bleed, ${pc(near)} with somebody close, ${pc(heavy)} to a heavy one. ${pc(one)} load with one round left, ${pc(none)} with none, ${pc(plenty)} with plenty, and ${pc(well)} of those with nothing wrong find something to do.`);
assert(light > 0.08 && light < 0.75, 'a scratch: sometimes'); assert(near <= light, 'less with somebody close'); assert(heavy > 0.85, 'a heavy bleed does not wait');
assert(one > 0.5 && plenty < 0.45, 'one round is not enough to go back out with, most of a magazine is'); assert(none > 0.85); assert(well < 0.1);
process.exit(0);
