// Run with node test/touch.mjs. Exercise the real pad and command builder without a GPU.
import assert from 'node:assert/strict';
import { raidMenu } from '../client/ui/raidMenu.js';
import { BTN } from '../shared/sim/commands.js';
import { buildCommand, makeInput } from '../client/input.js';

const nodes = [];
class Element extends EventTarget {
  nodeType = 1;
  classes = new Set();
  classList = { add: key => this.classes.add(key), remove: key => this.classes.delete(key), toggle: (key, on) => on ? this.classes.add(key) : this.classes.delete(key) };
  style = { setProperty() {}, removeProperty() {} };
  setAttribute() {}
  append() {}
  replaceChildren(...children) { this.children = children; }
  setPointerCapture() {}
  getBoundingClientRect() { return { left: 0, top: 0, width: 100, height: 100 }; }
}
const portrait = new EventTarget();
portrait.matches = false;
Object.assign(globalThis, {
  window: new EventTarget(), location: { search: '?touch=1' }, innerWidth: 667, innerHeight: 375,
  matchMedia: () => portrait,
  document: { body: new Element(), documentElement: new Element(),
    createElement() { const e = new Element(); nodes.push(e); return e; },
    createTextNode: value => value },
});
const { installTouch } = await import('../client/touch.js');
const actions = [], tap = (key, down) => { if (down) actions.push(key); };
const input = makeInput(new Element(), { onTap: tap });
const game = { mode: 'raid', hand: 'primary' };
input.active = true;
const paper = {};
const touch = installTouch(document.body, input, tap, game, paper, {});
const button = name => nodes.find(e => e.className === 'tc-' + name);
const pointer = (name, type, id, x = 50, y = 50) => button(name)['on' + type]({
  pointerId: id, clientX: x, clientY: y, button: 0, type, preventDefault() {},
});
const command = () => buildCommand(input, { x: 0, y: 0 }, () => [1, 0]);
pointer('move', 'pointerdown', 1, 70);
pointer('aim', 'pointerdown', 2);
pointer('aim', 'pointermove', 2, 50, 10);
let c = command();
assert.ok(c.mx > 0 && c.my === 0 && c.buttons === BTN.WALK);
assert.equal(c.aim, -Math.PI / 2);
pointer('move', 'pointermove', 1, 105);
assert.equal(command().buttons & BTN.SPRINT, 0);
pointer('aim', 'pointerup', 2);
assert.equal(command().aim, -Math.PI / 2);
// Re-grip in the lower right while the left thumb is still at full travel.
pointer('aim', 'pointerdown', 8, 67, 69);
pointer('aim', 'pointermove', 8, 71, 72);
assert.equal(command().aim, -Math.PI / 2);
assert.equal(command().buttons, 0);
pointer('aim', 'pointermove', 8, 67, 39);
assert.equal(command().aim, -Math.PI / 2);
assert.equal(command().buttons, 0);
pointer('aim', 'pointermove', 8, 67, 18);
c = command();
assert.equal(c.buttons, BTN.FIRE);
assert.ok(c.mx > 0 && c.my === 0);
assert.equal(c.aim, -Math.PI / 2);
assert.ok(button('aim').classes.has('firing'));
// A little radial jitter should neither interrupt fire nor pull another trigger.
pointer('aim', 'pointermove', 8, 107, 69);
assert.equal(command().buttons, BTN.FIRE);
assert.equal(command().aim, 0);
pointer('aim', 'pointermove', 8, 97, 69);
assert.equal(command().buttons, 0);
pointer('aim', 'pointermove', 8, 107, 69);
assert.equal(command().buttons, 0);
pointer('aim', 'pointermove', 8, 117, 69);
assert.equal(command().buttons, BTN.FIRE);
pointer('fire', 'pointerdown', 9);
pointer('aim', 'pointerup', 8);
assert.equal(command().buttons, BTN.FIRE);
pointer('fire', 'pointerup', 9);
assert.equal(command().buttons, 0);
assert.ok(!button('aim').classes.has('firing'));
const setting = touch.ringSetting();
setting.onclick();
pointer('aim', 'pointerdown', 10, 68, 68);
pointer('aim', 'pointermove', 10, 68, 120);
assert.equal(command().buttons, 0);
assert.equal(command().aim, Math.PI / 2);
pointer('aim', 'pointerup', 10);
setting.onclick();
pointer('aim', 'pointerdown', 11);
pointer('aim', 'pointermove', 11, 50, -6);
assert.equal(command().buttons, BTN.FIRE);
pointer('aim', 'pointercancel', 11);
assert.equal(command().buttons, 0);
assert.equal(command().aim, -Math.PI / 2);
pointer('fire', 'pointerdown', 3);
pointer('fire', 'pointermove', 3, 15);
pointer('fire', 'pointerup', 2); // A different finger cannot release Fire.
assert.equal(command().buttons, BTN.FIRE);
assert.equal(command().aim, Math.PI);
pointer('fire', 'pointercancel', 3);
assert.equal(command().buttons, 0);
pointer('move', 'pointermove', 1, 60);
pointer('move', 'pointermove', 1, 50, 0);
assert.equal(command().buttons, BTN.SPRINT);
pointer('move', 'lostpointercapture', 1);
assert.equal(command().my, 0);
pointer('fire', 'pointerdown', 4);
pointer('fire', 'pointerup', 4);
assert.equal(command().buttons, BTN.FIRE);
assert.equal(command().buttons, 0);
button('prone').onclick();
button('crouch').onclick();
button('focus').onclick();
button('reload').onclick();
assert.equal(command().buttons, BTN.CROUCH | BTN.ADS | BTN.RELOAD);
assert.equal(command().buttons, BTN.CROUCH | BTN.ADS);
touch.near({ verb: 'Search' });
button('use').onclick();
game.action = { kind: 'search' }; touch.near(null);
assert.equal(button('use').textContent, 'Stop');
button('use').onclick();
for (const name of ['heal','swap','mode','bag','map']) button(name).onclick();
assert.deepEqual(actions, ['interact','escape','heal','secondary','mode','bag','map']);
pointer('fire', 'pointerdown', 5);
pointer('move', 'pointerdown', 7, 90);
game.bagOpen = true; touch.sync();
assert.equal(command().buttons, BTN.CROUCH);
assert.equal(command().mx, 0);
assert.equal(button('back').hidden, false);
game.bagOpen = false; touch.sync();
assert.equal(command().buttons, BTN.CROUCH);
button('prone').onclick();
paper.firstChild = {}; touch.sync();
assert.equal(command().buttons, BTN.PRONE);
paper.firstChild = null; touch.sync();
assert.equal(command().buttons, BTN.PRONE);
game.inv = { equip: {} };
const gun = { id: 'rifle-kestrel', mag: 5 };
touch.equipment(gun, 15);
assert.ok(button('reload').classes.has('needs-ammo'));
assert.ok(button('mode').disabled && button('swap').disabled);
touch.equipment(gun, 0);
assert.ok(!button('reload').classes.has('needs-ammo') && button('reload').disabled);
touch.equipment({ ...gun, reloading: 2 }, 15);
assert.ok(button('reload').disabled);
game.inv.equip.secondary = gun;
touch.equipment({ id: 'smg-cutter', mag: 12 }, 30);
assert.ok(!button('mode').disabled && !button('swap').disabled && !button('reload').disabled);
assert.ok(!button('reload').classes.has('needs-ammo'));
touch.equipment(null, 0);
assert.ok(button('mode').disabled && button('reload').disabled);
for (const local of [true, false]) {
  const events = [];
  const menu = raidMenu({ local, resume: () => events.push('resume'), leave: () => events.push('leave') });
  const giveUp = menu.children[2];
  giveUp.onclick(); giveUp.onclick();
  assert.deepEqual(events, []);
  menu.children[local ? 2 : 3].onclick();
  assert.deepEqual(events, [local ? 'resume' : 'leave']);
}
pointer('move', 'pointerdown', 6, 10);
window.dispatchEvent(new Event('blur'));
assert.equal(command().mx, 0);
assert.equal(command().buttons, 0);
// Holding the trigger of a single-shot gun has to let go of it between rounds.
for (const [mode, gaps] of [['semi', 4], ['auto', 0]]) {
  touch.equipment({ id: 'smg-cutter', mag: 12, mode }, 30);
  pointer('fire', 'pointerdown', 20);
  let let_go = 0;
  assert.equal(command().buttons & BTN.FIRE, BTN.FIRE);
  for (let i = 0; i < 24; i++) if (!(command().buttons & BTN.FIRE)) let_go++;
  assert.equal(let_go, gaps);
  pointer('fire', 'pointerup', 20);
  assert.equal(command().buttons & BTN.FIRE, 0);
}
portrait.matches = true; portrait.dispatchEvent(new Event('change'));
assert.equal(button('rotate').hidden, false);
assert.equal(nodes.find(e => e.className === 'touch-controls').hidden, true);
const desktop = makeInput(new Element(), { onTap: tap });
desktop.down.add('right'); desktop.mouseLeft = true;
assert.deepEqual(buildCommand(desktop, { x: 0, y: 0 }, () => [0, 1]),
  { seq: 1, mx: 1, my: 0, aim: Math.PI / 2, buttons: BTN.FIRE });
console.log('Passed touch command, gesture release, overlay and desktop input checks.');
