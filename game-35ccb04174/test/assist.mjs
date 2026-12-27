import assert from 'node:assert/strict';
import { makeAssist, strengths } from '../client/aimAssist.js';
import { floorsFromAscii } from '../shared/world/floors.js';
import { TEAM } from '../shared/sim/actor.js';
import { SEEN } from '../shared/sim/vision.js';
import { angleDelta } from '../shared/core/mathx.js';
import { practice } from '../client/practice.js';
import { newProfile } from '../server/profiles.js';

const me = { id: 1, x: 12.5, y: 5.5, z: 0 };
const o = { id: 2, x: 22.5, y: 5.5, z: 0, alive: true, perception: SEEN.SEEN };
const latest = { ...o, tick: 13 };
const pred = { serverTick: 13, remotes: new Map([[2, { samples: [latest] }]]) };
const open = '.'.repeat(26);
const floor = row => ({ floors: floorsFromAscii([[...Array(5).fill(open), row, ...Array(5).fill(open)]]) });
const project = () => [320, 150, true];
const view = { level: {map: floor(open)}, project, w: 667, h: 375, looks: new Map() };
const assist = makeAssist();
const raw = .05;
const steer = (angle = raw, role = 'pmc', strength = strengths.Medium) =>
  assist.steer(angle, strength, me, [o], pred, view, role);

let previous = .06;
for (const strength of Object.values(strengths)) {
  assist.reset();
  let result;
  for (let i = 0; i < 40; i++) result = steer(raw, 'pmc', strength);
  assert.ok(result < previous && result > 0);
  previous = result;
}
assert.equal(steer(.36), .36);
assert.ok(Math.abs(steer(.08, 'pmc', strengths.High) - (.08 - Math.PI / 150)) < 1e-8, 'first step capped'); // 1.2 degrees at 30 Hz
assert.ok(steer(-raw) < 0);
o.y += .4;
assert.ok(steer(0) > 0);
o.y -= .4;
for (const [object, key, value] of [
  [o, 'alive', false], [latest, 'alive', false], [o, 'z', 1], [latest, 'z', 1],
  [latest, 'perception', SEEN.AWARE], [o, 'perception', SEEN.AWARE], [latest, 'tick', 12],
  [view, 'project', () => [680, 100, true]], [view, 'project', () => [250, 120, false]],
  [view.level, 'map', floor('.'.repeat(17) + '#' + '.'.repeat(8))],
]) {
  assert.ok(steer() < raw);
  const old = object[key];
  object[key] = value;
  assert.equal(steer(), raw, key);
  object[key] = old;
}
assert.equal(steer(raw, 'scav'), raw);
const look = [];
view.looks.set(2, look);
look[7] = TEAM.SCAVENGER;
assert.equal(steer(raw, 'scav'), raw);
look[7] = TEAM.CONTRACTOR;
assert.ok(steer(raw, 'scav') < raw);
o.x = 2.5;
Object.assign(latest, o);
const seam = -Math.PI + .03;
assert.ok(Math.abs(angleDelta(steer(seam), Math.PI)) < .03);

const profile = newProfile('Practice');
profile.stations.range = 2;
for (const mode of ['Paper', 'Steel', 'Moving', '20 s drill']) {
  const sim = practice(profile, profile.inv.equip.primary, mode);
  view.level.map = sim.world.map;
  view.project = x => [x * 30, 150, true]; // At this zoom only the 10 m row is on screen.
  assist.reset();
  const result = assist.steer(raw, strengths.Medium, sim.actor, [], null, view, 'practice', sim);
  assert.ok(result > 0 && result < raw);
  assert.equal(sim.score.shots, 0);
}
console.log('Passed assist strengths, reversals, visibility, neutral scavengers and all range modes.');
