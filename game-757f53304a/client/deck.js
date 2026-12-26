/**
 * Is this a Steam Deck? No browser says so, but nothing else that runs desktop Linux has a screen of 1280 by 800 real pixels
 * you can touch. It counts as a touch screen first and a controller second, which gave it the buttons meant for a phone.
 */
export function isDeck(nav = globalThis.navigator, scr = globalThis.screen, scale = globalThis.devicePixelRatio || 1) {
  if (!scr || !/Linux/.test(nav?.userAgent || '') || /Android|CrOS/.test(nav.userAgent) || !(nav.maxTouchPoints > 0)) return false;
  const near = (a, b) => Math.abs(a * scale - b) < 12;
  return near(Math.max(scr.width, scr.height), 1280) && near(Math.min(scr.width, scr.height), 800);
}
/** `?deck=1` says so, should one ever go unnoticed. */
export const onDeck = isDeck() || new URLSearchParams(globalThis.location?.search || '').get('deck') === '1';
