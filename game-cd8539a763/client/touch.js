import { nextRepack } from '../shared/items/repack.js';
import { nextWeapon, painkillers } from '../shared/items/inventory.js';
import { strengths, makeAssist } from './aimAssist.js';
import { angleDelta, wrapAngle } from '../shared/core/mathx.js';
import { capacityOf } from '../shared/items/registry.js';
import { controlLayout } from './ui/controlLayout.js';
import { h } from './ui/dom.js';
import { onDeck } from './deck.js';
import { weapon, FIRE_MODE } from '../shared/items/weapons.js';
import { toggled } from './movement.js';
import { hasBeam, nightSight } from '../shared/sim/beams.js';
import { BTN } from '../shared/sim/commands.js';

// Keep touchscreen laptops on their normal desktop layout. Either input layout can
// be selected explicitly, including on a tablet with a paired mouse.
const override = new URLSearchParams(location.search).get('touch');
export const touchLayout = override === '1' || (override !== '0' && !onDeck &&
  (matchMedia('(pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && matchMedia('(hover: none)').matches)));
document.documentElement.classList.toggle('touch', touchLayout);

export function installTouch(root, input, tap, game, paper, pause) {
  if (!touchLayout) return null;
  const pad = input.pad = { x: 0, y: 0, aim: null, held: 0, queued: 0 };
  const btn = (id, label, fn) => h('button.tc-' + id, { type: 'button', onclick: fn || null }, label);
  const press = name => { tap(name, true); tap(name, false); };
  const move = btn('move', 'Move'), aim = btn('aim', 'Aim'), fire = btn('fire', 'Fire');
  const toggle = (name, label, flag) => btn(name, label, () => {
    if (flag !== BTN.ADS && !toggled('touch',name)) return;
    if (flag === BTN.CROUCH) pad.held &= ~BTN.PRONE;
    if (flag === BTN.PRONE) pad.held &= ~BTN.CROUCH;
    pad.held ^= flag;
    updateButtons();
  });
  const crouch = toggle('crouch', 'Crouch', BTN.CROUCH);
  const prone = toggle('prone', 'Prone', BTN.PRONE);
  const heldStances = new Map();
  for (const [button,name,bit] of [[crouch,'crouch',BTN.CROUCH],[prone,'prone',BTN.PRONE]]) {
    button.onpointerdown = e => {
      if (controls.hidden || e.button !== 0 || toggled('touch',name) || heldStances.has(button)) return;
      e.preventDefault();
      button.setPointerCapture(e.pointerId);
      heldStances.set(button,e.pointerId);
      pad.held = (pad.held & ~(BTN.CROUCH | BTN.PRONE)) | bit;
      updateButtons();
    };
    button.onpointerup = button.onpointercancel = button.onlostpointercapture = e => {
      if (heldStances.get(button) !== e.pointerId) return;
      heldStances.delete(button);
      pad.held &= ~bit;
      updateButtons();
    };
  }
  const focus = toggle('focus', 'Focus', BTN.ADS);
  aim.setAttribute('aria-label', 'Hold for sights, drag to turn');
  focus.setAttribute('aria-label', 'Keep sights up after releasing Aim');
  const use = btn('use', 'Search', () => press(game.action ? 'escape' : 'interact'));
  const reload = btn('reload', 'Reload', e => {
    if (!e?.detail) pad.queued |= BTN.RELOAD; // keyboard and accessibility clicks
  });
  let reloadFinger=null, packable=false, packInv, packKey;
  reload.setAttribute('aria-label','Tap to reload, hold to repack');
  reload.onpointerdown = e => {
    if (controls.hidden || reload.disabled || e.button !== 0) return;
    e.preventDefault();
    pad.queued |= BTN.RELOAD;
    if(packable && reloadFinger===null){
      reloadFinger=e.pointerId;reload.setPointerCapture(reloadFinger);
      pad.held|=BTN.RELOAD;
    }
  };
  reload.onpointerup=reload.onlostpointercapture=reload.onpointercancel=e=>{
    if(e.pointerId!==reloadFinger)return;
    pad.held&=~BTN.RELOAD;
    reloadFinger=null;
  };
  const swap = btn('swap', 'Swap', () => { const slot = nextWeapon(game); if (slot) press(slot); });
  const mode = btn('mode', 'Mode', () => press('mode'));
  // There only for whoever has something of the kind.
  const goggles = btn('nvg', 'Night', () => press('nvg')), beam = btn('beam', 'Laser', () => press('beam')); goggles.hidden = beam.hidden = true;
  function disable(button, disabled) {
    if (button.disabled !== disabled) button.disabled = disabled;
  }
  // Holding the trigger of a single-shot gun lets go of it now and then, so it goes on firing.
  let single = false, pulled = 0, wasLoading = false;
  function equipment(gun, reserve) {
    single = !!gun && gun.mode !== FIRE_MODE.AUTO;
    const def = gun && weapon(gun.id);
    const other = nextWeapon(game);
    const canLoad = !!def && (gun.jam>=9 || (reserve !== 0 && !gun.reloading && gun.mag < capacityOf(gun)));
    const low = canLoad && gun.mag <= capacityOf(gun) * .25;
    // Don't rewrite DOM attributes on every frame.
    const key=gun && [gun.uid,gun.id,gun.mag].join('/');
    if(game.inv!==packInv || key!==packKey){
      packInv=game.inv;packKey=key;
      if(pills.hidden===!!painkillers(packInv)){pills.hidden=!pills.hidden;layout.apply();}
      packable=!!nextRepack(packInv,gun);
    }
    const loading=gun?.reloading>0;
    disable(reload, !canLoad && !loading && !packable && reloadFinger===null);
    if(loading!==wasLoading){wasLoading=loading;reload.textContent=loading?'Stop':'Reload';reload.setAttribute('aria-label',loading?'Stop reloading':'Tap to reload, hold to repack');}
    reload.classList.toggle('needs-ammo', low);
    const canSwap = !!other;
    const canSwitchMode = !!def && def.modes.length > 1;
    disable(swap, !canSwap);
    disable(mode, !canSwitchMode);
    goggles.hidden = !nightSight(game.inv?.equip); beam.hidden = !hasBeam(gun);
  }
  const pills = btn('pills', 'Pills', () => press('pills')); pills.hidden = true; pills.setAttribute('aria-label', 'Take painkillers');
  const throwButton = btn('throw', 'Frag'), point = btn('point', 'Mark', () => press('mark'));
  const controls = h('div.touch-controls', {},
    h('div.tc-left', {}, move, h('div.tc-row', {}, crouch, prone, btn('heal', 'Heal', () => press('heal'))), pills),
    h('div.tc-right', {}, aim, fire, h('div.tc-row', {}, focus, reload, swap)),
    h('div.tc-nav', {}, btn('bag', 'Bag', () => press('bag')), btn('map', 'Map', () => press('map')),
      mode, goggles, beam, btn('pause', 'Menu', () => press('escape'))), use, throwButton, point, btn('exits', 'Route', () => press('exits')));
  point.hidden = true;
  const back = btn('back', 'Close', () => press('escape'));
  const rotate = h('div.tc-rotate', {}, h('strong', {}, 'Turn your phone sideways'), 'Landscape gives both thumbs room. The raid continues.');
  root.append(controls, back, rotate);
  // The Aim thumb has its own trigger. The separate Fire button remains
  // independent so lifting either finger cannot cancel the other one.
  const preference = 'kestrel.aimRing';
  let ringFire = globalThis.localStorage?.getItem(preference) !== 'off';
  const applySetting = () => document.documentElement.classList.toggle('aim-ring', ringFire);
  applySetting();
  function ringSetting() {
    const toggle = btn('ring-toggle', '', () => {
      ringFire = !ringFire;
      applySetting();
      globalThis.localStorage?.setItem(preference, ringFire ? 'on' : 'off');
      refresh();
    });
    function refresh() {
      toggle.textContent = 'Fire at aim edge · ' + (ringFire ? 'On' : 'Off');
      toggle.setAttribute('aria-pressed', String(ringFire));
    }
    refresh();
    return toggle;
  }
  const key = 'kestrel.aimAssist';
  const saved = globalThis.localStorage?.getItem(key);
  let level = Object.hasOwn(strengths, saved) ? saved : 'Medium';
  const assist = makeAssist();
  let steering = null, raw = null;
  function stopSteering() {
    // pad.aim already holds the last direction shown to the player.
    steering = raw = null;
    assist.reset();
  }
  function assistSetting() {
    const select = h('select', { 'aria-label': 'Aim assist', onchange: () => {
      level = select.value;
      stopSteering();
      globalThis.localStorage?.setItem(key, level);
    } }, Object.keys(strengths).map(name => h('option', { value: name }, name)));
    select.value = level;
    return h('label.tc-assist', {}, 'Aim assist', select);
  }
  function settings() {
    return h('div.tc-settings', {}, ringSetting(), assistSetting());
  }
  function adjust(cmd, me, others, pred, view, range) {
    if (!steering || !strengths[level] || pad.aim == null) return;
    if (controls.hidden || !view.level || game.dead || game.result || !me.weapon ||
        game.action || me.weapon.reloading || cmd.buttons & (BTN.SPRINT | BTN.RELOAD)) {
      assist.reset();
      cmd.aim = pad.aim = raw;
      return;
    }
    cmd.aim = pad.aim = assist.steer(raw, strengths[level], me, others, pred, view, game.role, range);
  }
  // Damp only the local camera kick. Bullet spread and weapon stats stay shared.
  function setLevel(name) { level = name; stopSteering(); }
  function shakeScale() { return steering && pad.aim != null ? 1 - .42 * strengths[level] : 1; }
  pad.stopSteering = stopSteering;
  const layout = controlLayout(controls, game);
  const portrait = matchMedia('(orientation: portrait)');
  const owners = new Map();
  // A thumb needs time to travel from Aim to Fire while the other keeps moving.
  let sprintBlocked = false;
  function updateButtons() {
    for (const [button, bit] of [[crouch, BTN.CROUCH], [prone, BTN.PRONE], [focus, BTN.ADS]]) {
      button.setAttribute('aria-pressed', String(!!(pad.held & bit)));
    }
  }
  function end(el, cancelled) {
    if (steering === el) stopSteering();
    owners.delete(el);
    el.classList.remove('held');
    el.style.removeProperty('--dx'); el.style.removeProperty('--dy');
    if (el === move) {
      pad.x = pad.y = 0; sprintBlocked = false;
      pad.held &= ~(BTN.WALK | BTN.SPRINT);
      move.textContent = 'Move';
    }
    if (el === aim) {
      el.style.removeProperty('--anchor-x'); el.style.removeProperty('--anchor-y');
      el.classList.remove('firing');
      el.textContent = 'Aim';
    }
    if (el === fire) {
      pad.held &= ~BTN.FIRE;
      if (cancelled) pad.queued &= ~BTN.FIRE;
    }
  }
  function release(keepStance = false) {
    reloadFinger=null;
    for (const el of owners.keys()) end(el, true);
    if (heldStances.has(crouch) || !toggled('touch','crouch')) pad.held &= ~BTN.CROUCH;
    if (heldStances.has(prone) || !toggled('touch','prone')) pad.held &= ~BTN.PRONE;
    heldStances.clear();
    // Opening a container must not stand the player up behind cover.
    pad.held &= keepStance ? BTN.CROUCH | BTN.PRONE : 0;
    pad.queued = 0;
    updateButtons();
  }
  pad.release = release;
  function steer(el, e) {
    const p = owners.get(el);
    if (p?.id !== e.pointerId) return;
    const x = e.clientX - p.x, y = e.clientY - p.y, length = Math.hypot(x, y);
    const amount = Math.min(1, length / p.r);
    const nx = x / (length || 1), ny = y / (length || 1);
    if (el !== fire) {
      el.style.setProperty('--dx', nx * amount * p.r * .68 + 'px');
      el.style.setProperty('--dy', ny * amount * p.r * .68 + 'px');
    }
    if (el === move) {
      const speed = amount < .14 ? 0 : Math.min(1, amount * 1.9);
      pad.x = nx * speed; pad.y = ny * speed;
      pad.held &= ~(BTN.WALK | BTN.SPRINT);
      if (amount < .8) sprintBlocked = false;
      if (toggled('touch','sprint')) {
        if (amount >= .91 && !sprintBlocked && !p.atRim) p.running = !p.running;
        if (amount >= .91) p.atRim = true;
        if (amount < .72) p.atRim = false;
        if (!speed) p.running = false;
        if (p.running) pad.held |= BTN.SPRINT;
      } else if (amount >= .91 && !sprintBlocked) pad.held |= BTN.SPRINT;
      if (!(pad.held & BTN.SPRINT) && speed && amount < .52) pad.held |= BTN.WALK;
      const label = !speed ? 'Move' : pad.held & BTN.WALK ? 'Quiet' : pad.held & BTN.SPRINT ? 'Run' : 'Walk';
      if (move.textContent !== label) move.textContent = label;
    } else {
      // Leave the previous direction alone on contact and during small thumb jitter.
      if (length > Math.max(8, p.r * .16)) {
        const next = Math.atan2(y, x);
        if (e.pointerType === 'touch' && strengths[level]) {
          // Carry the last correction between ticks for small movements only.
          if (steering !== el || Math.abs(angleDelta(raw, next)) > .10) stopSteering();
          pad.aim = steering ? wrapAngle(pad.aim + angleDelta(raw, next)) : next;
          steering = el;
          raw = next;
        } else {
          stopSteering();
          pad.aim = next;
        }
      } else if (steering === el) stopSteering();
      if (el === aim && ringFire) {
        // Separate press and release thresholds prevent chatter near the ring.
        const firing = amount >= (p.firing ? .72 : .94);
        if (p.firing !== firing) {
          p.firing = firing;
          el.classList.toggle('firing', firing);
          el.textContent = firing ? 'Fire' : 'Aim';
        }
      }
    }
  }
  for (const el of [move, aim, fire]) {
    el.onpointerdown = e => {
      if (owners.has(el) || e.button !== 0 || controls.hidden) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      const b = el.getBoundingClientRect();
      // Movement uses a fixed centre. Both aiming surfaces start exactly
      // where the thumb lands, even when re-gripping at the edge of Aim.
      const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
      owners.set(el, { id: e.pointerId, x: el === move ? cx : e.clientX,
        y: el === move ? cy : e.clientY, r: b.width / 2, firing: false });
      if (el === aim) {
        el.style.setProperty('--anchor-x', (e.clientX - cx) + 'px');
        el.style.setProperty('--anchor-y', (e.clientY - cy) + 'px');
      }
      el.classList.add('held');
      if (el === fire) { pad.held |= BTN.FIRE; pad.queued |= BTN.FIRE; }
      steer(el, e);
    };
    el.onpointermove = e => steer(el, e);
    el.onpointerup = el.onpointercancel = el.onlostpointercapture = e => {
      if (owners.get(el)?.id === e.pointerId) end(el, e.type !== 'pointerup');
    };
    el.oncontextmenu = e => e.preventDefault();
  }

  // Turning sprint into a strafe would bypass the game's forward-only sprint rule.
  pad.sample = me => {
    let buttons = pad.held | pad.queued;
    // Aim is the momentary right mouse button. Keep its lifetime separate
    // from the Focus latch and the Fire button, even when pointers overlap.
    const thumb = owners.get(aim);
    if (thumb) {
      pad.aim ??= me?.aim ?? 0;
      buttons |= BTN.ADS;
      if (thumb.firing) buttons |= BTN.FIRE;
    }
    if (buttons & BTN.SPRINT && (buttons & (BTN.ADS | BTN.FIRE | BTN.CROUCH | BTN.PRONE))) {
      sprintBlocked = true;
      if (owners.has(move)) owners.get(move).running = false;
      buttons &= ~BTN.SPRINT; pad.held &= ~BTN.SPRINT;
      move.textContent = 'Walk';
    }
    if (buttons & BTN.SPRINT) pad.aim = Math.atan2(pad.y, pad.x);
    pulled = buttons & BTN.FIRE ? pulled + 1 : 0;
    if (single && pulled % 6 === 0) buttons &= ~BTN.FIRE;
    pad.queued = 0;
    return buttons;
  };
  function sync() {
    const playing = game.mode === 'raid' && !game.result;
    const covered = game.bagOpen || !!paper.firstChild;
    back.hidden = !playing || !covered;
    const wasHidden = controls.hidden;
    controls.hidden = !playing || covered || !!pause.firstChild || portrait.matches || !!game.watching;
    rotate.hidden = !playing || !portrait.matches;
    document.body.classList.toggle('touch-covered', controls.hidden && !game.watching);
    if (controls.hidden) input.release({ keepStance: playing });
    else if (wasHidden) layout.apply();
    if (game.result) layout.close();
    if (!playing) pad.aim = null;
  }
  portrait.addEventListener('change', sync);
  window.addEventListener('pagehide', () => release());
  sync();
  return { sync, throwButton, hidden: () => controls.hidden, equipment, squad(on, label = 'Mark') { if (point.hidden === on) point.hidden = !on; if (point.textContent !== label) point.textContent = label; }, setLevel, ringSetting, settings, adjust, shakeScale, edit: layout.open, near(target) {
    const label = game.action ? 'Stop' : target?.stair ? (target.stair > 0 ? 'Upstairs' : 'Downstairs') : target?.verb;
    use.hidden = !label;
    if (label && label !== use.textContent) use.textContent = label;
  } };
}
