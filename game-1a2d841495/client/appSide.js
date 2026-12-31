import { packSave, readCopy } from './backup.js';

/**
 * What the Windows app does for the game that a browser cannot: keep the save as a file, where Steam can carry it to
 * another computer, and tell Steam about an achievement. In a browser none of this is there and nothing here does anything.
 * The app's half is kestrel-app/main.js.
 */
const app = () => globalThis.kestrelApp;
export const inApp = () => typeof app()?.keep === 'function';
const EVERY = 60000, REFUSED = 'kestrel.fileRefused';
let last = -Infinity, wrote = '';

/** Leave the app a fresh copy. Not with every click, but always when a raid has ended (`mark` changed) or the window closes (`now`). */
export function keepFile(store, id, mark, now = false, at = Date.now()) {
  if (!inApp() || !id || !now && mark === wrote && at - last < EVERY) return false;
  let text = null; try { text = packSave(store, id, at); } catch { return false; }
  if (!text) return false; last = at; wrote = mark; try { app().keep(text); } catch { return false; } return true;
}

/**
 * Which of the app's files is worth offering, or null. `here` is { id, raids } of who is playing. Never put back by itself:
 * the same person with more raids behind them, or anybody who has been out at all when whoever is here never has.
 */
export function worthOffering(texts, here, refused = '') {
  const all = (Array.isArray(texts) ? texts : []).map(readCopy).filter((r) => r.who && r.who.made !== refused);
  const better = all.filter((r) => (r.who.id === here.id ? r.who.raids > here.raids : !here.raids && r.who.raids > 0));
  return better.sort((a, b) => Date.parse(b.who.made) - Date.parse(a.who.made))[0] || null;
}
/** Ask the app what it has. The answer is a row for the page that restores saves. */
export async function fileToOffer(store, here) {
  if (!inApp()) return null;
  let refused = ''; try { refused = store.getItem(REFUSED) || ''; } catch { /* asked again next time */ }
  try { return worthOffering(await app().kept(), here, refused); } catch { return null; }
}
export const refuseFile = (store, row) => { try { store.setItem(REFUSED, row.who.made); } catch { /* asked again next time */ } };

let told = '';
/** All they have earned, every time: Steam knows which are new, and one that was missed gets through the next time. */
export function tellMedals(ids) { const all = (ids || []).join(); if (typeof app()?.medals !== 'function' || !all || all === told) return; told = all; try { app().medals([...ids]); } catch { told = ''; } }
