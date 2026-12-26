import { PAD } from '../shared/tuning.js';

/**
 * THE STEAM CONTROLLER, READ DIRECTLY.
 *
 * Windows sees one as a keyboard and a mouse, never as a gamepad: only Steam turns it into one, and
 * only for games Steam launched. So in a browser the Gamepad API never lists it. WebHID (Chrome and
 * Edge) can read the thing itself. The player says yes to it once, and the browser remembers.
 *
 * Each controller becomes an object shaped like a standard Gamepad, so nothing downstream can tell.
 * The report layout is the one the SDL library documents, checked against a real 28DE:1302 for GRIDIRON BLITZ,
 * which this came from.
 */
const VENDOR = 0x28de;
/** Wired, Bluetooth, and the two wireless dongles. The 2015 model speaks a different language. */
const PRODUCTS = [0x1302, 0x1303, 0x1304, 0x1305];
const STATE_REPORTS = new Set([0x42, 0x45, 0x47]);
/** Gamepad indexes start here, well clear of anything the browser hands out. */
const FIRST_INDEX = 90;

/** Bit in the report for each button, in standard-gamepad order, then the four on the back. */
const BITS = [
  0x1, 0x2, 0x4, 0x8, 0x80000, 0x200, 0, 0, 0x4000, 0x40, 0x8000, 0x20,
  0x2000, 0x400, 0x1000, 0x800, 0x10000, 0x10, 0x20000, 0x80, 0x40000, 0x100,
];
const TRIGGERS = { 6: 5, 7: 7 };
const FULL = 32767;

const found = new Map();
let watching = false;
let lastEdge = -1e9;

/** One report, as gamepad buttons and axes. Null if it is not a state report. Exported for the test. */
export function decode(id, view) {
  if (!STATE_REPORTS.has(id) || view.byteLength < 17) return null;
  const bits = view.getUint32(1, true);
  const axis = (at) => Math.max(-1, Math.min(1, view.getInt16(at, true) / FULL));
  const buttons = BITS.map((bit, i) => {
    const value = TRIGGERS[i] ? Math.max(0, axis(TRIGGERS[i])) : (bits & bit) !== 0 ? 1 : 0;
    return { pressed: value > 0.35, value };
  });
  // The report counts up as positive; a gamepad counts down as positive.
  return { buttons, axes: [axis(9), -axis(11), axis(13), -axis(15)] };
}

function heard(device, e) {
  const got = decode(e.reportId, e.data);
  if (!got) return;
  let gp = found.get(device);
  if (!gp) {
    let index = FIRST_INDEX;
    while ([...found.values()].some((g) => g.index === index)) index++;
    gp = { id: 'Steam Controller (Vendor: 28de Product: 1302)', index, connected: true, mapping: 'standard', buttons: got.buttons, axes: got.axes };
    found.set(device, gp);
  }
  if (got.buttons.some((b, i) => b.pressed !== gp.buttons[i].pressed)) lastEdge = performance.now();
  gp.buttons = got.buttons;
  gp.axes = got.axes;
}

/**
 * Left alone, the controller types and moves the mouse by itself. This asks it to stop. It goes back
 * to doing so on its own a few seconds after we stop asking, so the desktop is never left without it.
 */
function quiet(device) {
  if (!document.hasFocus()) return;
  const msg = new Uint8Array(63);
  msg.set([0x87, 3, 9, 0, 0]); // set one setting: number 9, "act as a keyboard and mouse", to off
  device.sendFeatureReport(1, msg).catch(() => {});
}

async function open(device) {
  if (device.vendorId !== VENDOR || !PRODUCTS.includes(device.productId)) return false;
  if (!device.collections.some((c) => c.usagePage >= 0xff00)) return false;
  try { if (!device.opened) await device.open(); } catch { return false; }
  if (!device.kestrel) {
    device.kestrel = true;
    device.addEventListener('inputreport', (e) => heard(device, e));
    setInterval(() => { if (device.opened) quiet(device); }, 2000);
  }
  quiet(device);
  return true;
}

export const steamPadSupported = () => !!navigator.hid;

/** Pick up any controller the player has already said yes to, now and whenever one is plugged in. */
export async function watchSteamPads() {
  if (!navigator.hid || watching) return;
  watching = true;
  navigator.hid.addEventListener('connect', (e) => open(e.device));
  navigator.hid.addEventListener('disconnect', (e) => found.delete(e.device));
  for (const ev of ['keydown', 'pointerdown', 'mousedown', 'click', 'contextmenu', 'pointermove', 'mousemove', 'wheel']) window.addEventListener(ev, muffle, true);
  try { for (const d of await navigator.hid.getDevices()) open(d); } catch { /* not allowed here */ }
}

/** Ask. Only works straight after a click or a key press, because the browser shows its own box. */
export async function connectSteamPad() {
  if (!navigator.hid) return 'unsupported';
  let devices;
  try {
    devices = await navigator.hid.requestDevice({ filters: PRODUCTS.map((productId) => ({ vendorId: VENDOR, productId })) });
  } catch { return 'refused'; }
  if (!devices.length) return 'refused';
  const ok = await Promise.all(devices.map(open));
  return ok.some(Boolean) ? 'connected' : 'busy';
}

/** Controllers being read right now. Hands off everything while the window is not the one in front. */
export function steamPads() {
  const live = document.hasFocus();
  return [...found.values()].map((g) => (live ? g
    : { ...g, axes: [0, 0, 0, 0], buttons: g.buttons.map(() => ({ pressed: false, value: 0 })) }));
}

/**
 * If Steam is running it ALSO types for every button, so B would spin and pause at once. Anything the
 * keyboard or mouse does in the same instant as this controller is Steam's echo, and is dropped.
 */
const STICK_KEYS = /^(Arrow|Key[WASD]$)/;
export function isEcho(code, now = performance.now()) {
  if (!found.size) return false;
  if (now - lastEdge < PAD.ECHO_MS) return true;
  const pushed = (a) => [...found.values()].some((g) => Math.hypot(g.axes[a], g.axes[a + 1]) > PAD.DEAD);
  // Steam moves the mouse with one stick and presses keys with the other.
  return code === 'mouse' ? pushed(0) || pushed(2) : STICK_KEYS.test(code || '') && pushed(0);
}
function muffle(e) {
  if (!e.isTrusted || !isEcho(/move|wheel/.test(e.type) ? 'mouse' : e.code)) return;
  e.preventDefault();
  e.stopImmediatePropagation();
}
