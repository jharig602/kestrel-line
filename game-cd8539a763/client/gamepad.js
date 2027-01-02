import { nextWeapon } from '../shared/items/inventory.js';
/**
 * A controller in a raid: two sticks and some buttons, turned into the same thing the keyboard and a phone make.
 *
 * It has the shape of the pad that the touch controls keep (`x`, `y`, `aim`, `sample()`), so a command is built from it in the
 * same way and the simulation cannot tell. It is only in charge while it is the thing being used (`live`): move the mouse, press
 * a key or touch the screen, and that is. In a raid the two can share: a mouse that is really moving (the pad on a Steam Deck
 * is one) aims while the stick walks, until the right stick is pushed. On a menu, or with the bag open, it drives a pointer instead (padpointer.js).
 */
import { toggled } from './movement.js';
import { BTN } from '../shared/sim/commands.js';
import { PAD } from '../shared/tuning.js';
import { angleDelta, wrapAngle } from '../shared/core/mathx.js';
import { makeAssist } from './aimAssist.js';
import { standard, jobsOf, JOBS, MENU, setting, hold } from './padmap.js';
import { steamPads } from './steampad.js';

const plugged = () => [...(globalThis.navigator?.getGamepads?.() || []), ...steamPads()].filter((g) => g && g.connected);

/** `covered()` is true while there is something on the screen to point at. `strength()` is how much help aiming gets. */
export function makeGamepad({ input, tap, game, covered, throws, pointer, strength, onLive, onUse, facing, list = plugged }) {
  const holding = {};
  const pad = { x: 0, y: 0, aim: null, held: 0, queued: 0 }, assist = makeAssist();
  let live = false, was = new Set(), wasJobs = new Set(), now = [], raw = null, steering = false, idle = 0, helped = false, running = false, crouchT = null, nadeT = null, capture = null, using = false, muffled = new Set(), stale = new Set(), last = null, slack = 0, mouse = false, moused = 99, budge = 0;

  function awake(on, gp) {
    if (on && gp !== last) { last = gp; if (live) hold(gp); }
    if (on === live) return;
    live = on; hold(on ? gp : null);
    if (on) { mouse &&= moused < 3; pad.aim = mouse ? null : facing(); } else { letGo(true); pointer.away(); }
    onLive(on);
  }
  function letGo(keepStance) {
    pad.x = pad.y = 0; pad.queued = 0; pad.held &= keepStance ? BTN.CROUCH | BTN.PRONE : 0; running = false; crouchT = null; steering = helped = false; assist.reset();
    if (!toggled('controller','crouch')) pad.held &= ~BTN.CROUCH;
    if (!toggled('controller','prone')) pad.held &= ~BTN.PRONE;
    if (nadeT !== null) { nadeT = null; throws.cancel(); }
    if (using) { using = false; tap('interact', false); }
    for (const k of Object.keys(holding)) delete holding[k];
  }
  const stance = (flag) => { pad.held = (pad.held & ~(BTN.CROUCH | BTN.PRONE)) | flag; if (flag) running = false; };

  function raid(dt, on, edge, off, l, r) {
    // Walking. A gentle push is a quiet walk, and running is a press that lasts until you stop.
    const far = Math.hypot(...l), aiming = Math.hypot(...r), k = far > PAD.DEAD ? Math.min(1, (far - PAD.DEAD) / (0.92 - PAD.DEAD)) / far : 0;
    pad.x = l[0] * k; pad.y = l[1] * k;
    pad.held &= ~(BTN.WALK | BTN.SPRINT | BTN.FIRE | BTN.ADS | BTN.RELOAD);
    const toggleRun = toggled('controller','sprint');
    if (edge('run')) { running = !toggleRun || !running; if (running) { slack = 0; stance(0); } }
    if (!toggleRun) running = on('run') && !(pad.held & (BTN.CROUCH | BTN.PRONE));
    slack = far < 0.5 ? slack + dt : 0; if ((toggleRun && slack > 0.3) || on('focus') || on('fire')) running = false;
    if (running) pad.held |= BTN.SPRINT; else if (far > PAD.DEAD && far < PAD.QUIET) pad.held |= BTN.WALK;
    for (const [job, bit] of [['fire', BTN.FIRE], ['focus', BTN.ADS]]) { if (on(job)) pad.held |= bit; if (edge(job)) pad.queued |= bit; }

    // Aiming. A stick at rest leaves you looking where you were, then where you are going.
    steering = aiming > (steering ? PAD.AIM_OUT : PAD.AIM_IN);
    const course = Math.atan2(l[1], l[0]);
    if (steering) mouse = false;
    else if (mouse && moused > PAD.MOUSE_KEEP && far > PAD.DEAD && !on('focus') && !on('fire')) { mouse = false; raw = facing(); }
    if (mouse) { helped = false; raw = null; pad.aim = running ? course : null; }
    else raw ??= pad.aim ?? facing();
    if (mouse) idle = 0;
    else if (steering) {
      // Between commands the help already given is carried along with small movements. A flick starts again.
      const next = Math.atan2(r[1], r[0]), by = angleDelta(raw, next);
      if (helped && Math.abs(by) < 0.1) pad.aim = wrapAngle(pad.aim + by); else { helped = false; assist.reset(); pad.aim = next; }
      raw = next; idle = 0;
    } else {
      idle += dt; if (helped) { raw = pad.aim; helped = false; assist.reset(); }
      if (far > PAD.DEAD && running) raw = course;
      else if (far > PAD.DEAD && setting('face') && idle > PAD.FACE_AFTER && !on('focus') && !on('fire') && nadeT === null) { const d = angleDelta(raw, course), step = PAD.FACE_RATE * dt; raw = wrapAngle(raw + Math.max(-step, Math.min(step, d))); }
      pad.aim = raw;
    }

    if (nadeT !== null) {
      nadeT += dt; throws.pad(pad.aim ?? facing(), steering ? aiming : 0);
      if (edge('crouch') || edge('pause')) { nadeT = null; throws.cancel(); return; }
      if (!on('nade')) { throws.padEnd(nadeT >= PAD.THROW_LEAST); nadeT = null; }
    } else if (edge('nade') && throws.padBegin()) { nadeT = 0; throws.pad(pad.aim ?? facing(), 0); }
    if (edge('nadeKind')) throws.cycle();

    const toggleC = toggled('controller','crouch'), toggleP = toggled('controller','prone');
    if (!toggleC && !on('crouch')) pad.held &= ~BTN.CROUCH;
    if (!toggleP && !on('prone')) pad.held &= ~BTN.PRONE;
    if (edge('crouch')) {
      stance(toggleC && pad.held & BTN.CROUCH ? 0 : BTN.CROUCH);
      crouchT = toggleC && toggleP ? 0 : null;
    }
    if (crouchT !== null) { if (!on('crouch')) crouchT = null; else if ((crouchT += dt) >= PAD.HOLD) { stance(BTN.PRONE); crouchT = null; } }
    if (edge('prone')) { crouchT = null; stance(toggleP && pad.held & BTN.PRONE ? 0 : BTN.PRONE); }
    if(on('reload'))pad.held |= BTN.RELOAD;
    if (edge('reload')) pad.queued |= BTN.RELOAD;
    if (edge('use')) { using = true; tap('interact', true); }
    if (off('use') && using) { using = false; tap('interact', false); }
    if (edge('swap')) { const slot = nextWeapon(game); if (slot) tap(slot, true); }
    // Held, these are goggles, the laser and painkillers: there is no button left over. Pressed and let go, they are what they always were.
    for (const [job, held] of [['mode', 'nvg'], ['mark', 'beam'], ['heal', 'pills']]) {
      if (edge(job)) holding[job] = 0;
      if (holding[job] === undefined) continue;
      if (on(job)) { if ((holding[job] += dt) >= PAD.HOLD) { delete holding[job]; tap(held, true); } } else { delete holding[job]; tap(job, true); }
    }
    for (const [job, what] of [['map', 'map'], ['bag', 'bag'], ['pause', 'escape']]) if (edge(job)) { tap(what, true); if (covered()) return; }
  }
  const inRaid = () => live && game.mode === 'raid' && !covered();
  const api = {
    pad, live: () => live, list: () => now, last: () => last,
    /** Which buttons are down on anything plugged in, for the page that shows them. */
    down: () => [...was],
    /** The next button pressed goes to `done(gp, button)` and does nothing else. `done(null)` after a while without one. */
    capture(done) { capture = { done, t: 0 }; }, capturing: () => !!capture,
    sleep: () => awake(false), release: letGo,
    /** The mouse has moved this far, to here. */
    mouse(x, y, far) {
      // A desk that is knocked, or a thumb resting on the pad of a Steam Deck, does not take the pointer with it.
      if (pointer.at && (!live || inRaid() || far > 2)) { pointer.at.x = x; pointer.at.y = y; }
      budge += far; if (budge > PAD.NUDGE) { moused = 0; mouse = true; budge = PAD.NUDGE; }
      if (!inRaid()) { if (far > 2) awake(false); } else if (mouse) { steering = helped = false; pad.aim = null; assist.reset(); }
    },
    /** Both at once: a click is then only a click, and takes nothing away from the sticks. */
    sharing: () => mouse && moused < PAD.MOUSE_KEEP && inRaid(),
    /** Once a frame. */
    poll(dt) {
      moused += dt; budge = Math.max(0, budge - PAD.NUDGE * dt);
      now = list().map(standard);
      const all = new Set(), jobs = new Set(); let l = [0, 0], r = [0, 0], who = null;
      for (const p of now) {
        const map = jobsOf(p.gp); for (const b of p.down) all.add(b);
        for (const { id } of JOBS) if (map[id].some((b) => p.down.has(b))) jobs.add(id);
        if (Math.hypot(...p.l) > Math.hypot(...l)) l = p.l; if (Math.hypot(...p.r) > Math.hypot(...r)) r = p.r;
        if (p.down.size || Math.hypot(...p.l) > PAD.AIM_IN || Math.hypot(...p.r) > PAD.AIM_IN) who = p.gp;
      }
      // Unplugged, or the battery went: nothing it was doing goes on, and the keys are back in charge.
      if (!now.length) { if (live) awake(false); was = all; wasJobs = jobs; return; }
      const fresh = [...all].find((b) => !was.has(b));
      if (capture) {
        capture.t += dt; const by = fresh !== undefined && now.find((p) => p.down.has(fresh));
        if (by || capture.t > 7) { const { done } = capture; capture = null; muffled = new Set(all); done(by ? by.gp : null, fresh); }
        was = all; wasJobs = jobs; return;
      }
      for (const b of [...muffled]) if (!all.has(b)) muffled.delete(b);
      if (muffled.size) { was = all; wasJobs = jobs; return; }
      if (who) { awake(true, who); onUse(fresh !== undefined); }
      if (live) {
        if (covered()) {
          stale = new Set(['fire', 'nade'].filter((k) => jobs.has(k)));
          if (pad.x || pad.y || running || using || nadeT !== null || pad.held & ~(BTN.CROUCH | BTN.PRONE)) letGo(true);
          const on = (k) => MENU[k].some((b) => all.has(b)), before = (k) => MENU[k].some((b) => was.has(b));
          pointer.step(dt, { l, r, on, edge: (k) => on(k) && !before(k), off: (k) => !on(k) && before(k) });
        } else {
          // A trigger still held from the page that has just closed is not a shot.
          for (const k of [...stale]) if (jobs.has(k)) jobs.delete(k); else stale.delete(k);
          pointer.away();
          if (game.mode === 'raid' && input.active && !game.dead) raid(dt, (k) => jobs.has(k), (k) => jobs.has(k) && !wasJobs.has(k), (k) => !jobs.has(k) && wasJobs.has(k), l, r);
        }
      }
      was = all; wasJobs = jobs;
    },
    /** Every command. The same help a thumb on the glass gets, and only while the stick is being held over. */
    adjust(cmd, me, others, pred, view, range) {
      const much = strength(); if (!live || !steering || !much || raw === null) return;
      if (!view.level || game.dead || game.result || !me.weapon || game.action || me.weapon.reloading || cmd.buttons & (BTN.SPRINT | BTN.RELOAD)) { assist.reset(); helped = false; cmd.aim = pad.aim = raw; return; }
      helped = true; cmd.aim = pad.aim = assist.steer(raw, much, me, others, pred, view, game.role, range);
    },
    face(a) { mouse = false; pad.aim = raw = a; idle = 0; helped = false; assist.reset(); },
    /** A shake in the hands. Not everything has a motor, and some people do not want one. */
    rumble(strong, weak, ms) { if (live && setting('rumble')) try { last?.vibrationActuator?.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak })?.catch?.(() => {}); } catch { /* it has none */ } },
  };
  pad.sample = () => { const b = pad.held | pad.queued; pad.queued = 0; return b; };
  pad.release = letGo;
  return api;
}
