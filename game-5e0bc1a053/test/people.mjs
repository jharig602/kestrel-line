/** Bodies are made on another thread. Nobody may be missing, or be the wrong kind of person, while that goes on. */
import assert from 'node:assert/strict';

const jobs = [];
globalThis.Worker = class { constructor() { globalThis.sculptor = this; } postMessage(m) { jobs.push(structuredClone(m)); } terminate() { this.gone = true; } };
const { THREE } = await import('../client/render/surface.js');
const { initPeople, makePerson, forgetPeople, shape } = await import('../client/render/people.js');
const work = () => { for (const { key, look, me } of jobs.splice(0)) sculptor.onmessage({ data: structuredClone({ key, ...shape(look, me) }) }); };
const at = { x: 1, y: 1, z: 0, aim: 0, vx: 0, vy: 0, stance: 0, alive: true, perception: 2 }, scene = new THREE.Scene(), points = (p) => p.mesh.geometry.attributes.position.array;

initPeople([0, 0]);
assert.equal(jobs.length, 3, 'one stand-in for each kind, asked for before the raid');
// Somebody turns up before even those are made.
const early = makePerson(scene, [5, 'scav', 'shotgun-farm', null, null, null, null, 1, [], 77]);
assert(early.mesh && points(early).length, 'drawn at once all the same');
work(); early.update(at, 0.03);
assert.deepEqual(points(early), shape(early.look, false).arrays.position, 'and then as themselves');

const a = makePerson(scene, [6, 'contractor', 'carbine-line', null, 'rig-scout', null, null, 1, [], 5]), b = makePerson(scene, [7, 'scav', null, null, null, null, null, 1, [], 6]);
const other = makePerson(scene, [8, 'scav', null, null, null, null, null, 1, [], 9]);
assert(a.mesh.geometry !== b.mesh.geometry, 'a contractor never stands in as a local');
assert(b.mesh.geometry === other.mesh.geometry, 'two locals borrow the same body');
assert.equal(jobs.length, 3, 'each is asked for once'); a.update(at, 0.03); assert.equal(jobs.length, 3, 'and not again every picture');
work(); for (const p of [a, b, other]) p.update(at, 0.03);
assert(b.mesh.geometry !== other.mesh.geometry, 'then they look like nobody else');

// Changing guns: the old one stays in their hands until the new one is ready.
const before = a.mesh; a.dress([6, 'contractor', 'shotgun-farm', null, 'rig-scout', null, null, 1, [], 5]);
assert(a.mesh === before, 'no flicker in between'); work(); a.update(at, 0.03); assert(a.mesh !== before, 'and it changes');
assert.equal(a.root.children.filter((c) => c.isSkinnedMesh).length, 1, 'one mesh, no duplicate or silhouette through cover');
assert.equal(a.ghost,null);
a.update({...at,perception:1},.03);
assert.ok(a.mesh.material.depthTest && !a.mesh.castShadow);

// You are never a stand-in.
const n = jobs.length, me = makePerson(scene, [1, 'player', 'carbine-line', null, null, null, null, 2, [], 3], { me: true });
assert.equal(jobs.length, n, 'your own first body is made on the spot'); assert(!me.waiting); assert.ok(me.ghost);

// The raid ends with somebody half made, and then the thread dies in the next one.
makePerson(scene, [9, 'guard', null, null, null, null, null, 1, [], 40]); const old = jobs.splice(0); forgetPeople();
for (const j of old) sculptor.onmessage({ data: { key: j.key, ...shape(j.look, j.me) } });
initPeople([0]); const late = makePerson(scene, [10, 'guard', null, null, null, null, null, 1, [], 41]);
assert(late.waiting); sculptor.onerror(); late.update(at, 0.03); assert(!late.waiting, 'without a second thread, bodies are made here');
assert.deepEqual(points(late), shape(late.look, false).arrays.position);
console.log('Passed people: drawn at once, the right kind, then as themselves');
