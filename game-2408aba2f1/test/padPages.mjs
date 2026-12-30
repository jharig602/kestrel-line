// With a controller: a page starts you somewhere, closing one puts you back, the triggers hop between its parts, and a list can be picked from.
import assert from 'node:assert/strict';
// A page made of boxes, with only as much of a browser as the pointer asks for.
let all = [], order = 0;
class El {
  constructor(tag, cls = '', r = [0, 0, 0, 0], text = '') { Object.assign(this, { tagName: tag.toUpperCase(), kids: [], parentElement: null, r, own: text, dataset: {}, style: {}, isConnected: false, disabled: false, hidden: false, n: order++, listeners: {}, clicks: 0 }); this.set = new Set(cls.split(' ').filter(Boolean)); }
  get className() { return [...this.set].join(' '); } set className(v) { this.set = new Set(v.split(' ').filter(Boolean)); }
  get classList() { const s = this.set; return { add: (c) => s.add(c), remove: (c) => s.delete(c), contains: (c) => s.has(c), toggle: (c, on) => (on ? s.add(c) : s.delete(c)) }; }
  get textContent() { return this.own + this.kids.map((k) => k.textContent).join(''); } set textContent(v) { this.own = v; }
  append(...k) { for (const e of k) { e.parentElement = this; this.kids.push(e); e.join(this.isConnected); } } join(on) { this.isConnected = on; if (on) this.n = order++; for (const k of this.kids) k.join(on); }
  remove() { if (this.parentElement) this.parentElement.kids = this.parentElement.kids.filter((k) => k !== this); this.join(false); }
  getBoundingClientRect() { const [left, top, width, height] = this.r; return { left, top, width, height, right: left + width, bottom: top + height }; }
  contains(e) { for (; e; e = e.parentElement) if (e === this) return true; return false; }
  is(q) { const p = q.trim().split(/(?=[>\s])/).reduce((a, s) => a + s, '').split(/\s+|(?=>)/).map((s) => s.replace('>', '')).filter(Boolean), last = p.at(-1), one = (e, s) => { if (/:|\[/.test(s)) return false; const [t, ...c] = s.split('.'); return (!t || e.tagName === t.toUpperCase()) && c.every((k) => e.set.has(k)); }; if (!one(this, last)) return false; let e = this.parentElement; for (const s of p.slice(0, -1).reverse()) { while (e && !one(e, s)) e = e.parentElement; if (!e) return false; e = e.parentElement; } return true; }
  matches(q) { return q.split(',').some((s) => this.is(s)); }
  closest(q) { for (let e = this; e; e = e.parentElement) if (e.matches(q)) return e; return null; }
  tree() { return this.kids.flatMap((k) => [k, ...k.tree()]); }
  querySelectorAll(q) { return this.tree().filter((e) => e.matches(q)); } querySelector(q) { return this.querySelectorAll(q)[0] || null; }
  getAttribute() { return null; } dispatchEvent(e) { this.listeners[e.type]?.(e); return true; } click() { this.clicks++; this.onclick?.(); } focus() {} scrollIntoView() {}
}
const doc = new El('html'), body = new El('body', '', [0, 0, 1280, 800]); doc.isConnected = true; doc.append(body);
globalThis.document = Object.assign(doc, { body, documentElement: doc, createElement: (t) => new El(t), elementFromPoint: (x, y) => body.tree().filter((e) => e.isConnected && !e.set.has('pad-pointer') && x >= e.r[0] && x <= e.r[0] + e.r[2] && y >= e.r[1] && y <= e.r[1] + e.r[3]).sort((a, b) => a.n - b.n).at(-1) || body });
Object.assign(globalThis, { innerWidth: 1280, innerHeight: 800, window: globalThis, PointerEvent: class { constructor(t, o) { Object.assign(this, o, { type: t }); } }, KeyboardEvent: class { constructor(t, o) { Object.assign(this, o, { type: t }); } }, Event: class { constructor(t) { this.type = t; } }, dispatchEvent() {}, getComputedStyle: () => ({}) });
const { makePointer } = await import('../client/padpointer.js'); const { MENU } = await import('../client/padmap.js'); const { PAD } = await import('../shared/tuning.js');
let backs = 0; const pointer = makePointer({ back: () => backs++, close() {}, cell: () => 44 });
let was = new Set(); const step = (...keys) => { const now = new Set(keys); pointer.step(1 / 60, { l: [0, 0], r: [0, 0], on: (k) => now.has(k), edge: (k) => now.has(k) && !was.has(k), off: (k) => !now.has(k) && was.has(k) }); was = now; };
const tap = (k) => { step(k); step(); step(); }, over = () => body.tree().find((e) => e.set.has('pad-over'))?.textContent ?? null;
const btn = (t, x, y, cls = '') => new El('button', cls, [x, y, 80, 30], t);

const menu = new El('div', 'menuscreen', [0, 0, 1280, 800]), page = new El('div', 'page', [0, 60, 1280, 740]), left = new El('div', 'scroll', [0, 60, 600, 740]), right = new El('div', 'scroll', [640, 60, 600, 740]);
menu.dataset.section = 'one'; body.append(menu); menu.append(btn('Nav', 10, 10), page); page.append(left, right); left.append(btn('A', 10, 100), btn('B', 10, 150)); right.append(btn('C', 650, 100), btn('D', 650, 150));
step('press'); assert.equal(over(), 'A', 'it starts on the page and not on the bar over it'); step(); step(); assert.equal(left.kids[0].clicks, 0, 'the press that wakes it presses nothing');
tap('down'); assert.equal(over(), 'B'); tap('partNext'); assert.equal(over(), 'C', 'the next part'); tap('down'); tap('partPrev'); assert.equal(over(), 'B', 'where you were in it'); tap('partNext'); assert.equal(over(), 'D');

// Something opens over it.
const modal = new El('div', 'modal', [300, 200, 500, 400]), x = btn('Close', 700, 210, 'x'), yes = btn('Do it', 400, 400); x.onclick = () => modal.remove(); modal.append(x, yes); menu.append(modal);
step(); assert.equal(over(), 'Do it', 'on what it is for, not on the way out'); tap('up'); assert.equal(over(), 'Close'); tap('back'); assert(!modal.isConnected, 'back closes it'); assert.equal(over(), 'D', 'and you are where you were');
// A map from the menu listens for no key. Back did nothing there.
const plan = new El('div', 'sheet atlas planning', [0, 0, 1280, 800]), shut = btn('Close', 1100, 20); shut.onclick = () => plan.remove(); plan.append(shut, btn('Draw', 1000, 100)); menu.append(plan); step(); assert.equal(over(), 'Draw'); tap('back'); assert(!plan.isConnected, 'the map closes');
assert.equal(backs, 0); tap('back'); assert.equal(backs, 1, 'with nothing open it is for the game to say');

// Giving up asks again, and you are not standing on yes.
const pause = new El('div', 'pause', [0, 0, 1280, 800]), title = new El('h2', '', [500, 200, 200, 40], 'The raid'), go = btn('Carry on', 500, 300), quit = btn('Give up', 500, 340); let left2 = 0;
quit.onclick = () => { title.own = 'Leave?'; go.own = 'Stay'; quit.own = 'Confirm'; quit.onclick = () => left2++; }; pause.append(title, go, quit); body.append(pause); step(); assert.equal(over(), 'Carry on'); tap('down'); tap('press'); step(); assert.equal(over(), 'Stay'); tap('press'); assert.equal(left2, 0); pause.remove(); step(); step();
// The button a plan is there for comes on a moment later.
const plan2 = new El('div', 'sheet planning', [0, 0, 1280, 800]), begin = btn('Start raid', 1000, 200, 'plan-ready'); begin.disabled = true; plan2.append(btn('Zoom', 100, 700), begin); body.append(plan2); step(); step(); assert.equal(over(), null, 'it waits'); begin.disabled = false; step(); assert.equal(over(), 'Start raid'); plan2.remove(); step(); step();
// Another page in the same place, and back again.
menu.dataset.section = 'two'; right.remove(); step(); assert.equal(over(), 'A'); menu.dataset.section = 'one'; page.append(right); step(); step(); assert.equal(over(), 'D', 'each page keeps its place');

// A list.
const sel = new El('select', '', [10, 200, 100, 30]); let changed = 0; sel.options = ['x', 'y', 'z'].map((t) => ({ textContent: t })); sel.selectedIndex = 0; sel.listeners.change = () => changed++; left.append(sel);
pointer.onto(sel); step(); tap('press'); const list = body.querySelector('.pad-list'); assert(list, 'it opens as a list'); assert.equal(list.kids.length, 3); list.kids[2].onclick(); assert.equal(sel.selectedIndex, 2); assert.equal(changed, 1); assert(!body.querySelector('.pad-list'));
tap('press'); assert(body.querySelector('.pad-list')); tap('back'); assert(!body.querySelector('.pad-list'), 'back leaves it as it was'); assert.equal(changed, 1); assert.equal(backs, 1);

// Back to a place where there is nothing any more: to the start.
pointer.away(); step('down'); step(); const [a] = left.kids; for (const e of [...left.kids, ...right.kids]) e.r = [e.r[0], e.r[1] + 300, ...e.r.slice(2)]; pointer.away(); step('down'); step(); step(); assert.equal(over(), a.textContent);
// Held from before it woke, it does not run on.
pointer.away(); step('down'); const woke = over(); step('down'); step('down'); assert.equal(over(), woke); step();
// Held down it goes faster after a while.
const [first, slow, quick, after] = PAD.REPEAT; assert(first > slow && slow > quick && after > 3); for (const k of ['partPrev', 'partNext']) assert.equal(MENU[k].length, 1);
console.log('Passed padPages: a page starts you somewhere, closing one puts you back, triggers hop between parts, and lists open.');
