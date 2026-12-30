/**
 * Keeps the mouse inside the window during a raid, for somebody with more than one screen (the user asked for it). Off until switched on
 * under Settings, Controls.
 *
 * While it is held the browser hides the pointer and only says how far the mouse moved, so input.js moves our own crosshair by that much.
 * The bag, the map and every menu need a real pointer, so they let go. Esc is the browser's own way out and the page is not told of the
 * key: losing the mouse without having asked to is how we know, and it does what Esc does.
 */
const KEY = 'kestrel.mouseLock';
export const canLock = () => typeof document !== 'undefined' && !!document.documentElement?.requestPointerLock;
export const wantsLock = () => { try { return localStorage.getItem(KEY) === 'on'; } catch { return false; } };
export const setLock = (on) => { try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch { /* this time only */ } };

/** ms between two tries: a browser refuses for about a second after Esc. */
const AGAIN = 300;
/** ms in which the same press of Esc may still arrive as a key. */
const ECHO = 200;

/** `playing()`: out in the raid with nothing open. `escaped()`: they pressed Esc to get the mouse back. */
export function mouseLock(canvas, { playing, escaped, doc = document, now = () => performance.now(), user = navigator.userActivation }) {
  let held = false, letGo = true, tried = -Infinity, lostAt = -Infinity;
  // How far the pointer really goes for what `movementX` says. Browsers disagree on a screen that is scaled.
  let went = 0, said = 0, scale = 1;
  doc.addEventListener('pointerlockchange', () => {
    const was = held; held = doc.pointerLockElement === canvas;
    if (held) { letGo = false; return; }
    if (!was || letGo) return;
    // Switching to another window takes it as well, and that is not Esc.
    if (doc.hasFocus() && playing()) { escaped(); lostAt = now(); }
  });
  return {
    held: () => held,
    /** That press of Esc has been dealt with. */
    echo: () => now() - lostAt < ECHO,
    /** Once a picture. */
    tend() {
      const want = wantsLock() && playing();
      if (held && !want) { letGo = true; doc.exitPointerLock(); return; }
      if (held || !want || !doc.hasFocus() || now() - tried < AGAIN) return;
      // A browser gives it back unasked after we let go, but after Esc only for a key or a click.
      if (!letGo && user && !user.isActive) return;
      tried = now();
      try { canvas.requestPointerLock()?.catch?.(() => { letGo = false; }); } catch { letGo = false; }
    },
    /** A free mouse going from one place to another, to learn from. */
    learn(e, dx, dy) {
      went += Math.hypot(dx, dy); said += Math.hypot(e.movementX || 0, e.movementY || 0);
      if (went > 400 && said > 40) { scale = Math.min(4, Math.max(0.25, went / said)); went /= 2; said /= 2; }
    },
    /** How far a held one moved, in the page's own pixels. Now and then a browser says half a screen for nothing. */
    moved(e) { const x = (e.movementX || 0) * scale, y = (e.movementY || 0) * scale; return Math.hypot(x, y) > innerWidth / 2 ? [0, 0] : [x, y]; },
  };
}
