// Somebody's first raid: one line at a time, gone when they have done it, urgent ones first, and nothing for old hands.
import assert from 'node:assert/strict';
import { course, memory, LESSONS } from '../client/ui/firstSteps.js';
const shelf = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const fresh = () => ({ now: 1000, me: { x: 0, y: 0, aim: 0, stance: 0, sprinting: false, weapon: { mag: 30 }, reserve: 60 }, pred: { health: { leg: { bleed: 0 } } }, searched: new Set(), near: null, bagOpen: false, box: null, kg: 5, exitHere: null, mapOpen: false, hitAt: 0 });
const store = shelf(), mind = memory(store), run = course(mind); let s = fresh();
const step = (ms = 100, f) => { s.now += ms; f?.(s); return run.see(s); };
const until = (id, f, most = 200) => { for (let i = 0; i < most; i++) { const l = step(100, f); if (l?.id === id && !l.ticked) return; } assert.fail(`never came to ${id}`); };

assert.equal(run.see(s).id, 'walk');
for (let i = 0; i < 80 && !mind.has('walk'); i++) step(100, (q) => q.me.x += 0.1);
assert.ok(mind.has('walk')); assert.equal(step(100).ticked, true, 'a tick first');
until('look'); until('run', (q) => q.me.aim += 0.3); until('low', (q) => q.me.sprinting = true);
s.me.sprinting = false; until('find', (q) => q.me.stance = 1); s.me.stance = 0;

// Bleeding cannot wait, and once it is seen to, the job is back.
s.pred.health.leg.bleed = 1; assert.equal(step().id, 'bleed'); s.pred.health.leg.bleed = 0; assert.deepEqual(step(), { id: 'bleed', ticked: true }); until('find');
s.me.weapon.mag = 0; assert.equal(step().id, 'reload'); s.me.weapon.mag = 30; step(); until('find');

s.near = { verb: 'Search', name: 'Crate' }; until('search'); s.searched.add(1); s.bagOpen = true; s.box = { id: 1 }; until('take');
assert.equal(step().id, 'take', 'opening it is not taking'); step(100, (q) => q.kg += 0.4); assert.ok(mind.has('take'));
s.bagOpen = false; s.box = s.near = null; until('map'); s.mapOpen = true; step(); s.mapOpen = false; for (let i = 0; i < 20; i++) step(); assert.equal(step(), null, 'quiet until there is something to say');
for (const i of [2, 3, 4]) s.searched.add(i); until('leave'); s.exitHere = {}; step(); assert.ok(mind.has('leave'));

// Kept, and not told twice.
const again = course(memory(store)); s = { ...fresh(), now: 9e6 }; assert.equal(again.see(s), null);
// Not heeded: the next one gets its turn, and it is not written down as learnt.
{ const lazy = memory(shelf()), c = course(lazy); s = fresh(); c.see(s); s.now += 31000; c.see(s); s.now += 100; assert.equal(c.see(s).id, 'look'); assert.ok(!lazy.has('walk')); }
// With the tag showing the way, only what it does not say, and not before they have set off.
{ const c = course(memory(shelf())); s = { ...fresh(), guided: true }; assert.equal(c.see(s), null); for (let i = 0; i < 60; i++) { s.now += 100; s.me.x += 0.1; c.see(s); } assert.equal(c.see(s).id, 'look'); s.pred.health.leg.bleed = 1; assert.equal(c.see(s).id, 'look'); }
// Dead or down there is nothing to press.
{ const c = course(memory(shelf())); s = fresh(); s.dead = true; assert.equal(c.see(s), null); }
// Three raids, unless asked for or refused.
const m = memory(shelf()); assert.ok(m.wanted(0) && m.wanted(3) && !m.wanted(4) && !m.wanted(Infinity)); m.set(true); assert.ok(m.wanted(40)); m.set(false); assert.ok(!m.wanted(0));
const broken = memory({ getItem: () => '{"known":7', setItem() { throw Error('full'); } }); broken.learn('walk'); assert.ok(broken.has('walk'));
for (const l of LESSONS) assert.ok(l.text.length < 90 && (!l.keys || l.touch), l.id);
console.log(LESSONS.length, 'first steps passed');
