import { h } from './dom.js';

/**
 * Full screen, in and out, from a button or the P key. A browser only allows it straight after a key or a click.
 * An iPhone lets no page do it at all, and then there is no button.
 */
const page = typeof document === 'undefined' ? null : document, root = page?.documentElement;
const enter = root?.requestFullscreen || root?.webkitRequestFullscreen;
export const canFull = !!enter;
export const isFull = () => !!(page?.fullscreenElement || page?.webkitFullscreenElement);

export async function toggleFull() {
  if (!canFull) return;
  try {
    if (isFull()) { await (page.exitFullscreen || page.webkitExitFullscreen).call(page); return; }
    await enter.call(root, { navigationUI: 'hide' });
  } catch { return; /* refused: F11 is still there */ }
  // Esc is the pause key. With this a tap still pauses and HOLDING it leaves; a browser that has no such thing leaves at once.
  try { await navigator.keyboard?.lock?.(['Escape']); } catch { /* the same */ }
}

const ICON = { in: 'M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4', out: 'M6 2v4H2M14 6h-4V2M10 14v-4h4M2 10h4v4' };
function say(b) {
  const on = isFull(), text = on ? 'Leave full screen' : 'Full screen';
  b.title = `${text} (P)`; b.setAttribute('aria-label', text);
  if (b.classList.contains('words')) b.textContent = text; else b.innerHTML = `<svg viewBox="0 0 16 16"><path d="${on ? ICON.out : ICON.in}"/></svg>`;
}
/** In words for a list of choices, or as a small picture for the bar at the top. Nothing where it cannot be done. */
export function fullButton(words = false) {
  if (!canFull) return null;
  const b = h(`button.full${words ? '.words' : ''}`, { onclick: () => { b.blur(); toggleFull(); } });
  say(b); return b;
}
for (const e of ['fullscreenchange', 'webkitfullscreenchange']) page?.addEventListener?.(e, () => { for (const b of page.querySelectorAll('button.full')) say(b); });
