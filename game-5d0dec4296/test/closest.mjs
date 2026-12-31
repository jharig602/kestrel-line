/** The page after a raid says what is nearly done, and nothing that is not so. */
import assert from 'node:assert/strict';
import { newProfile } from '../server/profiles.js';
import { board } from '../server/contracts.js';
import { closest } from '../shared/data/closest.js';
import { accept } from '../server/quests.js';
import { quest, QUESTS } from '../shared/data/quests.js';
import { PROJECTS, nextOf } from '../shared/data/projects.js';
import { makeItem } from '../shared/items/registry.js';
import { addToGrid } from '../shared/items/inventory.js';
import { levelXp } from '../shared/data/traders.js';

const NOW = Date.UTC(2026, 11, 31, 12), fresh = () => newProfile('closest');
{
  const p = fresh(), c = closest(p, 'contractor', board(p, NOW), 'checkpoint');
  assert.equal(c.rows.length, 3); assert.equal(c.map, 'checkpoint', 'the only one open');
  for (const r of c.rows) { assert(r.have < r.need, r.kind); assert.equal(r.score, undefined); }
  assert(JSON.stringify(c).length < 1500);
}
{
  // One short of a level is on top, whoever it is for.
  const p = fresh(); p.xp = levelXp(9) - 10; const top = closest(p, 'contractor', board(p, NOW)).rows[0]; assert.deepEqual([top.kind, top.level], ['level', 9]);
}
{
  // The last part of an upgrade: named until it is in the stash, and not a word once it is.
  const p = fresh(); p.money = 1e7; const s = PROJECTS.find((q) => Object.keys(nextOf(p, q)[1]).length >= 2), parts = Object.entries(nextOf(p, s)[1]);
  const put = ([id, n]) => { for (let k = 0; k < n; k++) { const it = makeItem(id); it.fir = true; assert(addToGrid(p.stash, it)); } };
  parts.slice(1).forEach(put); let r = closest(p, 'contractor', []).rows.find((q) => q.id === s.id); assert(r, s.name); assert.equal(r.items[0][0], parts[0][0]);
  put(parts[0]); r = closest(p, 'contractor', []).rows.find((q) => q.id === s.id); assert(!r, 'that needs no raid');
}
{
  // A job with one thing left, on a map they may enter, sends them there.
  const p = fresh(); p.xp = levelXp(30); const q = QUESTS.find((j) => j.goals.length === 1 && j.goals[0].map === 'checkpoint' && !j.after.length);
  p.quests[q.id] = { s: 'active', g: [0] }; const c = closest(p, 'contractor', [], 'freight'); assert.equal(c.map, 'checkpoint'); assert(c.rows.some((r) => r.id === q.id && r.here));
  p.quests[q.id].g[0] = q.goals[0].n || 1; assert(!closest(p, 'contractor', []).rows.some((r) => r.id === q.id), 'done, and only to be handed in');
}
{ const p = fresh(), up = board(p, NOW), before = JSON.stringify(p); closest(p, 'scav', up); assert(JSON.stringify(p) === before, 'it only reads'); }
console.log('Passed closest: three things, nearest first, and the map for them.');
