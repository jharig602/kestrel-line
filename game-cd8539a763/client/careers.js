// Only the index goes in the selector. Each login stays in its own local slot.
// Slot 1 is the original URL's profile, including existing ?p=... sessions.
import { inheritableCases } from '../shared/data/clothing.js';
import { SAVE, FRIENDS, readCopy } from './backup.js';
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
const keys = store => Array.from({length:store.length}, (_,i)=>store.key(i)).filter(Boolean);
const casesKey = search => 'kestrel.unlockedCases.' + base(search);
function keptCases(store,search) {
  const saved=store.getItem(casesKey(search));
  if(!saved)return [];
  return inheritableCases({wardrobe:{owned:JSON.parse(saved)}});
}

export function careers(store, search) {
  // Slots have their own invite identities. Never renumber later slots to fill a gap.
  const current = activeSlot(store, search), prefix = 'kestrel.career.'+base(search)+'.';
  const slots = new Set();
  let next=1;
  while(store.getItem(key(search,next)))slots.add(next++);
  for (const k of keys(store)) {
    if (!k.startsWith(prefix)) continue;
    const n=Number(k.slice(prefix.length));
    if (Number.isSafeInteger(n) && n>next && k===key(search,n) && store.getItem(k)) slots.add(n);
  }
  const list = [...slots].sort((a,b)=>a-b).map(n=>{
    const slot=key(search,n);
    return {n,current:slot===current,player:summary(store,slot)};
  });
  return {list,next};
}
// Only an empty new slot can inherit. Respect separate ?p= player groups and
// scan all their careers, so loading an earlier character never loses a purchase.
export function startingCases(store, search) {
  if (store.getItem(activeSlot(store, search))) return [];
  const cases=careers(store,search).list.flatMap(row=>row.player?.cases || []);
  try { cases.push(...keptCases(store,search)); }
  catch { /* An unreadable unlock list must not stop a new game from opening. */ }
  return [...new Set(cases)];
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

// Capture the exact login under review in a closure. Never print it in the
// dialog. A restore can leave two slots pointing to the same underlying save.
export function planDeletion(store,search,n) {
  const {list}=careers(store,search), row=list.find(r=>r.n===n);
  if(!row)return null;
  const slot=key(search,n), id=store.getItem(slot), current=activeSlot(store,search);
  if(!id)return null;
  const other=list.find(r=>r.n!==n && r.player);
  const referenced=()=>keys(store).some(k=>k!==slot &&
    (k.startsWith('kestrel.token') || k.startsWith('kestrel.career.kestrel.token')) && store.getItem(k)===id);
  const shared=referenced();
  function remove(){
    if(activeSlot(store,search)!==current || store.getItem(slot)!==id || shared!==referenced() ||
       (row.current && other && !summary(store,key(search,other.n)))) {
      return {err:'Saved games changed. Reopen the list and try again.'};
    }
    const changes=new Map([[slot,null],[choiceKey(slot),null]]);
    if(row.current)changes.set(selector(search),String(other?.n || n));
    const ownsFiles=!shared && /^[a-f0-9]{32}$/.test(id);
    if(ownsFiles){
      const mine=new RegExp('^(?:profiles/'+id+'|clock/'+id+'|raids/'+id+'(?:\\.\\d+)?)\\.json(?:\\.last)?$');
      for(const k of keys(store))if(k.startsWith(SAVE)&&mine.test(k.slice(SAVE.length)))changes.set(k,null);
      changes.set(FRIENDS+id,null);
      if(readCopy(store.getItem('kestrel.before')).who?.id===id)changes.set('kestrel.before',null);
    }
    // Keep the unlocks promised by New Game, never the inventory or its contents.
    const unlocked=summary(store,slot)?.cases;
    if(unlocked?.length){
      let kept;
      try { kept=keptCases(store,search); }
      catch { return {err:'Unable to read the unlocked cases. Nothing was deleted.'}; }
      changes.set(casesKey(search),JSON.stringify([...new Set([...kept,...unlocked])]));
    }
    const previous=new Map([...changes.keys()].map(k=>[k,store.getItem(k)]));
    try {
      for(const [k,v] of changes)if(v===null)store.removeItem(k);
      for(const [k,v] of changes)if(v!==null)store.setItem(k,v);
    } catch {
      for(const [k,v] of previous)if(v!==store.getItem(k))store.removeItem(k);
      for(const [k,v] of previous)if(v!==null && store.getItem(k)!==v)store.setItem(k,v);
      return {err:'Could not update browser storage. Nothing was deleted.'};
    }
    return {slot, owner:ownsFiles?id:null};
  }
  return {current:row.current,shared,player:row.player,next:other?.player,remove};
}
