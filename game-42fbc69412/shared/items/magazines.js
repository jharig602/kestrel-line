import { capacityOf, fitsMag, fitsPart, itemDef, makeItem, hasItem, newUid } from './registry.js';
import { loadOrder, pushRounds, popRound } from './feed.js';
import { WEAPONS } from './weapons.js';
import { AMMO } from './ammo.js';
import { gridsIn, locate, findSpot, addToGrid, consume, moveItem, carriedGrids } from './inventory.js';

// Only a live wielder can finish a reload. Cancel uncommitted work on
// handoff without changing the seated magazine, feed order or loose rounds.
export function cancelReload(gun) {
  if (!gun) return;
  gun.reloading = 0;
  delete gun.swapPending;
  delete gun.loaded;
}

// While seated, the weapon holds the round count, next round and mixed load.
// Keep identity and provenance with the magazine through every swap.
export function retrofit(gun) {
  if (!gun || !WEAPONS[gun.id] || !itemDef(gun.id).magId || gun.magazine !== undefined) return;
  gun.magazine = { id: itemDef(gun.id).magId, uid: newUid(), fir: !!gun.fir };
}

// Pick the fullest compatible magazine in the first available location.
const priority = {rig:0, pockets:1, bag:2, secure:3};
export function spareLocations(inv, gun) {
  const choices = [];
  if (gun && itemDef(gun.id).magId) {
    for (const [c,grid,root] of gridsIn({inv})) for (const {item} of grid.items)
      if (item.mag > 0 && fitsMag(gun, item)) choices.push({c,root,item});
  }
  return choices.sort((a,b) => priority[a.root]-priority[b.root] || b.item.mag-a.item.mag);
}
export const spares = (inv, gun) => spareLocations(inv,gun).map(at => at.item);

function removed(gun) {
  return gun.magazine && { ...gun.magazine, n: 1, mag: gun.mag, ammoId: gun.ammoId, ...(gun.layers ? {layers:gun.layers} : {}) };
}
export function swap(gun, at) {
  if (!at?.entry || !fitsMag(gun, at.item)) return 'Select a matching magazine';
  const next = at.item, old = removed(gun);
  if (old) at.entry.item = old;
  else at.grid.items.splice(at.grid.items.indexOf(at.entry), 1);
  gun.magazine = { id: next.id, uid: next.uid, fir: next.fir };
  if (next.layers) gun.layers=next.layers; else delete gun.layers;
  gun.mag = next.mag; gun.ammoId = next.ammoId;
  if(gun.mag>0)delete gun.needsRack;
  return null;
}

// Never partially merge a stack and then reject the operation. Check space
// before touching any grid, including the case where only stack room remains.
function returnItem(grids, item) {
  let room = 0;
  for (const grid of grids) {
    if (findSpot(grid, item)) { room = Infinity; break; }
    for (const { item: other } of grid.items) {
      if (other.id === item.id && !!other.fir === !!item.fir) room += itemDef(item.id).stack - other.n;
    }
  }
  if (room < item.n) return false;
  return grids.some(grid => addToGrid(grid, item));
}

/**
 * Whether loose rounds can go straight into this. In a raid they go into a magazine that is in your hand, not into the one in the gun: take it
 * out, or load another. A tube or a cylinder has nothing to take out. At home there is a bench and all the time in the world.
 */
export const seatedShut = (ctx, it) => !ctx.stash && !!itemDef(it.id).magId && !!it.magazine;

export function service(ctx, m) {
  const at = locate(ctx, m.uid);
  if (!at) return 'Item moved';
  const it = at.item, d = itemDef(it.id), gun = d.type === 'weapon';
  if (!gun && d.type !== 'magazine') return 'Select a gun or a magazine';
  // Home inventory has no simulation clock. Repair a stale timer from
  // an older raid or trade, but never interrupt an active raid reload.
  if (gun && ctx.stash && it.reloading > 0) cancelReload(it);
  if (it.reloading > 0) return 'Finish reloading first';
  // Only ammunition and magazines can return to the rig. A stripped
  // attachment still needs room in an ordinary grid.
  const grids = m.op === 'strip' ? [ctx.inv.bag, ctx.inv.pockets, ctx.inv.secure].filter(Boolean)
    : !ctx.stash && (m.op==='unload'||m.op==='eject')
      ? [ctx.inv.equip.body?.pack,ctx.inv.pockets,ctx.inv.bag,ctx.inv.secure].filter(Boolean)
      : carriedGrids(ctx.inv);
  const body = ctx.inv.equip.body;
  let emptyRig;
  if (body && itemDef(body.id).grid && !body.pack && (m.op === 'unload' || m.op === 'eject')) {
    const [w,h] = itemDef(body.id).grid;
    emptyRig = {w,h,items:[]};
    grids.unshift(emptyRig);
  }
  if (ctx.stash) at.root === 'stash' ? grids.unshift(ctx.stash) : grids.push(ctx.stash);
  const keepPockets = () => {
    if (emptyRig?.items.length) body.pack = emptyRig;
  };
  if (gun) retrofit(it);
  if (m.op === 'fit' && gun) {
    const part = locate(ctx, m.part);
    if (!part?.grid || !fitsPart(it, part.item)) return 'Select a loose attachment';
    const slot = itemDef(part.item.id).slot, old = it.mods[slot];
    if (!old) return moveItem(ctx, m.part, { c: 'mod', uid: it.uid });
    // Older parts can be wider than their replacements.
    const free = { ...part.grid, items: part.grid.items.filter(e => e !== part.entry) };
    const spot = findSpot(free, old);
    if (!spot) return 'Make room for the old attachment';
    Object.assign(part.entry, spot, { item: old }); it.mods[slot] = part.item;
    return null;
  }
  if (m.op === 'strip' && gun) {
    const slot = Object.keys(it.mods).find(k => it.mods[k]?.uid === m.part);
    if (!slot || !it.mods[slot]) return 'Attachment moved';
    if (!returnItem(grids, it.mods[slot])) return 'Make room for the attachment';
    it.mods[slot] = null;
    return null;
  }
  if (m.op === 'insert' && d.magId) return swap(it, locate(ctx, m.part));
  if (m.op === 'eject' && d.magId) {
    if (!it.magazine) return 'No magazine fitted';
    if (!returnItem(grids, removed(it))) return 'Make room for the magazine';
    keepPockets();
    it.magazine = null; it.mag = 0; delete it.layers;
    return null;
  }
  if (d.magId && !it.magazine) return 'Insert a magazine first';
  if (m.op === 'unload') {
    if (!it.mag) return 'Already empty';
    // A drum can hold more than one stack. Preflight the entire operation
    // before moving a round, preserving the original grid and item references.
    const stacks = [];
    const order = m.one ? [[it.ammoId,1]] : loadOrder(it).slice().reverse();
    for (const [id,count] of order) {
      const max = itemDef(id).stack;
      for (let n=count; n>0; n-=max) stacks.push(makeItem(id,{n:Math.min(n,max)}));
    }
    if (stacks.length > 1) {
      const trial = grids.map(g => ({ ...g, items: g.items.map(e => ({ ...e, item: { ...e.item } })) }));
      if (!stacks.every(s => returnItem(trial, { ...s }))) return 'Make room for the rounds';
    }
    for (const stack of stacks) if (!returnItem(grids, stack)) return 'Make room for the rounds';
    keepPockets();
    if (m.one) popRound(it);
    else { it.ammoId=order.at(-1)[0]; it.mag=0; delete it.layers; }
    return null;
  }
  if (m.op !== 'load') return 'That does not fit';
  const spec = WEAPONS[d.gunId || it.id];
  if (!hasItem(m.ammo) || AMMO[m.ammo]?.calibre !== spec.calibre) return 'Wrong calibre';
  if (seatedShut(ctx, it)) return 'Take the magazine out to load it';
  const room = capacityOf(it) - it.mag;
  if (room <= 0) return 'Already full';
  const n = consume(grids, m.ammo, m.one ? 1 : room);
  if (!n) return 'No matching rounds';
  pushRounds(it,m.ammo,n);
  return null;
}
