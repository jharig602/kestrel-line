// Every part of the Bivouac goes from I to V, each step does something, and what it says is what it does.
import assert from 'node:assert/strict';
import { BIVOUAC, CREW, MINER, RECOVERY, SCAVENGER, rung } from '../shared/tuning.js';
import { PROJECTS } from '../shared/data/projects.js';
import { HIGHER, TOP, workFor } from '../shared/data/stationLevels.js';
import { RECIPES, yieldOf } from '../shared/data/workshop.js';
import { ITEMS, itemDef, makeItem } from '../shared/items/registry.js';
import { newProfile, perksOf } from '../server/profiles.js';
import { collect, craft, repairQuote } from '../server/economy.js';
import { cleaningFee } from '../server/maintenance.js';
import { gymXP, rangeBonus, restMinutes } from '../shared/data/training.js';
import { forecastPrice, salvage } from '../shared/data/dispatch.js';
import { targetModes, practice } from '../shared/sim/practice.js';
import { addToGrid } from '../shared/items/inventory.js';
import { countIn } from '../shared/items/inventory.js';

for (const s of PROJECTS) {
  assert.equal(s.cost.length, TOP, s.id); assert.equal(s.text.length, TOP + 1, s.id); assert.equal(new Set(s.text).size, TOP + 1, s.id + ' says the same twice');
  s.cost.forEach(([money, needs], i) => { if (i) assert(money > s.cost[i - 1][0], s.id + ' gets dearer'); for (const [id, n] of Object.entries(needs)) { assert(ITEMS[id], id); assert(n > 0); const d = itemDef(id); assert(d.type !== 'doc' && !id.startsWith('st-') && !id.startsWith('relic-'), id + ' cannot be asked for'); } });
  if (!s.id.startsWith('rn-')) for (let n = TOP - HIGHER[s.id].length + 1; n <= TOP; n++) assert(workFor(s.id, TOP - HIGHER[s.id].length, n), s.id + n);
}
const at = (id, n) => { const p = newProfile('L'); p.stations[id] = n; return p; }, runs = (id, f) => Array.from({ length: 6 }, (_, n) => f(at(id, n)));
const grows = (list, dir, what) => { list.forEach((x, i) => { if (i) assert(dir * (x - list[i - 1]) >= 0, what); }); assert(list[5] !== list[2], what + ' stops at two'); };
grows(runs('gym', gymXP), 1, 'gym'); grows(runs('tub', restMinutes), -1, 'tub'); grows(runs('coach', rangeBonus), 1, 'coach'); grows(runs('armory', cleaningFee), -1, 'armory'); grows(runs('intel', forecastPrice), -1, 'intel');
grows(runs('infirmary', (p) => perksOf(p).heal), -1, 'heal'); grows(runs('radio', (p) => perksOf(p).search), -1, 'search'); grows(runs('range', (p) => targetModes(p.stations.range).length), 1, 'range');
const vest = makeItem('rig-linesman'); vest.durability = 5; grows(runs('bench', (p) => repairQuote(p, vest).cost), -1, 'repairs');
const gun = makeItem('rifle-breakwater'); gun.mag = 0; gun.magazine = null; grows([1, 2, 3, 4, 5].map((n) => salvage(gun, n)?.n || 0).concat(salvage(gun, 5)?.n || 0), 1, 'recycler');
for (const list of [RECOVERY.MEND, RECOVERY.KNIT, RECOVERY.FEED, MINER.HOURS, MINER.HOLDS, CREW.SEATS, CREW.BETTER, SCAVENGER.RACK.WAIT, SCAVENGER.RACK.GRADE, SCAVENGER.RACK.FINDS, ...Object.values(SCAVENGER.CORNER), ...Object.entries(BIVOUAC).filter(([k]) => k !== 'YIELD').map(([, v]) => v)]) assert.equal(list.length, TOP + 1);
for (const bad of [-3, 99, NaN, undefined, '2']) assert(Number.isFinite(rung(BIVOUAC.GYM, bad)));
// What it says about the numbers.
const text = (id, n) => PROJECTS.find((s) => s.id === id).text[n], num = (id, n, re) => Number(text(id, n).match(re)[1].replace(',', ''));
for (let n = 1; n <= TOP; n++) {
  assert.equal(num('gym', n, /([\d,]+) XP/), BIVOUAC.GYM[n]); assert.equal(num('tub', n, /(\d+) min/), BIVOUAC.REST[n]); assert.equal(num('stove', n, /in (\d+) min/), RECOVERY.FEED[n]); assert.equal(num('infirmary', n, /in (\d+) min/), RECOVERY.MEND[n]);
  assert.equal(num('infirmary', n, /(\d+)% faster/), Math.round(100 * (1 - BIVOUAC.HEAL[n]))); assert.equal(num('armory', n, /(\d+) mk off/), BIVOUAC.CLEANING[0] - BIVOUAC.CLEANING[n]); assert.equal(num('shelves', n, /10x(\d+)/), BIVOUAC.STASH_ROWS[n]);
  if (n > 1) assert.equal(num('miner', n, /every (\d+)/), MINER.HOURS[n]); assert.equal(num('miner', n, /Holds (\d+)/), MINER.HOLDS[n]); assert.equal(num('rack', n, /Wait (\d+)%/), Math.round(100 * (1 - SCAVENGER.RACK.WAIT[n])));
}
// Everything a level promises to make can be made there, and two come out of the last level of these.
for (const id of ['water', 'pantry', 'press', 'sewing', 'armory']) for (let n = 1; n <= TOP; n++) if (!/^Two of/.test(text(id, n))) assert(RECIPES.some((r) => r.station === id && r.level === n), id + n);
for (const [level, n] of [[4, 1], [5, 2]]) { const p = at('water', level); for (const id of ['l-thread', 'l-soap']) addToGrid(p.stash, makeItem(id)); const had = countIn([p.stash], 'l-water'); const water = RECIPES.find((r) => r.id === 'l-water'); assert.equal(craft(p, 'l-water'), null); assert.equal(collect(p, p.returns[0].at), n * water.piles); assert.equal(countIn([p.stash], 'l-water') - had, n * water.piles); assert.equal(yieldOf(p, water).length, n * water.piles); }
for (const mode of targetModes(5)) { const p = at('range', 5), g = makeItem('carbine-line'); p.inv.equip.primary = g; const sim = practice(p, g, mode, 4), y = sim.targets.map((t) => t.a.y); for (let i = 0; i < 40; i++) sim.tick({ mx: 0, my: 0, aim: 0, buttons: 0 }); assert.equal(sim.targets.some((t, i) => t.a.y !== y[i]), /mov|drill/i.test(mode), mode); }
console.log(PROJECTS.length, 'things to build, five levels each');
