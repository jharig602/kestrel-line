// Run with node test/touch.mjs. Exercise the real pad and command builder without a GPU.
import assert from 'node:assert/strict';
import { floorsFromAscii } from '../shared/world/floors.js';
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
  children = [];
  append(...more) { this.children = [...this.children, ...more]; }
  replaceChildren(...children) { this.children = children; }
  tree() { return this.children.flatMap(c => c?.tree ? [c, ...c.tree()] : []); }
  says(text) { return this.tree().find(e => e.children.includes(text)); }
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
const game = { mode: 'raid', hand: 'primary', inv: { equip: {primary:{}, secondary:{}} } };
input.active = true;
const paper = {};
const touch = installTouch(document.body, input, tap, game, paper, {});
const button = name => nodes.find(e => e.className === 'tc-' + name);
const pointer = (name, type, id, x = 50, y = 50) => button(name)['on' + type]({
  pointerId: id, clientX: x, clientY: y, button: 0, type, preventDefault() {},
});
const command = () => buildCommand(input, { x: 0, y: 0 }, () => [1, 0]);
// First contact keeps the current bearing, including before either stick has moved.
pointer('aim', 'pointerdown', 81);
const first = buildCommand(input, { aim: 1.25 }, () => { throw Error('stale cursor'); });
assert.equal(first.aim, 1.25);
assert.equal(first.buttons, BTN.ADS);
pointer('aim', 'lostpointercapture', 81);
assert.equal(command().buttons, 0);
input.mouseRight=true;
assert.equal(command().buttons,first.buttons);
input.mouseRight=false;
pointer('move', 'pointerdown', 1, 70);
pointer('aim', 'pointerdown', 2);
pointer('aim', 'pointermove', 2, 50, 10);
let c = command();
assert.ok(c.mx > 0 && c.my === 0 && c.buttons === (BTN.WALK | BTN.ADS));
assert.equal(c.aim, -Math.PI / 2);
pointer('move', 'pointermove', 1, 105);
assert.equal(command().buttons & BTN.SPRINT, 0);
pointer('aim', 'pointerup', 2);
assert.equal(command().aim, -Math.PI / 2);
// Re-grip in the lower right while the left thumb is still at full travel.
pointer('aim', 'pointerdown', 8, 67, 69);
pointer('aim', 'pointermove', 8, 71, 72);
assert.equal(command().aim, -Math.PI / 2);
assert.equal(command().buttons, BTN.ADS);
pointer('aim', 'pointermove', 8, 67, 39);
assert.equal(command().aim, -Math.PI / 2);
assert.equal(command().buttons, BTN.ADS);
pointer('aim', 'pointermove', 8, 67, 18);
c = command();
assert.equal(c.buttons, BTN.FIRE | BTN.ADS);
assert.ok(c.mx > 0 && c.my === 0);
assert.equal(c.aim, -Math.PI / 2);
assert.ok(button('aim').classes.has('firing'));
// A little radial jitter should neither interrupt fire nor pull another trigger.
pointer('aim', 'pointermove', 8, 107, 69);
assert.equal(command().buttons, BTN.FIRE | BTN.ADS);
assert.equal(command().aim, 0);
pointer('aim', 'pointermove', 8, 97, 69);
assert.equal(command().buttons, BTN.ADS);
pointer('aim', 'pointermove', 8, 107, 69);
assert.equal(command().buttons, BTN.ADS);
pointer('aim', 'pointermove', 8, 117, 69);
assert.equal(command().buttons, BTN.FIRE | BTN.ADS);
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
assert.equal(command().buttons, BTN.ADS);
assert.equal(command().aim, Math.PI / 2);
pointer('aim', 'pointerup', 10);
setting.onclick();
pointer('aim', 'pointerdown', 11);
pointer('aim', 'pointermove', 11, 50, -6);
assert.equal(command().buttons, BTN.FIRE | BTN.ADS);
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
pointer('aim', 'pointerdown', 91);
pointer('aim', 'pointerup', 91);
assert.equal(command().buttons, BTN.CROUCH | BTN.ADS);
button('reload').onclick();
assert.equal(command().buttons, BTN.CROUCH | BTN.ADS | BTN.RELOAD);
assert.equal(command().buttons, BTN.CROUCH | BTN.ADS);
touch.near({ verb: 'Search' });
button('use').onclick();
game.action = { kind: 'search' }; touch.near(null);
assert.equal(button('use').textContent, 'Stop');
button('use').onclick();
for (const name of ['heal','swap','mode','bag','map','exits']) button(name).onclick();
assert.deepEqual(actions, ['interact','escape','heal','secondary','mode','bag','map','exits']);
pointer('aim', 'pointerdown', 98);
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
assert.ok(!button('reload').disabled && button('reload').textContent === 'Stop');
touch.equipment(gun, 15);
assert.equal(button('reload').textContent, 'Reload');
game.inv.equip.sidearm = {id:'revolver-wren'};
touch.equipment(gun,15);
assert(!button('swap').disabled);
button('swap').onclick();
assert.equal(actions.at(-1),'sidearm');
game.inv.equip.secondary = gun;
touch.equipment({ id: 'smg-cutter', mag: 12 }, 30);
assert.ok(!button('mode').disabled && !button('swap').disabled && !button('reload').disabled);
assert.ok(!button('reload').classes.has('needs-ammo'));
touch.equipment(null, 0);
assert.ok(button('mode').disabled && button('reload').disabled);
for (const local of [true, false]) {
  const events = [];
  const menu = raidMenu({ local, resume: () => events.push('resume'), leave: () => events.push('leave') });
  const giveUp = menu.says('Give up');
  giveUp.onclick(); giveUp.onclick();
  assert.deepEqual(events, []);
  menu.says(local ? 'Stay in raid' : 'Confirm and leave').onclick();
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
// Real touch drags use the same bearing for the reticle and command. Lifting
// freezes the assisted direction, even if the target moves before re-gripping.
const me = { id:1, x:1.5, y:1.5, z:0, weapon:{} };
const target = { id:2, x:11.5, y:1.5, z:0, alive:true };
const range = { targets:[{ a:target }] };
const view = { level:{map:{floors:floorsFromAscii([Array(4).fill('.'.repeat(14))])}},
  project:() => [350, 100, true], w:667, h:375 };
function assisted() {
  const cmd = command();
  touch.adjust(cmd, me, [], null, view, range);
  return cmd;
}
function drag(name, id, length) {
  pointer(name, 'pointerdown', id);
  button(name).onpointermove({ pointerId:id, pointerType:'touch', clientX:50+length, clientY:50+length*.05 });
}
touch.settings();
const select = nodes.find(n => n.onchange && n.value === 'Medium');
assert.ok(select);
pointer('move','pointerdown',22,72);
drag('aim',23,55);
game.action = {kind:"search"};
assert.equal(assisted().aim,Math.atan2(2.75,55));
game.action = null;
const shot = assisted();
assert.ok(shot.mx > 0 && shot.buttons & BTN.FIRE);
assert.ok(shot.aim < Math.atan(.05) && shot.aim > 0);
assert.equal(shot.aim,input.pad.aim);
assert.ok(touch.shakeScale() < 1);
pointer('aim','pointerup',23);
target.y += .4;
pointer('aim','pointerdown',24,69,70);
assert.equal(assisted().aim,shot.aim);
assert.equal(assisted().buttons & BTN.FIRE,0);
assert.equal(touch.shakeScale(),1);
input.release();
target.y = 1.5;
drag('fire',25,25);
assert.ok(assisted().aim < Math.atan(.05));
input.release();
select.value='Off'; select.onchange();
drag('aim',26,40);
assert.equal(assisted().aim,Math.atan2(2,40));
assert.equal(touch.shakeScale(),1);
input.release();
// The moving thumb stays down. The second thumb starts a reload on contact.
touch.equipment({id:'smg-cutter',mag:2,mode:'auto'},30);
pointer('move','pointerdown',27,105);
pointer('reload','pointerdown',28);
assert.equal(command().buttons, BTN.SPRINT | BTN.RELOAD);
assert.equal(command().buttons, BTN.SPRINT);
input.release();
// Holding the reload control stays down only while there is packing work.
game.inv={equip:{},pockets:{items:[{item:{id:'545-standard',n:4}},{item:{id:'mag-carbine-line',uid:'spare',mag:4}}]}};
touch.equipment({id:'carbine-line',mag:4,mode:'semi'},0);
assert(!button('reload').disabled);
pointer('reload','pointerdown',29);
for(let i=0;i<20;i++)assert(command().buttons&BTN.RELOAD);
pointer('reload','pointerup',29);
assert(!(command().buttons&BTN.RELOAD));
const {setToggle} = await import('../client/movement.js');
setToggle('touch','crouch',false);
pointer('crouch','pointerdown',41);
assert.equal(command().buttons,BTN.CROUCH);
pointer('crouch','pointerup',41);
button('crouch').onclick();
assert.equal(command().buttons,0);
button('prone').onclick();
assert.equal(command().buttons,BTN.PRONE);
pointer('crouch','pointerdown',42);
assert.equal(command().buttons,BTN.CROUCH);
pointer('crouch','pointercancel',42);
assert.equal(command().buttons,0);
setToggle('touch','sprint',true);
pointer('move','pointerdown',43,100);
pointer('move','pointermove',43,82);
assert(command().buttons & BTN.SPRINT);
pointer('move','pointermove',43,100);
assert(!(command().buttons & BTN.SPRINT));
pointer('move','pointerup',43);
input.release();
portrait.matches = true; portrait.dispatchEvent(new Event('change'));
assert.equal(button('rotate').hidden, false);
assert.equal(nodes.find(e => e.className === 'touch-controls').hidden, true);
const desktopActions=[];
const desktop = makeInput(new Element(), { onTap:(key,down)=>{if(down)desktopActions.push(key);} });
desktop.active = true;
for (const type of ['keydown','keyup']) window.dispatchEvent(Object.assign(new Event(type), {code:'KeyR'}));
assert.equal(buildCommand(desktop, {x:0,y:0}, () => [1,0]).buttons, BTN.RELOAD);
assert.equal(buildCommand(desktop, {x:0,y:0}, () => [1,0]).buttons, 0);
desktop.seq = 0;
desktop.down.add('right'); desktop.mouseLeft = true;
assert.deepEqual(buildCommand(desktop, { x: 0, y: 0 }, () => [0, 1]),
  { seq: 1, mx: 1, my: 0, aim: Math.PI / 2, buttons: BTN.FIRE });
console.log('Passed touch command, gesture release, overlay and desktop input checks.');

desktop.release();
const sendKey=(type,code,repeat=false)=>window.dispatchEvent(Object.assign(new Event(type),{code,repeat}));
const keys=()=>buildCommand(desktop,{x:0,y:0},()=>[1,0]).buttons;
sendKey('keydown','KeyO');sendKey('keydown','KeyO',true);sendKey('keyup','KeyO');
assert.deepEqual(desktopActions,['exits']);
assert.equal(keys(),0,'Checking exits should never send a simulation button');
setToggle('keyboard','crouch',true);
setToggle('keyboard','sprint',true);
sendKey('keydown','KeyC');sendKey('keydown','KeyC',true);sendKey('keyup','KeyC');
assert.equal(keys(),BTN.CROUCH);
sendKey('keydown','KeyX');assert.equal(keys(),BTN.PRONE);
sendKey('keyup','KeyX');assert.equal(keys(),0);
sendKey('keydown','ShiftLeft');sendKey('keyup','ShiftLeft');assert.equal(keys(),BTN.SPRINT);
sendKey('keydown','ShiftLeft');sendKey('keyup','ShiftLeft');assert.equal(keys(),0);
sendKey('keydown','KeyC');sendKey('keyup','KeyC');desktop.release({keepStance:true});assert.equal(keys(),BTN.CROUCH);
window.dispatchEvent(new Event('blur'));assert.equal(keys(),0);
