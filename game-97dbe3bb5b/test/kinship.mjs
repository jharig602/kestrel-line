// As a scavenger, what makes the others turn on you: shooting them. Not an accident, not your friend, and not somebody who shot you first.
import assert from 'node:assert/strict';
import { createRaid, tickRaid, joinRaid } from '../server/raid.js';
import { recordHit } from '../server/combat.js';
import { damagePart } from '../shared/sim/health.js';
import { SIM } from '../shared/tuning.js';

function scene() {
  const raid = createRaid('checkpoint', 41, { populate: true }), said = [];
  const [a, b] = [1, 2].map((id) => joinRaid(raid, { id, rtt: 0, send(m) { if (m?.text) said.push(m.text); }, close() {} }, 'p' + id, { role: 'scav', squad: 'SQ' }));
  const locals = raid.bots.filter((q) => q.kind === 'scav' && !q.home); for (const q of raid.bots) q.actor.weapon = null;
  const wait = (s) => { for (let k = 0; k < s * SIM.HZ; k++) tickRaid(raid); };
  const shoot = (by, to, hurt = 1) => { const was = to.health.alive, r = damagePart(to.health, 'thorax', hurt, raid.rng);
    recordHit(raid, to, { ownerId: by.id, weaponId: 'carbine-line', ammoId: '545-standard', dx: 1, dy: 0, shotX: by.x, shotY: by.y }, to.x, to.y, was, { part: 'thorax', damage: r.dealt, killed: r.killed }); };
  wait(0.2); return { raid, said, a, b, locals, wait, shoot, out: (p) => raid.outlaws.has(p.actor.id) };
}
{ const s = scene(), [one, two] = s.locals; // An accident, told so, and then not an accident.
  s.shoot(s.a.actor, one.actor); s.wait(0.3); s.shoot(s.a.actor, one.actor); assert(!s.out(s.a), 'one stray burst is forgiven'); assert.equal(s.said.filter((q) => q.includes('You hit a scavenger')).length, 1, 'and you are told, once');
  s.wait(3); s.shoot(s.a.actor, two.actor); assert(s.out(s.a) && !s.out(s.b), 'another is not, and only for whoever did it'); }
{ const s = scene(), [one, two] = s.locals; // They shot first, at you or at your friend.
  s.shoot(one.actor, s.a.actor); for (let k = 0; k < 4; k++) { s.shoot(s.a.actor, one.actor); s.shoot(s.b.actor, one.actor); s.wait(2); } assert(!s.out(s.a) && !s.out(s.b), 'shooting back is allowed, for both of you');
  s.wait(20); for (let k = 0; k < 2; k++) { s.shoot(s.a.actor, one.actor); s.wait(2); } assert(s.out(s.a), 'but not for ever'); 
  for (let k = 0; k < 2; k++) { s.shoot(s.b.actor, two.actor); s.wait(2); } assert(s.out(s.b), 'nor at somebody else'); }
{ const s = scene(); for (let k = 0; k < 3; k++) { s.shoot(s.a.actor, s.b.actor); s.wait(2); } assert(!s.out(s.a), 'hitting your own friend is between the two of you'); }
console.log('Scavengers: one accident forgiven, shooting back allowed, friends not counted, anything else turns them all on you.');
