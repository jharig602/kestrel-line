import { capacityOf, fitsMag, fitsPart, itemDef, makeItem, hasItem, newUid } from './registry.js';
import { WEAPONS } from './weapons.js';
import { AMMO } from './ammo.js';
import { everyItem, locate, findSpot, addToGrid, consume, moveItem } from './inventory.js';

// While seated, the weapon's mag and ammoId are the only round counters.
// Keep identity and provenance with the magazine through every swap.
export function retrofit(gun) {
  if (!gun || !WEAPONS[gun.id] || !itemDef(gun.id).magId || gun.magazine !== undefined) return;
  gun.magazine = { id: itemDef(gun.id).magId, uid: newUid(), fir: !!gun.fir };
}

export function spares(inv, gun) {
  const id = itemDef(gun.id).magId;
  return id ? [...everyItem({ inv })].filter(i => fitsMag(gun, i) && i.mag > 0).sort((a,b) => b.mag - a.mag) : [];
}

function removed(gun) {
  return gun.magazine && { ...gun.magazine, n: 1, mag: gun.mag, ammoId: gun.ammoId };
}
export function swap(gun, at) {
  if (!at?.entry || !fitsMag(gun, at.item)) return 'Select a matching magazine';
  const next = at.item, old = removed(gun);
  if (old) at.entry.item = old;
  else at.grid.items.splice(at.grid.items.indexOf(at.entry), 1);
  gun.magazine = { id: next.id, uid: next.uid, fir: next.fir };
  gun.mag = next.mag; gun.ammoId = next.ammoId;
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

export function service(ctx, m) {
  const at = locate(ctx, m.uid);
  if (!at) return 'Item moved';
  const it = at.item, d = itemDef(it.id), gun = d.type === 'weapon';
  if (!gun && d.type !== 'magazine') return 'Select a gun or a magazine';
  if (it.reloading > 0) return 'Finish reloading first';
  const grids = [ctx.inv.pockets, ctx.inv.bag, ctx.inv.secure].filter(Boolean);
  if (ctx.stash) at.root === 'stash' ? grids.unshift(ctx.stash) : grids.push(ctx.stash);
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
    it.magazine = null; it.mag = 0;
    return null;
  }
  if (d.magId && !it.magazine) return 'Insert a magazine first';
  if (m.op === 'unload') {
    if (!it.mag) return 'Already empty';
    // A drum can hold more than one stack. Preflight the entire operation
    // before moving a round, preserving the original grid and item references.
    const count = m.one ? 1 : it.mag, max = itemDef(it.ammoId).stack, stacks = [];
    for (let n = count; n > 0; n -= max) stacks.push(makeItem(it.ammoId, { n: Math.min(n, max) }));
    if (stacks.length > 1) {
      const trial = grids.map(g => ({ ...g, items: g.items.map(e => ({ ...e, item: { ...e.item } })) }));
      if (!stacks.every(s => returnItem(trial, { ...s }))) return 'Make room for the rounds';
    }
    for (const stack of stacks) if (!returnItem(grids, stack)) return 'Make room for the rounds';
    it.mag -= count;
    return null;
  }
  if (m.op !== 'load') return 'That does not fit';
  const spec = WEAPONS[d.gunId || it.id];
  if (!hasItem(m.ammo) || AMMO[m.ammo]?.calibre !== spec.calibre) return 'Wrong calibre';
  if (it.mag && it.ammoId !== m.ammo) return 'Unload before changing ammunition';
  const room = capacityOf(it) - it.mag;
  if (room <= 0) return 'Already full';
  const n = consume(grids, m.ammo, m.one ? 1 : room);
  if (!n) return 'No matching rounds';
  it.ammoId = m.ammo; it.mag += n;
  return null;
}
