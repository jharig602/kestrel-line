// What a gun has been through is counted in a real raid, stays on the gun, and changes nothing about how it shoots.
import assert from 'node:assert/strict';
import { hello, ask } from '../server/session.js';
import { useStore, mend } from '../server/profiles.js';
import { tickRaid, extractBlocked } from '../server/raid.js';
import { S2C } from '../shared/net/protocol.js';
import { RAID } from '../shared/tuning.js';
import { makeItem } from '../shared/items/registry.js';
import { modEffects } from '../shared/items/weapons.js';
import { itemDef } from '../shared/items/registry.js';
import { addToGrid, everyItem } from '../shared/items/inventory.js';
import { inWords, storyOf, stopped, cameHome } from '../shared/data/gunStory.js';

const files = new Map(); useStore({ read: (k) => files.get(k) ?? null, write: (k, v) => files.set(k, v) }); console.warn = () => {};
const c = { id: 'one', close() {}, send(m) { if (m.t === S2C.ANSWER) this.error = m.err; if (m.t === S2C.RESULT) this.result = m; } }; hello(c, { name: 'Alder' });
const p = c.profile, does = (op, a = {}) => { ask(c, { op, ...a, i: 1 }); assert(!c.error, `${op}: ${c.error}`); }, gun = p.inv.equip.primary, uid = gun.uid; assert.equal(storyOf(gun), null, 'a new gun has none'); assert.deepEqual(inWords(gun), []);
p.inv.equip.sidearm = makeItem('pistol-mk3'); const before = JSON.stringify(modEffects(gun, itemDef));
does('deploy', { role: 'pmc', map: 'checkpoint' }); const raid = c.raid, me = raid.players.get(c.id), mine = me.inv.equip.primary; assert.equal(mine.uid, uid);
const fall = (bot, weaponId, metres, by = me.actor) => { const a = bot.actor; a.killer = { id: by.id, name: by.name, kind: 'player', weaponId, part: 'thorax', metres }; a.health.alive = false; a.health.causeOfDeath = 'thorax'; a.alive = false; tickRaid(raid); for (const w of Object.values(me.actor.health.parts)) w.hp = w.max; };
const up = () => raid.bots.filter((b) => b.actor.alive && b.kind !== 'boss');
fall(up()[0], gun.id, 41.4); fall(up()[0], gun.id, 12); assert.deepEqual(storyOf(mine), { kills: 2, bosses: 0, far: 41, out: 0 });
const boss = up()[0]; boss.actor.bossId = 'registrar'; fall(boss, gun.id, 20); assert.equal(storyOf(mine).bosses, 1);
fall(up()[0], 'pistol-mk3', 5); assert.equal(storyOf(mine).kills, 3); assert.equal(storyOf(me.inv.equip.sidearm).kills, 1, 'the one that did it, not the one in hand'); fall(up()[0], 'g-frag', 5); assert.equal(storyOf(mine).kills, 3); fall(up()[0], gun.id, 9, up().at(-1).actor); assert.equal(storyOf(mine).kills, 3, 'not what others do');
const e = me.exits.find((x) => !extractBlocked(raid, me, x)); Object.assign(me.actor, { x: e.x, y: e.y, z: e.z }); me.zone = e; me.extract = RAID.EXTRACT_SECONDS; tickRaid(raid); assert.equal(p.last.how, 'extracted'); does('leave');
const home = p.inv.equip.primary; assert.equal(home.uid, uid); assert.deepEqual(inWords(home), ['3 kills', 'Longest 41 m', '1 boss', 'Survived 1 raid']); assert.equal(JSON.stringify(modEffects(home, itemDef)), before, 'and shoots no better');
// In the save, and put right if it is nonsense. Anything that is not a gun has none.
const back = JSON.parse(files.get(`profiles/${p.id}.json`)); back.inv.equip.sidearm.story = { kills: 'x', out: -3 }; const w = makeItem('l-water'); w.story = { kills: 4 }; addToGrid(back.stash, w); mend(back);
assert.equal(storyOf(back.inv.equip.primary).kills, 3); assert.equal(back.inv.equip.sidearm.story, undefined); assert([...everyItem({ stash: back.stash })].every((it) => it.story === undefined));
const g = makeItem('smg-rattle'); for (let i = 0; i < 3; i++) cameHome(g); stopped(g); assert.deepEqual(inWords(g), ['1 kill', 'Survived 3 raids']);
console.log('Gun histories passed'); process.exit(0);
