// Somebody who has not seen you is shot at from a dozen metres or more. They get to cover, look for you and shoot back, on the easiest map too.
import assert from 'node:assert/strict';
import { createRaid, tickRaid, joinRaid, acceptCommands } from '../server/raid.js';
import { navFor, randomPoint } from '../server/ai/nav.js';
import { sees } from '../server/ai/tactics.js';
import { newProfile } from '../server/profiles.js';
import { BTN } from '../shared/sim/commands.js';
import { SIM } from '../shared/tuning.js';

const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y), whole = (q) => { for (const w of Object.values(q.health.parts)) Object.assign(w, { max: 9999, hp: 9999, bleed: 0, fractured: false }); };
const got = { scav: [], contractor: [] };
for (let seed = 1; seed <= 140 && (got.scav.length < 14 || got.contractor.length < 50); seed++) {
  const kind = seed % 3 ? 'contractor' : 'scav', raid = createRaid('checkpoint', seed * 977, { populate: true, startMinute: 720, startDay: 172, level: 5 }); tickRaid(raid);
  const conn = { id: 1, rtt: 40, send() {}, close() {} }, p = joinRaid(raid, conn, 'you', { inv: newProfile('x').inv }), a = p.actor, list = raid.bots.filter((b) => b.kind === kind && b.actor.alive);
  if (!list.length) continue;
  const bot = list[seed % list.length], b = bot.actor, nav = navFor(raid.map);
  for (const o of raid.bots) if (o !== bot) o.actor.alive = false;
  a.x = a.y = 2; for (let k = 0; k < 60; k++) tickRaid(raid);
  let at = null;
  for (let k = 0; k < 300 && !at; k++) { const q = randomPoint(nav, raid.rng, { near: b, range: 19 }); if (q && q.z === b.z && gap(q, b) > 12 && sees(raid, q, b) && Math.cos(b.aim - Math.atan2(q.y - b.y, q.x - b.x)) < 0.2) at = q; }
  if (!at) continue;
  bot.notice.clear(); bot.target = null; const r = { found: 99, back: 99, ran: 0, hidden: false }; let first = null, from = { x: b.x, y: b.y }, seq = 0;
  for (let k = 0; k < 220; k++) {
    whole(a); whole(b); Object.assign(a, { x: at.x, y: at.y, z: at.z }); a.weapon.mag = 20; a.weapon.jam = 0;
    const aim = Math.atan2(b.y - a.y, b.x - a.x) + 0.9 / gap(a, b) * (k % 40 < 20 ? 1 : -1); // close by, and past them
    acceptCommands(raid, conn, [{ seq: ++seq, mx: 0, my: 0, aim, buttons: BTN.ADS | (k > 8 && k % 45 < 24 && k % 6 < 3 ? BTN.FIRE : 0) }]); tickRaid(raid);
    if (a.weapon.justFired) first ??= k; if (first === null) continue;
    const t = (k - first) * SIM.DT; if (bot.target === a.id) r.found = Math.min(r.found, t); if (b.weapon?.justFired) r.back = Math.min(r.back, t); if (b.sprinting) r.ran += SIM.DT; if (!sees(raid, a, b) || gap(b, from) > 3) r.hidden = true;
  }
  if (first !== null) got[kind].push(r);
}
const mid = (l, k) => l.map((r) => r[k]).sort((x, y) => x - y)[l.length >> 1], mean = (l, k) => l.reduce((n, r) => n + r[k], 0) / l.length, { scav, contractor } = got;
console.log(`Ambushed: ${contractor.length} contractors found the shooter in ${mid(contractor, 'found').toFixed(1)}s and ${contractor.filter((r) => r.back < 7).length} shot back within seven, running for ${mean(contractor, 'ran').toFixed(1)}s; ${scav.length} locals ran for ${mean(scav, 'ran').toFixed(1)}s.`);
assert(contractor.length >= 15 && scav.length >= 8, 'enough of both');
assert(mid(contractor, 'found') < 3, 'a contractor finds who is shooting at them'); const backs = contractor.filter((r) => r.back < 7).length / contractor.length; assert(backs > 0.42, `and shoots back (${Math.round(backs * 100)}%; 58% of 270, and the rest were still behind something after seven seconds)`);
assert(mean(contractor, 'ran') > 0.35, 'nobody strolls away from gunfire'); // most of them are shooting back within a second or so
// A local does not turn their back on it either: most of them shoot back, before they think of running.
assert(mid(scav, 'back') < 4, `a local shoots back (${mid(scav, 'back').toFixed(1)}s)`);
assert([...scav, ...contractor].filter((r) => r.hidden).length > 0.75 * (scav.length + contractor.length), 'and hardly anybody stands there');
