// Papers found in a raid: what they say is true, it is about nobody who plays, it is told once, and squads share it.
import assert from 'node:assert/strict';
import { createRaid, joinRaid } from '../server/raid.js';
import { stepPapers, paperRows, writeOn, isPaper } from '../server/papers.js';
import { HANDS, STORY } from '../shared/data/paperTrail.js';
import { mapIds, loadMap } from '../shared/world/maps/index.js';
import { ITEMS, makeItem } from '../shared/items/registry.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { inZone, zoneAt } from '../shared/world/floors.js';
import { makeInvGrid, carriedGrids } from '../shared/items/inventory.js';
import { PAPERS, SIM } from '../shared/tuning.js';

const docs = Object.keys(ITEMS).filter(isPaper); assert(docs.length >= 7, docs.join());
for (const id of mapIds()) { assert(STORY[id]?.length >= 4, id + ' has no story'); for (const s of STORY[id]) assert(s.length < 170 && !/undefined/.test(s)); }
const said = [], kinds = {};
const calibres = new Set(Object.values(WEAPONS).map((w) => w.calibre));
for (const [k, map] of mapIds().entries()) for (const seed of [31, 32, 33]) {
  const raid = createRaid(map, seed + k * 17, { populate: true }), sent = [];
  const p = joinRaid(raid, { id: 1, send: (m) => sent.push(m) }, 'Tester', { role: 'pmc' });
  p.inv.bag ||= makeInvGrid(8, 8);
  // What they brought says nothing.
  const old = makeItem('doc-roll'); p.inv.bag.items.push({ item: old, x: 0, y: 0, r: 0 });
  stepPapers(raid); assert(!old.intel); assert.equal(paperRows(raid, p).length, 0);
  for (const id of docs) {
    const it = makeItem(id), before = sent.length; p.inv.bag.items.push({ item: it, x: 0, y: 0, r: 0 });
    stepPapers(raid); stepPapers(raid);
    assert(it.intel?.story, 'no story'); assert.equal(it.intel.map, map);
    if (!it.intel.news) { assert.equal(sent.length, before); continue; }
    assert.equal(sent.length, before + 1, 'told more than once'); said.push(map + ' · ' + it.intel.news);
    const row = raid.papers.at(-1), zone = row.zone && raid.map.zones.find((z) => z.id === row.zone);
    assert(!/[,.]{2}|, \.|\$/.test(row.text), row.text); assert(!row.zone || row.text.includes(zone.name)); assert(!row.zone || zone); assert(!/undefined|null|NaN/.test(it.intel.news + row.short), it.intel.news);
    if (row.ids) for (const n of row.ids) {
      const a = raid.bots.find((b) => b.actor.id === n)?.actor; assert(a?.alive, 'about somebody who is not a bot'); assert(a !== p.actor);
      if (row.ids.length === 1 || /Weasel/.test(row.short)) assert(inZone({ ...zone, z: a.z || 0 }, a) || zoneAt(raid.map, a.x, a.y, a.z || 0)?.id === zone.id, 'not where they are: ' + row.text);
      for (const c of calibres) if (new RegExp(`with an? \\${c[0]}?${c.replace('.', '\\.')} `).test(row.text) && row.ids.length === 1) assert.equal(WEAPONS[a.weapon.id].calibre, c, row.text);
    }
    if (row.box) { const c = raid.containers.get(row.box); assert(!c.grid && !c.locked && c.planned.items.some((e) => ITEMS[e.item.id].price * (e.item.n || 1) > PAPERS.WORTH)); }
    kinds[row.box ? 'box' : !row.ids ? 'nobody' : row.stays ? 'boss' : /Weasel/.test(row.text) ? 'weasels' : 'team'] = 1;
  }
  const rows = paperRows(raid, p); assert.equal(new Set(rows.map((r) => r.text)).size, rows.length, 'said twice');
  raid.world.tick += Math.ceil((PAPERS.LASTS + 1) * SIM.HZ); stepPapers(raid);
  for (const r of paperRows(raid, p)) assert(raid.papers.find((q) => 'paper/' + q.n === r.id).stays || raid.papers.find((q) => 'paper/' + q.n === r.id).box, 'an old sighting is still on the map');
}
assert.deepEqual(Object.keys(kinds).sort(), ['boss', 'box', 'nobody', 'team', 'weasels']);
if (process.argv[2]) console.log(said.slice(0, 40).join('\n'));
console.log(`Papers: ${said.length} notes on ${mapIds().length} maps, all of them true`);
process.exit(0);
