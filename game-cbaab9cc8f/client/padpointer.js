/**
 * The pointer a controller moves about a menu. The pages were made for a mouse, dragging and all, so rather than teach every one
 * of them about controllers this does what a mouse does: the same events, on the same things.
 *
 * The stick moves it and the D-pad jumps to the next thing that way. Pressed and let go it is a click, and on something you own
 * it opens what can be done with it. Held and moved, it drags. What lies in a box or on somebody you are going through is taken
 * instead (`take`), and then the button that turns things says what else can be done with it.
 *
 * A page that opens puts it where that page starts, and one that closes puts it back where it was. See padPlaces.js.
 */
import { PAD } from '../shared/tuning.js';
import { CAN, live, pressable, topOf, pageOf, startOf, partsOf, firstIn, leaveOf } from './padPlaces.js';

const ID = 77, NEAR = 7, WAIT = 1.5;
const PRESSABLE = /^(BUTTON|SELECT|INPUT|A|TEXTAREA)$/;
/** The thing at a place that does something when pressed, or nothing. */
function thing(el) { for (; el && el !== document.body; el = el.parentElement) if (PRESSABLE.test(el.tagName) || el.onpointerdown) return el; return null; }

/** `back()` is what the back button does when nothing on the page has taken it. `cell()` is the size of a square. */
export function makePointer({ back, close, cell, take = () => false, all = () => false, start = startOf }) {
  const el = document.createElement('div'); el.className = 'pad-pointer'; el.hidden = true; document.body.append(el);
  const me = { x: innerWidth / 2, y: innerHeight / 2 };
  let mine = 0, over = null, held = null, home = null, again = 0, run = 0, shown = false, was = null, arriving = 0, choices = null;
  const spots = new WeakMap();

  const layer = () => topOf();
  const at = () => { const e = document.elementFromPoint(me.x, me.y); return e === el ? null : e; };
  const send = (type, to, more = {}) => to.dispatchEvent(new PointerEvent(type, { pointerId: ID, pointerType: 'mouse', isPrimary: true, bubbles: !/enter|leave/.test(type), cancelable: true, button: 0, buttons: type === 'pointerup' ? 0 : 1, clientX: me.x, clientY: me.y, ...more }));
  const key = (code) => window.dispatchEvent(new KeyboardEvent('keydown', { code, key: code === 'Escape' ? 'Escape' : 'r', cancelable: true }));

  function hover() {
    const t = thing(at()); if (t === over) return;
    if (over) { over.classList.remove('pad-over'); if (live(over)) send('pointerleave', over); }
    over = t; if (t) { t.classList.add('pad-over'); if (!held) send('pointerenter', t); }
  }
  function moved() {
    me.x = Math.max(2, Math.min(innerWidth - 3, me.x)); me.y = Math.max(2, Math.min(innerHeight - 3, me.y));
    el.style.transform = `translate(${me.x}px,${me.y}px)`;
    if (held) { held.far ||= Math.hypot(me.x - held.x, me.y - held.y) > NEAR; if (held.tile) send('pointermove', held.chart || window); }
  }
  function drop(cancel) { if (!held) return; const h = held; held = null; if (h.tile) send(cancel ? 'pointercancel' : 'pointerup', h.chart || window); }

  function press() {
    const e = at(), t = thing(e); held = { el: t, chart:t?.classList.contains('walk-camp') || t?.tagName==='CANVAS' && t.closest('.planning') ? t : null, x: me.x, y: me.y, tile: !!t && !PRESSABLE.test(t.tagName), far: false };
    send('pointerdown', t || e || document.documentElement);
  }
  function about(own) { home = { x: me.x, y: me.y }; own?.oncontextmenu?.({ pad: true, clientX: me.x + 12, clientY: me.y + 8, preventDefault() {}, stopPropagation() {} }); }
  function release() {
    if (!held) return; const { el: was, tile, far } = held;
    if (held.chart) { drop(false);return; }
    if (tile) {
      drop(!far); if (far || !live(was)) return;
      const own = was.oncontextmenu ? was : was.closest('.item'); if (!take(own)) about(own);
      return;
    }
    held = null; const t = thing(at());
    // The page may have been drawn again in between, and what is there now is then the same button.
    if (!t || t.disabled || (t !== was && (was?.isConnected || !was))) return;
    if (t.tagName === 'SELECT' && t.options.length > 2) choose(t);
    else if (t.tagName === 'SELECT') { t.selectedIndex = (t.selectedIndex + 1) % t.options.length; t.dispatchEvent(new Event('change', { bubbles: true })); }
    else if (t.type === 'range') { const b = t.getBoundingClientRect(); slide(t, Number(t.min) + (Number(t.max) - Number(t.min)) * (me.x - b.left) / b.width); }
    else { if (t.tagName === 'INPUT' && t.type !== 'file') t.focus(); t.click(); }
  }
  /** A list to pick from. The browser's own can only be used with a mouse or keys. */
  function choose(t) {
    unchoose(); const b = t.getBoundingClientRect(), pick = (i) => { unchoose(); if (i === t.selectedIndex) return; t.selectedIndex = i; t.dispatchEvent(new Event('input', { bubbles: true })); t.dispatchEvent(new Event('change', { bubbles: true })); };
    choices = document.createElement('div'); choices.className = 'menu pad-list'; choices.style.minWidth = b.width + 'px';
    [...t.options].forEach((o, i) => { if (o.hidden) return; const row = document.createElement('button'); row.textContent = o.textContent; row.disabled = o.disabled; row.classList.toggle('on', i === t.selectedIndex); row.onclick = () => pick(i); choices.append(row); });
    document.body.append(choices); const c = choices.getBoundingClientRect();
    choices.style.left = Math.max(6, Math.min(b.left, innerWidth - c.width - 6)) + 'px'; choices.style.top = Math.max(6, Math.min(b.bottom + 4, innerHeight - c.height - 6)) + 'px';
  }
  function unchoose() { choices?.remove(); choices = null; }
  function slide(t, v) { t.value = String(v); t.dispatchEvent(new Event('input', { bubbles: true })); }

  /** To the nearest thing that way, on whatever is on top. With something in your hand, one square over. */
  function jump(dx, dy) {
    mine++;
    if (held?.tile) { me.x += dx * cell(); me.y += dy * cell(); moved(); return; }
    const t = thing(at()); if (t?.type === 'range' && dx) { slide(t, Number(t.value) + dx * Number(t.step || 1)); return; }
    let best = null, least = Infinity; const from = t && t.getBoundingClientRect(), x = from ? from.left + from.width / 2 : me.x, y = from ? from.top + from.height / 2 : me.y;
    // An open box lies on top of the page, and the two are used together.
    const top = layer(), lids = top.matches('.bagscreen,.menuscreen') ? [...document.querySelectorAll('.packwin')] : [];
    for (const e of [...top.querySelectorAll(CAN), ...lids.flatMap((q) => [...q.querySelectorAll(CAN)])]) {
      if (e === t || t?.contains(e) || !pressable(e)) continue;
      const b = e.getBoundingClientRect();
      // Measured from edge to edge the way you are going, and by how far to the side it is.
      const go = dx ? (dx > 0 ? b.left - (from ? from.right : x) : (from ? from.left : x) - b.right) : dy > 0 ? b.top - (from ? from.bottom : y) : (from ? from.top : y) - b.bottom;
      const mid = dx ? (b.left + b.width / 2 - x) * dx : (b.top + b.height / 2 - y) * dy; if (mid <= 1 || go < -Math.min(dx ? b.width : b.height, 14)) continue;
      const side = dx ? Math.max(0, b.top - y, y - b.bottom) : Math.max(0, b.left - x, x - b.right), cost = Math.max(0, go) + side * 2.4 + mid * 0.05;
      // Nothing that lies under an open box.
      if (cost < least && lids.length) { const q = document.elementFromPoint(b.left + Math.min(b.width / 2, 120), b.top + b.height / 2)?.closest('.packwin'); if (q && !q.contains(e)) continue; }
      if (cost < least) { least = cost; best = e; }
    }
    if (!best) { scroll(dx * 90, dy * 90); return; }
    onto(best);
  }
  function onto(e) {
    e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const b = e.getBoundingClientRect();
    me.x = b.left + Math.min(b.width / 2, 120); me.y = b.top + b.height / 2; moved();
  }
  function scroll(x, y) {
    for (let e = at(); e && e !== document.documentElement; e = e.parentElement) {
      if (e.panMap) { e.panMap(x,y); return; }
      const s = getComputedStyle(e), can = (a, b) => /auto|scroll/.test(a) && b;
      if ((y && can(s.overflowY, e.scrollHeight > e.clientHeight + 1)) || (x && can(s.overflowX, e.scrollWidth > e.clientWidth + 1))) { e.scrollTop += y; e.scrollLeft += x; return; }
    }
    if (y) [...layer().querySelectorAll('.scroll,.gs-list')].filter((e) => live(e) && e.scrollHeight > e.clientHeight + 1).at(-1)?.scrollBy(0, y);
  }
  function tabs(by) {
    const top = layer(), row = [...(top.matches('.gs-wrap') ? top.querySelectorAll('.gs-tabs button') : top.matches('.menuscreen') ? top.querySelectorAll('nav button') : [])], i = row.findIndex((b) => b.classList.contains('on') || b.getAttribute('aria-pressed') === 'true');
    if (i >= 0) row[(i + by + row.length) % row.length].click();
  }
  function goBack() {
    if (held) { drop(true); return; }
    if (choices) { unchoose(); return; }
    const top = layer(); if (top.matches('.menu,.gs-wrap') || (top.matches('.bagscreen,.menuscreen') && document.querySelector('.packwin'))) { key('Escape'); return; }
    // A map in a raid is put away by the same key as everything else there. On a menu nothing listens, so its own button is pressed.
    if (top.matches('.modal,.planning,.menuscreen')) { const b = leaveOf(top.querySelector('.page') || top); if (b) { b.click(); return; } }
    back();
  }

  /** The next part of the page, where you were in it last if you have been. */
  function hop(by) {
    if (held) return; const parts = partsOf(layer()); if (parts.length < 2) return; mine++;
    const t = thing(at()), on = parts.findIndex((p) => t && p.list.includes(t)), here = on >= 0 ? on : parts.findIndex((p) => { const b = p.e.getBoundingClientRect(); return me.x >= b.left && me.x <= b.right && me.y >= b.top && me.y <= b.bottom; });
    if (on >= 0) spots.set(parts[on].e, { t, uid: t._inventoryUid, i: parts[on].list.indexOf(t) });
    const to = parts[here < 0 ? (by > 0 ? 0 : parts.length - 1) : (here + by + parts.length) % parts.length], last = spots.get(to.e);
    // Drawn again since, it is another element: the same thing by its number, or else what is in its place.
    onto(last && (to.list.find((e) => e === last.t || last.uid && e._inventoryUid === last.uid) || to.list[last.i]) || firstIn(to));
  }
  /** Something has opened, closed or changed: to where it starts, or back to where you were on it. */
  function arrive(dt = 0) {
    const top = layer(), page = pageOf(top);
    if (!was || top !== was.top || page !== was.page) {
      const known = spots.get(top)?.get?.(page); was = { top, page }; arriving = 0;
      if (start(top) === false) return;                    // somebody else is seeing to it
      if (known) { me.x = known.x; me.y = known.y; moved(); }
      if (!known || !thing(at())) arriving = WAIT;
    }
    // It can take a moment to be drawn. Once you move, it is up to you.
    if (arriving > 0) { arriving -= dt; const e = start(top, arriving <= 0); if (e) { arriving = 0; onto(e); } }
  }
  function leave() { if (was && was.top !== document.body) { const m = spots.get(was.top) || new Map(); m.set(was.page, { x: me.x, y: me.y }); spots.set(was.top, m); } }

  return {
    at: me, dragging: () => !!held?.tile,
    /** Put it on this, as if you had gone there. Not while you are holding something. */
    onto(e) { if (!held && live(e)) { home = null; onto(e); } },
    /** How often you have moved it yourself. */
    moves: () => mine,
    away() { if (!shown) return; shown = false; was = null; arriving = 0; unchoose(); el.hidden = true; drop(true); if (over) { over.classList.remove('pad-over'); if (live(over)) send('pointerleave', over); over = null; } },
    step(dt, { l, r, on, edge, off }) {
      // The press that wakes it only wakes it: nobody can have meant what they could not see it was on.
      if (!shown) { shown = true; el.hidden = false; moved(); arrive(); hover(); again = PAD.REPEAT[0]; return; }
      if (!held) arrive(dt);
      // In the lodge the left stick walks and the right stick can still
      // reach every menu button. A modal or the station desk owns both.
      const walk=was?.top?.dataset?.section==='bivouac' && was.top.querySelector('.roaming .walk-camp');
      if(walk?.walkWithPad && !held){
        walk.walkWithPad(Math.hypot(...l)>PAD.DEAD?l:[0,0],edge('quick'));
        l=r;r=[0,0];
        if(edge('quick'))return;
      }
      const far = Math.hypot(...l);
      if (far > PAD.DEAD) { mine++; arriving = 0; const v = ((far - PAD.DEAD) / (1 - PAD.DEAD)) ** 1.7 * PAD.POINTER * Math.min(1, innerWidth / 1280 + 0.25) * (over && !held ? PAD.POINTER_OVER : 1) * dt / far; me.x += l[0] * v; me.y += l[1] * v; moved(); }
      if (Math.hypot(...r) > PAD.DEAD) scroll(Math.abs(r[0]) > 0.5 ? r[0] * PAD.SCROLL * dt : 0, Math.abs(r[1]) > PAD.DEAD ? r[1] * PAD.SCROLL * dt : 0);
      const way = [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]].find(([k]) => on(k));
      if (!way) again = run = 0; else if (edge(way[0])) { again = PAD.REPEAT[0]; run = 0; jump(way[1], way[2]); } else if ((again -= dt) <= 0) { again = PAD.REPEAT[++run > PAD.REPEAT[3] ? 2 : 1]; jump(way[1], way[2]); }
      // The list of what can be done has gone: back to the thing it was about.
      if (home && !held && !layer().matches('.menu')) { if (!on('press')) { if (layer().matches('.bagscreen,.menuscreen')) { me.x = home.x; me.y = home.y; moved(); } home = null; } }
      hover();
      if (edge('press')) press(); if (off('press')) release();
      if (edge('quick') && !held) { const t = thing(at()); if (t && !PRESSABLE.test(t.tagName) && !take(t.closest('.item'))) send('pointerdown', t, { shiftKey: true }); }
      if (edge('turn')) { if (held?.tile) key('KeyR'); else if (!held) { const own = thing(at())?.closest('.item'); if (own) about(own); } }
      if (edge('partPrev')) hop(-1); if (edge('partNext')) hop(1);
      if (edge('prev')) tabs(-1); if (edge('next') && !(!held && all())) tabs(1);
      if (edge('back')) goBack(); else if (edge('close') && !held) close();
      el.classList.toggle('down', !!held);
      if (!held && topOf() === was?.top && pageOf(was.top) === was.page) leave();
    },
  };
}
