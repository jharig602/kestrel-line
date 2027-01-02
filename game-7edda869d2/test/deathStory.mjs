// What somebody is told after they are killed (asked for by the user): who, from where, with what, who was with them, and the last half minute. Nothing they were not shown,
// no name they had not read off a tag, and nothing about it in the save. Also: guards and a rival team do not make peace while a player is in the middle of it.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { BTN } from '../shared/sim/commands.js';
import { createRaid, joinRaid, tickRaid, acceptCommands } from '../server/raid.js';
import { makeKit } from '../server/loot.js';
import { makeRng } from '../shared/core/rng.js';
import { SIM, STORY } from '../shared/tuning.js';
import { account, struck, noticed, leftover } from '../server/story.js';
import { useStore } from '../server/profiles.js';
useStore({ read: () => null, write() {} });

const looks = (a) => [a.id, a.kind];
/** A player in a raid with nobody in it, and people who can be put beside them. */
function scene(friends = 0) {
  const r = createRaid('checkpoint', 11, { populate: false }), join = (id) => joinRaid(r, { id, send() {} }, 'P' + id, { inv: makeKit('contractor', makeRng(4), null, 0, 0), role: 'pmc', squad: friends ? 's' : null, profileId: 'p' + id, perks: { money: 0 } });
  const p = join(1), a = p.actor, mates = Array.from({ length: friends }, (_, i) => join(i + 2));
  const foe = (id, kind, squad, dx, dy = 0) => { const o = { id, kind, name: 'Name' + id, x: a.x + dx, y: a.y + dy, z: a.z, alive: true, health: { down: false }, weapon: { id: 'smg-kite' }, level: 9 }; r.world.actors.set(id, o); r.squads.set(id, squad); return o; };
  const see = (...who) => { p.fight.reelAt = -99; noticed(r, p, new Map(who.map(([o, level]) => [o.id, level])), looks); };
  const hit = (o, dmg, extra = {}, seen = true) => struck(r, p, o, { weaponId: 'smg-kite', ammoId: '10-standard' }, { part: 'thorax', damage: dmg, ...extra }, seen);
  return { r, p, a, mates, foe, see, hit, end: (id) => account(r, p, id, looks, leftover(p)) };
}

{ // Three of a team: one kills them, one is seen, one never is.
  const s = scene(), killer = s.foe('k', 'contractor', 77, 9), other = s.foe('o', 'contractor', 77, 0, 9), hidden = s.foe('h', 'contractor', 77, 30), lone = s.foe('l', 'scav', 5, -8);
  s.see([killer, 2], [other, 2], [lone, 1]); s.hit(killer, 30, { bleed: 1 }); s.hit(other, 10, { blocked: true, armourId: 'rig-canvas' }); s.hit(killer, 40);
  const t = s.end('k'), words = JSON.stringify(t);
  assert.equal(t.foes[0].name, 'Namek'); assert.deepEqual([t.foes[0].hits, t.foes[0].dmg, t.foes[1].stopped], [2, 70, 1]); assert.equal(t.foes[1].name, null, 'named somebody whose tag they never read');
  assert.equal(t.theirs.length, 1, 'counts only the ones they had seen'); assert.deepEqual([t.theirs[0].gun, t.theirs[0].dead, t.theirs[0].name], ['smg-kite', false, null]); assert(!words.includes('Nameh') && !words.includes('Nameo'), 'said more than they knew');
  assert(t.apart > 80 && t.apart < 100, 'from two sides: ' + t.apart); assert.deepEqual(t.reel.at(-1)[6].map((q) => [q[0], q[4]]), [[0, 1], [1, 1], [-2, 0]]);
  // One of them goes down to this player. The gun is known, the name is not, until the pockets have been gone through.
  s.p.fight.got.add('o'); s.r.names.set('o', { name: 'Nameo' }); s.r.ground.set('co', { known: new Map([[s.a.id, 3]]) }); let q = s.end('k').theirs[0]; assert.deepEqual([q.dead, q.got, q.name, q.gun], [true, true, null, 'smg-kite']);
  s.r.ground.get('co').known.set(s.a.id, 4); q = s.end('k'); assert.equal(q.theirs[0].name, 'Nameo'); assert.equal(q.foes[1].name, 'Nameo');
}
{ // A friend is still out there: nothing they could pass on. Alone, they may know where it came from.
  for (const friends of [1, 0]) { const s = scene(friends), k = s.foe('k', 'contractor', 77, 21); s.hit(k, 90, {}, false); const t = s.end('k'); assert.equal(t.foes[0].x === null, !!friends, friends ? 'told where somebody unseen was, with a friend still in there' : 'did not say where it came from'); assert.equal(t.yours, friends); assert.equal(t.stands === null, !!friends); }
}
{ // It stays small, and old hits drop out of it.
  const s = scene(), k = s.foe('k', 'boss', 7, 6); for (let i = 0; i < 300; i++) { s.hit(k, 1); s.see([k, 2]); } assert(s.p.fight.log.length <= STORY.KEEP && s.p.fight.reel.length <= STORY.REEL); assert(JSON.stringify(s.end('k')).length < 16000, 'too much to send: ' + JSON.stringify(s.end('k')).length);
  const far = scene(), o = far.foe('o', 'scav', 3, 6), z = far.foe('z', 'scav', 4, 6); far.hit(o, 5); far.r.world.tick += (STORY.WINDOW + 5) * SIM.HZ; far.hit(z, 80); assert.deepEqual(far.end('z').foes.map((f) => f.name), ['Namez']); assert.equal(scene().end('nobody'), null);
}
{ // The real thing: somebody in a real raid stands beside the boss's people until it is over for them.
  let story = null, ended = null;
  for (let seed = 3; seed < 9 && !story; seed++) {
    const r = createRaid('checkpoint', seed, { populate: true }), conn = { id: 1, rtt: 40, send() {} }, inv = makeKit('contractor', makeRng(4), null, 0, 0), p = joinRaid(r, conn, 'T', { inv, role: 'pmc', profileId: 'me', perks: { money: 0 } });
    r.onEnd = (q, d) => { ended = d; story = d.detail.story; }; for (let i = 0; i < 60 && !r.bots.length; i++) tickRaid(r); const near = r.bots.find((b) => b.actor.kind === 'guard') || r.bots.find((b) => b.actor.kind === 'contractor'); if (!near) continue; Object.assign(p.actor, { x: near.actor.x + 2, y: near.actor.y, z: near.actor.z });
    for (let i = 0; i < 90 * SIM.HZ && !p.over; i++) { const t = r.bots.find((b) => b.actor.id === p.fight.log.at(-1)?.id)?.actor; acceptCommands(r, conn, [{ seq: i + 1, mx: 0, my: 0, aim: t ? Math.atan2(t.y - p.actor.y, t.x - p.actor.x) : 0, buttons: t && i % 12 < 4 ? BTN.FIRE : 0 }]); tickRaid(r); }
  }
  assert(story, 'nobody ever killed them, or nothing was said about it'); assert.equal(ended.how, 'killed'); assert(story.foes[0].name && story.looks && story.reel.length > 5 && story.events.length, 'half a story'); assert(story.reel.every((f) => f[6].every((q) => Number.isFinite(q[1]))));
  if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify({ ...ended, map: 'checkpoint', role: 'pmc', levelUp: 0, story, loot: [], detail: { ...ended.detail, story: undefined } }));
}
{ // The list on the death screen called Hawks rival Vipers.
  const r = createRaid('checkpoint', 3, {}), p = joinRaid(r, { id: 1, send() {} }, 'One', { profileId: 'a' }), o = { id: 77, kind: 'contractor', name: 'H', hawk: true, x: 5, y: 5, z: 0 };
  struck(r, p, o, {}, { part: 'thorax', damage: 9 }, true); assert.equal(p.fight.log.at(-1).who.hawk, true); o.hawk = false; struck(r, p, o, {}, { part: 'thorax', damage: 9 }, true); assert(!p.fight.log.at(-1).who.hawk);
}
console.log('Passed death story: who, from where, with what, who they saw, and nothing more than that.');
process.exit(0);
