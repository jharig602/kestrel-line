/**
 * Where a controller goes on a page: what is on top, which things can be pressed there, where to start, and the parts of the page
 * the triggers hop between. The pages know nothing about it. A new one works by having ordinary buttons on it.
 */
export const CAN = 'button,select,input,textarea,.item,.mods i';
// In the order they lie on one another. Which is really on top is looked up, since a bench can be opened from a plan.
const LAYERS = ['.pad-list', '.planning', '.loading', 'body>.menu', '.padpage', '.gs-wrap', '.modal', '.pause', '.watchbar', '.result', '.sheet', '.bagscreen', '.menuscreen'];
/** What a page is for, where that is not simply the first thing on it. */
const START = ['.plan-ready', '.report footer button', '.gs-list button', '.raid-starts .start', '.supply-grid button.goods', '.two.tasks .list .tk.on', '.two.tasks .list .tk', '.col.scroll:last-child .grid .item', '.camp-info button'];
/** The parts of a page. Whatever scrolls is one, and so is every open box. */
const PARTS = '.packwin,.task-maps,.scroll,.faces,.bagscreen>div,.narrow-kit .carried,.gs-list,.gs-tabs,.signal-route,.ready-rail,.signal-links,.camp-overview,.chart-controls,.legend,.report-body,.report footer';
/** Leaving is never where you start. */
const LEAVE = /^(close|cancel|back|‹|✕|×)/i;

const box = (e) => e.getBoundingClientRect();
export const live = (e) => { if (!e.isConnected) return false; const b = box(e); return b.width > 0 && b.height > 0; };
export const pressable = (e) => !e.disabled && !e.hidden && live(e) && !e.closest('.ghost') && !(e.classList.contains('item') && !e.onpointerdown);
const things = (e) => [...e.querySelectorAll(CAN)].filter(pressable);
const says = (e) => (e.textContent || e.getAttribute('aria-label') || '').trim();

export function topOf(doc = document) {
  const all = LAYERS.flatMap((q) => [...doc.querySelectorAll(q)].filter(live).reverse());
  return all.find((e) => { const b = box(e), hit = doc.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return hit && e.contains(hit); }) || all[0] || doc.body;
}
/** Two pages in the same place are not the same page. Nor are giving up and being asked whether you meant it. */
export const pageOf = (top) => `${top.dataset?.section || ''} ${top.dataset?.panel || ''}${top.matches('.pause') ? top.querySelector('h2')?.textContent || '' : ''}`;

/** Nothing while what it is for is there but not ready yet, unless that has gone on too `long`. */
export function startOf(top, long = false) {
  const inner = top.querySelector('.page') || top;
  for (const q of START) { const all = [...inner.querySelectorAll(q)], e = all.find(pressable); if (e) return e; if (!long && all.some((b) => b.disabled && live(b))) return null; }
  const all = things(inner);
  return all.find((e) => !LEAVE.test(says(e))) || all[0] || null;
}

/** The parts of what is on top, from left to right, each with what can be pressed in it and in no smaller part. */
export function partsOf(top, doc = document) {
  const found = [...top.querySelectorAll(PARTS)], lids = top.matches('.bagscreen,.menuscreen') ? [...doc.querySelectorAll('.packwin')] : [];
  const all = [...new Set([...found, ...lids])].filter(live);
  return all.map((e) => ({ e, list: things(e).filter((t) => !all.some((q) => q !== e && e.contains(q) && q.contains(t))) }))
    .filter((p) => p.list.length).sort((a, b) => box(a.e).left - box(b.e).left || box(a.e).top - box(b.e).top);
}
/** Items before the buttons over them: they are what you came for. */
export const firstIn = (part) => part.list.find((e) => e.classList.contains('item')) || part.list.find((e) => e.matches('.goods,.tk,.face.on')) || part.list.find((e) => !LEAVE.test(says(e))) || part.list[0];

/** The button on it that puts it away, for whatever does not listen for a key. */
export function leaveOf(top) {
  const all = [...top.querySelectorAll('button')].filter(pressable);
  return all.find((e) => e.matches('.x,.later,.link-back')) || all.find((e) => /^(‹|back\b|close\b|cancel\b)/i.test(says(e))) || null;
}
