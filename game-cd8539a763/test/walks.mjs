// Where you and the people with you walked goes in the raid log, the page draws it, and the file you pass on names nobody.
import assert from 'node:assert/strict';
import { addTo, newTrail, readTrail, thinTrail } from '../shared/data/trail.js';
import { makeRng } from '../shared/core/rng.js';
import { passOn } from '../shared/data/raidlog.js';
import { heatOf, linesOf } from '../client/ui/whereabouts.js';
import { useStore } from '../server/profiles.js';
import { hello, ask } from '../server/session.js';
import { hire, tickRaid } from '../server/raid.js';
import { report } from '../server/record.js';
import { SIM, TRAIL } from '../shared/tuning.js';

// Letters and back, through stairs, long jumps and standing still.
const rng = makeRng(5), t = newTrail(), went = []; let at = { x: 100, y: 60, z: 0 };
for (let i = 0; i < 600; i++) {
  if (rng.chance(0.03)) at = { x: rng.int(0, 255), y: rng.int(0, 159), z: rng.int(0, 4) }; else if (rng.chance(0.6)) at = { ...at, x: Math.max(0, Math.min(255, at.x + rng.int(-14, 14))), y: Math.max(0, Math.min(159, at.y + rng.int(-14, 14))) };
  went.push([at.x, at.y, at.z]); addTo(t, { x: at.x + 0.4, y: at.y + 0.9, z: at.z });
}
assert.deepEqual(readTrail(t.text), went); assert(t.text.length < 1500, `short: ${t.text.length}`);
assert.deepEqual(readTrail(thinTrail(t.text, 5)), went.filter((_, i) => i % 5 === 0));
for (const bad of [null, 7, '', '?', '!A', '!AAAAA#', 'zz']) assert(Array.isArray(readTrail(bad)));

// A real raid, with somebody hired and somebody in the same squad.
const files = new Map(); useStore({ read: (f) => files.get(f) ?? null, write: (f, v) => { files.set(f, v); } });
const conn = () => { const sent = []; return { id: Math.random(), rtt: 0, sent, send(m) { sent.push(m); }, close() {} }; };
const one = conn(), two = conn(); hello(one, { name: 'Ann Real' }); hello(two, { name: 'Bob Real' });
ask(one, { op: 'deploy', map: 'checkpoint' }); const raid = one.raid, me = raid.players.get(one.id);
ask(two, { op: 'deploy', map: 'checkpoint' }); const other = two.raid.players.get(two.id); other.role = 'pmc';
for (const b of raid.bots.splice(0)) raid.drivers.delete(b.actor.id);
me.squad = 'us'; const hand = hire(raid, me, { level: 3 });
// The second one is put in the first one's raid the short way: only what the log looks at.
other.squad = 'us'; other.side = me.side; raid.squads.set(other.actor.id, me.side); raid.players.set(two.id, other); raid.drivers.set(other.actor.id, other); raid.world.actors.set(other.actor.id, other.actor); other.raidRef = raid;
for (let i = 0; i < SIM.HZ * 15; i++) { me.actor.x += 0.02; me.actor.vx = me.actor.vy = 0; tickRaid(raid); }
raid.onHit(hand.actor, { ownerId: me.actor.id }, { damage: 0, part: 'thorax' }, 0);
raid.onHit(me.actor, { ownerId: other.actor.id }, { damage: 5, part: 'thorax' }, 0);
const die = (p) => { p.actor.health.alive = false; p.actor.alive = false; tickRaid(raid); };
die(me); let row = report(one.profile).raids[0];
assert.equal(row.how, 'killed'); assert(readTrail(row.way).length >= 15 / TRAIL.EVERY, 'their own way'); assert(row.spots.some(([k]) => k === 'b') && row.spots.some(([k]) => k === 'd'), 'where they fought, and fell');
const bob = () => report(one.profile).raids[0].mates.find((m) => !m.hired), help = row.mates.find((m) => m.hired);
assert(help?.way && help.name === hand.name, 'whoever was hired'); assert(bob()?.way, 'and the friend'); assert.equal(bob().how, 'in raid', 'who is still in there'); assert.equal(bob().dealt, 5);
die(other); assert.equal(bob().how, 'killed', 'and once that is over, the first one is told'); assert.equal(report(two.profile).raids[0].mates.find((m) => !m.hired).how, 'killed');

// What leaves the game has no names in it.
const mine = report(one.profile), text = JSON.stringify(passOn(mine));
assert(!/Real/.test(text) && !text.includes(hand.name) && !text.includes(one.profile.id) && !text.includes(two.profile.id)); assert(/"Teammate 1"/.test(text) && /"Hired 1"/.test(text)); assert(JSON.stringify(mine).includes('Bob Real'), 'the page itself still has them');

// Heat is where they were, and only of whoever was asked for.
const all = linesOf(mine.raids), heat = heatOf(raid.map.w, raid.map.h, all); assert.equal(all.length, 3); assert.equal(linesOf(mine.raids, 'you').length, 1); assert.equal(linesOf(mine.raids, 'mates').length, 2);
const [x, y] = readTrail(mine.raids[0].way)[0]; assert(heat[y * raid.map.w + x] > 0.2); assert.equal(heatOf(10, 10, []), null);

// Forty raids on, the way is rougher and the others' is gone, but not what they did. An old log without any of it is read as before.
const file = `raids/${one.profile.id}.json`, kept = JSON.parse(files.get(file))[0]; files.set(file, JSON.stringify(Array.from({ length: 60 }, (_, i) => ({ ...structuredClone(kept), at: i }))));
const three = conn(); one.close(); hello(three, { token: one.profile.token || one.profile.id }); ask(three, { op: 'deploy', map: 'checkpoint', role: 'scav', i: 'go' }); const again = three.raid;
assert(again && again !== raid, `in another raid: ${JSON.stringify(three.sent.filter((m) => m.err))}`); { const p = again.players.get(three.id); tickRaid(again); p.actor.health.alive = false; p.actor.alive = false; tickRaid(again); }
const list = report(three.profile).raids; assert(list[0].rough === TRAIL.THIN && list[0].way.length < kept.way.length && !list[0].mates[0].way && list[0].mates[0].kills !== undefined); assert.equal(list.at(-2).way, kept.way);
console.log(`Trails, teammates, heat and a nameless export passed (${row.way.length} letters for 15 seconds, ${JSON.stringify(kept).length} for a raid)`);
