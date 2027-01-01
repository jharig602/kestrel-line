// Plays each kind of errand in a real raid: something fetched, behind a key, left, waited out, used, thrown, watched, called, hunted.
import assert from 'node:assert/strict';
import { SIM, FIELD } from '../shared/tuning.js';
import { QUESTS, SCAV_QUESTS, quest, goalText } from '../shared/data/quests.js';
import { FINDS, KEYS, DROPS, FIELDWORK } from '../shared/data/fieldwork.js';
import { evidenceSites } from '../shared/world/evidenceSites.js';
import { inZone } from '../shared/world/floors.js';
import { makeItem } from '../shared/items/registry.js';
import { makeInventory, makeInvGrid, addToGrid, countCarried } from '../shared/items/inventory.js';
import { navFor, randomPoint } from '../shared/world/nav.js';
import { newProfile } from '../server/profiles.js';
import { ARCS } from '../shared/data/arcs.js';
import { available, fieldTasks, evidenceNeeded, progress, settleHeld, eventsWanted } from '../server/quests.js';
import { createRaid, joinRaid, raidAsk, tickRaid } from '../server/raid.js';
import { respondToCache } from '../server/ai/brain.js';
import { trajectory } from '../shared/sim/throws.js';
import { promise, tookPart, felled, didHere, stepField } from '../server/errands.js';
import { DAILY, WEEKLY, drawn } from '../shared/data/missions.js';
import { board, settleContracts } from '../server/contracts.js';

const all = [...QUESTS, ...SCAV_QUESTS];
// A job in progress keeps its place: every step replaced is one step.
for (const [id, [steps, text]] of Object.entries(FIELDWORK)) { const q = quest(id); assert(q?.text.endsWith(text), id); for (const i of Object.keys(steps)) assert(q.goals[i]?.do === steps[i].do, id + ' ' + i); }
assert(all.flatMap((q) => q.goals).filter((g) => g.do === 'visit').length <= 40, 'going somewhere is one thing to do among many');
assert.deepEqual(all.filter((q) => q.goals.every((g) => g.do === 'visit')).map((q) => q.id), ['line-home'], 'and only the last walk of the story is nothing else');

/** Somebody on one job, stood in a raid with it. */
function on(id, { populate = false, seed = 5, map, bring = [] } = {}) {
  const q = quest(id), side = q.side || 'contractor', p = newProfile('Errand'); (side === 'scav' ? p.scav : p).quests[id] = { s: 'active', g: q.goals.map(() => 0) };
  const at = map || q.goals.find((g) => g.map)?.map || 'checkpoint', raid = createRaid(at, seed, { populate, events: true }), inv = makeInventory();
  inv.equip.primary = makeItem('carbine-line'); inv.equip.backpack = makeItem('bag-freight'); inv.bag = makeInvGrid(8, 8); for (const [it, n = 1] of bring) for (let i = 0; i < n; i++) assert(addToGrid(inv.bag, makeItem(it, { fir: false })), it);
  const conn = { id: 1, log: [], send(m) { this.log.push(m); } }, me = joinRaid(raid, conn, 'Errand', { inv, profileId: 'e1', role: side === 'scav' ? 'scav' : 'pmc' });
  me.evidenceNeeded = evidenceNeeded(p, side); me.tasks = fieldTasks(p, side, at); me.pendingVisits = [];
  raid.onProgress = (w, what, info) => progress(p, what, { map: at, ...info }, me.pendingVisits, side);
  const st = (side === 'scav' ? p.scav : p).quests[id].g;
  return { q, p, raid, me, st, conn, ask: (op, m = {}) => raidAsk(raid, conn, { op, ...m }), said: (t) => conn.log.some((m) => m.text?.includes(t)), stand: (where) => Object.assign(me.actor, { x: where.x, y: where.y, z: where.z || 0 }), run(s, f) { for (let i = 0; i < s * SIM.HZ; i++) { f?.(); me.actor.health.thorax && 0; tickRaid(raid); } } };
}
const room = (raid, id) => randomPoint(navFor(raid.map), raid.rng, { zone: raid.map.zones.find((z) => z.id === id) });
const siteIn = (raid, id) => { const s = evidenceSites(raid.map).sites.get(id); assert(s, id); return { ...s, box: raid.containers.get(s.box.id) }; };
/** Opens a box and waits for the lid. */
const openIt = (t, s) => { t.stand(s.at); const e = t.ask('search', { id: s.box.id }); assert.equal(e ?? null, null, String(e)); t.run(8); };
const take = (t, id) => { const e = t.me.open != null && t.raid.containers.get(t.me.open)?.claims?.get('e1'); return e; };

{ // Behind a key: nothing without it, and the key is where the job says.
  const t = on('m-clockwork'), find = FINDS.find((f) => f.id === 'proof-claim'), s = siteIn(t.raid, find.id), k = siteIn(t.raid, find.lock);
  openIt(t, s); assert(!take(t), 'shut without a key'); assert(t.said('locked compartment')); t.ask('close');
  openIt(t, k); assert.equal(take(t)?.items[0]?.item.id, find.lock, 'the key hangs there'); t.ask('close');
  assert(addToGrid(t.me.inv.bag, makeItem(find.lock, { fir: true }))); openIt(t, s); assert(take(t), 'and it opens with it');
  // Somebody has been told. They are told once.
  assert(addToGrid(t.me.inv.bag, makeItem(find.id, { fir: true }))); t.run(1); assert(t.said('That was too easy')); assert.equal(t.conn.log.filter((m) => m.text?.includes('too easy')).length, 1);
}
for (const k of KEYS) assert(FINDS.some((f) => f.lock === k.id && f.map === k.map), k.id + ' opens something');

{ // Something left behind: not without it, not if you walk off, and only yours to lose once.
  const bare = on('h2'), d = siteIn(bare.raid, bare.q.goals.find((g) => g.do === 'plant').site); bare.stand(d.at); bare.ask('search', { id: d.box.id }); assert(bare.said('This is the place')); bare.run(FIELD.PLANT + 1); assert.equal(bare.me.pendingVisits.length, 0);
  const t = on('h2', { bring: [['l-battery', 2]] }), s = siteIn(t.raid, t.q.goals.find((g) => g.do === 'plant').site); t.stand(s.at);
  assert.equal(t.ask('search', { id: s.box.id }) ?? null, null); assert.equal(t.me.action?.kind, 'plant'); t.run(1); t.stand({ x: s.at.x + 6, y: s.at.y, z: s.at.z }); t.run(0.5); assert.equal(t.me.action, null); assert.equal(countCarried(t.me.inv, 'l-battery'), 2, 'nothing lost');
  t.stand(s.at); t.ask('search', { id: s.box.id }); t.run(FIELD.PLANT + 0.5); assert.equal(countCarried(t.me.inv, 'l-battery'), 1); assert.equal(t.me.pendingVisits.length, 1); assert.equal(t.st[t.q.goals.findIndex((g) => g.do === 'plant')], 0, 'not until they are home');
  settleHeld(t.p, t.me.pendingVisits); assert.equal(t.st[t.q.goals.findIndex((g) => g.do === 'plant')], 1);
  t.ask('search', { id: s.box.id }); assert.notEqual(t.me.action?.kind, 'plant', 'then it is only a box');
}
{ // A gun left is never the one in your hands.
  const t = on('c-pips', { bring: [['shotgun-farm']] }); assert.equal(t.me.tasks.find((x) => x.do === 'plant').trap, true);
  const s = siteIn(t.raid, t.q.goals[1].site); t.stand(s.at); t.ask('search', { id: s.box.id }); t.run(FIELD.PLANT + 0.5); assert(t.me.inv.equip.primary); assert.equal(countCarried(t.me.inv, 'shotgun-farm'), 0);
}
{ // Waiting: leaving starts it again.
  const t = on('m-clock'), g = t.q.goals[1], in1 = room(t.raid, g.zone), out = room(t.raid, 'waiting'); t.stand(in1); t.run(30); t.stand(out); t.run(1); assert(t.said('too soon')); t.stand(in1); t.run(g.secs - 5); assert.equal(t.st[1], 0); t.run(8); assert.equal(t.st[1], 1);
}
{ // Used where it was asked for, and nowhere else.
  const t = on('c-table'), g = t.q.goals[0]; t.stand(room(t.raid, 'garage')); didHere(t.raid, t.me, 'use', 'l-tin'); assert.equal(t.st[0], 0); t.stand(room(t.raid, g.zone)); didHere(t.raid, t.me, 'use', 'l-battery' && 'l-water'); assert.equal(t.st[0], 0, 'water is not a meal'); didHere(t.raid, t.me, 'use', 'l-tin'); assert.equal(t.st[0], 1);
  const f = on('district-sparks'); f.stand(room(f.raid, 'burn')); didHere(f.raid, f.me, 'signal', 'g-smoke'); assert.equal(f.st[0], 1);
  // As the game asks for it: a kind and a direction, no item number. From inside, from outside into it, and not when it lands elsewhere.
  for (const [id, item, other] of [['district-sparks', 'g-smoke', 'g-frag'], ['district-white', 'g-lark', 'g-smoke']]) for (const from of ['in', 'out', 'away']) {
    const w = on(id, { bring: [[item], [other]] }), k = w.q.goals.findIndex((g) => g.do === 'signal'), g = w.q.goals[k], z = w.raid.map.zones.find((q) => q.id === g.zone); if (z.z && from !== 'in') continue;
    w.stand(room(w.raid, g.zone)); if (from !== 'in') { const from = Array.from({ length: z.y1 - z.y0 - 2 }, (_, n) => ({ x: z.x0 - 3.5, y: z.y0 + 1.5 + n, z: 0 })).find((q) => !trajectory(w.raid.map, q, 0, 10).blocked); assert(from, 'an open spot beside it'); Object.assign(w.me.actor, from); }
    const toss = (it) => w.ask('throw', { kind: it.slice(2), angle: from === 'away' ? Math.PI : 0, distance: 10 }); w.me.actor.throwReady = 0;
    assert(!toss(other)); assert.equal(w.st[k], 0, 'the wrong one'); w.me.actor.throwReady = 0; assert(!toss(item)); assert.equal(w.st[k], from === 'away' ? 0 : 1, id + ' ' + from);
  }
}
{ // A live event is promised to whoever has a job for it, and counts once they are home.
  for (const id of ['f-drop', 'f-grid', 'f-uplink', 'f-convoy', 'f-bait', 'f-parcel']) for (const map of ['checkpoint', 'tunnels', 'relay']) {
    const t = on(id, { map, seed: 11 }), [kinds] = eventsWanted(t.p, t.q.side || 'contractor', map); promise(t.raid, kinds); assert(t.raid.queue.some((e) => kinds.includes(e.kind)), id + ' ' + map);
    assert.equal(new Set(t.raid.queue.map((e) => e.kind)).size, 4); tookPart(t.raid, t.me, 'broadcast'); assert.equal(t.me.pendingVisits.length, 0); tookPart(t.raid, t.me, kinds[0]); tookPart(t.raid, t.me, kinds[0]); assert.equal(t.me.pendingVisits.length, 1);
  }
}
{ // A call that people answer, and one in particular: only people who were out there already.
  const t = on('f-call', { populate: true, seed: 21 }), before = t.raid.bots.length, g = t.q.goals[0]; t.me.actor.health.invulnerable = true; t.stand(room(t.raid, g.zone)); const me = t.me.actor;
  const parts = structuredClone(me.health.parts); for (let i = 0; i < 40 && !t.me.tasks[0].called; i++) t.run(5, () => { me.health.parts = structuredClone(parts); });
  assert(t.me.tasks[0].called, 'somebody answers'); assert(t.raid.bots.length <= before + 12, 'nobody made up for it');
  const b = t.raid.bots.find((x) => x.actor.alive && x.actor.z === me.z); felled(t.raid, t.me, b.actor); assert.equal(t.st[0], 1); t.stand({ x: me.x + 60 > t.raid.map.w ? me.x - 60 : me.x + 60, y: me.y, z: me.z }); felled(t.raid, t.me, b.actor); assert.equal(t.st[0], 1, 'not from across the yard');
  const h = on('f-name', { populate: true, seed: 22 }); h.run(1); const mark = h.me.tasks[0].mark; assert(mark != null); assert(h.said('Radio: your mark was last heard')); const other = h.raid.bots.find((x) => x.kind === 'contractor' && x.actor.id !== mark); felled(h.raid, h.me, other.actor); assert.equal(h.st[0], 0); felled(h.raid, h.me, h.raid.bots.find((x) => x.actor.id === mark).actor); assert.equal(h.st[0], 1);
  // The one they want goes home, or somebody else gets there first: another has the same coat.
  const w = on('f-debt', { populate: true, seed: 23 }); w.run(1); const first = w.me.tasks[0].mark; w.raid.bots.find((x) => x.actor.id === first).leaving = true; stepField(w.raid, w.me); assert.notEqual(w.me.tasks[0].mark, first); assert(w.me.tasks[0].mark != null);
}
{ // Out without a shot, in time, with enough.
  const t = on('roster'), i = t.q.goals.findIndex((g) => g.do === 'leave'); progress(t.p, 'leave', { map: 'blackpine', shots: 1, seconds: 300, worth: 0 }, [], 'contractor'); assert.equal(t.st[i], 0); progress(t.p, 'leave', { map: 'blackpine', shots: 0, seconds: 300, worth: 0 }, [], 'contractor'); assert.equal(t.st[i], 1);
  const v = on('vial'), j = v.q.goals.findIndex((g) => g.do === 'leave'); progress(v.p, 'leave', { map: 'resort', shots: 9, seconds: 1081, worth: 0 }, [], 'contractor'); assert.equal(v.st[j], 0); progress(v.p, 'leave', { map: 'resort', shots: 9, seconds: 1000, worth: 0 }, [], 'contractor'); assert.equal(v.st[j], 1);
}
{ // Stories: every part in one place, in order, never asking for a lower level than the last, and most of the work is in one.
  const parts = ARCS.flatMap((a) => a.parts); assert.equal(new Set(parts).size, parts.length); assert(ARCS.every((a) => a.parts.length >= 4));
  for (const a of ARCS) a.parts.forEach((id, i) => { const q = quest(id), b = quest(a.parts[i - 1]); assert(q && !q.chapter && !q.nightChapter, id); assert.deepEqual([q.arc.name, q.arc.part, q.arc.of], [a.name, i + 1, a.parts.length]); if (b) assert(q.after.includes(b.id) && b.level <= q.level && !!b.side === !!q.side, id); });
  const told = all.filter((q) => q.arc || q.chapter || q.nightChapter).length; assert(told / all.length > 0.7 && told / all.length < 0.9, 'and some is only work');
  // Somebody who did a later part before there was an order keeps it, and can still do the ones before it.
  const p = newProfile('Early'); p.xp = 1e6; p.quests.v4 = { s: 'done', g: [1, 1] }; p.quests.v1 = { s: 'done', g: [1, 1] }; assert(available(p, quest('v2'))); assert(available(p, quest('a-third-copy')));
}
{ // Missions: all come round, the same for everybody, and what is begun is kept.
  const seen = new Set(); for (let d = 0; d < Math.ceil(DAILY.length / 3); d++) drawn(DAILY, 3, d, 217).forEach((m) => seen.add(m[0])); assert.equal(seen.size, DAILY.length, 'every one comes round');
  const now = Date.UTC(2027, 0, 6, 12), p = newProfile('Missions'), b = board(p, now); assert.equal(b.filter((j) => j.group === 'Daily').length, 4); assert.equal(b.filter((j) => j.group === 'Weekly').length, 5); assert.deepEqual(board(newProfile('Else'), now).map((j) => j.id), b.map((j) => j.id));
  const id = WEEKLY.find((m) => !b.some((j) => j.id === m[0]))[0], key = b.find((j) => j.group === 'Weekly').key.split('/')[0]; p.contracts = { [id]: { key: key + '/' + id, progress: 1 } }; assert(board(p, now).some((j) => j.id === id && j.done === 1), 'one begun last version is still there');
  const s = { kills: [], zones: ['a'], loot: [], xp: 0, looted: 0, metres: 10, shots: 0, taken: 0, healed: 0, opened: 0, lifts: 0, damage: 0 }, me = { role: 'pmc', inv: makeInventory(), raidRef: { players: new Map() }, actor: {} };
  p.contracts = { tour: { key: key + '/tour', progress: 0 }, streak: { key: key + '/streak', progress: 0 } };
  const home = (map, how = 'extracted') => settleContracts(p, me, { how, map, seconds: 300, stats: structuredClone(s) }, now);
  home('checkpoint'); home('checkpoint'); assert.equal(p.contracts.tour.progress, 1, 'the same place twice is one place'); assert.equal(p.contracts.streak.progress, 2); home('freight', 'died'); assert.equal(p.contracts.streak.progress, 0); home('freight'); home('mill'); assert.equal(p.contracts.tour.progress, 3);
}
for (const q of all) for (const g of q.goals) assert(!/undefined|NaN/.test(goalText(g, String, String, (m, z) => z)), q.id);
console.log('Errands: fetched, locked, left, waited, used, thrown, called, hunted, promised events and missions passed.', DROPS.length, 'places to leave something');
