import { repack } from './packSwap.js';
import { wearSlots } from './lineSupply.js';
import { ARMOUR_ITEMS } from './armour.js';
/**
 * Grid inventory.
 *
 * Pure functions over plain data. The server runs them as truth on every request; the
 * client uses the same ones to colour a drop target green or red while you drag, so what
 * the preview promises is what the server does.
 *
 * A grid is { w, h, items: [{ item, x, y, r }] } with r = 1 for rotated.
 *
 * Everything a move can touch is handed in as one `ctx`:
 *   { inv, stash?, loot? }   inv = { equip, pockets, bag, secure }
 * and a destination is one of
 *   { c: 'equip', slot }           wear or carry it
 *   { c: 'mod', uid }              fit an attachment to that weapon
 *   { c: 'in', uid }               into that wallet, or onto that key ring
 *   { c: 'out' }                   the money out of this wallet, as notes
 *   { c: <grid name>, x, y, r }    put it exactly there
 *   { c: <grid name> }             put it wherever it fits
 * Besides the five below, a grid may be 'pack:<uid>', the inside of armor, a case or an unworn backpack, or 'loot:<area>' on a body.
 */

import { CURRENCIES, ITEMS, itemDef, fitsPart, weightOf, newUid, valueOf } from './registry.js';

export const WEAPON_SLOTS = ['primary', 'secondary', 'sidearm'];
export const EQUIP_SLOTS = [...WEAPON_SLOTS, 'helmet', 'body', 'backpack',...wearSlots];
const SLOT_TYPE = { primary: 'weapon', secondary: 'weapon', sidearm: 'weapon', helmet: 'helmet', body: 'body', backpack: 'backpack' };
export function compatibleWear(equip,slot,item){
  const helmet=slot==='helmet'?item:equip.helmet;
  const shield=ARMOUR_ITEMS[helmet?.id]?.face;
  if(!shield || shield==='open')return true;
  return !(slot==='ears'?item:equip.ears) && itemDefOrNull(slot==='eyes'?item:equip.eyes)?.kind!=='night';
}
const itemDefOrNull=it=>it && itemDef(it.id);
export function fitsSlot(slot, item) {
  if(wearSlots.includes(slot))return itemDef(item.id).slot===slot;
  const def = itemDef(item.id);
  return SLOT_TYPE[slot] === def.type && (slot !== 'sidearm' || def.sidearm);
}

// Shared by touch and controller. Advance only to an occupied, different slot.
export function nextWeapon({inv, hand}) {
  const start = WEAPON_SLOTS.indexOf(hand);
  for (let i = 1; i <= WEAPON_SLOTS.length; i++) {
    const slot = WEAPON_SLOTS[(start + i) % WEAPON_SLOTS.length];
    if (slot !== hand && inv?.equip[slot]) return slot;
  }
  return null;
}

export const GRIDS = ['pockets', 'bag', 'secure', 'stash', 'loot'];

export function makeInvGrid(w, h) { return { w, h, items: [] }; }

export function makeInventory() {
  return {
    equip: { primary: null, secondary: null, sidearm: null, helmet: null, body: null, backpack: null },
    pockets: makeInvGrid(4, 2),
    bag: null,
    secure: makeInvGrid(2, 2),
  };
}

export function sizeOf(item, r = 0) {
  const d = itemDef(item.id);
  return r ? [d.h, d.w] : [d.w, d.h];
}

export function entryAt(grid, x, y) {
  for (const e of grid.items) {
    const [w, h] = sizeOf(e.item, e.r);
    if (x >= e.x && y >= e.y && x < e.x + w && y < e.y + h) return e;
  }
  return null;
}

export function canPlace(grid, item, x, y, r = 0, ignoreUid = null) {
  if (grid.one && grid.items.some((e) => e.item.uid !== ignoreUid)) return false;
  const [w, h] = sizeOf(item, r);
  if (!Number.isInteger(x) || !Number.isInteger(y)) return false;
  if (x < 0 || y < 0 || x + w > grid.w || y + h > grid.h) return false;
  for (const e of grid.items) {
    if (e.item.uid === ignoreUid) continue;
    const [ew, eh] = sizeOf(e.item, e.r);
    if (x < e.x + ew && x + w > e.x && y < e.y + eh && y + h > e.y) return false;
  }
  return true;
}

export function findSpot(grid, item) {
  const [w, h] = sizeOf(item);
  for (const r of w === h ? [0] : [0, 1]) {
    for (let y = 0; y < grid.h; y++) {
      for (let x = 0; x < grid.w; x++) if (canPlace(grid, item, x, y, r)) return { x, y, r };
    }
  }
  return null;
}

const sameOrigin = (a, b) => !!a.fir === !!b.fir;

/** Only an intentional ammo merge may combine different origins. */
export function stackable(a, b) {
  if (a === b || a.id !== b.id) return false;
  const d = itemDef(a.id);
  return d.stack > 1 && (sameOrigin(a, b) || d.type === 'ammo');
}

// Only the rounds actually transferred lose their origin. A partial source
// retains its status, including when an in-raid transfer is interrupted.
function transferStack(target, source, n) {
  if (n <= 0) return;
  if (!sameOrigin(target, source)) target.fir = false;
  target.n += n;
  source.n -= n;
}

// Two of the same medicine, both begun. Only when somebody puts one on the other: a stash that did it by itself would spoil what is for a job.
const goes = (d) => d.pool || d.uses || 1;
export function pourable(a, b) {
  const d = itemDef(a.id);
  return a !== b && a.id === b.id && d.type === 'med' && goes(d) > 1 && a.left > 0 && b.left > 0;
}
export const topped = (it) => it.left >= goes(itemDef(it.id));
function pour(target, source) {
  const n = Math.min(goes(itemDef(target.id)) - target.left, source.left);
  if (!sameOrigin(target, source)) target.fir = false;
  target.left += n; source.left -= n;
}

/** Add to a grid, topping up stacks first. Returns true if ALL of it went in. */
export function addToGrid(grid, item) {
  const max = itemDef(item.id).stack;
  if (max > 1) {
    for (const e of grid.items) {
      // Auto-loot, purchases and sorting must preserve quest eligibility.
      if (!sameOrigin(e.item, item) || !stackable(e.item, item)) continue;
      const take = Math.min(max - e.item.n, item.n);
      e.item.n += take; item.n -= take;
      if (item.n <= 0) return true;
    }
  }
  const s = findSpot(grid, item);
  if (!s) return false;
  grid.items.push({ item, ...s });
  return true;
}

/** Preview the same automatic placement as moveItem, including stack merges. */
export function roomForStack(grid,item) {
  const probe = { w:grid.w, h:grid.h, items:grid.items.filter(e=>e.item!==item).map(e=>({...e,item:{...e.item}})) };
  return addToGrid(probe,{...item});
}

// --- backpacks nobody is wearing, and the boxes in the stash -----------------------------------------
// On your back, what is inside is `inv.bag`. Anywhere else it is `item.pack`. Bags go into bags with what is in them (the user asked
// for it): everything in there still weighs what it weighs, they go NEST deep, and a bag in a bag is squeezed: it holds no more
// cells of things than it takes up itself. So stacking them is for carrying and keeping apart, and never makes room out of nothing.
export const NEST = 5;

export const inPack = (c) => typeof c === 'string' && c.startsWith('pack:');
export const isFull = (item) => !!item?.pack?.items.length;
const packOf = (item) => (item.pack ||= makeInvGrid(...itemDef(item.id).grid));

/** Every grid in reach: its name, the grid, and where that is: pockets, bag, secure, stash or loot. */
export function* gridsIn(ctx) {
  const all = [];
  for (const c of GRIDS) { const g = c === 'stash' ? ctx.stash : c === 'loot' ? ctx.loot : ctx.inv?.[c]; if (g?.parts) for (const [k, q] of Object.entries(g.parts)) all.push([`loot:${k}`, q, c]); else if (g) all.push([c, g, c]); }
  // Armor keeps its own pockets even when worn. Each item has one owner,
  // so swapping, dropping and recovering the rig need no content transfers.
  const body = ctx.inv?.equip.body;
  if (body?.pack) yield ['pack:' + body.uid, body.pack, 'rig'];
  yield* all;
  if (ctx.evidence) yield ['evidence', ctx.evidence, 'loot'];
  for (const [, g, root] of all) yield* packsIn(g, root);
}
function* packsIn(g, root) {
  for (const e of g.items) if (e.item.pack) { yield [`pack:${e.item.uid}`, e.item.pack, root]; yield* packsIn(e.item.pack, root); }
}
/** Every grid in this one, itself first, each with what it is in: [grid, [the outermost, ..., the thing it is the inside of]]. */
export function* nested(g, up = []) {
  yield [g, up];
  for (const e of g.items) if (e.item.pack) yield* nested(e.item.pack, [...up, e.item]);
}
/** How many bags deep the inside of something is, with nothing in it 0. */
const layers = (g) => g?.items.length ? 1 + Math.max(...g.items.map((e) => layers(e.item.pack))) : 0;
const within = (g, uid) => !!g?.items.some((e) => e.item.uid === uid || within(e.item.pack, uid));
/** The same for where a grid is: in the bag on your back 1, in a bag in that 2. A case in the stash is a shelf and does not count. */
function depthOf(ctx, c) {
  if (c === 'bag') return 1;
  if (c === 'loot') return ctx.lootHolder ? 1 : 0;
  if (!inPack(c)) return 0;
  const at = locate(ctx, c.slice(5));
  return at ? (itemDef(at.item.id).type === 'case' ? 0 : 1) + depthOf(ctx, at.c) : 0;
}
const cellsOf = (g) => g?.items.reduce((n, e) => n + itemDef(e.item.id).w * itemDef(e.item.id).h, 0) || 0;
const footprint = (it) => itemDef(it.id).w * itemDef(it.id).h;
/** How full a bag in a bag is and may be, [cells, cells], or null for one that is not squeezed. */
export function squeezed(ctx, uid) {
  const at = locate(ctx, uid);
  return at && at.c !== 'equip' && itemDef(at.item.id).type !== 'case' && depthOf(ctx, at.c) ? [cellsOf(at.item.pack), footprint(at.item)] : null;
}
const TIGHT = (n) => `Squeezed inside another bag, it holds ${n} slot${n === 1 ? '' : 's'} of things`;
/** Why what is at `at` cannot go into the bag `c`, or null. `to` is where in there, if they said; `out` is what leaves it for that. */
export function nestError(ctx, at, c, to = null, out = null) {
  if (c !== 'bag' && c !== 'loot' && !inPack(c)) return null;
  const worn = at.c === 'equip' && at.slot === 'backpack', pack = worn ? ctx.inv.bag : at.item.pack;
  if (c === `pack:${at.item.uid}` || (worn && c === 'bag') || (inPack(c) && within(pack, c.slice(5)))) return 'It will not fit inside itself';
  if (pack?.items.length && depthOf(ctx, c) + layers(pack) > NEST) return `Bags go ${NEST} deep and no deeper`;
  if (pack?.items.length && depthOf(ctx, c) && cellsOf(pack) > footprint(at.item)) return TIGHT(footprint(at.item));
  const tight = inPack(c) && at.c !== c && squeezed(ctx, c.slice(5)); if (!tight) return null;
  const g = gridOf(ctx, c), under = to?.x === undefined ? null : entryAt(g, to.x, to.y);
  if (under && (stackable(under.item, at.item) || pourable(under.item, at.item))) return null;
  const trial = { w: g.w, h: g.h, items: g.items.filter((e) => e.item !== out).map((e) => ({ ...e, item: { ...e.item } })) };
  if (to?.x === undefined && !out) { if (!addToGrid(trial, { ...at.item })) return null; } else trial.items.push({ item: at.item });
  return cellsOf(trial) > tight[1] ? TIGHT(tight[1]) : null;
}

export function gridOf(ctx, c) {
  if (typeof c !== 'string') return null;
  if (inPack(c)) {
    const body = ctx.inv?.equip.body;
    if (body && c === 'pack:' + body.uid && itemDef(body.id).grid) return packOf(body);
    for (const [, g] of gridsIn(ctx)) for (const e of g.items) if (`pack:${e.item.uid}` === c && itemDef(e.item.id).grid) return packOf(e.item);
    return null;
  }
  const parts = ctx.loot?.parts, k = c.startsWith('loot:') ? c.slice(5) : c === 'loot' ? 'pockets' : null;
  if (parts && k) return Object.hasOwn(parts, k) ? parts[k] : null;
  if (!GRIDS.includes(c)) return null;
  return (c === 'stash' ? ctx.stash : c === 'loot' ? ctx.loot : ctx.inv?.[c]) || null;
}

/** Find an item anywhere in reach, attachments included. */
export function locate(ctx, uid) {
  if (ctx.inv) {
    for (const slot of EQUIP_SLOTS) {
      const it = ctx.inv.equip[slot];
      if (it && it.uid === uid) return { c: 'equip', root: 'equip', slot, item: it };
    }
  }
  for (const [c, g, root] of gridsIn(ctx)) {
    const e = g.items.find((q) => q.item.uid === uid);
    if (e) return { c, root, grid: g, entry: e, item: e.item };
  }
  for (const it of everyItem(ctx)) {
    const k = it.keys?.find((q) => q.uid === uid);
    if (k) return { c: 'ring', ring: it, item: k };
    if (!it.mods) continue;
    for (const [k, m] of Object.entries(it.mods)) if (m && m.uid === uid) return { c: 'mod', weapon: it, key: k, item: m };
  }
  return null;
}

/** Every item in reach, with what is in a backpack after the backpack. */
export function* everyItem(ctx) {
  if (ctx.inv) for (const s of EQUIP_SLOTS) if (ctx.inv.equip[s]) yield ctx.inv.equip[s];
  for (const [, g] of gridsIn(ctx)) for (const e of g.items) yield e.item;
}

/** The painkillers to take next: the strip that is nearly used up. Nothing if there are none. */
export function painkillers(inv) {
  let best = null;
  if (inv) for (const it of everyItem({ inv })) if (itemDef(it.id).buff === 'pain' && it.left !== 0 && (!best || (it.left ?? 99) < (best.left ?? 99))) best = it;
  return best;
}

/** Take off what is in a slot. A backpack keeps what is in it. */
function doff(ctx, slot) {
  const it = ctx.inv.equip[slot]; ctx.inv.equip[slot] = null;
  if (slot === 'backpack' && it) { if (ctx.inv.bag?.items.length) it.pack = ctx.inv.bag; else delete it.pack; ctx.inv.bag = null; }
  return it;
}
/** What a 'pack:' grid is the inside of. */
export const holderOf = (ctx, c) => c === 'loot' ? ctx.lootHolder || null
  : inPack(c) ? locate(ctx, c.slice(5))?.item || null : null;
function detach(ctx, at) {
  if (at.c === 'equip') doff(ctx, at.slot);
  else if (at.c === 'mod') at.weapon.mods[at.key] = null;
  else if (at.c === 'ring') at.ring.keys.splice(at.ring.keys.indexOf(at.item), 1);
  else at.grid.items.splice(at.grid.items.indexOf(at.entry), 1);
}

/** Can this grid take it? `holder` is the box or backpack it is the inside of. If guns fitted in the secure container, nobody would ever risk one. */
export function allowedIn(c, item, holder = null) {
  const { type, tag } = itemDef(item.id), only = holder && itemDef(holder.id).takes;
  if (c === 'evidence') return false;
  if (type === 'case') return c === 'stash';
  if (only && !only.includes(type) && !only.includes(tag)) return false;
  if (c === 'secure') return !['weapon', 'helmet', 'body', 'backpack'].includes(type);
  if (c === 'bag' || inPack(c) || holder) return true;
  if(c.startsWith('loot:')&&wearSlots.includes(c.slice(5)))return fitsSlot(c.slice(5),item);
  const slot = c.startsWith('loot:') && SLOT_TYPE[c.slice(5)];
  return !slot || fitsSlot(c.slice(5), item);
}

// Keep original stacks so a found coin retains its identity and raid checkmark.
// Foreign balances share the existing 50,000-unit limit with marks.
export const walletUnits = wallet => (wallet.cash || 0) + (wallet.funds || []).reduce((n,e)=>n+e.item.n,0);
export function accepts(holder, item) {
  const holds = itemDef(holder.id).holds;
  return !!holds && (holds === itemDef(item.id).type || holds === 'cash' && CURRENCIES.includes(item.id));
}
/** How much more of `item` this wallet or key ring will take. 0 if it is no such thing. */
export function roomIn(holder, item) {
  const d = itemDef(holder.id);
  if (!accepts(holder,item)) return 0;
  return Math.max(0, d.room - (d.holds === 'cash' ? walletUnits(holder) : holder.keys.length));
}
/** Put as much of it in as goes. Returns true if that was all of it. Taking it from where it was is up to you. */
function putIn(holder, item, n = item.n) {
  const take = Math.min(roomIn(holder, item), n);
  if (take <= 0) return false;
  if (holder.keys) { holder.keys.push(item); return true; }
  if (item.id === 'cash') holder.cash = (holder.cash || 0) + take;
  else {
    const funds = holder.funds ||= [];
    let left = take;
    for (const e of funds) if (stackable(e.item,item)) {
      const transfer = Math.min(itemDef(item.id).stack-e.item.n,left);
      e.item.n += transfer; left -= transfer;
      if (!left) break;
    }
    if (left) funds.push({item:{...item,n:left,uid:take === item.n ? item.uid : newUid()}});
  }
  item.n -= take;
  return item.n <= 0;
}

/** Everything in reach and what is inside it, each on its own. For counting; do not change what you are given. */
export function* unpacked(ctx) {
  for (const it of everyItem(ctx)) {
    if (it.cash === undefined && !it.keys) { yield it; continue; }
    yield { ...it, cash: 0, keys: undefined, funds: undefined };
    for (const e of it.funds || []) yield e.item;
    if (it.cash) yield { id: 'cash', uid: `${it.uid}-cash`, n: it.cash, fir: true };
    if (it.keys) yield* it.keys;
  }
}

/** These grids, and the insides of the backpacks lying in them, and of those in there. */
const andPacks = (grids) => grids.filter(Boolean).flatMap((g) => [...nested(g)].map(([q]) => q));

/** Every note in these grids and wallets, taken out and counted. */
export const cashIn = (grids) => andPacks(grids).reduce((n, g) => g.items.reduce((k, { item }) => k + (item.id === 'cash' ? item.n : item.cash || 0), n), 0);
/** Marks somebody has on them, loose or in a wallet: exactly what takeCash() banks for them if they get out. */
export const cashOn = (inv) => cashIn([inv.pockets, inv.bag, inv.secure]);
export function takeCash(grids) {
  let sum = 0;
  for (const g of andPacks(grids)) {
    for (const { item } of g.items) { if (item.id === 'cash') sum += item.n; else if (item.cash) { sum += item.cash; item.cash = 0; } }
    g.items = g.items.filter((e) => e.item.id !== 'cash');
  }
  return sum;
}

/** Is there anything in it, worn or not? */
const holding = (ctx, at) => isFull(at.item) || (at.c === 'equip' && at.slot === 'backpack' && !!ctx.inv.bag?.items.length);

export function fitsOpenPack(ctx,at,holder) {
  const c='pack:'+holder.uid;
  if (!at || at.c===c || nestError(ctx,at,c) || !allowedIn(c,at.item,holder)) return false;
  return roomForStack(holder.pack || makeInvGrid(...itemDef(holder.id).grid),at.item);
}

// Build a transfer plan without mutating either inventory. Preserve existing
// placements when possible. Only combine matching-origin stacks if necessary.
function combinedPack(incoming,contents) {
  const [w,h]=itemDef(incoming.id).grid;
  const existing=incoming.pack?.items||[];
  const trial={w,h,items:[...existing]};
  const kept=contents.every(e=>{
    const spot=canPlace(trial,e.item,e.x,e.y,e.r)?{x:e.x,y:e.y,r:e.r}:findSpot(trial,e.item);
    if(!spot)return false;
    trial.items.push({item:e.item,...spot});
    return true;
  });
  if(kept)return trial;
  const all=[...existing,...contents];
  const packed=repack(all,w,h);
  if(packed)return {w,h,items:packed};
  const merged=[];
  for(const e of all){
    const max=itemDef(e.item.id).stack;
    if(!(max>1)){merged.push(e);continue;}
    const item={...e.item};
    for(const other of merged){
      if(!sameOrigin(item,other.item)||!stackable(item,other.item))continue;
      transferStack(other.item,item,Math.min(item.n,max-other.item.n));
      if(!item.n)break;
    }
    if(item.n)merged.push({item});
  }
  if(merged.length===all.length)return null;
  const compact=repack(merged,w,h);
  return compact?{w,h,items:compact}:null;
}

function swapBackpack(ctx,at,old,leaveContents) {
  const {inv}=ctx, incoming=at.item, inside=at.c==='bag';
  if(at.root==='bag'&&!inside)return 'Take it out of the other bag first';
  const cargo=inv.bag?.items||[];
  let slot;
  if(inside){
    if(leaveContents)return 'Remove this backpack first';
  } else {
    if(!allowedIn(at.c,old,holderOf(ctx,at.c)))return 'No room to swap';
    const deep=leaveContents&&nestError(ctx,{c:'equip',slot:'backpack',item:old},at.c,null,incoming);
    if(deep)return deep;
    // An old bag can be wider than the one taken from a stash or crate.
    const free={...at.grid,items:at.grid.items.filter(e=>e!==at.entry)};
    const {x,y,r}=at.entry;
    const turn=[r||0,r?0:1].find(rot=>canPlace(free,old,x,y,rot));
    slot=turn===undefined?findSpot(free,old):{x,y,r:turn};
    if(!slot)return 'Make room for the old backpack first';
  }
  if(!leaveContents && cargo.length){
    // If the new bag was carried inside the old one, fold the emptied old
    // backpack into the new one.
    const contents=inside?cargo.map(e=>e===at.entry?{...e,item:old}:e):cargo;
    const next=combinedPack(incoming,contents);
    if(!next)return 'Backpack swap cancelled · Make room for all items first';
    incoming.pack=next;
    inv.bag=null;
  }
  detach(ctx,at);
  doff(ctx,'backpack');
  if(!inside)at.grid.items.push({item:old,...slot});
  wear(ctx,'backpack',incoming);
  return null;
}

function wear(ctx, slot, item) {
  ctx.inv.equip[slot] = item;
  if (slot === 'backpack') { const [w, h] = itemDef(item.id).grid; ctx.inv.bag = item.pack || makeInvGrid(w, h); delete item.pack; }
}

/**
 * Move an item. Returns null on success or a sentence saying why not. On failure nothing
 * has changed: every check happens before the first write.
 */
export function moveItem(ctx, uid, to, n = null) {
  const bag = inPack(to?.c) && locate(ctx, to.c.slice(5))?.item, had = bag?.pack, err = move(ctx, uid, to, n);
  if (bag && !had && !isFull(bag)) delete bag.pack;
  return err;
}
function move(ctx, uid, to, n) {
  const at = locate(ctx, uid);
  if (!at) return 'That is no longer there';
  const item = at.item;
  const def = itemDef(item.id);
  if (!to || typeof to !== 'object') return 'Nowhere to put it';
  const deep = nestError(ctx, at, to.c, to);
  if (deep) return deep;

  if (to.c === 'in') {
    const into = locate(ctx, to.uid)?.item;
    if (!into || into === item || !accepts(into,item)) return 'That does not go in there';
    if (!roomIn(into, item)) return `The ${itemDef(into.id).name} is full`;
    if (def.type === 'key') { detach(ctx, at); putIn(into, item); } else if (putIn(into, item, n && n < item.n ? Math.max(1, Math.floor(n)) : item.n)) detach(ctx, at);
    return null;
  }
  if (to.c === 'out') {
    if (def.type !== 'wallet') return 'That is not a wallet';
    if (to.id && to.id !== 'cash') {
      let moved = false;
      for (const e of [...(item.funds || [])]) {
        if (e.item.id !== to.id) continue;
        for (const g of new Set([at.grid, ctx.inv?.pockets, ctx.inv?.bag])) {
          if (!g || (g === at.grid && !allowedIn(at.c,e.item,holderOf(ctx,at.c)))) continue;
          const had = e.item.n;
          if (addToGrid(g,e.item)) {
            item.funds.splice(item.funds.indexOf(e),1);
            moved = true;
            break;
          }
          if (had !== e.item.n) moved = true;
        }
      }
      return moved ? null : 'No room or no such currency';
    }
    if (!item.cash) return 'There is no money in it';
    let any = false;
    for (const g of [at.grid, ctx.inv?.pockets, ctx.inv?.bag]) while (g && item.cash > 0) {
      const notes = { id: 'cash', uid: newUid(), n: Math.min(itemDef('cash').stack, item.cash), fir: true }, had = notes.n;
      const all = addToGrid(g, notes); item.cash -= all ? had : had - notes.n; any ||= all || notes.n < had;
      if (!all) break;
    }
    return any ? null : 'No room';
  }

  if (to.c === 'mod') {
    const w = locate(ctx, to.uid);
    if (!w || itemDef(w.item.id).type !== 'weapon' || !fitsPart(w.item, item)) return 'That does not fit';
    if (w.item.mods[def.slot]) return 'Something is already fitted there';
    detach(ctx, at);
    w.item.mods[def.slot] = item;
    return null;
  }

  if (to.c === 'equip') {
    if (!ctx.inv || !fitsSlot(to.slot, item)) return 'That does not go there';
    if(!compatibleWear(ctx.inv.equip,to.slot,item))return 'Headsets and night vision require an open helmet';
    const old = ctx.inv.equip[to.slot];
    if (old === item) return null;
    if (old) {
      if (at.c === 'equip' && !fitsSlot(at.slot, old)) return 'Only sidearms fit the holster';
      if (at.c === 'equip') { ctx.inv.equip[at.slot] = old; ctx.inv.equip[to.slot] = item; return null; }
      if (at.c === 'mod') return 'That does not go there';
      if (to.slot === 'backpack') return swapBackpack(ctx,at,old,to.leaveContents===true);
      if (!allowedIn(at.c, old, holderOf(ctx, at.c))) return 'No room to swap';
      const deep = nestError(ctx, { c: 'equip', slot: to.slot, item: old }, at.c, null, item);
      if (deep) return deep;
      const e = at.entry;
      const swap = [e.r, e.r ? 0 : 1].find((r) => canPlace(at.grid, old, e.x, e.y, r, uid));
      if (swap === undefined) return 'No room to swap';
      detach(ctx, at); doff(ctx, to.slot);
      at.grid.items.push({ item: old, x: e.x, y: e.y, r: swap });
    } else detach(ctx, at);
    wear(ctx, to.slot, item);
    return null;
  }

  const grid = gridOf(ctx, to.c);
  if (!grid) return 'Nowhere to put it';
  if (!allowedIn(to.c, item, holderOf(ctx, to.c))) return def.type === 'case' ? 'That stays in the stash' : to.c === 'secure' ? 'The secure container is too small for that' : 'That does not go there';

  const part = n && n < item.n ? Math.floor(n) : null;
  if (part !== null && part < 1) return 'Nothing to move';

  if (to.x === undefined) {
    const moving = part ? { ...item, uid: newUid(), n: part } : item;
    if (!part) {
      // Test on a copy: topping up stacks and THEN finding no room would lose rounds.
      if (!roomForStack(grid,item)) return 'No room';
      detach(ctx, at);
      addToGrid(grid, item);
      return null;
    }
    const s = findSpot(grid, moving);
    if (!s) return 'No room';
    item.n -= part;
    grid.items.push({ item: moving, ...s });
    return null;
  }

  const r = to.r ? 1 : 0;
  const under = entryAt(grid, to.x, to.y);
  if (under && stackable(under.item, item)) {
    const take = Math.min(def.stack - under.item.n, part || item.n);
    if (take <= 0) return 'That stack is full';
    transferStack(under.item, item, take);
    if (item.n <= 0) detach(ctx, at);
    return null;
  }
  if (under && pourable(under.item, item)) {
    if (topped(under.item)) return 'That one is full';
    pour(under.item, item);
    if (item.left < 0.5) detach(ctx, at);
    return null;
  }
  if (part) {
    const moving = { ...item, uid: newUid(), n: part };
    if (!canPlace(grid, moving, to.x, to.y, r)) return 'No room there';
    item.n -= part;
    grid.items.push({ item: moving, x: to.x, y: to.y, r });
    return null;
  }
  if (!canPlace(grid, item, to.x, to.y, r, uid)) return 'No room there';
  detach(ctx, at);
  grid.items.push({ item, x: to.x, y: to.y, r });
  return null;
}

/** How many more a stack you carry could take, given what is in the stash. */
export function topUpRoom(ctx, item) {
  const max = itemDef(item.id).stack || 1, at = locate(ctx, item.uid);
  if (max < 2 || !ctx.stash || !at || !['rig', 'pockets', 'bag', 'secure'].includes(at.root)) return 0;
  return Math.min(max - item.n, countIn([ctx.stash], item.id));
}

/**
 * Fill a stack you carry from the stash. Rounds of the same history go first, then any. A stack
 * that ends up mixed is no longer found in raid: a tick must never be something you can spread.
 */
export function topUp(ctx, uid) {
  const at = locate(ctx, uid);
  if (!at) return 'That is no longer there';
  let want = topUpRoom(ctx, at.item);
  if (!want) return at.item.n >= (itemDef(at.item.id).stack || 1) ? 'That stack is full' : 'No more of those in the stash';
  const same = (e) => sameOrigin(e.item, at.item), from = withFunds([ctx.stash],at.item.id).flatMap(g => g.items.filter((e) => e.item.id === at.item.id).map((e) => ({ g, e, item: e.item }))).sort((a, b) => same(b) - same(a) || a.item.n - b.item.n);
  for (const e of from) {
    if (!want) break;
    const take = Math.min(want, e.item.n);
    transferStack(at.item, e.item, take);
    want -= take;
    if (!e.item.n) e.g.items.splice(e.g.items.indexOf(e.e), 1);
  }
  return null;
}

/** Take an item out of reach entirely. Returns it, or null. With `empty`, not a backpack that still has something in it. */
export function takeItem(ctx, uid, empty = false) {
  const at = locate(ctx, uid);
  if (!at || (empty && holding(ctx, at))) return null;
  detach(ctx, at);
  return at.item;
}

/** Put a found item wherever it best goes: an empty slot if it is gear, then the bags. */
export function stow(ctx, item, order = ['bag', 'pockets', 'secure']) {
  return storeItem(ctx,item,order,true);
}

// Raid pickups only. Keep issued kits, stash transfers and explicit drag targets
// independent of the priority used when taking things off the ground or a body.
const combatSupplies = new Set(['ammo','magazine','grenade']);
export function stowLoot(inv,item) {
  const def=itemDef(item.id), combat=combatSupplies.has(def.type);
  const handy=combat || def.type==='med' || def.eat;
  return storeItem({inv},item,handy?['pockets','bag','secure']:['bag','pockets','secure'],combat);
}

function storeItem(ctx,item,order,useRig) {
  const def = itemDef(item.id);
  if (ctx.inv) {
    if (def.sidearm && !ctx.inv.equip.sidearm) { wear(ctx, 'sidearm', item); return true; }
    for (const slot of EQUIP_SLOTS) {
      if (def.type === 'loot') break;   // Goggles somebody wants to see are not put on for you.
      if (fitsSlot(slot, item) && !ctx.inv.equip[slot] && compatibleWear(ctx.inv.equip,slot,item)) { wear(ctx, slot, item); return true; }
    }
  }
  // Money goes into a wallet and keys onto a ring, wherever you carry it, before they take up a pocket.
  if (ctx.inv && (def.type === 'cash' || def.type === 'key' || CURRENCIES.includes(item.id))) for (const c of ['pockets', 'bag', 'secure']) for (const e of ctx.inv[c]?.items || []) if (putIn(e.item, item)) return true;
  const body = ctx.inv?.equip.body;
  if (useRig && body && itemDef(body.id).takes?.includes(def.type) && addToGrid(packOf(body), item)) return true;
  for (const c of order) {
    const g = gridOf(ctx, c);
    if (g && allowedIn(c, item) && !(c === 'bag' && item.pack?.items.length && (layers(item.pack) >= NEST || cellsOf(item.pack) > footprint(item))) && addToGrid(g, item)) return true;
  }
  return false;
}

/** How many of an item are carried in the bags. Ammo in the stash does not count. */
export const carriedGrids = inv => [inv.equip.body?.pack, inv.bag, inv.pockets, inv.secure].filter(Boolean);
export const countCarried = (inv, id) => countIn(carriedGrids(inv), id);
// Counting, topping up and exchanging all operate on the same stack objects.
function withFunds(grids,id) {
  const all = andPacks(grids);
  if (!CURRENCIES.includes(id)) return all;
  return all.concat(all.flatMap(g=>g.items.filter(e=>e.item.funds?.length).map(e=>({items:e.item.funds}))));
}
export function countIn(grids, id) {
  let n = 0;
  for (const g of withFunds(grids,id)) for (const e of g.items) n += e.item.id === id ? e.item.n : (e.item.keys || []).filter((k) => k.id === id).length;
  return n;
}

export const deliveryGrids = p => [p.stash,p.inv.equip.body?.pack,p.inv.pockets,p.inv.bag,p.inv.secure];
const consumable = (it,id,fir) => it.id===id && (!fir || it.fir) && !isFull(it);
// Construction checks exactly what usePart() can remove, including cases: the stash, and what the Viper has on them (the user asked for it).
export const partsFound = (p,id) => foundInGrids(deliveryGrids(p),id);
/** The stash first, and only then their own bags. */
export function usePart(p, id, n) {
  const [stash, ...viper] = deliveryGrids(p), got = consume([stash], id, n, true);
  return got < n ? got + consume(viper, id, n - got, true) : got;
}
export function foundInGrids(grids, id) {
  let n = 0;
  for (const g of withFunds(grids, id)) for (const { item } of g.items)
    if (consumable(item, id, true)) n += item.n;
  return n;
}
export const canGive = (p,id) => withFunds(deliveryGrids(p),id).some(g=>g.items.some(e=>consumable(e.item,id,true)));

/** Remove n of an item from the given grids, smallest stacks first. Returns how many went. */
const leftOf = (it) => it.left ?? itemDef(it.id).uses;
/** Points left in every one of these you have, and spending some: the nearly finished one first. Returns what was spent. */
export const pointsIn = (grids, id) => andPacks(grids).reduce((n, g) => n + g.items.reduce((m, e) => m + (e.item.id === id ? leftOf(e.item) : 0), 0), 0);
export function spendPoints(grids, id, n) {
  const hits = andPacks(grids).flatMap((g) => g.items.filter((e) => e.item.id === id).map((e) => [g, e])).sort((a, b) => leftOf(a[1].item) - leftOf(b[1].item));
  let due = n;
  for (const [g, e] of hits) {
    if (due <= 0) break;
    const take = Math.min(due, leftOf(e.item));
    e.item.left = leftOf(e.item) - take; due -= take;
    if (e.item.left <= 0) g.items.splice(g.items.indexOf(e), 1);
  }
  return n - due;
}

/** `firOnly`: only what was found in a raid. `plainOnly`: only what was not. */
export function consume(grids, id, n, firOnly = false, plainOnly = false) {
  let left = n;
  const hits = [];
  for (const g of withFunds(grids,id)) for (const e of g.items) if (consumable(e.item,id,firOnly) && !(plainOnly && e.item.fir)) hits.push([g, e]);
  // Spend lower value tags on jobs and upgrades before a trophy, and the plain gun before the one with things on it.
  const worth = (a, b) => valueOf(a[1].item)-valueOf(b[1].item);
  hits.sort((a, b) => id==='l-tags' ? worth(a, b) : a[1].item.n-b[1].item.n || worth(a, b));
  for (const [g, e] of hits) {
    if (left <= 0) break;
    const take = Math.min(left, e.item.n);
    e.item.n -= take; left -= take;
    if (e.item.n <= 0) g.items.splice(g.items.indexOf(e), 1);
  }
  return n - left;
}

export function carriedWeight(inv) {
  let kg = 0;
  for (const it of everyItem({ inv })) kg += weightOf(it);
  return kg;
}

export function carriedValue(inv, skipSecure = false) {
  let v = 0;
  for (const it of everyItem({ inv: skipSecure ? { ...inv, secure: null } : inv })) v += valueOf(it);
  return v;
}

/** Everything somebody drops when they die: all of it, except the secure container. */
export function spill(inv) {
  const out = [];
  for (const s of EQUIP_SLOTS) if (inv.equip[s]) out.push(inv.equip[s]);
  for (const c of ['pockets', 'bag']) if (inv[c]) for (const e of inv[c].items) out.push(e.item);
  return out;
}

/** As wide and as tall as the biggest thing that goes in a slot, so that anything of the kind can be put back. */
let sizes = null;
const roomFor = (slot) => (sizes ||= Object.fromEntries(EQUIP_SLOTS.map((s) => { const l = Object.values(ITEMS).filter((d) => fitsSlot(s, d)); return [s, [Math.max(...l.map((d) => d.w)), Math.max(...l.map((d) => d.h))]]; })))[slot];

/** Somebody's things as they were worn: { parts }, a grid for each slot and one for the pockets. Not the secure container. */
export function layOut(inv) {
  const parts = {}, copy = (g) => ({ ...g, items: [...g.items] });
  for (const s of EQUIP_SLOTS) {
    const it = inv?.equip[s], g = parts[s] = { ...makeInvGrid(...roomFor(s)), one: true };
    if (it) g.items.push({ item: s === 'backpack' && inv.bag?.items.length ? { ...it, pack: copy(inv.bag) } : it, x: 0, y: 0, r: 0 });
  }
  parts.pockets = inv ? copy(inv.pockets) : makeInvGrid(4, 2);
  return { parts };
}

/** A grid just big enough for a pile of items. */
export function gridFor(items, w = 8) {
  const g = makeInvGrid(w, 4);
  const big = [...items].sort((a, b) => { const [aw, ah] = sizeOf(a), [bw, bh] = sizeOf(b); return bw * bh - aw * ah; });
  for (const it of big) {
    g.w = Math.max(g.w, Math.min(...sizeOf(it)));
    while (!addToGrid(g, it)) g.h++;
  }
  return g;
}
