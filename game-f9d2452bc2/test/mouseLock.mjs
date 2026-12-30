// The mouse kept in the window during a raid: when it is taken, when it is let go, and what Esc does.
import assert from 'node:assert/strict';
const kept = new Map(); Object.assign(globalThis, { innerWidth: 1920, localStorage: { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) } });
const { mouseLock, setLock, wantsLock } = await import('../client/mouseLock.js');
let t = 0, playing = true, focus = true, refuse = false, asked = 0, esc = 0; const user = { isActive: false };
const doc = Object.assign(new EventTarget(), { pointerLockElement: null, hasFocus: () => focus, exitPointerLock() { doc.pointerLockElement = null; doc.dispatchEvent(new Event('pointerlockchange')); } });
const canvas = { requestPointerLock() { asked++; if (refuse) return Promise.reject(new Error('no')); doc.pointerLockElement = canvas; doc.dispatchEvent(new Event('pointerlockchange')); return Promise.resolve(); } };
const lock = mouseLock(canvas, { playing: () => playing, escaped: () => { esc++; assert(!lock.echo(), 'this press counts'); playing = false; }, doc, user, now: () => t });
const tend = (ms = 400) => { t += ms; lock.tend(); };
assert(!wantsLock()); tend(); assert.equal(asked, 0, 'off until switched on');
setLock(true); tend(); assert(lock.held()); assert.equal(asked, 1); tend(); assert.equal(asked, 1);
playing = false; tend(); assert(!lock.held(), 'a menu needs the pointer'); assert.equal(esc, 0, 'letting go is not Esc'); playing = true; tend(); assert(lock.held(), 'and it is taken again without a click');
doc.exitPointerLock(); assert.equal(esc, 1, 'Esc is the only way it goes by itself'); assert(lock.echo(), 'the same press as a key is one too many'); t += 300; assert(!lock.echo());
playing = true; tend(); assert(!lock.held(), 'after Esc a browser wants a key or a click first'); user.isActive = true; refuse = true; tend(); await null; await null; const n = asked; tend(100); assert.equal(asked, n, 'not with every picture');
refuse = false; tend(); assert(lock.held());
focus = false; doc.exitPointerLock(); assert.equal(esc, 1, 'another window is not Esc'); tend(); assert(!lock.held()); focus = true; tend(); assert(lock.held());
setLock(false); tend(); assert(!lock.held(), 'switched off in the middle of a raid'); assert.equal(esc, 1);
// How far it goes, on a screen where the browser counts double.
for (let i = 0; i < 50; i++) lock.learn({ movementX: 20, movementY: 0 }, 10, 0);
assert.deepEqual(lock.moved({ movementX: 40, movementY: -20 }), [20, -10]); assert.deepEqual(lock.moved({ movementX: 5000, movementY: 0 }), [0, 0], 'a jump that never was');
console.log('Mouse in the window: fine');
