// Run with node test/gamepad.mjs. Pretend controllers, held by the real code: no browser, no buttons, no thumbs.
import assert from 'node:assert/strict';
import { BTN } from '../shared/sim/commands.js';
import { PAD } from '../shared/tuning.js';

const kept = new Map();
globalThis.localStorage = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, String(v)), removeItem: (k) => kept.delete(k) };
globalThis.window = new EventTarget();
const { makeGamepad } = await import('../client/gamepad.js');
const { JOBS, MENU, jobsOf, bind, resetPad, buttonName, padName, standard, label, setSetting, loadPads, isSteamPad, styleOf, NAMES } = await import('../client/padmap.js');
const { isDeck } = await import('../client/deck.js');
const { buildCommand } = await import('../client/input.js');
const { decode } = await import('../client/steampad.js');

const make = (id = 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', mapping = 'standard', n = 18) => ({ id, mapping, connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: n }, () => ({ pressed: false, value: 0 })) });
function rig(gp = make()) {
  const did = [], nades = [], menu = []; let open = false;
  const input = { active: true, down: new Set(), pad: null, tapped: null, cursorX: 0, cursorY: 0 };
  const game = { mode: 'raid', hand: 'primary', inv: { equip: {primary:{}, secondary:{}} }, dead: false, role: 'pmc' };
  const plugged = [gp];
  const g = makeGamepad({ input, game, covered: () => open, tap: (w, d) => did.push(d ? w : `-${w}`), facing: () => 0, strength: () => 0, list: () => plugged,
    throws: { padBegin: () => (nades.push('begin'), true), pad: (a, p) => nades.push([a, p]), padEnd: (ok) => nades.push(ok ? 'throw' : 'too short'), cancel: () => nades.push('cancel'), cycle: () => nades.push('cycle') },
    pointer: { away() {}, step: (dt, s) => { for (const k of Object.keys(MENU)) if (s.edge(k)) menu.push(k); } }, onLive() {}, onUse() {} });
  input.gamepad = g; input.hands = () => (g.live() ? g.pad : null);
  const press = (i, on = true) => { gp.buttons[i] = { pressed: on, value: on ? 1 : 0 }; };
  const run = (s = 0.017) => { for (let t = 0; t < s; t += 0.016) g.poll(0.016); };
  const command = () => buildCommand(input, { x: 0, y: 0, aim: 0 }, () => [1, 0]);
  return { g, gp, plugged, did, nades, menu, input, game, press, run, command, stick: (x, y, a = 0, b = 0) => { gp.axes = [x, y, a, b]; }, cover: (v) => { open = v; }, tap(i) { press(i); run(); press(i, false); run(); } };
}

{ // Nothing touched: the keyboard is in charge, and a stick that rests a little off centre does not change that.
  const r = rig(); r.stick(0.09, -0.11, 0.1, 0.05); r.run(1); assert.equal(r.g.live(), false); assert.equal(label('use'), null);
  r.tap(0); assert.equal(r.g.live(), true); assert.equal(label('use'), '✕');
}
{ // Walking, quietly and not, and running until you stop.
  const r = rig(); r.stick(0, -1); r.run(); let c = r.command(); assert.ok(c.my < -0.95 && !(c.buttons & (BTN.WALK | BTN.SPRINT)));
  r.stick(0.4, 0); r.run(); c = r.command(); assert.ok(c.mx > 0 && c.mx < 0.5 && c.buttons & BTN.WALK, 'a gentle push is quiet');
  r.stick(1, 0); r.tap(10); assert.ok(r.command().buttons & BTN.SPRINT); r.run(1); assert.ok(r.command().buttons & BTN.SPRINT, 'without holding anything');
  assert.ok(Math.abs(r.command().aim) < 0.01, 'and looking where you run, or it would not be a run');
  r.stick(0, 0); r.run(0.1); r.stick(0, 1); r.run(0.05); assert.ok(r.command().buttons & BTN.SPRINT, 'turning round goes through the middle of the stick');
  r.stick(0, 0); r.run(0.5); r.stick(1, 0); r.run(); assert.ok(!(r.command().buttons & BTN.SPRINT), 'stopping ends it');
  r.tap(10); r.press(6); r.run(); assert.ok(!(r.command().buttons & BTN.SPRINT), 'so does steady aim');
}
{ // Aiming: the stick's own way, kept when it springs home.
  const r = rig(); r.stick(0, 0, 0, -1); r.run(); assert.ok(Math.abs(r.command().aim + Math.PI / 2) < 1e-6);
  r.stick(0, 0, 0.1, 0.2); r.run(0.2); assert.ok(Math.abs(r.command().aim + Math.PI / 2) < 1e-6, 'letting go does not turn you');
  r.stick(1, 0); r.run(PAD.FACE_AFTER + 0.8); assert.ok(Math.abs(r.command().aim) < 0.05, 'walking on turns you that way in the end');
  setSetting('face', false); r.stick(0, 0, 0, -1); r.run(); r.stick(1, 0); r.run(2); assert.ok(Math.abs(r.command().aim + Math.PI / 2) < 1e-6, 'unless you have said not to'); setSetting('face', true);
}
{ // A quick pull of the trigger between two commands still fires once.
  const r = rig(); r.press(7); r.g.poll(0.008); r.press(7, false); r.g.poll(0.008); assert.ok(r.command().buttons & BTN.FIRE); assert.ok(!(r.command().buttons & BTN.FIRE));
  r.gp.buttons[7] = { pressed: false, value: 0.6 }; r.run(); assert.ok(r.command().buttons & BTN.FIRE, 'a trigger half in counts'); r.press(7, false);
  r.tap(2); assert.ok(r.command().buttons & BTN.RELOAD); assert.ok(!(r.command().buttons & BTN.RELOAD));
  r.press(2);
  for(let i=0;i<20;i++){r.run(.035);assert(r.command().buttons & BTN.RELOAD);}
  r.press(2,false);r.run();assert(!(r.command().buttons & BTN.RELOAD));
}
{ // Heal: pressed it treats wounds, held it is painkillers, never both.
  const r = rig(); r.tap(12); assert.deepEqual(r.did, ['heal']); r.press(12); r.run(1); assert.deepEqual(r.did, ['heal', 'pills']); r.press(12, false); r.run(); assert.deepEqual(r.did, ['heal', 'pills']);
}
{ // Crouch, and hold it to lie down.
  const r = rig(); r.tap(1); assert.ok(r.command().buttons & BTN.CROUCH); r.tap(1); assert.ok(!(r.command().buttons & BTN.CROUCH));
  r.press(1); r.run(PAD.HOLD + 0.1); assert.ok(r.command().buttons & BTN.PRONE && !(r.command().buttons & BTN.CROUCH)); r.press(1, false); r.run(); assert.ok(r.command().buttons & BTN.PRONE);
  r.tap(13); assert.ok(!(r.command().buttons & (BTN.PRONE | BTN.CROUCH)));
}
{
  const { setToggle } = await import('../client/movement.js');
  const r=rig();
  setToggle('controller','crouch',false);
  r.press(1);r.run(PAD.HOLD+0.1);assert.equal(r.command().buttons,BTN.CROUCH);
  r.press(1,false);r.run();assert.equal(r.command().buttons,0);
  r.tap(13);assert.equal(r.command().buttons,BTN.PRONE);r.tap(13);
  setToggle('controller','prone',false);
  r.press(13);r.run();assert.equal(r.command().buttons,BTN.PRONE);
  r.press(13,false);r.run();assert.equal(r.command().buttons,0);
  setToggle('controller','sprint',false);
  r.stick(1,0);r.press(10);r.run();assert(r.command().buttons & BTN.SPRINT);
  r.press(10,false);r.run();assert(!(r.command().buttons & BTN.SPRINT));
  for(const key of ['crouch','prone','sprint'])setToggle('controller',key,true);
}
{ // Everything that is a tap, and stairs held for as long as the button is.
  const r = rig(); for (const b of [3, 12, 15]) r.tap(b); assert.deepEqual(r.did, ['secondary', 'heal', 'mark']); r.game.hand = 'secondary'; r.tap(3); assert.equal(r.did.at(-1), 'primary');
  r.game.inv.equip.sidearm={}; r.tap(3); assert.equal(r.did.at(-1),'sidearm');
  r.game.hand='sidearm'; r.tap(3); assert.equal(r.did.at(-1),'primary');
  r.did.length = 0; r.press(0); r.run(0.3); assert.deepEqual(r.did, ['interact']); r.press(0, false); r.run(); assert.deepEqual(r.did, ['interact', '-interact']);
  r.did.length = 0; r.tap(8); r.tap(14); r.tap(9); assert.deepEqual(r.did, ['bag', 'map', 'escape']);
}
{ // A grenade: held, aimed, let go. A slip of the finger does not throw one, and crouch calls it off without crouching.
  const r = rig(); r.press(5); r.run(0.3); r.stick(0, 0, 1, 0); r.run(0.1); r.press(5, false); r.run(); assert.equal(r.nades[0], 'begin'); assert.ok(r.nades.some((n) => n[1] === 1)); assert.equal(r.nades.at(-1), 'throw');
  r.nades.length = 0; r.press(5); r.run(0.05); r.press(5, false); r.run(); assert.equal(r.nades.at(-1), 'too short');
  r.nades.length = 0; r.press(5); r.run(0.3); r.press(1); r.run(); r.press(1, false); r.press(5, false); r.run(); assert.equal(r.nades.at(-1), 'cancel'); assert.ok(!(r.command().buttons & BTN.CROUCH));
}
{ // A menu over it: nothing carries on underneath, and the buttons mean something else.
  const r = rig(); r.stick(1, 0, 0, 1); r.press(7); r.run(); r.press(0); r.run(); r.cover(true); r.run();
  const c = r.command(); assert.equal(c.mx, 0); assert.ok(!(c.buttons & BTN.FIRE)); assert.equal(r.did.at(-1), '-interact', 'stairs are let go of');
  r.press(0, false); r.press(7, false); r.run(); r.tap(0); r.tap(1); r.tap(5); assert.deepEqual(r.menu, ['press', 'back', 'next']); assert.equal(r.did.filter((x) => x === 'interact').length, 1);
  // The press that closed it must not also crouch you: it was already down when the raid came back.
  r.press(1); r.run(); r.cover(false); r.run(0.1); r.press(1, false); r.run(); assert.ok(!(r.command().buttons & BTN.CROUCH));
}
{ // Unplugged in the middle of everything.
  const r = rig(); r.stick(1, 0); r.press(7); r.press(5); r.run(0.2); r.plugged.length = 0; r.run(); assert.equal(r.g.live(), false); assert.equal(r.nades.at(-1), 'cancel'); assert.equal(r.g.pad.x, 0); assert.equal(r.g.pad.sample(), 0); assert.equal(label('use'), null);
  // And the mouse takes over the moment it is touched, until a button is pressed again.
  const s = rig(); s.tap(0); s.g.sleep(); s.run(1); assert.equal(s.g.live(), false); s.tap(0); assert.equal(s.g.live(), true);
}
{ // Changing the buttons: every job keeps one, whatever is given to what.
  const gp = make(), other = make('Xbox 360 Controller (XInput STANDARD GAMEPAD)');
  for (let k = 0; k < 4000; k++) { const j = JOBS[(k * 7) % JOBS.length].id, b = (k * 11 + (k >> 4)) % 16; bind(gp, j, b); const now = jobsOf(gp); assert.deepEqual(now[j], [b]); for (const q of JOBS) assert.ok(now[q.id].length, `${q.id} has no button`); const all = Object.values(now).flat(); assert.equal(new Set(all).size, all.length, 'and no button has two jobs'); }
  assert.deepEqual(jobsOf(other).fire, [7], 'only on the one in your hands'); const was = jobsOf(gp); loadPads(); assert.deepEqual(jobsOf(gp), was, 'and it is kept');
  resetPad(gp); assert.deepEqual(jobsOf(gp).fire, [7]);
  for (const bad of ['{', 'null', '[]', '{"pads":{"x":{"fire":[]}}}', '{"pads":{"x":{"fire":"a"}},"names":9}', '{"pads":{"x":null}}']) { kept.set('kestrel.controller', bad); loadPads(); assert.deepEqual(jobsOf({ id: 'x' }).fire, [7]); } kept.set('kestrel.controller', '{"pads":{"x":{"map":[15],"mode":[14]}}}'); loadPads(); assert.deepEqual([jobsOf({ id: 'x' }).mark, jobsOf({ id: 'x' }).map], [[], [15]], 'a layout made before there were marks stands'); kept.clear(); loadPads();
  // A press meant for this page does nothing in the raid.
  const r = rig(); r.tap(0); r.did.length = 0; let got; r.g.capture((g, b) => { got = b; }); r.press(3); r.run(0.2); r.press(3, false); r.run(); assert.equal(got, 3); assert.deepEqual(r.did, []); r.tap(3); assert.deepEqual(r.did, ['secondary']);
}
{ // Names, and the ones that come through untranslated.
  assert.equal(buttonName(make(), 0), '✕'); assert.equal(buttonName(make('Xbox'), 0), 'A'); assert.equal(padName(make()), 'PS5 controller'); setSetting('names', 'xbox'); assert.equal(buttonName(make(), 0), 'A'); setSetting('names', 'auto');
  const raw = make('054c-0ce6-DualSense Wireless Controller', '', 14); raw.axes = [0, 0, 0.5, -1, -1, 0.7, 0, 0, 0, 1.28]; raw.buttons[1] = { pressed: true, value: 1 }; raw.buttons[7] = { pressed: true, value: 1 };
  let s = standard(raw); assert.deepEqual([...s.down].sort(), [0, 7]); assert.deepEqual(s.r, [0.5, 0.7]);
  for (const [v, want] of [[-1, [12]], [-0.714, [12, 15]], [-0.428, [15]], [0.142, [13]], [0.714, [14]], [1, [12, 14]], [1.28, []]]) { raw.axes[9] = v; raw.buttons[1] = raw.buttons[7] = { pressed: false, value: 0 }; assert.deepEqual([...standard(raw).down].sort(), want, `the D-pad at ${v}`); }
}
{ // A Steam Controller's own report.
  const v = new DataView(new ArrayBuffer(45)); v.setUint32(1, 0x1 | 0x10, true); v.setInt16(9, 32767, true); v.setInt16(11, 32767, true);
  const gp = decode(0x42, v); assert.ok(gp, 'read'); assert.ok(gp.buttons[0].pressed); assert.ok(gp.axes[0] > 0.99 && gp.axes[1] < -0.99, 'up is up'); assert.equal(decode(0x01, v), null);
}
{ // A Steam Deck: sticks and a mouse at the same time.
  const r = rig(); r.stick(1, 0); r.run(0.1); const cur = () => buildCommand(r.input, { x: 0, y: 0, aim: 0 }, () => [0, -5]);
  r.g.mouse(5, 5, 12); r.run(0.05); assert.ok(r.g.live() && Math.abs(cur().aim) < 0.05, 'a knock of the desk is nothing'); for (let k = 0; k < 8; k++) { r.g.mouse(5, 5, 12); r.run(); }
  let c = cur(); assert.ok(r.g.live() && c.mx > 0.9 && Math.abs(c.aim + Math.PI / 2) < 1e-6, 'the pad aims, the stick walks'); assert.ok(r.g.sharing());
  r.run(PAD.MOUSE_KEEP - 1); assert.ok(Math.abs(cur().aim + Math.PI / 2) < 1e-6, 'and goes on aiming when it rests'); r.press(5); r.run(0.3); r.press(5, false); r.run(); assert.equal(r.nades.at(-1), 'throw'); assert.ok(r.nades.every((n) => !Array.isArray(n) || Number.isFinite(n[0])));
  r.tap(10); assert.ok(cur().buttons & BTN.SPRINT && Math.abs(cur().aim) < 1e-6, 'running looks where it runs'); r.press(6); r.run(); assert.ok(Math.abs(cur().aim + Math.PI / 2) < 1e-6); r.press(6, false);
  r.stick(1, 0, 0, 1); r.run(); assert.ok(Math.abs(cur().aim - Math.PI / 2) < 0.01, 'the right stick takes it back'); assert.ok(!r.g.sharing()); r.stick(1, 0); r.run(2); assert.ok(Math.abs(cur().aim) < 0.05);
  for (let k = 0; k < 8; k++) r.g.mouse(5, 5, 12); r.g.sleep(); r.run(); assert.ok(r.g.live() && cur().aim < -1.5, 'a click in between changes nothing'); r.run(PAD.MOUSE_KEEP + 1); assert.ok(!r.g.sharing() && Math.abs(cur().aim) < 0.05, 'left alone long enough, you look where you walk');
  r.cover(true); r.run(); r.g.mouse(1, 1, 5); assert.equal(r.g.live(), false, 'on a menu it is one or the other');
}
{ // What it is called there, which of its buttons there are, and the plain list some browsers on Linux hand over.
  const v = make('Microsoft X-Box 360 pad 0 (STANDARD GAMEPAD Vendor: 28de Product: 11ff)', 'standard', 17); assert.equal(padName(v), 'Controller, through Steam'); assert.equal(buttonName(v, 0), 'A'); assert.ok(!isSteamPad(v) && isSteamPad({ id: 'Steam Controller (Vendor: 28de Product: 1302)' })); assert.equal(padName({ id: 'Steam Controller (Vendor: 28de Product: 1302)' }), 'Steam Controller');
  const q = make('28de-11ff-Microsoft X-Box 360 pad 0', '', 11); q.axes = [0.5, -0.5, 0, 0.3, 0.4, 0, 0, 0]; assert.deepEqual([...standard(q).down], [], 'triggers nobody has touched'); q.axes = [0.5, -0.5, -1, 0.3, 0.4, 1, -1, 1]; q.buttons[7] = q.buttons[10] = { pressed: true, value: 1 };
  const s = standard(q); assert.deepEqual([...s.down].sort((a, b) => a - b), [7, 9, 11, 13, 14]); assert.deepEqual([s.l, s.r], [[0.5, -0.5], [0.3, 0.4]]);
  const LINUX = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/140', nav = (userAgent, maxTouchPoints = 10) => ({ userAgent, maxTouchPoints });
  assert.ok(isDeck(nav(LINUX), { width: 1280, height: 800 }, 1) && isDeck(nav(LINUX), { width: 1024, height: 640 }, 1.25) && isDeck(nav(LINUX), { width: 800, height: 1280 }, 1));
  assert.ok(!isDeck(nav(LINUX), { width: 1920, height: 1080 }, 1) && !isDeck(nav(LINUX, 0), { width: 1280, height: 800 }, 1) && !isDeck(nav('Mozilla/5.0 (Linux; Android 15; Tablet)'), { width: 1280, height: 800 }, 1) && !isDeck(nav('Mozilla/5.0 (Windows NT 10.0)'), { width: 1280, height: 800 }, 1) && !isDeck(nav(LINUX), undefined, 1));
}
// Ten minutes of everything at once, in and out of menus. Nothing throws, and it all lets go at the end.
{ const r = rig(); let seed = 5; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (let k = 0; k < 36000; k++) { if (rnd() < 0.1) r.press(Math.floor(rnd() * 18), rnd() < 0.5); if (rnd() < 0.05) r.stick(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1); if (rnd() < 0.01) r.cover(rnd() < 0.5); if (rnd() < 0.002) r.g.sleep(); if (rnd() < 0.05) r.g.mouse(rnd() * 900, rnd() * 600, rnd() * 60); r.g.poll(0.017); const c = r.command(); assert.ok(Number.isFinite(c.aim) && Math.hypot(c.mx, c.my) <= 1.001); }
  r.cover(false); for (let i = 0; i < 18; i++) r.press(i, false); r.stick(0, 0); r.run(1); const b = r.command().buttons; assert.equal(b & ~(BTN.CROUCH | BTN.PRONE), 0); }
{ // Whose buttons: the maker's by itself, or whichever you pick. Every button with a job has a picture, for every maker.
  const steam = { id: 'Steam Controller (Vendor: 28de Product: 1302)' }, sw = { id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e Product: 2009)' }, x = { id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)' };
  setSetting('names', 'auto'); assert.deepEqual([make(), steam, sw, x].map(styleOf), ['playstation', 'steam', 'nintendo', 'xbox']);
  assert.deepEqual([make(), steam, sw, x].map((g) => [0, 4, 7].map((i) => buttonName(g, i)).join()), ['✕,L1,R2', 'A,L1,R2', 'B,L,ZR', 'A,LB,RT']);
  for (const n of NAMES.slice(1)) { setSetting('names', n); for (const g of [make(), steam, sw, x]) { assert.equal(styleOf(g), n); for (let i = 0; i < 16; i++) assert.ok(!/^Button/.test(buttonName(g, i)), `${n} ${i}`); } assert.equal(buttonName(steam, 18), 'L4', 'the back buttons are still there'); }
  setSetting('names', 'auto');
  const el = (tag) => ({ tag, kids: [], at: {}, style: {}, nodeType: 1, setAttribute(k, v) { this.at[k] = v; }, append(...k) { this.kids.push(...k); }, cloneNode() { return this; } });
  const real = globalThis.document; globalThis.document = { ...real, createElement: el, createElementNS: (_, t) => el(t) };
  const { cap } = await import('../client/ui/padGlyph.js');
  for (const [n, g] of [['playstation', make()], ['steam', steam], ['nintendo', sw], ['xbox', x]]) for (let i = 0; i < (n === 'steam' ? 22 : 16); i++) if (i !== 16) { const c = cap(buttonName(g, i), n); assert.equal(c.kids[0]?.tag, 'svg', `${n}: ${buttonName(g, i)} is drawn`); assert.equal(c.at['aria-label'], buttonName(g, i)); }
  for (const s of ['Left stick', 'Right stick']) assert.equal(cap(s, 'xbox').kids[0].tag, 'svg'); assert.equal(cap('Button 30', 'xbox').kids[0], 'Button 30', 'anything else stays a word');
  globalThis.document = real;
}
console.log('Passed gamepad: walking, aiming, grenades, menus, changed buttons, odd pads and a Steam Controller report.');
