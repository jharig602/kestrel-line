/**
 * The pointer a controller moves about a menu. The pages were made for a mouse, dragging and all, so rather than teach every one
 * of them about controllers this does what a mouse does: the same events, on the same things.
 *
 * The stick moves it and the D-pad jumps to the next thing that way. Pressed and let go it is a click, and on something you own
 * it opens what can be done with it. Held and moved, it drags.
 */
import { PAD } from '../shared/tuning.js';

const ID = 77, NEAR = 7;
const LAYERS = ['.planning', '.loading', 'body>.menu', '.padpage', '.gs-wrap', '.modal', '.pause', '.watchbar', '.result', '.sheet', '.bagscreen', '.menuscreen'];
const live = (e) => e.isConnected && e.getBoundingClientRect().width > 0;
const PRESSABLE = /^(BUTTON|SELECT|INPUT|A|TEXTAREA)$/;
/** The thing at a place that does something when pressed, or nothing. */
function thing(el) { for (; el && el !== document.body; el = el.parentElement) if (PRESSABLE.test(el.tagName) || el.onpointerdown) return el; return null; }

/** `back()` is what the back button does when nothing on the page has taken it. `cell()` is the size of a square. */
export function makePointer({ back, close, cell }) {
  const el = document.createElement('div'); el.className = 'pad-pointer'; el.hidden = true; document.body.append(el);
  const me = { x: innerWidth / 2, y: innerHeight / 2 };
  let over = null, held = null, home = null, again = 0, shown = false;

  const layer = () => { for (const q of LAYERS) { const e = [...document.querySelectorAll(q)].filter(live).at(-1); if (e) return e; } return document.body; };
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
    const e = at(), t = thing(e); held = { el: t, chart:t?.tagName==='CANVAS' && t.closest('.planning') ? t : null, x: me.x, y: me.y, tile: !!t && !PRESSABLE.test(t.tagName), far: false };
    send('pointerdown', t || e || document.documentElement);
  }
  function release() {
    if (!held) return; const { el: was, tile, far } = held;
    if (held.chart) { drop(false);return; }
    if (tile) {
      drop(!far); if (far || !live(was)) return;
      const own = was.oncontextmenu ? was : was.closest('.item'); home = { x: me.x, y: me.y }; own?.oncontextmenu?.({ pad: true, clientX: me.x + 12, clientY: me.y + 8, preventDefault() {}, stopPropagation() {} });
      return;
    }
    held = null; const t = thing(at());
    // The page may have been drawn again in between, and what is there now is then the same button.
    if (!t || t.disabled || (t !== was && (was?.isConnected || !was))) return;
    if (t.tagName === 'SELECT') { t.selectedIndex = (t.selectedIndex + 1) % t.options.length; t.dispatchEvent(new Event('change', { bubbles: true })); }
    else if (t.type === 'range') { const b = t.getBoundingClientRect(); slide(t, Number(t.min) + (Number(t.max) - Number(t.min)) * (me.x - b.left) / b.width); }
    else { if (t.tagName === 'INPUT' && t.type !== 'file') t.focus(); t.click(); }
  }
  function slide(t, v) { t.value = String(v); t.dispatchEvent(new Event('input', { bubbles: true })); }

  /** To the nearest thing that way, on whatever is on top. With something in your hand, one square over. */
  function jump(dx, dy) {
    if (held?.tile) { me.x += dx * cell(); me.y += dy * cell(); moved(); return; }
    const t = thing(at()); if (t?.type === 'range' && dx) { slide(t, Number(t.value) + dx * Number(t.step || 1)); return; }
    let best = null, least = Infinity; const from = t && t.getBoundingClientRect(), x = from ? from.left + from.width / 2 : me.x, y = from ? from.top + from.height / 2 : me.y;
    // An open box lies on top of the page, and the two are used together.
    const top = layer(), lid = top.matches('.bagscreen,.menuscreen') && document.querySelector('.packwin'), can = 'button,select,input,.item,.mods i';
    for (const e of [...top.querySelectorAll(can), ...(lid ? lid.querySelectorAll(can) : [])]) {
      if (e === t || e.disabled || e.hidden || t?.contains(e) || e.closest('.ghost') || (e.classList.contains('item') && !e.onpointerdown)) continue;
      const b = e.getBoundingClientRect(); if (!b.width || !b.height) continue;
      // Measured from edge to edge the way you are going, and by how far to the side it is.
      const go = dx ? (dx > 0 ? b.left - (from ? from.right : x) : (from ? from.left : x) - b.right) : dy > 0 ? b.top - (from ? from.bottom : y) : (from ? from.top : y) - b.bottom;
      const mid = dx ? (b.left + b.width / 2 - x) * dx : (b.top + b.height / 2 - y) * dy; if (mid <= 1 || go < -Math.min(dx ? b.width : b.height, 14)) continue;
      const side = dx ? Math.max(0, b.top - y, y - b.bottom) : Math.max(0, b.left - x, x - b.right), cost = Math.max(0, go) + side * 2.4 + mid * 0.05;
      if (cost < least) { least = cost; best = e; }
    }
    if (!best) { scroll(dx * 90, dy * 90); return; }
    best.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const b = best.getBoundingClientRect();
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
    const top = layer(); if (top.matches('.menu,.gs-wrap') || (top.matches('.bagscreen,.menuscreen') && document.querySelector('.packwin'))) { key('Escape'); return; }
    if (top.matches('.modal')) { const b = top.querySelector('.x,.later'); if (b) { b.click(); return; } }
    back();
  }

  return {
    at: me, dragging: () => !!held?.tile,
    away() { if (!shown) return; shown = false; el.hidden = true; drop(true); if (over) { over.classList.remove('pad-over'); if (live(over)) send('pointerleave', over); over = null; } },
    step(dt, { l, r, on, edge, off }) {
      if (!shown) { shown = true; el.hidden = false; moved(); }
      const far = Math.hypot(...l);
      if (far > PAD.DEAD) { const v = ((far - PAD.DEAD) / (1 - PAD.DEAD)) ** 1.7 * PAD.POINTER * Math.min(1, innerWidth / 1280 + 0.25) * (over && !held ? PAD.POINTER_OVER : 1) * dt / far; me.x += l[0] * v; me.y += l[1] * v; moved(); }
      if (Math.hypot(...r) > PAD.DEAD) scroll(Math.abs(r[0]) > 0.5 ? r[0] * PAD.SCROLL * dt : 0, Math.abs(r[1]) > PAD.DEAD ? r[1] * PAD.SCROLL * dt : 0);
      const way = [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]].find(([k]) => on(k));
      if (!way) again = 0; else if (edge(way[0])) { again = PAD.REPEAT[0]; jump(way[1], way[2]); } else if ((again -= dt) <= 0) { again = PAD.REPEAT[1]; jump(way[1], way[2]); }
      // The list of what can be done has gone: back to the thing it was about.
      if (home && !held && !layer().matches('.menu')) { if (!on('press')) { if (layer().matches('.bagscreen,.menuscreen')) { me.x = home.x; me.y = home.y; moved(); } home = null; } }
      hover();
      if (edge('press')) press(); if (off('press')) release();
      if (edge('quick') && !held) { const t = thing(at()); if (t && !PRESSABLE.test(t.tagName)) send('pointerdown', t, { shiftKey: true }); }
      if (edge('turn') && held?.tile) key('KeyR');
      if (edge('prev')) tabs(-1); if (edge('next')) tabs(1);
      if (edge('back')) goBack(); else if (edge('close') && !held) close();
      el.classList.toggle('down', !!held);
    },
  };
}
