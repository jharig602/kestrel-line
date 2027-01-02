// Only the index goes in the selector. Each login stays in its own local slot.
// Slot 1 is the original URL's profile, including existing ?p=... sessions.
import { inheritableCases } from '../shared/data/clothing.js';
import { SAVE } from './backup.js';
import { levelOf, rescaleXp } from '../shared/data/traders.js';

function base(search) { return 'kestrel.token' + (new URLSearchParams(search).get('p') || ''); }
const selector = search => 'kestrel.selected.' + base(search);
const key = (search, n) => n === 1 ? base(search) : 'kestrel.career.' + base(search) + '.' + n;
export function activeSlot(store, search) {
  const n = Number(store.getItem(selector(search)));
  return key(search, Number.isSafeInteger(n) && n > 1 ? n : 1);
}
// Stage the choice for this empty slot only. A reload, reconnect or restore
// with an existing login can never apply it to a different character.
const choiceKey = slot => 'kestrel.startSide.' + slot;
export function startingSide(store, search) {
  const slot = activeSlot(store, search);
  if (store.getItem(slot)) return;
  const side = store.getItem(choiceKey(slot));
  if (side === 'hawk' || side === 'viper') return side;
}
export function clearStartingSide(store, slot) {
  store.removeItem(choiceKey(slot));
}
function summary(store, slot) {
  const id = store.getItem(slot);
  if (!/^[a-f0-9]{32}$/.test(id)) return null;
  for (const suffix of ['', '.last']) {
    try {
      const p = JSON.parse(store.getItem(SAVE+'profiles/'+id+'.json'+suffix));
      if (p?.id === id && p.stash && p.inv) {
        const xp = rescaleXp(p.xp,p.xpCurve);
        return {name:p.name, side:p.faction==='hawk'?'Hawk':p.sided||p.xp||p.stats?.raids||p.scav?.xp?'Viper':null, level:levelOf(xp), raids:p.stats?.raids || 0, cases:inheritableCases(p)};
      }
    } catch { /* Try the backup copy. */ }
  }
  return null;
}
export function careers(store, search) {
  const current = activeSlot(store, search);
  const list = [];
  for (let n=1; ; n++) {
    const slot = key(search, n);
    if (!store.getItem(slot)) return {list, next:n};
    list.push({n, current:slot === current, player:summary(store, slot)});
  }
}
// Only an empty new slot can inherit. Respect separate ?p= player groups and
// scan all their careers, so loading an earlier character never loses a purchase.
export function startingCases(store, search) {
  if (store.getItem(activeSlot(store, search))) return [];
  return [...new Set(careers(store, search).list.flatMap(row => row.player?.cases || []))];
}
export function selectCareer(store, search, n, fresh, side) {
  const {list,next} = careers(store,search);
  if (!list.some(row=>row.current && row.player)) return 'Wait for this game to finish saving first.';
  if (fresh ? n !== next : !list.some(row=>row.n === n && row.player && !row.current)) return 'That slot is unavailable.';
  if (side !== undefined && (!fresh || !['viper','hawk'].includes(side))) return 'Choose Viper or Hawk.';
  const slot=key(search,n);
  try {
    if (side) store.setItem(choiceKey(slot),side);
    store.setItem(selector(search),String(n));
  } catch {
    if (side) store.removeItem(choiceKey(slot));
    return 'No space to change games in this browser.';
  }
  return null;
}
