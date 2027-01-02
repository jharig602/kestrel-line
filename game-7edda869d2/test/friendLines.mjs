/** Friends find each other, both have to agree, and nobody else gets in or learns anything. */
import assert from 'node:assert/strict';
import { openBook, friendLines, cardLink, readCard, cleanName, MOST_FRIENDS } from '../client/friendLines.js';
import { newInvite } from '../client/invite.js';

const tick = async (ms = 60) => { await new Promise((r) => setTimeout(r, ms)); };
/** The service and the lines, in one room. */
const desk = new Map(); let made = 0, heard = [];
function pair() {
  const print = `sha-256 ${++made}`, end = () => ({ hostFingerprint: print, open: true, most: 1e7, hear: null, ended: null }), a = end(), b = end(), early = [[], []];
  [[a, b, 1], [b, a, 0]].forEach(([me, you]) => {
    me.say = (t) => { heard.push(t); setTimeout(() => { if (you.open) { if (t.length > you.most) you.cut(); else you.hear?.(t); } }, 1); };
    me.cut = () => { if (!me.open) return; me.open = false; me.ended?.(); setTimeout(() => { if (you.open) { you.open = false; you.ended?.(); } }, 1); }; me.hangUp = () => setTimeout(() => me.cut(), 3);
  }); return [a, b];
}
const io = { async answer(id, onLine) { if (desk.has(id)) throw new Error('taken'); desk.set(id, onLine); return { stop: () => desk.delete(id) }; }, async call(id) { await tick(2); const on = desk.get(id); if (!on) throw new Error('nobody'); const [a, b] = pair(); setTimeout(() => on(b), 0); return a; } };
const HREF = 'https://example.com/game/';
async function person(who, kept = {}) {
  const store = { get: () => kept.text, set: (t) => { kept.text = t; } }, got = { asked: [], invited: [], joining: [] }, me = { who, kept, got, at: { at: 'menu', room: false }, squad: null, timers: [] };
  me.f = await friendLines({ book: await openBook(store), io, name: () => me.who, status: () => me.at, invite: () => me.squad, later: (f, ms) => { if (ms < 10000) me.timers.push(setTimeout(f, 20)); },
    on: { asked: (n) => got.asked.push(n), invited: (f, i) => got.invited.push([f.name, i]), joining: (f) => got.joining.push(f.name) } });
  me.leave = () => me.f.stop(); return me;
}
/** Until it is so, or for a good while. */
const till = async (f) => { for (let k = 0; k < 400 && !f(); k++) await tick(10); assert(f(), String(f)); };
const only = (p) => p.f.list()[0];
{
  const ann = await person('Ann'), bob = await person('Bob');
  // Ann opens Bob's link. Bob is asked, and until he says yes neither knows a thing about the other.
  const card = readCard(cardLink(bob.f.card, HREF), HREF); assert.deepEqual(card, bob.f.card); assert.equal(readCard(cardLink(bob.f.card, 'https://elsewhere.com/game/'), HREF), null);
  assert.equal(ann.f.add(card), null); await till(() => bob.got.asked.length); assert.deepEqual(bob.got.asked, ['Ann']); assert.equal(only(ann).on, false); assert.equal(only(ann).state, 'asked'); assert.equal(bob.f.list().length, 0);
  assert.equal(ann.f.add(card), 'You already have them'); assert.match(ann.f.add(ann.f.card), /your own/);
  assert.equal(bob.f.accept(bob.f.asks()[0].code), null); await till(() => only(ann).on && only(bob)?.on && only(ann).name === 'Bob'); assert.equal(only(bob).state, 'yes'); assert.equal(bob.f.asks().length, 0);
  // Where they are, and the way in.
  assert.equal(await ann.f.join(bob.f.card.code), null, 'nowhere to join'); const squad = await newInvite(); bob.squad = squad; bob.at = { at: 'squad', map: 'mill', n: 2, room: true }; bob.f.moved(); await till(() => only(ann).is?.at === 'squad');
  assert.deepEqual(only(ann).is, { at: 'squad', map: 'mill', n: 2, room: true }); const way = await ann.f.join(bob.f.card.code); assert.deepEqual(way, { code: squad.code, key: squad.key }); assert.deepEqual(bob.got.joining, ['Ann']);
  assert(bob.f.invite(ann.f.card.code, squad)); await till(() => ann.got.invited.length); assert.deepEqual(ann.got.invited, [['Bob', { code: squad.code, key: squad.key }]]);
  // Bob shuts the game and comes back: nobody has to do anything.
  bob.leave(); await till(() => !only(ann).on); assert.equal(ann.f.invite(bob.f.card.code, squad), false);
  const again = await person('Bobby', bob.kept); await till(() => only(ann).on && only(again).on && only(ann).name === 'Bobby'); assert.equal(ann.f.list().length, 1);
  // The same person open twice: the second one is told, and the first keeps its friends.
  const twice = await person('Bobby', { text: again.kept.text }); assert.equal(twice.f.elsewhere, true); twice.leave(); await tick();
  // One of them has had enough, and it ends for both.
  ann.f.remove(only(ann).code); await till(() => !ann.f.list().length && !again.f.list().length); ann.leave(); again.leave();
}
{
  // Both open the game in the same moment: one line, not two.
  const a = await person('A'), b = await person('B'); a.f.add(b.f.card); await till(() => b.f.asks().length); b.f.accept(a.f.card.code); await till(() => only(a).on && only(b)?.on); a.leave(); b.leave(); await tick();
  const [a2, b2] = await Promise.all([person('A', a.kept), person('B', b.kept)]); await till(() => only(a2).on && only(b2).on && only(a2).is && only(b2).is); await tick(200); assert(only(a2).on && only(b2).on); a2.at = { at: 'raid', map: 'freight', room: false }; a2.f.moved(); await till(() => only(b2).is?.at === 'raid');
  // Somebody else sitting at A's address with a key of their own is not A.
  a2.leave(); await till(() => !only(b2).on); const thief = await person('A'); const id = a2.f.card.code; desk.set(id, desk.get(thief.f.card.code)); b2.f.again(); await tick(300); assert.equal(only(b2).on, false); desk.delete(id);
  // And one who has A's card, but not the key to it, gets no further than the door.
  const book = await openBook({ get: () => null, set() {} }); const fake = await friendLines({ book: { ...book, card: a2.f.card, list: [{ ...b2.f.card, name: 'B', state: 'yes' }] }, io, name: () => 'A', status: () => ({ at: 'menu' }), invite: () => null, later: () => {} });
  await tick(300); assert.equal(only(b2).on, false); fake.stop(); thief.leave(); b2.leave();
}
{
  // A crowd at the door, long names, and rubbish on the line.
  const me = await person('Me'), crowd = []; for (let k = 0; k < 8; k++) { const q = await person(`Q${k}\u202e${'x'.repeat(60)}`); q.f.add(me.f.card); crowd.push(q); } await till(() => me.f.asks().length === 5); await tick(200);
  assert.equal(me.f.asks().length, 5); assert(me.f.asks().every((q) => q.name.length <= 24 && !q.name.includes('\u202e'))); me.f.refuse(me.f.asks()[0].code); assert.equal(me.f.asks().length, 4);
  for (const junk of ['x', '[]', '{"k":"hi"}', 'y'.repeat(3000), 'null']) { const l = await io.call(me.f.card.code); l.say(junk); await tick(10); } assert.equal(me.f.list().length, 0);
  crowd.forEach((q) => q.leave()); me.leave(); assert.equal(cleanName('\n\t'), 'Somebody'); assert(MOST_FRIENDS >= 20);
}
{
  // The book moves with your own save, and stays out of what goes along to somebody else's game.
  const box = new Map(), store = { get length() { return box.size; }, key: (i) => [...box.keys()][i], getItem: (k) => box.get(k) ?? null, setItem: (k, v) => box.set(k, v), removeItem: (k) => box.delete(k) };
  const { newProfile } = await import('../server/profiles.js'), { packSave, readCopy, restore, SAVE, FRIENDS } = await import('../client/backup.js'), { theirs } = await import('../shared/data/saveFiles.js');
  const p = newProfile('Mover'); box.set(`${SAVE}profiles/${p.id}.json`, JSON.stringify(p)); await openBook({ get: () => store.getItem(FRIENDS + p.id), set: (t) => store.setItem(FRIENDS + p.id, t) });
  const was = box.get(FRIENDS + p.id), text = packSave(store, p.id); assert(was); assert(![...box.keys()].filter((k) => k.startsWith(SAVE)).some((k) => theirs(k.slice(SAVE.length), p.id) && box.get(k).includes('jwk'))); assert(!FRIENDS.startsWith(SAVE));
  box.clear(); assert.equal(restore(store, 'slot', readCopy(text).copy), null); assert(box.get(FRIENDS + p.id) === was);
  delete readCopy(text).copy.friends; const old = JSON.parse(text); delete old.friends; assert.equal(restore(store, 'slot', readCopy(JSON.stringify(old)).copy), null); assert(box.get(FRIENDS + p.id) === was, 'an older copy leaves the book alone');
}
assert(!heard.some((t) => /"jwk"|"d":/.test(t)), 'the key itself never travels');
console.log('Passed friendLines: asked, agreed, found again, one line each, and nobody in between.'); process.exit(0);
