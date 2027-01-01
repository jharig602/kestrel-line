import { h } from './dom.js';
import { cap } from './padGlyph.js';

/**
 * Somebody's first few raids: one short line about what to press, at the moment it is any use, gone once they have done it.
 * Nothing here changes the raid. Who has been out more than a few times never sees it, unless they ask for it under Settings.
 */
const STORE = 'kestrel.firstSteps', FEW = 3;
/** How long one line may go unheeded before the next gets its turn, and how long its tick stays. In milliseconds. */
const PATIENCE = 30000, TICK = 900, URGENT = 7000;

const lost = (s) => Object.values(s.pred?.health || {}).some((q) => q.bleed);
const box = (s) => s.near && /^Search|^Open/.test(s.near.verb);
/**
 * `when` it may be shown, `done` when they have got it, and what to press: on the keys, for a controller's job, on a touch screen.
 * `now` ones cannot wait for the rest. On the very first raid the tag in waybill.js knows the way (`guided`), and only our `own` ones are left. `m` is what has been noted about this raid so far.
 */
export const LESSONS = [
  { id: 'bleed', now: true, when: lost, done: (s, m) => m.bled && !lost(s), keys: ['H'], job: 'heal', touch: 'Heal', text: 'You are bleeding. Treat it', stays: true },
  { id: 'cover', own: true, now: true, when: (s, m) => m.hit > 0 && s.now - m.hit < URGENT, done: (s, m) => m.hit > 0 && s.now - m.hit >= URGENT, text: 'You are being shot at. Get something solid between you' },
  { id: 'reload', own: true, now: true, when: (s) => s.me.weapon?.mag === 0 && s.me.reserve > 0, done: (s, m) => m.empty && s.me.weapon?.mag > 0, keys: ['R'], job: 'reload', touch: 'Reload', text: 'Empty. Reload', stays: true },
  { id: 'walk', when: () => true, done: (s, m) => m.walked > 4, keys: ['W', 'A', 'S', 'D'], pad: 'Left stick', touch: 'Left thumb', text: 'Walk' },
  { id: 'look', own: true, when: (s, m) => !s.guided || m.walked > 4, done: (s, m) => m.turned > 4, keys: ['Mouse'], pad: 'Right stick', touch: 'Right thumb', text: 'Look around. You only see people where you are facing' },
  { id: 'run', own: true, when: (s, m) => !s.guided || m.walked > 4, done: (s, m) => m.ran > 1.2, keys: ['Shift'], job: 'run', touch: 'Left thumb, all the way', text: 'Run. It is quick, and people hear it' },
  { id: 'low', own: true, when: (s, m) => !s.guided || m.walked > 4, done: (s) => s.me.stance > 0, keys: ['C'], job: 'crouch', touch: 'Crouch', text: 'Crouch. Slower, quieter and harder to see' },
  { id: 'find', when: (s) => !box(s) && !s.searched.size, done: (s) => box(s) || s.searched.size > 0, text: 'Look for crates, drawers and shelves. Most things you see can be searched' },
  { id: 'search', when: box, done: (s) => s.searched.size > 0, keys: ['E'], job: 'use', touch: 'Tap', text: 'Search it. You stand still while you do', stays: true },
  { id: 'take', own: true, when: (s) => s.bagOpen && s.box, done: (s, m) => m.took, text: 'Pick what you want to keep, or take it all. It is yours once you get out', stays: true },
  { id: 'map', when: (s) => s.searched.size > 0, done: (s) => s.mapOpen, keys: ['M'], job: 'map', touch: 'Map', text: 'Look at the map. The green marks are your ways out' },
  { id: 'leave', when: (s) => s.searched.size >= 4 && !s.exitHere, done: (s) => !!s.exitHere, text: 'Enough for a first trip. Walk to a green exit and stay in it until the count ends', stays: true },
];

const read = (store) => { try { const q = JSON.parse(store.getItem(STORE)); return { known: Array.isArray(q?.known) ? q.known : [], on: typeof q?.on === 'boolean' ? q.on : null }; } catch { return { known: [], on: null }; } };
/** What this device knows somebody has learnt, and whether they want to be told. */
export function memory(store = globalThis.localStorage) {
  const m = read(store), save = () => { try { store.setItem(STORE, JSON.stringify(m)); } catch { /* a full or closed store: told again next time */ } };
  return {
    wanted: (raids) => m.on ?? raids <= FEW,
    has: (id) => m.known.includes(id),
    learn(id) { if (!m.known.includes(id)) { m.known.push(id); save(); } },
    /** Switched on by hand, it starts from the beginning. */
    set(on) { m.on = on; if (on) m.known = []; save(); },
  };
}

/** The line for this moment, or null. No page needed: `see` is told what the screen is told, and says { id, ticked }. */
export function course(mind) {
  let m, showing = null, since = 0, ticked = 0, passed;
  const start = () => { m = { walked: 0, turned: 0, ran: 0, hit: 0, bled: false, empty: false, took: false, at: null, kg: null }; showing = null; ticked = 0; passed = new Set(); };
  start();
  const note = (s) => {
    const was = m.at, me = s.me, dt = was ? Math.min(0.25, (s.now - was.now) / 1000) : 0;
    if (was && dt > 0) {
      const d = Math.hypot(me.x - was.x, me.y - was.y); if (d < 3) m.walked += d;
      m.turned += Math.abs(Math.atan2(Math.sin(me.aim - was.aim), Math.cos(me.aim - was.aim))); if (me.sprinting) m.ran += dt;
    }
    m.at = { x: me.x, y: me.y, aim: me.aim, now: s.now };
    if (s.hitAt > (m.hit || 0)) m.hit = s.hitAt;
    if (lost(s)) m.bled = true;
    if (me.weapon?.mag === 0) m.empty = true;
    if (s.bagOpen && s.box) { if (m.kg !== null && s.kg > m.kg + 1e-6) m.took = true; m.kg = s.kg; } else m.kg = null;
  };
  return {
    start,
    see(s) {
      if (s.dead || s.down) { showing = null; ticked = 0; return null; }
      note(s);
      if (ticked) { if (s.now - ticked < TICK) return { id: showing.id, ticked: true }; ticked = 0; showing = null; }
      // Doing it without having been asked counts just as well.
      for (const l of LESSONS) if (!mind.has(l.id) && l.done(s, m)) { mind.learn(l.id); if (showing === l) { ticked = s.now; return { id: l.id, ticked: true }; } }
      const next = LESSONS.find((l) => !mind.has(l.id) && !passed.has(l.id) && (l.own || !s.guided) && l.when(s, m) && (l.now || l.id === 'take' || !s.bagOpen));
      if (next !== showing) { showing = next || null; since = s.now; }
      else if (showing && !showing.stays && s.now - since > PATIENCE) { passed.add(showing.id); showing = null; return null; }
      return showing && { id: showing.id, ticked: false };
    },
  };
}

/** The line on the screen. `key(job)` names a controller's button, or nothing while they are on the keys. */
export function firstSteps(touch) {
  const mind = memory(), run = course(mind), el = h('div.first-step', { role: 'status', hidden: true }); let said = '';
  return {
    el, start: run.start,
    draw(s) {
      const l = mind.wanted(s.raids) ? run.see(s) : null, what = l && LESSONS.find((q) => q.id === l.id), pad = s.key?.('use');
      const says = l ? `${l.id}${l.ticked}${pad || ''}` : ''; if (says === said) return; said = says; el.hidden = !l; if (!l) return;
      const keys = touch ? what.touch && [h('kbd', {}, what.touch)] : pad ? (what.pad || what.job) && [cap(what.pad || s.key(what.job))] : what.keys?.map((k) => h('kbd', {}, k));
      el.classList.toggle('done', l.ticked); el.replaceChildren(l.ticked ? h('i', { 'aria-hidden': 'true' }, '✓') : h('span.first-keys', {}, ...(keys || [])), h('span', {}, what.text));
    },
  };
}

/** The row under Settings. */
export function stepsRow(raids = 0) {
  const mind = memory(), b = h('button', { onclick: () => { mind.set(!mind.wanted(raids)); draw(); } }), draw = () => { const on = mind.wanted(raids); b.textContent = `Tips in raids · ${on ? 'On' : 'Off'}`; b.setAttribute('aria-pressed', String(on)); };
  draw(); return [b, h('p', {}, 'What to press, one line at a time, when you need it. Switching it on starts from the beginning.')];
}
