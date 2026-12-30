// The Roughneck's next kit: settled after the last one, shown before going, and that very one is what you arrive in.
import assert from 'node:assert/strict';
import { hello, ask } from '../server/session.js';
import { useStore } from '../server/profiles.js';
import { nextCoat, coatShown } from '../server/coat.js';
import { leaveRaid } from '../server/raid.js';
import { everyItem } from '../shared/items/inventory.js';

const files = new Map(); useStore({ read: (k) => files.get(k) ?? null, write: (k, v) => files.set(k, v) });
let page = null; const conn = (id) => ({ id, rtt: 0, send(m) { if (m.p?.scav) page = m.p; }, close() {} });
const c = conn('one'); hello(c, { name: 'Tester' }); const p = c.profile;
const bare = (inv) => JSON.stringify(inv, (k, v) => (k === 'uid' ? undefined : v)), uids = (inv) => [...everyItem({ inv })].map((it) => it.uid);
const push = () => { ask(c, { op: 'sort', i: 1 }); return page.coat; };

const first = push(); assert(first.inv.equip.primary, 'a gun to look at'); assert.equal(first.inv.secure, null);
assert.equal(push(), first, 'the same one however often the page is told');
const again = nextCoat(p); assert.equal(bare(again.inv), bare(first.inv)); assert.equal(again.face, first.face);
assert(!uids(again.inv).some((u) => uids(first.inv).includes(u)), 'no two things with one number');

// A Viper raid does not touch it. Going as a Roughneck uses it up.
const raids = p.stats.raids; ask(c, { op: 'deploy', role: 'pmc', map: 'checkpoint', i: 2 });
assert.equal(p.stats.raids, raids + 1); assert.equal(bare(nextCoat(p).inv), bare(first.inv), 'still there after a Viper raid'); leaveRaid(c.raid, c); c.raid = null;
p.scav.at = 0; ask(c, { op: 'deploy', role: 'scav', map: 'checkpoint', ask: true, i: 3 }); assert.equal(bare(nextCoat(p).inv), bare(first.inv), 'nor does only asking');
ask(c, { op: 'deploy', role: 'scav', map: 'checkpoint', i: 4 }); const me = c.raid.players.get(c.id);
assert.equal(bare(me.inv), bare(first.inv), 'what was shown is what you have on'); assert.equal(me.actor.face, first.face);
const next = coatShown(p); assert.equal(p.sides.scav.raids, 1); assert.notEqual(bare(next.inv), bare(first.inv), 'and the next one is another'); assert.notEqual(next.face, first.face);

// Bigger pockets from the corner show, and are what you get.
leaveRaid(c.raid, c); c.raid = null; assert.equal(push(), next, 'and the page has it once you are home'); const pockets = 'rn-pockets';
p.stations[pockets] = 3; const roomy = coatShown(p).inv; assert(roomy.pockets.w * roomy.pockets.h > next.inv.pockets.w * next.inv.pockets.h);
for (const e of roomy.pockets.items) assert(e.x < roomy.pockets.w && e.y < roomy.pockets.h, 'nothing hangs out of them');

// Many people, many coats: varied, and better with the rack.
const guns = new Set(), worth = [0, 0]; for (let n = 0; n < 400; n++) { const q = structuredClone(p); q.created += n * 977; q.sides.scav.raids = n % 7; q.stations.rack = 0; const k = nextCoat(q); guns.add(k.inv.equip.primary.id); worth[0] += uids(k.inv).length; q.stations.rack = 3; worth[1] += uids(nextCoat(q).inv).length; }
assert(guns.size > 6, `${guns.size} different guns`); assert(worth[1] > worth[0]);
// The page works it out for everybody who opens the game, so a number that makes no sense may not keep them out. An absurd xp once did.
for (const bad of [1e308, Infinity, -5.5, NaN, 7, 'x', null]) for (const set of [(q) => { q.scav.xp = bad; }, (q) => { q.stations.rack = bad; }, (q) => { q.scav.rep = bad; }]) { const q = structuredClone(p); set(q); assert(coatShown(q).inv.equip.primary); }
console.log('Next Roughneck kit: fine'); process.exit(0);
// Every coat has something for a destroyed limb and for the pain, and there is more of both to find on people. Nothing is taken out of the save's sight.
{
  const { carriedGrids } = await import('../shared/items/inventory.js'), { itemDef } = await import('../shared/items/registry.js'), { nextCoat } = await import('../server/coat.js'), { newProfile } = await import('../server/profiles.js');
  const p = newProfile('Coats'); let both = 0;
  for (let k = 0; k < 200; k++) { p.sides.scav.raids = k; const l = carriedGrids(nextCoat(p).inv).flatMap((g) => g.items.map((q) => itemDef(q.item.id))); both += l.some((d) => d.fixes?.includes('blacked')) && l.some((d) => d.buff === 'pain'); }
  (await import('node:assert/strict')).default(both >= 185, `${both} of 200 coats can mend a limb and dull the pain`);
}
