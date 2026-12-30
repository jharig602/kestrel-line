// The menu in a raid: it says what you already know, costs nothing by accident, and never holds you while somebody is shooting.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { makeInventory, addToGrid } from '../shared/items/inventory.js';
import { makeItem } from '../shared/items/registry.js';
import { PARTS } from '../shared/items/body.js';
import { loadMap } from '../shared/world/maps/index.js';

class El {
  constructor(tag) { Object.assign(this, { tagName: tag.toUpperCase(), nodeType: 1, kids: [], className: '', style: { setProperty() {} }, dataset: {}, attrs: {}, hidden: false }); }
  get classList() { const all = () => new Set(this.className.split(' ').filter(Boolean)), put = (s) => { this.className = [...s].join(' '); }; return { contains: (c) => all().has(c), toggle: (c, on) => { const s = all(); if (on) s.add(c); else s.delete(c); put(s); } }; }
  get textContent() { return this.kids.map((k) => (k.nodeType ? k.textContent : k)).join(''); } set textContent(v) { this.kids = [String(v)]; }
  append(...k) { this.kids.push(...k); } replaceChildren(...k) { this.kids = k.map((q) => (q?.nodeType ? q : String(q))); } setAttribute(k, v) { this.attrs[k] = v; }
  tree() { return this.kids.flatMap((k) => (k.nodeType ? [k, ...k.tree()] : [])); } querySelectorAll() { return this.tree().filter((e) => e.tagName === 'BUTTON'); }
  click() { this.onclick?.(); }
}
globalThis.document = { createElement: (t) => new El(t), createElementNS: (_, t) => new El(t), querySelectorAll: () => [], documentElement: new El('html'), addEventListener() {} };
const { raidMenu } = await import('../client/ui/raidMenu.js'), { atRisk, jobsHere, waysOut } = await import('../client/ui/pauseFacts.js');

// What giving up costs.
const inv = makeInventory(), gun = inv.equip.primary = makeItem('smg-rattle'), hat = makeItem('l-doge'), kept = makeItem('l-btc');
assert(addToGrid(inv.pockets, hat) && addToGrid(inv.secure, kept));
const risk = atRisk(inv, [gun.uid, kept.uid, 'something at home']);
assert.equal(risk.lost, 2); assert.equal(risk.insured, 1, 'only what is lost counts as insured'); assert.equal(risk.safe, 1); assert(risk.worth > 0); assert.equal(atRisk(null), null);

// Jobs: one line each, what is left first, and pinned before the rest.
const step = (group, over) => ({ kind: 'quest', group, name: group, side: 'contractor', text: 'do it', count: '0/1', ...over });
const jobs = jobsHere([step('a', { next: true }), step('b', { done: true }), step('b', { next: true, summary: true, text: 'Extract alive' }), step('c', { next: true, starred: true }), step('a', { done: true }), { kind: 'event', group: 'x', name: 'x' }]);
assert.deepEqual(jobs.map((q) => q.name), ['c', 'a', 'b']); assert.equal(jobs[2].met, true); assert.deepEqual([jobs[1].done, jobs[1].of], [1, 2]);

// Exits: the one you picked, then open ones from near to far, then shut ones.
const me = { x: 10, y: 10, z: 0 }, exits = [{ name: 'shut', x: 11, y: 10, z: 0, blocked: 'Opens in 2:00' }, { name: 'far', x: 60, y: 10, z: 0 }, { name: 'near', x: 10, y: 30, z: 0 }, { name: 'down', x: 90, y: 10, z: 3, pinned: true }];
const ways = waysOut(exits, me, 3); assert.deepEqual(ways.map((e) => e.name), ['down', 'near', 'far', 'shut']); assert.equal(ways[0].floor, -1, 'the last floor of a map with a basement is under the others'); assert.equal(ways[2].way, 90, 'east is to the right');

// An exit 95 m away must not be preferred over one 102 m away. A route
// ending at an exit uses the same estimate, even when selected via a quest.
const { exitRow, routeCard, routeRange } = await import('../client/ui/exfil.js');
const gate={x:112,y:10,z:0,name:'Gate'},yard={...gate,x:105,name:'Yard'};
assert.deepEqual(waysOut([gate,yard],me,3).map(e=>e.name),['Gate','Yard']);
for(const e of [gate,yard]){
  assert.match(exitRow(e,0,me).textContent,/~100 m/);
  assert.match(routeCard(e,0,me,()=>{}).textContent,/~100 m/);
}
assert.match(exitRow(gate,0,me,{metres:128}).textContent,/~125 m/);
assert.match(exitRow({...gate,blocked:'Opens in 2:00'},0,me).textContent,/Opens in 2:00/);
assert.equal(routeRange({task:true,exitId:'gate'},102),'~100 m');
assert.equal(routeRange({task:true},102),'102 m');
assert.equal(routeRange(gate,0),'Nearby');
assert.equal(routeRange(gate,12.49),'Nearby');
assert.equal(routeRange(gate,12.5),'~25 m');

// The page itself.
const health = Object.fromEntries(PARTS.map((p) => [p, { hp: 30, max: 30, bleed: 0 }])), map = loadMap('checkpoint'), did = [];
let state = { map, place: 'Yard', left: 3000, total: 6000, me: { ...me, food: 80, water: 20 }, health, blood: 100, exits, tasks: [step('a', { next: true })], mates: [], inv, insured: [gun.uid], hitAt: -Infinity };
const open = (over = {}) => raidMenu({ local: false, resume: () => did.push('resume'), leave: () => did.push('leave'), info: () => state, go: { map: () => did.push('map'), journal: () => did.push('journal'), bag: () => did.push('bag') }, ...over });
const screen = open(), button = (text) => screen.tree().find((e) => e.tagName === 'BUTTON' && e.textContent.startsWith(text)), buttons = () => screen.tree().filter((e) => e.tagName === 'BUTTON');
assert.equal(buttons()[0].textContent, 'Resume raid', 'the way back is the first thing on it'); assert.equal(buttons().at(-1).textContent, 'Give up', 'and leaving is the last');
for (const text of [map.name, 'Yard', '1:40', 'near', 'Opens in 2:00', 'do it', '20%']) assert(screen.textContent.includes(text), text);
for (const [text, what] of [['Map', 'map'], ['Tasks', 'journal'], ['Bag', 'bag'], ['Resume raid', 'resume']]) { button(text).click(); assert.equal(did.pop(), what); }

assert(!/false|undefined|null|NaN/.test(screen.textContent), 'nothing left over from a condition: a browser writes out what it is handed');

// It goes on being true, and the buttons under your finger are never swapped for others.
const before = buttons(); state = { ...state, left: 1500 }; let now = performance.now() + 1000; screen.tick(now);
assert(screen.textContent.includes('0:50')); assert.deepEqual(buttons(), before);
state = { ...state, hitAt: now + 200 }; screen.tick(now += 300); assert(screen.classList.contains('under-fire')); assert(screen.textContent.includes('You are being hit'));
screen.tick(now += 6000); assert(!screen.classList.contains('under-fire'), 'old news goes away'); assert.deepEqual(buttons(), before);

// Giving up takes two different buttons and says what it costs. Back goes one step at a time.
button('Give up').click(); assert.deepEqual(did, []); assert.equal(buttons()[0].textContent, 'Stay in raid'); for (const text of ['2 items', '1 of those', '1 item you keep']) assert(screen.textContent.includes(text), text);
screen.tick(now += 1000); assert(button('Confirm and leave'), 'it stays put while you read'); screen.back(); assert.deepEqual(did, []); assert(button('Resume raid')); screen.back(); assert.equal(did.pop(), 'resume');
button('Give up').click(); button('Confirm and leave').click(); assert.equal(did.pop(), 'leave');
const borrowed = open({ local: true }); borrowed.tree().find((e) => e.textContent === 'Give up').click(); assert(borrowed.textContent.includes('loot from this run')); assert(!borrowed.textContent.includes('Insured'), 'a Roughneck has nothing of their own out there');

// It is handed nothing about anybody the server has not shown you, other than your own squad.
const main = readFileSync(new URL('../client/main.js', import.meta.url), 'utf8'), info = main.slice(main.indexOf('const pauseInfo'), main.indexOf('function endPause'));
assert(info.length > 100 && !/others|remotes|people|actors/.test(info));
console.log('Passed pause menu: what it says, what it costs, and one press back to the raid.');
