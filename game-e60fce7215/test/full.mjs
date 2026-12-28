// Full screen: in, out, what the buttons say, and what happens where a browser refuses or cannot.
import assert from 'node:assert/strict';
const heard = {}, made = [], did = []; let refuse = false;
class El { constructor() { this.className = ''; this.kids = []; this.attrs = {}; made.push(this); } get classList() { return { contains: (c) => this.className.split(' ').includes(c) }; } setAttribute(k, v) { this.attrs[k] = v; } append(...k) { this.kids.push(...k); } blur() {} }
const changed = () => (heard.fullscreenchange || []).forEach((f) => f());
const root = { async requestFullscreen() { if (refuse) throw new Error('no'); did.push('in'); document.fullscreenElement = root; changed(); } };
globalThis.document = { documentElement: root, fullscreenElement: null, createElement: () => new El(), addEventListener: (e, f) => (heard[e] ||= []).push(f), querySelectorAll: () => made.filter((e) => e.classList.contains('full')),
  async exitFullscreen() { did.push('out'); this.fullscreenElement = null; changed(); } };
Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { keyboard: { lock: async (k) => did.push(`keeps ${k}`) } } });
const { canFull, isFull, toggleFull, fullButton } = await import('../client/ui/full.js');
assert(canFull); const words = fullButton(true), small = fullButton();
assert.equal(words.textContent, 'Full screen');
await toggleFull(); assert(isFull()); assert.deepEqual(did, ['in', 'keeps Escape'], 'a tap of Esc still pauses');
assert.equal(words.textContent, 'Leave full screen'); assert.equal(small.attrs['aria-label'], 'Leave full screen');
small.onclick(); await new Promise((go) => setTimeout(go, 5)); assert(!isFull()); assert.equal(words.textContent, 'Full screen');
refuse = true; await toggleFull(); assert(!isFull(), 'a refusal is not an error');
delete root.requestFullscreen; const phone = await import('../client/ui/full.js?iphone');
assert.equal(phone.fullButton(), null, 'no button where it cannot be done'); await phone.toggleFull();
console.log('Passed full screen: in, out, both buttons, a refusal and a phone that cannot.');
