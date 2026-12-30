// Run with node test/stash.mjs. Dragging things about, with a mouse and with a finger, without a screen.
import assert from 'node:assert/strict';
let frame = null, now = 0; const nodes = [], box = { left: 0, top: 0, right: 400, bottom: 400, width: 400, height: 400 };
const art = new Proxy(function () {}, { get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : art), apply: () => art, set: () => true });
class El extends EventTarget {
  nodeType = 1; style = {}; dataset = {}; kids = []; classes = new Set(); scrolled = 0;
  classList = { add: (k) => this.classes.add(k), toggle() {}, remove: (...k) => k.forEach((q) => this.classes.delete(q)) };
  setAttribute() {} append(...k) { this.kids.push(...k); } remove() { this.gone = true; } contains() { return false; } setPointerCapture() {}
  getBoundingClientRect() { return box; } getContext() { return art; } toDataURL() { return ''; } closest(q) { return q.includes('.col') ? this : null; } scrollBy(x, y) { this.scrolled += y; }
}
const panel = new El(), win = new EventTarget();
Object.assign(globalThis, { localStorage: { getItem: () => null, setItem() {} }, window: win, innerWidth: 800, innerHeight: 600, location: { search: '' }, matchMedia: () => ({ matches: false, addEventListener() {} }), requestAnimationFrame: (f) => { frame = f; },
  document: { body: new El(), documentElement: new El(), createElement: () => { const e = new El(); nodes.push(e); return e; }, elementFromPoint: () => panel, querySelectorAll: () => [] } });
const { itemTile, setHost, isDragging, edgeSpeed } = await import('../client/ui/inv.js');
const { makeItem } = await import('../shared/items/registry.js');
setHost({ ctx: () => ({ inv: { equip: {} } }), menu: () => [], move() {} }, () => {});
const tile = itemTile(makeItem('l-tape')), wait = (ms) => new Promise((r) => setTimeout(r, ms));
const send = (type, x, y, touch) => { const e = Object.assign(new Event(type), { pointerId: 1, pointerType: touch ? 'touch' : 'mouse', button: 0, clientX: x, clientY: y }); type === 'pointerdown' ? tile.onpointerdown(e) : win.dispatchEvent(e); };
const lifted = () => tile.classes.has('lifted'), run = (n) => { for (let i = 0; i < n; i++) { const f = frame; frame = null; f?.(now += 16); } };
const held = () => { const e = new Event('touchmove', { cancelable: true }); win.dispatchEvent(e); return e.defaultPrevented; };

// A mouse: at the edge it scrolls, in the middle it does not.
send('pointerdown', 200, 200); send('pointermove', 210, 200); assert(lifted(), 'a mouse has it at once'); run(30); assert.equal(panel.scrolled, 0, 'the middle stays still');
send('pointermove', 210, 395); run(60); assert(panel.scrolled > 300, 'the bottom goes down'); const far = panel.scrolled; send('pointermove', 210, 5); run(60); assert(panel.scrolled < far - 300, 'the top goes up'); send('pointercancel', 0, 0); assert(!isDragging());
// A finger: up and down is the page's, sideways or held is the thing's.
send('pointerdown', 200, 200, true); send('pointermove', 203, 225, true); assert(!lifted() && !held(), 'a swipe is left alone'); send('pointercancel', 0, 0); await wait(260); assert(!lifted(), 'and lifts nothing later');
send('pointerdown', 200, 200, true); send('pointermove', 180, 204, true); assert(lifted() && held(), 'sideways takes it'); send('pointercancel', 0, 0);
send('pointerdown', 200, 200, true); await wait(260); assert(lifted() && held(), 'so does holding still, and then the page does not move'); send('pointercancel', 0, 0);
assert(edgeSpeed(200, 0, 400, 60) === 0 && edgeSpeed(350, 0, 400, 60) < edgeSpeed(390, 0, 400, 60) && edgeSpeed(500, 0, 400, 60) === 1090, 'faster the nearer the edge, up to a limit');
console.log('Passed scrolling at the edges, swiping past things, and picking them up by hand.');
process.exit(0);
