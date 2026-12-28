// A copy of a save: everything goes in, everything comes back, on the same browser or another, or nothing changes.
import assert from 'node:assert/strict';
import { packSave, readCopy, restore, SAVE } from '../client/backup.js';
import { useStore, newProfile, loadProfile, saveProfile, writeJson } from '../server/profiles.js';
import { raidsOf } from '../server/record.js';
import { makeItem } from '../shared/items/registry.js';

/** localStorage, with only so much room in it. */
function browser(room = Infinity) {
  const m = new Map(), size = () => [...m].reduce((n, [k, v]) => n + k.length + v.length, 0);
  return { m, get length() { return m.size; }, key: (i) => [...m.keys()][i] ?? null, getItem: (k) => m.get(k) ?? null, removeItem: (k) => { m.delete(k); }, limit(n) { room = n; }, size,
    setItem(k, v) { const was = m.get(k); m.set(k, String(v)); if (size() > room) { if (was === undefined) m.delete(k); else m.set(k, was); throw new Error('full'); } } };
}
const play = (b) => useStore({ read: (f) => b.getItem(SAVE + f), write: (f, t) => b.setItem(SAVE + f, t) });
const row = (at) => ({ at, map: 'checkpoint', role: 'pmc', how: 'killed', kills: [] });

const pc = browser(); play(pc);
const p = newProfile('Old Hand'); p.money = 123456; p.xp = 9000; p.stats.raids = 104; p.haul.push(makeItem('l-water')); saveProfile(p);
writeJson(`raids/${p.id}.0.json`, Array.from({ length: 100 }, (_, i) => row(i + 1))); writeJson(`raids/${p.id}.json`, [row(101), row(102)]); writeJson(`raids/${p.id}.json.last`, [row(101), row(102)]);
writeJson(`clock/${p.id}.json`, { played: 5000 }); writeJson('market.json', { offers: [], next: 7 });
pc.setItem('kestrel.token', p.id); pc.setItem('kestrel.volume', '0.4');
const other = newProfile('Somebody Else'), text = packSave(pc, p.id);
assert(!text.includes(other.id) && !text.includes('volume'), 'only their own things');

const { copy, who } = readCopy(text); assert.equal(who.name, 'Old Hand'); assert.equal(who.money, 123456); assert.equal(who.raids, 104);

// Another machine, where a fresh character has already been made.
const phone = browser(); play(phone); const fresh = newProfile('Fresh'); phone.setItem('kestrel.token', fresh.id);
assert.equal(restore(phone, 'kestrel.token', copy), null); play(phone);
const back = loadProfile(phone.getItem('kestrel.token'));
assert.equal(back.money, 123456); assert.deepEqual(back.stash, p.stash); assert.deepEqual(back.inv, p.inv); assert.equal(back.haul.length, 1);
assert.equal(raidsOf(back).length, 102, 'every raid'); assert.equal(packSave(phone, back.id) !== null, true);
assert.equal(readCopy(phone.getItem('kestrel.before')).who.name, 'Fresh', 'whoever was here is kept');

// The same machine, later: what happened since is replaced, the raids too, and nobody else is touched.
play(pc); const now = loadProfile(p.id); now.money = 1; saveProfile(now); writeJson(`raids/${p.id}.1.json`, [row(500)]);
const them = pc.getItem(`${SAVE}profiles/${other.id}.json`);
assert.equal(restore(pc, 'kestrel.token', copy), null); play(pc);
assert.equal(loadProfile(p.id).money, 123456); assert.equal(raidsOf(loadProfile(p.id)).length, 102); assert.equal(pc.getItem(`${SAVE}profiles/${other.id}.json`), them); assert.equal(pc.getItem('kestrel.volume'), '0.4');

// No room: exactly as it was.
const small = browser(); play(small); const own = newProfile('Small'); small.setItem('kestrel.token', own.id); small.limit(small.size() + 3000); const had = JSON.stringify([...small.m].sort());
assert.match(restore(small, 'kestrel.token', copy), /no room/); assert.equal(JSON.stringify([...small.m].sort()), had, 'all of it or none');

// One of the two files is damaged: the other goes in the copy.
pc.setItem(`${SAVE}profiles/${p.id}.json`, '{"id":'); assert.equal(readCopy(packSave(pc, p.id)).who.money, 123456);

for (const [bad, why] of [['', /not a save/], ['{}', /not a save/], ['null', /not a save/], ['{"game":"kestrel-line"}', /raid log/], [text.slice(0, -40), /not a save/],
  [JSON.stringify({ ...copy, v: 9 }), /newer/], [JSON.stringify({ ...copy, files: {} }), /damaged/], [JSON.stringify({ ...copy, id: '../../x' }), /not a save/]]) assert.match(readCopy(bad).err, why);
// A file somebody has added to cannot put anything anywhere else.
const sly = browser(); restore(sly, 'kestrel.token', { ...copy, files: { ...copy.files, [`profiles/${other.id}.json`]: '{}', '../kestrel.token': '"x"' } }); assert(![...sly.m.keys()].some((k) => k.includes(other.id) || k.includes('..')));
assert.equal(packSave(browser(), p.id), null); assert.equal(packSave(pc, ''), null);
console.log('Passed save copies: whole, on another machine, over a newer save, with no room, damaged and tampered with.');

const { activeSlot, careers, selectCareer } = await import('../client/careers.js');
const local = browser(); play(local);
local.setItem('kestrel.token',p.id); saveProfile(p);
assert.equal(activeSlot(local,''),'kestrel.token');
assert.equal(selectCareer(local,'',2,true),null);
const secondSlot = activeSlot(local,'');
assert.equal(local.getItem(secondSlot),null);
local.setItem(secondSlot,other.id);saveProfile(other);
assert.deepEqual(careers(local,'').list.map(row=>row.player.name),[p.name,other.name]);
assert.ok(selectCareer(local,'',1,true));
assert.equal(activeSlot(local,'?p=2'),'kestrel.token2');
assert.equal(selectCareer(local,'',1,false),null);
assert.equal(local.getItem(activeSlot(local,'')),p.id);
assert.equal(local.getItem(secondSlot),other.id);
assert.equal(careers(local,'').next,3);
console.log('Passed fresh career, separate logins and return to original save.');

import { rotatePoints, validPoints } from '../client/recovery.js';
const vault=browser();play(vault);
const player=newProfile('Hill'),second=newProfile('Brook');
let copies=[];
for(let n=0;n<5;n++){
  player.stats.raids=n;saveProfile(player);
  const snapshot=packSave(vault,player.id,1720000000000+n*1000);
  copies=rotatePoints(copies,player.id,snapshot);
  assert(!rotatePoints(copies,player.id,snapshot,true));
}
assert.deepEqual(validPoints(copies,player.id).map(r=>r.who.raids),[4,3,2]);
assert.deepEqual(validPoints(copies,second.id),[]);
assert.throws(()=>rotatePoints(copies,second.id,copies[1]));
const more=validPoints(['malformed',...copies],player.id);
assert.equal(more.length,3);
vault.setItem('kestrel.token',player.id);
assert.equal(restore(vault,'kestrel.token',more[1].copy),null);
play(vault); // Reload the profile cache as the page does after restore.
assert.equal(loadProfile(player.id).stats.raids,3);
assert.equal(readCopy(vault.getItem('kestrel.before')).who.raids,4);
console.log('Three local recovery points, damaged rows, profile isolation and undo passed.');
