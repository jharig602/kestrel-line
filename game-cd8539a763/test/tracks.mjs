// Tracks in the snow: who leaves them, how deep, how they fill in, who sees them, and that whoever goes carefully leaves nothing to follow.
import assert from 'node:assert/strict';
import { TRACKS, SIM } from '../shared/tuning.js';
import { STANCE } from '../shared/sim/actor.js';
import { createRaid, joinRaid, tickRaid } from '../server/raid.js';
import { makeInventory } from '../shared/items/inventory.js';
import { depth, faded, reads, stepTracks, treadOn } from '../server/tracks.js';
import { readTracks, ageTracks } from '../client/tracks.js';
import { outdoors } from '../server/ai/murk.js';
const walk = (kg, k = {}) => depth({ stance: STANCE.STAND, sprinting: false, ...k }, kg);
assert(walk(45) > walk(25) && walk(25) > walk(10) && walk(12, { stance: STANCE.CROUCH }) < TRACKS.READ && walk(12) < TRACKS.READ && walk(30) >= TRACKS.READ);
const make = (day) => { const got = [], r = createRaid('blackpine', 5, { startDay: day, startMinute: 720 }), p = joinRaid(r, { id: 1, send(m) { if (m.tracks) got.push(...m.tracks); } }, 'One', { inv: makeInventory(), profileId: 'a' }); return { r, p, got }; };
const snow = make(20), { r, p } = snow; for (let i = 0; i < SIM.HZ; i++) tickRaid(r); assert(r.cover > 0.5, 'white in January');
const them = { squad: 9, actor: { ...p.actor, id: 999, alive: true, z: 0, health: { down: false }, sprinting: true } };
// Round in front of them, wherever the ground is open.
const trot = (raid, kg) => { const a = p.actor; them.trod = null; for (let k = 0; k < 60; k++) { them.actor.x = a.x + Math.cos(a.aim + (k - 30) / 40) * 4; them.actor.y = a.y + Math.sin(a.aim + (k - 30) / 40) * 4; if (outdoors(raid.map, them.actor)) treadOn(raid, them, kg); } };
trot(r, 35); assert(r.prints.length >= 2, 'prints'); assert(r.prints.every((d) => reads(r, d))); stepTracks(r); assert(snow.got.length >= 1, 'seen'); const before = snow.got.length; stepTracks(r); assert.equal(snow.got.length, before, 'told once');
const d = r.prints[0]; r.falling = 1; r.coverAt = 1e9; for (let i = 0; i < TRACKS.BURIED * 2; i++) stepTracks(r); assert(!r.prints.includes(d) && faded(r, d) === 1, 'filled in by heavy snow');
const july = make(200); for (let i = 0; i < SIM.HZ; i++) tickRaid(july.r); them.trod = null; trot(july.r, 35); assert(!july.r.prints?.length, 'no prints on grass');
const list = readTracks([], { tracks: [[0, 1, 2, 0, 0, 0.5, 0.2], [1, 1, 3, 0, 0, 1, 0.9]], fill: 0.01 }, 1000); assert.deepEqual(list.map((t) => t.kind), ['step', 'blood']); ageTracks(list, 21000); assert.equal(list.length, 1); assert(Math.abs(list[0].fade - 0.4) < 1e-9);
console.log('Prints by weight, filled by snow, told once, none in summer.'); process.exit(0);
