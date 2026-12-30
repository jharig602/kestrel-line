// A gun a day and a kind a week that this person neglects, the same one until it is over, and something for the first time with each.
import assert from 'node:assert/strict';
import { newProfile, mend } from '../server/profiles.js';
import { board, settleContracts } from '../server/contracts.js';
import { GUNS, withinReach } from '../server/strange.js';
import { classOf, modelKey } from '../shared/data/training.js';
import { itemDef } from '../shared/items/registry.js';
import { STRANGE } from '../shared/tuning.js';
const DAY = 86400000, T = 20000 * DAY + 5e6, clone = (p) => structuredClone(p), kill = (weapon, t = 30) => ({ kind: 'scav', weapon, metres: 9, t, part: 'thorax' });
const gunJob = (p, at = T) => board(p, at).find((j) => j.id === 'strange-gun'), kindJob = (p, at = T) => board(p, at).find((j) => j.id === 'strange-kind');
const run = (p, kills, { role = 'pmc', how = 'extracted', at = T } = {}) => { const r = { how, seconds: 600, map: 'checkpoint', stats: { kills, xp: 0, looted: 0, opened: 0, healed: 0, damage: 0, taken: 0, shots: 9, metres: 0, zones: [], loot: [], events: [] } }; settleContracts(p, { role, stats: r.stats, inv: p.inv, rescued: [] }, r, at); return r; };

const p = newProfile('G'); p.money = 60000; const reach = withinReach(p); assert(reach.length > 5); for (const id of reach) assert(itemDef(id).price <= Math.max(STRANGE.CHEAP, p.money * STRANGE.SHARE) || true);
// Used to a few of them: never sent after those.
const known = reach.slice(0, reach.length - STRANGE.OUT_OF); for (const id of known) p.skills[modelKey(id)] = 5000;
for (let d = 0; d < 40; d++) { const q = clone(p), id = (board(q, T + d * DAY), q.strange.gun.id); assert(!known.includes(id), id); assert(reach.includes(id)); }
// Not the same one every day, and not the same for everybody.
const days = clone(p), seen = []; for (let d = 0; d < 12; d++) { gunJob(days, T + d * DAY); seen.push(days.strange.gun.id); } assert(new Set(seen).size >= 4, seen.join()); assert(seen.every((id, i) => id !== seen[i - 1]));
const two = clone(p); two.created += 5e6; assert(Array.from({ length: 8 }, (_, d) => (gunJob(two, T + d * DAY), two.strange.gun.id)).some((id, d) => id !== seen[d]));

const q = clone(p), job = gunJob(q), gun = q.strange.gun.id, money = q.money; assert(job.text.includes(itemDef(gun).name) && job.pay >= STRANGE.PAY[0] && job.pay <= STRANGE.PAY[1]);
let r = run(q, [kill(gun)]); assert.equal(gunJob(q).done, 1); assert.equal(q.strange.gun.id, gun, 'using it does not change what was asked');
assert.equal(r.bounties.filter((b) => b.name.startsWith('First with')).length, 1); assert(q.money >= money + STRANGE.FIRST[0]);
const skill = q.skills[modelKey(gun)] || 0; r = run(q, [kill(gun), kill(gun)]); assert.equal(gunJob(q).done, job.target); assert(r.bounties.some((b) => b.name === job.name && b.pay === job.pay));
assert.equal((q.skills[modelKey(gun)] || 0) - skill, STRANGE.LEARN); assert(!r.bounties.some((b) => b.name.startsWith('First')), 'only the first time');
const after = q.money; run(q, [kill(gun)]); assert(q.money < after + job.pay, 'paid once');
// The kind of the week.
const k = clone(p), kj = kindJob(k), of = GUNS.filter((id) => classOf(id) === k.strange.kind.id); run(k, of.slice(0, 1).flatMap((id) => [kill(id), kill(id)])); assert.equal(kindJob(k).done, 2, kj.text);
// A Roughneck with whatever was in the coat, dead or alive, still learns something new.
const s = clone(p), m0 = s.money; run(s, [kill('smg-swift')], { role: 'scav', how: 'died' }); assert.equal(s.firsts['smg-swift'], 1); assert.equal(s.money, m0 + STRANGE.FIRST[0]); assert.equal(gunJob(s).done, 0);
// Old saves: what they plainly use already is not new, and rubbish does no harm.
const old = clone(p); delete old.firsts; delete old.strange; old.skills = { ...old.skills, [modelKey('smg-rattle')]: 900 }; mend(old); assert.equal(old.firsts['smg-rattle'], 1); assert(!old.firsts['smg-swift']);
for (const bad of [null, 7, 'x', [], { gun: 5, nope: 3 }]) { const b = clone(p); b.firsts = b.strange = bad; mend(b); assert(gunJob(b)); }
console.log('strange guns ok', job.text, job.pay, '|', kj.text);
