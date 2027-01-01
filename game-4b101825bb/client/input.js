import { aimFromShoulder } from '../shared/sim/actor.js';
/**
 * Keyboard and mouse to a command.
 *
 * The rule that keeps this honest: input produces INTENT and nothing else. It never moves
 * the player, never reads the world, never decides whether an action is allowed. It builds
 * the same structure a bot's brain builds, and the sim cannot tell them apart.
 *
 * HELD keys go into the command. TAPPED keys are handed to whoever is listening, because
 * opening a bag or picking a lock is a request to the server and not a button in the sim.
 */

import { toggled } from './movement.js';
import { BTN } from '../shared/sim/commands.js';

const HELD = {
  KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down',
  KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right',
  ShiftLeft: 'sprint', ShiftRight: 'sprint', KeyC: 'crouch', ControlLeft: 'crouch',
  KeyX: 'prone', AltLeft: 'walk', KeyR: 'reload',
};
const TAPPED = {
  KeyF: 'interact', KeyE: 'interact', KeyZ: 'nextTarget', Tab: 'bag', KeyI: 'bag', KeyM: 'map', KeyO: 'exits', KeyH: 'heal', KeyJ: 'pills', KeyB: 'mode', KeyN: 'nvg', KeyL: 'beam', KeyV: 'mark', KeyT: 'crew', KeyY: 'crewFire',
  Digit1: 'primary', Digit2: 'secondary', Digit3: 'sidearm', Escape: 'escape', KeyP: 'full', F1: 'debug',
};

export function makeInput(canvas, { onTap, onWheel }) {
  const input = {
    down: new Set(), tapped: null,
    /** Cursor in CSS pixels relative to the canvas. */
    cursorX: innerWidth / 2, cursorY: innerHeight / 3,
    mouseLeft: false, mouseRight: false,
    /** Monotonic command sequence. Never reset - the server rejects a seq going backwards. */
    seq: 0,
    /** Off in menus, so typing a price does not walk anybody anywhere. */
    active: false,
  };
  const movement = ['crouch','prone','sprint'];
  const latched = name => movement.includes(name) && toggled('keyboard', name);
  const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName || '');

  window.addEventListener('keydown', (e) => {
    if (e.isTrusted) input.gamepad?.sleep();
    if (typing(e)) return;
    const tap = TAPPED[e.code], hold = HELD[e.code];
    // Only swallow keys the game actually uses. Blanket preventDefault breaks refresh,
    // devtools and the browser's own find - and makes the page feel broken.
    if (tap && !e.ctrlKey && !e.metaKey) { if (input.active || tap === 'bag' || tap === 'debug') e.preventDefault(); if (!e.repeat) onTap(tap, true); return; }
    if (!hold || !input.active) return;
    e.preventDefault();
    if (movement.includes(hold)) {
      if (e.repeat) return;
      if (latched(hold) && input.down.delete(hold)) return;
      for (const other of movement) if (other !== hold && latched(other)) input.down.delete(other);
    }
    input.down.add(hold);
    // A quick R press can begin and end between two simulation ticks.
    if (hold === 'reload' && !e.repeat) input.tapped = 'reload';
  });
  window.addEventListener('keyup', (e) => {
    if (TAPPED[e.code]) onTap(TAPPED[e.code], false);
    if (HELD[e.code] && !latched(HELD[e.code])) input.down.delete(HELD[e.code]);
  });

  input.release = ({ keepStance = false } = {}) => { input.cancelThrow?.();
    for (const name of input.down) if (!keepStance || name === 'sprint' || !latched(name)) input.down.delete(name);
    input.tapped = null; input.pad?.release(keepStance); input.gamepad?.release(keepStance); input.mouseLeft = input.mouseRight = false; };
  // A held key with no keyup - alt-tabbing away mid-sprint - would leave the player
  // running into a wall until they came back and pressed it again.
  window.addEventListener('blur', input.release);

  /** Whatever has sticks and is being used: a controller, or thumbs on the glass. */
  input.hands = () => (input.gamepad?.live() ? input.gamepad.pad : input.pad);

  // Compatibility mouse events generated after a touch can point at the
  // bottom-right controls. Only a real mouse may take over from the pad.
  let was = null;                                           // not movementX: that is in different pixels in different browsers
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && input.lock?.held()) {
      const [dx, dy] = input.lock.moved(e); if (!dx && !dy) return;
      input.cursorX = Math.min(canvas.clientWidth, Math.max(0, input.cursorX + dx)); input.cursorY = Math.min(canvas.clientHeight, Math.max(0, input.cursorY + dy));
      input.gamepad?.mouse(input.cursorX, input.cursorY, Math.hypot(dx, dy)); was = null;
      return;
    }
    if (e.isTrusted && e.pointerType === 'mouse' && was) input.lock?.learn(e, e.clientX - was[0], e.clientY - was[1]);
    if (e.isTrusted) { if (e.pointerType === 'mouse') { input.gamepad?.mouse(e.clientX, e.clientY, was ? Math.hypot(e.clientX - was[0], e.clientY - was[1]) : 0); was = [e.clientX, e.clientY]; } else input.gamepad?.sleep(); }
    if (e.target !== canvas || e.pointerType !== 'mouse') return;
    if (input.pad) { input.pad.stopSteering?.(); input.pad.aim = null; }
    const r = canvas.getBoundingClientRect();
    input.cursorX = e.clientX - r.left; input.cursorY = e.clientY - r.top;
  });
  window.addEventListener('pointerdown', (e) => { if (e.isTrusted && !(e.pointerType === 'mouse' && input.gamepad?.sharing())) input.gamepad?.sleep(); }, true);
  canvas.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') e.preventDefault();
  });
  canvas.addEventListener('mousedown', (e) => {
    if (e.sourceCapabilities?.firesTouchEvents) return;
    if (e.button === 0) input.mouseLeft = true;
    if (e.button === 2) input.mouseRight = true;
    if (e.button === 1) { e.preventDefault(); onTap('mark', true); }
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) input.mouseLeft = false;
    if (e.button === 2) input.mouseRight = false;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); onWheel(Math.sign(e.deltaY)); }, { passive: false });
  return input;
}

/**
 * Build this tick's command. `aimAt(px, py)` converts canvas pixels to world metres -
 * supplied by the view rather than imported, so input has no opinion about projection.
 */
export function buildCommand(input, me, aimAt) {
  const d = input.down, pad = input.hands ? input.hands() : input.pad;
  let mx = (d.has('right') ? 1 : 0) - (d.has('left') ? 1 : 0);
  let my = (d.has('down') ? 1 : 0) - (d.has('up') ? 1 : 0);

  if (pad && (pad.x || pad.y)) { mx = pad.x; my = pad.y; }

  // Normalise here rather than trusting the server to do it, so that walking diagonally
  // predicts identically to how it resolves. The server clamps too - that is a trust
  // boundary, not a duplicate of this.
  const mag = Math.hypot(mx, my);
  if (mag > 1) { mx /= mag; my /= mag; }

  let buttons = pad?.sample(me) ?? 0;
  let aim = pad?.aim, pitch;
  if (aim == null) {
    const [wx, wy, elevation] = aimAt(input.cursorX, input.cursorY);
    pitch = elevation;
    aim = aimFromShoulder(me,wx,wy);
  }
  for (const [name, bit] of [['sprint', BTN.SPRINT], ['crouch', BTN.CROUCH], ['prone', BTN.PRONE], ['walk', BTN.WALK], ['reload', BTN.RELOAD], ['use', BTN.USE]]) if (d.has(name) || input.tapped === name) buttons |= bit;
  input.tapped = null;                                      // a quick tap can fall between two ticks
  if (input.mouseLeft) buttons |= BTN.FIRE;
  if (input.mouseRight) buttons |= BTN.ADS;

  const command = { seq: ++input.seq, mx, my, aim, buttons };
  if (pitch != null) command.pitch = pitch;
  return command;
}
