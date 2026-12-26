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
 */

import { itemDef, fitsPart, weightOf, newUid, valueOf } from './registry.js';

export const EQUIP_SLOTS = ['primary', 'secondary', 'helmet', 'body', 'backpack'];
const SLOT_TYPE = { primary: 'weapon', secondary: 'weapon', helmet: 'helmet', body: 'body', backpack: 'backpack' };
export const GRIDS = ['pockets', 'bag', 'secure', 'stash', 'loot'];

export function makeInvGrid(w, h) { return { w, h, items: [] }; }

export function makeInventory() {
  return {
    equip: { primary: null, secondary: null, helmet: null, body: null, backpack: null },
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

/** Two stacks can merge if they are the same thing with the same provenance. */
function stackable(a, b) {
  return a !== b && a.id === b.id && !!a.fir === !!b.fir && itemDef(a.id).stack > 1;
}

/** Add to a grid, topping up stacks first. Returns true if ALL of it went in. */
export function addToGrid(grid, item) {
  const max = itemDef(item.id).stack;
  if (max > 1) {
    for (const e of grid.items) {
      if (!stackable(e.item, item)) continue;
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

export function gridOf(ctx, c) {
  if (c === 'stash') return ctx.stash || null;
  if (c === 'loot') return ctx.loot || null;
  return ctx.inv ? ctx.inv[c] || null : null;
}

/** Find an item anywhere in reach, attachments included. */
export function locate(ctx, uid) {
  if (ctx.inv) {
    for (const slot of EQUIP_SLOTS) {
      const it = ctx.inv.equip[slot];
      if (it && it.uid === uid) return { c: 'equip', slot, item: it };
    }
  }
  for (const c of GRIDS) {
    const g = gridOf(ctx, c);
    const e = g && g.items.find((q) => q.item.uid === uid);
    if (e) return { c, grid: g, entry: e, item: e.item };
  }
  for (const it of everyItem(ctx)) {
    const k = it.keys?.find((q) => q.uid === uid);
    if (k) return { c: 'ring', ring: it, item: k };
    if (!it.mods) continue;
    for (const [k, m] of Object.entries(it.mods)) if (m && m.uid === uid) return { c: 'mod', weapon: it, key: k, item: m };
  }
  return null;
}

/** Every top-level item in reach. */
export function* everyItem(ctx) {
  if (ctx.inv) for (const s of EQUIP_SLOTS) if (ctx.inv.equip[s]) yield ctx.inv.equip[s];
  for (const c of GRIDS) { const g = gridOf(ctx, c); if (g) for (const e of g.items) yield e.item; }
}

function detach(ctx, at) {
  if (at.c === 'equip') { ctx.inv.equip[at.slot] = null; if (at.slot === 'backpack') ctx.inv.bag = null; }
  else if (at.c === 'mod') at.weapon.mods[at.key] = null;
  else if (at.c === 'ring') at.ring.keys.splice(at.ring.keys.indexOf(at.item), 1);
  else at.grid.items.splice(at.grid.items.indexOf(at.entry), 1);
}

/** Can the secure container take this? If guns fitted, nobody would ever risk one. */
export function allowedIn(c, item) {
  if (c !== 'secure') return true;
  return !['weapon', 'helmet', 'body', 'backpack'].includes(itemDef(item.id).type);
}

/** How much more of `item` this wallet or key ring will take. 0 if it is no such thing. */
export function roomIn(holder, item) {
  const d = itemDef(holder.id);
  if (!d.holds || itemDef(item.id).type !== d.holds) return 0;
  return Math.max(0, d.room - (d.holds === 'cash' ? holder.cash || 0 : holder.keys.length));
}
/** Put as much of it in as goes. Returns true if that was all of it. Taking it from where it was is up to you. */
function putIn(holder, item, n = item.n) {
  const take = Math.min(roomIn(holder, item), n);
  if (take <= 0) return false;
  if (holder.keys) { holder.keys.push(item); return true; }
  holder.cash = (holder.cash || 0) + take; item.n -= take;
  return item.n <= 0;
}

/** Everything in reach and what is inside it, each on its own. For counting; do not change what you are given. */
export function* unpacked(ctx) {
  for (const it of everyItem(ctx)) {
    if (it.cash === undefined && !it.keys) { yield it; continue; }
    yield { ...it, cash: 0, keys: undefined };
    if (it.cash) yield { id: 'cash', uid: `${it.uid}-cash`, n: it.cash, fir: true };
    if (it.keys) yield* it.keys;
  }
}

/** Every note in these grids and wallets, taken out and counted. */
export function takeCash(grids) {
  let sum = 0;
  for (const g of grids) if (g) {
    for (const { item } of g.items) { if (item.id === 'cash') sum += item.n; else if (item.cash) { sum += item.cash; item.cash = 0; } }
    g.items = g.items.filter((e) => e.item.id !== 'cash');
  }
  return sum;
}

/** Why an item cannot leave where it is, or null. */
function stuck(ctx, at) {
  if (at.c === 'equip' && at.slot === 'backpack' && ctx.inv.bag && ctx.inv.bag.items.length) {
    return 'Empty the backpack first';
  }
  return null;
}

function wear(ctx, slot, item) {
  ctx.inv.equip[slot] = item;
  if (slot === 'backpack') { const [w, h] = itemDef(item.id).grid; ctx.inv.bag = makeInvGrid(w, h); }
}

/**
 * Move an item. Returns null on success or a sentence saying why not. On failure nothing
 * has changed: every check happens before the first write.
 */
export function moveItem(ctx, uid, to, n = null) {
  const at = locate(ctx, uid);
  if (!at) return 'That is no longer there';
  const item = at.item;
  const def = itemDef(item.id);
  if (!to || typeof to !== 'object') return 'Nowhere to put it';
  const no = stuck(ctx, at);
  if (no) return no;
  if (at.c === 'equip' && at.slot === 'backpack' && to.c === 'bag') return 'It will not fit inside itself';

  if (to.c === 'in') {
    const into = locate(ctx, to.uid)?.item;
    if (!into || into === item || itemDef(into.id).holds !== def.type) return 'That does not go in there';
    if (!roomIn(into, item)) return `The ${itemDef(into.id).name} is full`;
    if (def.type === 'key') { detach(ctx, at); putIn(into, item); } else if (putIn(into, item, n && n < item.n ? Math.max(1, Math.floor(n)) : item.n)) detach(ctx, at);
    return null;
  }
  if (to.c === 'out') {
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
    if (!ctx.inv || SLOT_TYPE[to.slot] !== def.type) return 'That does not go there';
    const old = ctx.inv.equip[to.slot];
    if (old === item) return null;
    if (old) {
      if (to.slot === 'backpack' && ctx.inv.bag.items.length) return 'Empty the backpack first';
      if (at.c === 'equip') { ctx.inv.equip[at.slot] = old; ctx.inv.equip[to.slot] = item; return null; }
      if (at.c === 'mod') return 'That does not go there';
      const e = at.entry;
      const swap = [e.r, e.r ? 0 : 1].find((r) => canPlace(at.grid, old, e.x, e.y, r, uid));
      if (swap === undefined) return 'No room to swap';
      detach(ctx, at);
      at.grid.items.push({ item: old, x: e.x, y: e.y, r: swap });
    } else detach(ctx, at);
    wear(ctx, to.slot, item);
    return null;
  }

  const grid = GRIDS.includes(to.c) ? gridOf(ctx, to.c) : null;
  if (!grid) return 'Nowhere to put it';
  if (!allowedIn(to.c, item)) return 'The secure container is too small for that';

  const part = n && n < item.n ? Math.floor(n) : null;
  if (part !== null && part < 1) return 'Nothing to move';

  if (to.x === undefined) {
    const moving = part ? { ...item, uid: newUid(), n: part } : item;
    if (!part) {
      // Test on a copy: topping up stacks and THEN finding no room would lose rounds.
      const probe = { w: grid.w, h: grid.h, items: grid.items.filter((e) => e.item !== item).map((e) => ({ ...e, item: { ...e.item } })) };
      if (!addToGrid(probe, { ...item })) return 'No room';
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
    under.item.n += take; item.n -= take;
    if (item.n <= 0) detach(ctx, at);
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
  if (max < 2 || !ctx.stash || !at || !['pockets', 'bag', 'secure'].includes(at.c)) return 0;
  return Math.min(max - item.n, ctx.stash.items.reduce((n, e) => n + (e.item.id === item.id ? e.item.n : 0), 0));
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
  const same = (e) => !!e.item.fir === !!at.item.fir, from = ctx.stash.items.filter((e) => e.item.id === at.item.id).sort((a, b) => same(b) - same(a) || a.item.n - b.item.n);
  for (const e of from) {
    if (!want) break;
    const take = Math.min(want, e.item.n);
    if (!same(e)) delete at.item.fir;
    at.item.n += take; e.item.n -= take; want -= take;
    if (!e.item.n) ctx.stash.items.splice(ctx.stash.items.indexOf(e), 1);
  }
  return null;
}

/** Take an item out of reach entirely. Returns it, or null. */
export function takeItem(ctx, uid) {
  const at = locate(ctx, uid);
  if (!at || stuck(ctx, at)) return null;
  detach(ctx, at);
  return at.item;
}

/** Put a found item wherever it best goes: an empty slot if it is gear, then the bags. */
export function stow(ctx, item, order = ['pockets', 'bag', 'secure']) {
  const def = itemDef(item.id);
  if (ctx.inv) {
    for (const slot of EQUIP_SLOTS) {
      if (SLOT_TYPE[slot] === def.type && !ctx.inv.equip[slot]) { wear(ctx, slot, item); return true; }
    }
  }
  // Money goes into a wallet and keys onto a ring, wherever you carry it, before they take up a pocket.
  if (ctx.inv && (def.type === 'cash' || def.type === 'key')) for (const c of ['pockets', 'bag', 'secure']) for (const e of ctx.inv[c]?.items || []) if (putIn(e.item, item)) return true;
  for (const c of order) {
    const g = gridOf(ctx, c);
    if (g && allowedIn(c, item) && addToGrid(g, item)) return true;
  }
  return false;
}

/** How many of an item are carried in the bags. Ammo in the stash does not count. */
export function countCarried(inv, id) {
  let n = 0;
  for (const c of ['pockets', 'bag', 'secure']) if (inv[c]) for (const e of inv[c].items) n += e.item.id === id ? e.item.n : (e.item.keys || []).filter((k) => k.id === id).length;
  return n;
}

/** Remove n of an item from the given grids, smallest stacks first. Returns how many went. */
export function consume(grids, id, n, firOnly = false) {
  let left = n;
  const hits = [];
  for (const g of grids) if (g) for (const e of g.items) if (e.item.id === id && (!firOnly || e.item.fir)) hits.push([g, e]);
  hits.sort((a, b) => a[1].item.n - b[1].item.n);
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

/** A grid just big enough for a pile of items, for corpses. */
export function gridFor(items, w = 8) {
  const g = makeInvGrid(w, 4);
  const big = [...items].sort((a, b) => { const [aw, ah] = sizeOf(a), [bw, bh] = sizeOf(b); return bw * bh - aw * ah; });
  for (const it of big) {
    g.w = Math.max(g.w, Math.min(...sizeOf(it)));
    while (!addToGrid(g, it)) g.h++;
  }
  return g;
}
