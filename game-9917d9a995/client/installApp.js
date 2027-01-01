/**
 * The game as an app of its own, straight from the browser: a window, an icon and nothing to download, so Windows has no unknown program
 * to warn about (a friend of the owner's got stuck on that, 2026-12-31). Same address, so the same save as in that browser.
 * The browser says when it can be done, sometimes before the game has loaded, so index.html keeps that for us.
 */
export const canInstall = (w = globalThis) => !!w.kestrelInstall;
/** Asks the browser to ask. True once they have said yes. A question can only be put once. */
export async function installApp(w = globalThis) {
  const q = w.kestrelInstall; if (!q) return false;
  w.kestrelInstall = null;
  try { await q.prompt(); return (await q.userChoice)?.outcome === 'accepted'; } catch { return false; }
}
