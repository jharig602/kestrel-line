import { headsetLines } from '../../shared/items/headsets.js';
import { writing } from './writing.js';
import { lidCue } from '../menuAudio.js';
import { isWear } from '../../shared/items/lineSupply.js';
import { SLOT_NAME, emptyGear, equipmentGrid, scaleEquippedArt } from './equipmentGrid.js';
import { treatmentBadges, treatmentText, treatmentNote } from './treatment.js';
import { compare } from '../../shared/data/logistics.js';
import { exertion } from '../../shared/items/outfit.js';
import { insuranceMark } from './insurance.js';
import { capFor } from './padGlyph.js';
import { matchesGun, partChanges } from './kitGuide.js';
import { rankOf } from '../../shared/data/ranks.js';
import { hasItem } from '../../shared/items/registry.js';
import { mapDef } from '../../shared/world/maps/index.js';
/**
 * Inventory on screen: grids, slots, dragging, tooltips and the right-click menu.
 *
 * Whether a drop is legal is worked out with the SAME functions the server uses, so a green
 * outline is a promise. The server still decides; this only saves you from asking for
 * things that will be refused.
 *
 * Whichever screen is open installs a host:
 *   { ctx(), move(uid,to,n), quick(uid), drop?(uid), load(uid,ammo), menu(item, at) -> [[label, fn]] , price?(item) }
 */

import { feedText } from '../../shared/items/feed.js';
import { seatedShut } from '../../shared/items/magazines.js';
import { touchLayout } from '../touch.js';
import { h, mk } from './dom.js';
import { icon, CELL, RARITY_COLOUR, RARITY } from './icons.js';
import { capacityOf, fitsMag, fitsPart, itemDef, valueOf, weightOf } from '../../shared/items/registry.js';
import { compatibleWear, everyItem, stackable, pourable, topped, roomForStack, fitsOpenPack, nestError, squeezed, sizeOf, canPlace, findSpot, accepts, walletUnits, roomIn, entryAt, allowedIn, holderOf, inPack, makeInvGrid, locate, fitsSlot, WEAPON_SLOTS } from '../../shared/items/inventory.js';
import { openBench } from './gunsmith.js';
import { inWords, storyOf } from '../../shared/data/gunStory.js';
import { className } from '../../shared/data/training.js';
import { playerWeapon, weapon, modEffects } from '../../shared/items/weapons.js';
import { ARMOUR_ITEMS } from '../../shared/items/armour.js';
import { partName } from '../../shared/items/body.js';

export { partName };
import { ammo } from '../../shared/items/ammo.js';
import { needText } from '../../shared/data/wanted.js';
import { ui } from '../audio.js';

let host = null, drag = null, redraw = null;
export const isDragging = () => !!drag;
export function setHost(x, onIdle) { if (drag) cancelDrag(); host = x; redraw = onIdle; if (!x) { closeMenu(); closePack(); } hideTip(); }


/** The marks on something that is wanted: a disc with a ! for a job, a small house for the Bivouac. */
export const marks = (list) => [...new Set(list.map((w) => w.kind))].map((kind) => h(`i.need-mark.${kind}`, { title: list.filter((w) => w.kind === kind).map(needText).join(', ') }, kind === 'job' ? '!' : ''));

const short = (n) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}m` : n >= 1e5 ? `${Math.round(n / 1e3)}k` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : n);

export function itemTile(item, r = 0, extra = {}) {
  const d = itemDef(item.id), [w, hh] = sizeOf(item, r);
  const el = h('div.item', { style: `width:${w * CELL}px;height:${hh * CELL}px;--rare:${RARITY_COLOUR[d.rarity]}` });
  const img = h('div.pic', { style: `width:${d.w * CELL}px;height:${d.h * CELL}px;background-image:url(${icon(item.id,item)});${r ? `transform:translate(${w * CELL / 2 - d.w * CELL / 2}px,${hh * CELL / 2 - d.h * CELL / 2}px) rotate(90deg)` : ''}` });
  el.dataset.kind=d.type;
  tileItems.set(el,item);
  const covered = host?.insured?.(item);
  el.setAttribute('aria-label', d.name + (covered ? ', insured' : ''));
  if (hh===1) el.classList.add('shallow');
  el.append(extra.bare ? scaleEquippedArt(img,d) : img);
  if(d.type==='med'){
    el.append(treatmentBadges(d,true));
    el.setAttribute('aria-label',el.getAttribute('aria-label')+', '+treatmentText(d));
  }
  const order=host?.queueNumber?.(item.uid);
  if(order){
    el.append(h('b.loot-order',{},String(order)));
    el.setAttribute('aria-label',el.getAttribute('aria-label')+', loot queue position '+order);
  }
  if (covered) el.append(insuranceMark());
  if(host?.locked?.(item))el.append(h('b.dispatch-lock',{title:'Locked'},'◆'));
  if(host?.extras?.(item)?.length)el.append(h('b.dispatch-need',{title:'Supply request'},'+'));
  if(item.dogtag) el.append(h('small.tag-lvl',{title:item.dogtag.name},(item.id==='l-scav-tags'?'W':item.dogtag.hawk?'H':'V')+item.dogtag.level));
  if (item.pack?.items.length) el.append(h('b.n.in', { title: 'Things in it' }, item.pack.items.length));
  if (d.holds) el.append(h('b.n', {}, item.keys ? `${item.keys.length}/${d.room}` : walletUnits(item) >= 1000 ? `${Math.floor(walletUnits(item) / 100) / 10}k` : walletUnits(item)));
  if (d.stack > 1) el.append(h('b.n', {}, item.n));
  if (d.type==='weapon' || d.type==='magazine'){
    el.classList.toggle('depleted',!item.mag);
    if(d.type==='weapon' && !extra.bare){
      const count=Object.values(item.mods || {}).filter(Boolean).length;
      if(count)el.append(h('small.kit-mods',{title:count+' attachments'},'+'+count));
    }
  }
  if (d.type === 'weapon') el.append(h('b.n', {}, item.magazine === null ? 'NO MAG' : `${item.mag}/${capacityOf(item)}`));
  if (d.type === 'magazine') {
    el.append(h('b.n', {}, `${item.mag || 0}/${d.capacity}`));
    const model = d.gunId === 'rifle-registrar' ? 'Stamp' : itemDef(d.gunId).name.split(' ')[0];
    el.append(h('small.mag-model', {}, model.length > 6 ? model.slice(0,5) : model));
  }
  if (d.points) {
    const left=item.left??d.uses;
    el.append(h('b.n',{title:d.points+' '+left+'/'+d.uses},d.w>1?left+'/'+d.uses:left),
      h('i.dura',{style:'width:'+100*left/d.uses+'%;background:'+(left>d.uses/4?'#70dcb8':'#ffc474')}));
  } else if (item.left !== undefined && (d.pool || d.uses > 1)) el.append(h('b.n', {}, Math.ceil(item.left)));
  if (item.maxDurability) { const spec = ARMOUR_ITEMS[item.id]?.maxDurability || 100, f = item.durability / spec; el.append(h('i.dura', { style: `width:${Math.round(f * 100)}%;background:${f > 0.6 ? '#62b583' : f > 0.3 ? '#e0b04a' : '#d9604a'}` })); }
  // Where things are sold, what this handler gives is on the thing itself.
  if (host?.worth && !extra.bare) { const n = host.worth(item); if (n === null) el.classList.add('unwanted'); else el.append(h('em.worth', {}, short(n))); }
  const why = extra.plain ? [] : host?.wanted?.(item) || [];
  if (why.length) el.append(h('span.need-marks', {}, marks(why)));
  if (item.fir) el.append(h('i.fir', { title: 'Raid find' }, '✓'));
  if (w > 1 && !extra.bare) el.append(h('span.name', {}, d.name));
  el.onpointerdown = (e) => down(e, item, r, el);
  el.onpointerenter = e => { if (!drag && e.pointerType !== 'touch') showTip(item, el); };
  el.onpointerleave = hideTip;
  el.oncontextmenu = (e) => { e.preventDefault(); e.stopPropagation(); if (!touchLayout || e.pad) openMenu(e, item); };
  return el;
}

/** One grid of cells. `c` is its name in the move protocol. */
export function gridEl(grid, c, label = null, note = null) {
  const g = h('div.grid', { style: `width:${grid.w * CELL}px;height:${grid.h * CELL}px;--cell:${CELL}px` });
  g.dataset.c = c; g._grid = grid;
  for (const e of grid.items) {
    const t = itemTile(e.item, e.r); t._inventoryUid=e.item.uid;
    if(c.startsWith('pack:') && host?.highlight?.(e.item))t.classList.add('stock-hit');
    t.style.left = `${e.x * CELL}px`; t.style.top = `${e.y * CELL}px`; if (host && opens(e.item, { entry: e, c })) lidOn(t, e.item); g.append(t); }
  return label === null ? g : h('div.box', {}, h('div.lab', {}, label, note && h('span', {}, note)), g);
}

export function slotEl(inv, slot) {
  const it = inv.equip[slot], el = h(`div.slot.${slot}`, {}, h('span.lab', {}, SLOT_NAME[slot]));
  el.dataset.slot = slot;
  if(!it)el.append(emptyGear(slot));
  if (it) {
    const t = itemTile(it, 0, { bare: true });
    t._inventoryUid=it.uid;
    el.setAttribute('aria-label',SLOT_NAME[slot]+' · '+itemDef(it.id).name);
    // Equipment pictures may be taller than the slot. Anchor the shield to the visible frame.
    const mark = t.querySelector('.insurance-mark');
    if (mark) el.append(mark);
    el.append(t, h('span.name', {}, itemDef(it.id).name));
    if (it.mods) { const m = Object.values(it.mods).filter(Boolean); if (m.length) el.append(h('div.mods', {}, m.map((q) => { const s = h('i', { style: `background-image:url(${icon(q.id)})` }); s.onpointerdown = (e) => { e.stopPropagation(); down(e, q, 0, s); }; s.onpointerenter = (e) => { e.stopPropagation(); showTip(q, s); }; s.onpointerleave = hideTip; return s; }))); }
    if (ARMOUR_ITEMS[it.id]) el.append(h('span.class', {}, `Class ${ARMOUR_ITEMS[it.id].class}`));
  }
  return el;
}

function rigEl(body) {
  if (!body) return null;
  const grid = inside(body);
  const el = gridEl(grid, 'pack:' + body.uid, 'Armor pockets', grid.items.length + '/' + grid.w * grid.h);
  el.classList.add('rig-pockets');
  el.title = 'Magazines, ammo and grenades';
  return el;
}

/** Everything you are wearing and carrying. */
export function kitEl(inv) {
  return h('div.kit', {},
    equipmentGrid('slots', s=>slotEl(inv,s)),
    h('div.bags', {}, rigEl(inv.equip.body), gridEl(inv.pockets, 'pockets', 'Pockets'), inv.secure && gridEl(inv.secure, 'secure', 'Secure container', 'Death removes ✓'), inv.bag && gridEl(inv.bag, 'bag', itemDef(inv.equip.backpack.id).name)));
}

/** Somebody else's things, where they wore them. What has not been looked at yet says so, and the place being looked at fills up. */
export function bodyEl(box) {
  const { parts } = box.grid, s = box.search, cover = (area) => {
    if (s?.at === area) { const left = Math.max(0, s.left - (performance.now() - box.at) / 1000); return h('div.frisk', { style: `--left:${left}s;--from:${Math.min(1, 1 - left / s.time)}` }, h('i'), h('span', {}, 'Searching')); }
    return s?.rest.includes(area) ? h('div.frisk.wait', {}, h('span', {}, 'Not searched')) : null;
  };
  const slot = (name) => {
    const hid = cover(WEAPON_SLOTS.includes(name) ? 'guns' : ['ears','face','eyes','hands','feet'].includes(name)?'body':name);
    const el = hid ? h(`div.slot.${name}`, {}, h('span.lab', {}, SLOT_NAME[name])) : slotEl({ equip: { [name]: parts[name]?.items[0]?.item || null } }, name);
    if (hid) { el.append(hid); el.dataset.shut = '1'; } else el.dataset.from = `loot:${name}`; return el;
  };
  const bag = parts.backpack?.items[0]?.item, hid = cover('pockets');
  return h('div.box.their', {}, h('div.kit', {}, equipmentGrid('slots',slot),
    h('div.bags', {}, rigEl(parts.body?.items[0]?.item), hid ? h('div.box', {}, h('div.lab', {}, 'Pockets'), h('div.pocket-hid', {}, hid)) : gridEl(parts.pockets, 'loot:pockets', 'Pockets'),
      bag && gridEl(inside(bag), `pack:${bag.uid}`, `In the ${itemDef(bag.id).name}`))));
}

// ---------------------------------------------------------------------------
// A backpack or a box with its lid off
// ---------------------------------------------------------------------------

const inside = (item) => item.pack || makeInvGrid(...itemDef(item.id).grid);
/** Not the one on your back, which is always open. */
const opens = (item, at) => !!itemDef(item.id).grid && !!at?.entry;
// As many as you like can be open side by side (the user asked for it), the last one touched on top. `spots` is where each of them was last put, and it opens there
// from then on. `moving` is while you have hold of one.
// All in one layer, so that the twentieth is still under the menus.
let lids = [], moving = null, shelf = null;
const spots = new Map();
const topLid = () => lids.at(-1) || null;
/** Only in the stash: sorting a bag with somebody shooting at you is another matter. */
const sortable = (item, at) => !!host?.sortPack && at?.root === 'stash' && opens(item, at) && item.pack?.items.length > 1;
/** A button on the thing itself, so that nobody has to find it in a menu. */
function lidOn(tile, item) {
  const n = item.pack?.items.length, open = () => { hideTip(); openPack(item.uid); };
  tile.querySelector('.n.in')?.remove();
  tile.append(h('button.lid', { onpointerdown: (e) => { if (e.button === 0) e.stopPropagation(); }, onclick: (e) => { e.stopPropagation(); open(); } }, n ? `Open ${n}` : 'Open'));
  tile.ondblclick = open;
}
// Run after menu or raid grids have been replaced. Never mark previews,
// the container itself, or items already inside it.
function showFits() {
  const ctx=host?.ctx(), holders=ctx ? lids.map(q=>locate(ctx,q.uid)?.item).filter(Boolean) : [];
  for(const el of document.querySelectorAll('.item')){
    if(!el._inventoryUid) continue;
    el.classList.toggle('pack-fit', holders.some(q=>fitsOpenPack(ctx,locate(ctx,el._inventoryUid),q)));
  }
}
/** Every one of them, or only this one. */
export function closePack(uid = null) {
  const going = lids.filter(q => uid === null || q.uid === uid); if (!going.length) return;
  for (const q of going) q.el?.remove(); lids = lids.filter(q => !going.includes(q));
  if (going.some(q => q.uid === moving?.uid)) moving = null; showFits(); allLid();
}
/** With more than two open, one button for the lot. */
function allLid() {
  shelf?.querySelector('.close-lids')?.remove();
  if (lids.length > 2 && shelf?.isConnected) shelf.append(h('button.small.close-lids', { onclick: () => { dismissPack(); } }, `Close all ${lids.length}`));
}
const fit = (v, size, room) => Math.max(4, Math.min(v, room - size - 4));
/** Somewhere for a new one: at the bottom in the middle (at the left where there is little room), or beside those already open, or else a step down from the last. */
export function besideLids(w, hh, taken, W, H) {
  const y = H - hh - 14, clear = (x, y) => x >= 4 && y >= 4 && x + w <= W - 4 && y + hh <= H - 4 && taken.every(b => x >= b.right + 6 || x + w <= b.left - 6 || y >= b.bottom + 6 || y + hh <= b.top - 6);
  const tries = [[W < 900 ? 8 : (W - w) / 2, y], ...[...taken].reverse().flatMap(b => [[b.right + 8, b.bottom - hh], [b.left - w - 8, b.bottom - hh], [b.right + 8, b.top], [b.left - w - 8, b.top], [b.left, b.top - hh - 8], [b.left, b.bottom + 8]])];
  const [x2, y2] = tries.find(([x, y]) => clear(x, y)) || (taken.length ? [taken.at(-1).left + 28, taken.at(-1).top + 34] : tries[0]);
  return { x: fit(x2, w, W), y: fit(y2, hh, H) };
}
/** Where it was put, and always wholly on the screen. */
function placeLid(q) {
  if (!q?.el) return;
  if (!spots.has(q.uid)) spots.set(q.uid, besideLids(q.el.offsetWidth, q.el.offsetHeight, lids.filter(o => o !== q && o.el?.isConnected).map(o => o.el.getBoundingClientRect()), innerWidth, innerHeight));
  const spot = spots.get(q.uid);
  q.el.classList.add('put'); q.el.style.left = `${fit(spot.x, q.el.offsetWidth, innerWidth)}px`; q.el.style.top = `${fit(spot.y, q.el.offsetHeight, innerHeight)}px`;
}
/** On top of the others. It is not put in the page again, which would lose a press that has just begun on it. */
function raise(uid) { const q = lids.find(o => o.uid === uid); if (!q) return; lids = [...lids.filter(o => o !== q), q]; lids.forEach((o, i) => { if (o.el) o.el.style.zIndex = 45 + i; }); }
function grabLid(e, uid) {
  if (e.button || e.target.closest('button')) return;
  const q = lids.find(o => o.uid === uid); if (!q) return;
  e.preventDefault(); hideTip(); const b = q.el.getBoundingClientRect(); moving = { uid, id: e.pointerId, dx: e.clientX - b.left, dy: e.clientY - b.top };
}
window.addEventListener('pointermove', (e) => { if (moving?.id === e.pointerId) { spots.set(moving.uid, { x: e.clientX - moving.dx, y: e.clientY - moving.dy }); placeLid(lids.find((q) => q.uid === moving.uid)); } });
for (const t of ['pointerup', 'pointercancel']) window.addEventListener(t, (e) => { if (moving?.id === e.pointerId) { const b = lids.find((q) => q.uid === moving.uid)?.el.getBoundingClientRect(); if (b) spots.set(moving.uid, { x: b.left, y: b.top }); moving = null; refreshPack(); } });
window.addEventListener('resize', () => lids.forEach(placeLid));
/** One more, on top. */
function lidSound(uid, open) {
  const at = host && locate(host.ctx(), uid);
  if (at) ui(lidCue(itemDef(at.item.id), open));
}
function dismissPack(uid = null) {
  lidSound(uid ?? topLid()?.uid, false);
  closePack(uid);
}
function openPack(uid) {
  if (!lids.some(q => q.uid === uid)) {
    lids.push({ uid, el: null });
    lidSound(uid, true);
  }
  refreshPack(); raise(uid); if (topLid()?.uid === uid) onOpen?.(topLid().el);
}
let onOpen = null;
/** Told of every one as it opens. */
export const whenOpened = (f) => { onOpen = f; };
/** Drawn again whenever what is under it is. It goes when the thing itself does. */
function refreshPack() {
  if (lids.some(q => q.el && !q.el.isConnected)) closePack(); // A full page reset can remove a window between draws.
  if (drag || moving) return;
  for (const q of [...lids]) drawLid(q);
  allLid();
}
function drawLid(q) {
  const uid = q.uid, at = host && locate(host.ctx(), uid); if (!at || !opens(at.item, at)) { closePack(uid); return; }
  const tight = squeezed(host.ctx(), uid), was = q.el, d = itemDef(at.item.id), top = was?.scrollTop || 0, lid = q.el = h('div.packwin', { style: `z-index:${45 + lids.indexOf(q)}` }, h('div.head', { onpointerdown: (e) => grabLid(e, uid), title: 'Drag to move' }, h('i.grip'), ...(d.lineSupply?[h('img',{src:icon(d.id),height:30,width:36,alt:'',draggable:false,style:'object-fit:contain'})]:[]), h('b', {}, d.name), ...(sortable(at.item, at) ? [h('button.small', { title: 'Biggest first, close together', onclick: () => { host.sortPack(uid); } }, 'Sort')] : []), h('button.small', { onclick: () => { dismissPack(uid); } }, 'Close')), gridEl(inside(at.item), `pack:${uid}`), h('p.hint', {}, (d.takes ? d.desc.split('.')[0]+'. ' : '')+(tight ? `Squeezed inside another bag: ${tight[0]} of ${tight[1]} slots used. ` : '')+'Outlined items fit here.'+(host.fills && !touchLayout ? ' Shift-click puts them in.' : '')));
  lid.addEventListener('pointerdown', () => raise(uid), true);
  if (was) was.replaceWith(lid); else { if (!shelf?.isConnected) document.body.append(shelf = h('div.lids')); shelf.append(lid); }
  lid.scrollTop = top; placeLid(q);
  queueMicrotask(showFits);
}
window.addEventListener('keydown', (e) => { if (lids.length && !menu && e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); dismissPack(topLid().uid); } }, true);

// ---------------------------------------------------------------------------
// Dragging
// ---------------------------------------------------------------------------

/**
 * The open bag or case a shift-click puts this into, or null for wherever it would go otherwise (the user's friend asked for it). The one on
 * top that has room; failing that, one it would go into if it were not full, which then says so. What is in an open one comes out of it.
 */
export function openFor(uid) {
  const ctx = host?.ctx(), at = ctx && host.fills && locate(ctx, uid);
  if (!at || lids.some(q => q.uid === uid || at.c === 'pack:'+q.uid)) return null;
  const open = lids.map(q => locate(ctx, q.uid)).filter(q => q && !(q.root === 'loot' && at.root === 'loot')).map(q => q.item).reverse();
  return open.find(q => fitsOpenPack(ctx, at, q)) || open.find(q => allowedIn('pack:'+q.uid, at.item, q) && !nestError(ctx, at, 'pack:'+q.uid)) ||
    // Never onto the ground because the open bag would not have it.
    (at.root !== 'loot' && host.drops?.() && open[0]) || null;
}
function down(e, item, r, el) {
  if (drag || e.button !== 0 || !host) return;
  e.preventDefault(); closeMenu();
  if (e.shiftKey) {
    hideTip();
    const into=openFor(item.uid);
    if (into) host.move(item.uid,{c:'pack:'+into.uid}); else host.quick(item.uid);
    return;
  }
  const b = el.getBoundingClientRect();
  if (e.pointerType === 'touch') el.setPointerCapture(e.pointerId);
  drag = { item, r, pointer: e.pointerId, touch: e.pointerType === 'touch', x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, live: false, moved: false, half: e.ctrlKey, dx: (e.clientX - b.left) / b.width, dy: (e.clientY - b.top) / b.height, src: el };
  const mine = drag; if (drag.touch) setTimeout(() => { if (drag === mine && !drag.live) lift(); }, HOLD);
}
/** A finger that goes up or down is scrolling past. Held still for this long, or gone sideways, it has hold of the thing. */
const HOLD = 220;
function lift() { drag.live = true; host.holding?.(drag.item); hideTip(); drag.src.classList.add('lifted'); makeGhost(); requestAnimationFrame(scrollDrag); aim(); }
window.addEventListener('pointermove', (e) => {
  if (!drag || drag.pointer !== e.pointerId) return;
  drag.x = e.clientX; drag.y = e.clientY;
  const dx = Math.abs(e.clientX - drag.x0), dy = Math.abs(e.clientY - drag.y0);
  drag.moved ||= Math.hypot(dx, dy) >= (drag.touch ? 10 : 5);
  if (!drag.live) { if (drag.moved && (!drag.touch || dx > dy)) lift(); return; }
  aim();
});
// Once a finger has hold of something the page must stay where it is.
window.addEventListener('touchmove', (e) => { if (drag?.live && e.cancelable) e.preventDefault(); }, { passive: false });
// The wheel works with something in your hand, and what is under it has then changed.
window.addEventListener('scroll', () => { hideTip(); if (drag?.live) aim(); }, true);
window.addEventListener('keydown', (e) => { if (drag?.live && e.code === 'KeyR') { e.stopImmediatePropagation(); e.preventDefault(); drag.r = drag.r ? 0 : 1; makeGhost(); aim(); } }, true);

// Drag to an edge to reach the rest of a tall stash or an oversized loot grid.
function scrollDrag(now) {
  if (!drag?.live) return;
  const { x, y } = drag, dt = Math.min(0.05, (now - (drag.then ?? now)) / 1000); drag.then = now;
  const panel = document.elementFromPoint(x, y)?.closest('.bagscreen > div,.col,.deploy');
  if (panel && drag.moved) {
    const r = panel.getBoundingClientRect(), edge = drag.touch ? 34 : 60;
    const v = edgeSpeed(y, r.top, r.bottom, edge), s = drag.touch ? edgeSpeed(x, r.left, r.right, 22) : 0;
    // Part of a pixel is kept for next time, or slow would be not at all.
    const go = (k, by) => { const t = (drag[k] || 0) + by * dt, n = Math.trunc(t); drag[k] = by ? t - n : 0; return n; };
    panel.scrollBy(go('sx', s), go('sy', v));
  }
  requestAnimationFrame(scrollDrag);
}
/** Pixels a second: gently at first, faster the nearer the very edge, and as fast as it goes beyond it. */
export function edgeSpeed(p, min, max, edge) {
  const into = p < min + edge ? p - (min + edge) : p > max - edge ? p - (max - edge) : 0, f = Math.min(1, Math.abs(into) / edge);
  return Math.sign(into) * (into ? 90 + 1000 * f * f : 0);
}

function makeGhost() {
  drag.ghost?.remove();
  drag.ghost = itemTile(drag.item, drag.r, { bare: true }); drag.ghost.classList.add('ghost');
  document.body.append(drag.ghost);
}
const clearMark = () => { document.querySelectorAll('.mark').forEach((m) => m.remove()); document.querySelectorAll('.can,.cannot').forEach((m) => m.classList.remove('can', 'cannot')); };

const nests = (item, c, to) => { const at = locate(host.ctx(), item.uid); return !!at && nestError(host.ctx(), at, c, to); };
/** Where would it land, and is that allowed? */
function aim() {
  const { item, r } = drag, [w, hh] = sizeOf(item, r), W = w * CELL, H = hh * CELL;
  drag.ghost.style.left = `${drag.x - W / 2}px`; drag.ghost.style.top = `${drag.y - H / 2}px`;
  clearMark(); drag.to = null;
  const under = document.elementFromPoint(drag.x, drag.y);
  if (!under) return;
  const d = itemDef(item.id);
  const slot = under.closest('.slot');
  const part = under.closest('[data-part]');
  if (part && d.type === 'med' && !d.revive) { drag.to = { heal: part.dataset.part }; part.classList.add('can'); return; }
  if (slot?.dataset.shut) return;
  if (slot?.dataset.from) { const g = host.ctx().loot?.parts?.[slot.dataset.from.slice(5)], ok = !!g && allowedIn(slot.dataset.from, item) && !!findSpot(g, item); slot.classList.add(ok ? 'can' : 'cannot'); if (ok) drag.to = { c: slot.dataset.from }; return; }
  if (slot) {
    const on = host.ctx().inv.equip[slot.dataset.slot];
    if (on && slot.dataset.slot === 'body' && itemDef(on.id).takes.includes(d.type)) {
      const grid = inside(on);
      const ok = roomForStack(grid, item);
      slot.classList.add(ok ? 'can' : 'cannot');
      if (ok) drag.to = { c: 'pack:' + on.uid };
      return;
    }
    if (on && d.type === 'mod' && itemDef(on.id).type === 'weapon') { const ok = fitsPart(on,item) && !on.mods?.[d.slot]; slot.classList.add(ok ? 'can' : 'cannot'); if (ok) drag.to = { c: 'mod', uid: on.uid }; return; }
    if (on && d.type === 'magazine' && fitsMag(on, item)) { slot.classList.add('can'); drag.to = { insert: on.uid }; return; }
    if (on && d.type === 'ammo' && itemDef(on.id).type === 'weapon' && !seatedShut(host.ctx(), on)) { slot.classList.add('can'); drag.to = { load: on.uid }; return; }
    const from = locate(host.ctx(), item.uid);
    const ok = fitsSlot(slot.dataset.slot, item) && (!on ||
      (from?.c === 'equip' ? fitsSlot(from.slot, on) : !from || allowedIn(from.c, on, holderOf(host.ctx(), from.c))));
    slot.classList.add(ok ? 'can' : 'cannot'); if (ok) drag.to = { c: 'equip', slot: slot.dataset.slot };
    return;
  }
  const sell = under.closest('[data-sell]');
  if (sell) { const ok = host.buys(sell.dataset.sell, item); sell.classList.add(ok ? 'can' : 'cannot'); if (ok) drag.to = { sell: sell.dataset.sell }; return; }
  const g = under.closest('.grid');
  if (!g) { if (under.closest('[data-ground]') && host.drop) drag.to = { ground: true }; return; }
  const b = g.getBoundingClientRect(), grid = g._grid;
  const x = Math.round((drag.x - W / 2 - b.left) / CELL), y = Math.round((drag.y - H / 2 - b.top) / CELL);
  const cx = Math.floor((drag.x - b.left) / CELL), cy = Math.floor((drag.y - b.top) / CELL), on = entryAt(grid, cx, cy);
  let ok = false;
  if (on && on.item !== item) {
    const od = itemDef(on.item.id);
    if (accepts(on.item,item)) { ok = roomIn(on.item, item) > 0; if (ok) drag.to = { c: 'in', uid: on.item.uid }; }
    else if (od.grid) { const c = `pack:${on.item.uid}`; ok = allowedIn(c, item, on.item) && !nests(item, c) && !!findSpot(inside(on.item), item); if (ok) drag.to = { c }; }
    else if (d.type === 'mod' && od.type === 'weapon' && fitsPart(on.item,item) && !on.item.mods?.[d.slot]) { ok = true; drag.to = { c: 'mod', uid: on.item.uid }; }
    else if (d.type === 'magazine' && fitsMag(on.item, item)) { ok = true; drag.to = { insert: on.item.uid }; }
    else if (d.type === 'ammo' && ['weapon','magazine'].includes(od.type)) { ok = !seatedShut(host.ctx(), on.item); if (ok) drag.to = { load: on.item.uid }; }
    else if (stackable(item, on.item) && on.item.n < d.stack) {
      ok = true;
      drag.to = { c: g.dataset.c, x: cx, y: cy, r };
    }
    else if (pourable(on.item, item) && !topped(on.item)) { ok = true; drag.to = { c: g.dataset.c, x: cx, y: cy, r }; }
    if (ok) { mark(g, on.x, on.y, ...sizeOf(on.item, on.r), true); return; }
  }
  ok = canPlace(grid, item, x, y, r, item.uid) && allowedIn(g.dataset.c, item, holderOf(host.ctx(), g.dataset.c)) && !nests(item, g.dataset.c, { x, y });
  if (x > -w && y > -hh && x < grid.w && y < grid.h) mark(g, x, y, w, hh, ok);
  if (ok) drag.to = { c: g.dataset.c, x, y, r };
}
function mark(g, x, y, w, hh, ok) { g.append(h(`div.mark${ok ? '' : '.no'}`, { style: `left:${x * CELL}px;top:${y * CELL}px;width:${w * CELL}px;height:${hh * CELL}px` })); }

function cancelDrag() {
  if (!drag) return;
  drag.ghost?.remove(); drag.src.classList.remove('lifted'); clearMark(); drag = null; host?.holding?.(null);
}
window.addEventListener('pointercancel', e => { if (drag?.pointer === e.pointerId) cancelDrag(); });
window.addEventListener('blur', cancelDrag);
window.addEventListener('pointerup', e => {
  if (!drag || drag.pointer !== e.pointerId) return;
  const d = drag; drag = null;
  d.ghost?.remove(); d.src.classList.remove('lifted'); clearMark(); host?.holding?.(null);
  if (!d.live || (d.touch && !d.moved)) {
    if (d.touch && host) {
      const at = locate(host.ctx(), d.item.uid);
      if (at?.root === 'loot' && !d.live) { host.quick(d.item.uid); }
      else if (at) openMenu(e, d.item, true);
    }
    return;
  }
  const to = d.to;
  if (!to) { redraw?.(); return; }
  if ((to.load || to.insert) && locate(host.ctx(), d.item.uid)?.root === 'loot') { host.quick(d.item.uid); return; }
  if (to.insert) host.service('insert', { uid: to.insert, part: d.item.uid });
  else if (to.load) host.load(to.load, d.item.id);
  else if (to.heal) host.use?.(d.item.uid, to.heal);
  else if (to.sell) host.sell?.(d.item.uid, to.sell);
  else if (to.ground) host.drop(d.item.uid);
  else host.move(d.item.uid, to, d.half && d.item.n > 1 ? Math.floor(d.item.n / 2) : undefined);
  redraw?.();
});

// ---------------------------------------------------------------------------
// The right-click menu and the tooltip
// ---------------------------------------------------------------------------

let menu = null, menuFor = null;
export function closeMenu() { clearFits();menu?.remove(); menu = menuFor = null; }
window.addEventListener('keydown', (e) => { if (menu && e.code === 'Escape') { e.stopImmediatePropagation(); e.preventDefault(); closeMenu(); } }, true);
window.addEventListener('pointerdown', (e) => { if (menu && !menu.contains(e.target)) closeMenu(); }, true);

/** `finger`: the tap that opens this is followed by a click in the same place, which may be on a row by then. That one does not count. */
function openMenu(e, item, finger = false) {
  closeMenu(); hideTip();
  if (!host) return;
  ui('click');
  showCompatibility(item);
  menuFor = { uid: item.uid, x: e.clientX, y: e.clientY, said: null };
  menu = h('div.menu'); const since = performance.now(); let same = finger;
  menu.addEventListener('pointerdown', () => { same = false; }, true);
  menu.addEventListener('click', (q) => { if (same && performance.now() - since < 800) { q.stopImmediatePropagation(); q.preventDefault(); } }, true);
  refreshMenu();
}

function balances(wallet) {
  const result = new Map();
  if (wallet.cash) result.set('cash',wallet.cash);
  for (const {item} of wallet.funds || []) result.set(item.id,(result.get(item.id)||0)+item.n);
  return result;
}

/** Another of the same medicine that this one could go into: with the same raid stamp if there is one, so that nothing loses it for nothing. */
function partner(ctx, item) {
  return [...everyItem({ inv: ctx.inv, stash: ctx.stash })].filter((o) => pourable(o, item) && !topped(o)).map((o) => locate(ctx, o.uid)).filter((q) => q?.entry)
    .sort((a, b) => (!!b.item.fir === !!item.fir) - (!!a.item.fir === !!item.fir) || b.item.left - a.item.left)[0];
}

/** Rounds that would go into this, by kind. Only the kind that is in it already, if any is. */
function roundsFor(ctx, item) {
  const d = itemDef(item.id), spec = weapon(d.gunId || item.id);
  if (d.magId && !item.magazine || seatedShut(ctx, item) || item.mag >= capacityOf(item)) return [];
  return [...new Set([...everyItem({ inv: ctx.inv, stash: ctx.stash })].map((i) => i.id))].filter((id) => itemDef(id).type === 'ammo' && ammo(id).calibre === spec.calibre);
}

/**
 * The menu stays until you have finished with it, so the same thing can be done twice, and says what is true now. A row is
 * [what it says, what it does, true if that opens something else]: only those close it. It also goes when its item does.
 */
export function refreshMenu() {
  refreshPack();
  if (!menu) return;
  const at = host && locate(host.ctx(), menuFor.uid), item = at?.item;
  if (!item) { closeMenu(); return; }
  const rows = host.menu(item, at) || [];
  // The last few touched: with ten open the list would be nothing else.
  const near=lids.map(({uid})=>locate(host.ctx(),uid)?.item).filter(holder=>holder && host.move && fitsOpenPack(host.ctx(),at,holder)).slice(-3);
  for(const holder of near){
    rows.unshift(['Put in '+itemDef(holder.id).name,()=>host.move(item.uid,{c:'pack:'+holder.uid}),true]);
  }
  if (opens(item, at)) rows.unshift([`Open${item.pack?.items.length ? ` (${item.pack.items.length})` : ''}`, () => openPack(item.uid), true]);
  if (sortable(item, at)) rows.splice(1, 0, ['Sort what is in it', () => host.sortPack(item.uid)]);
  // Two half used ones make a full one. The other is whichever is nearest to full.
  const mate = at?.entry && host.move && partner(host.ctx(), item);
  if (mate) rows.push([`Combine with the other (${Math.ceil(mate.item.left)} left)`, () => host.move(item.uid, { c: mate.c, x: mate.entry.x, y: mate.entry.y })]);
  if (item.n > 1 && at?.grid) rows.push(['Split in half', () => host.move(item.uid, { c: at.c }, Math.floor(item.n / 2))]);
  if (item.mods && at) for (const m of Object.values(item.mods)) if (m) rows.push([`Take off ${itemDef(m.id).name}`, () => host.move(m.uid, { c: at.root === 'loot' ? 'loot' : at.root === 'stash' ? 'stash' : 'pockets' })]);
  if (at && item.id === 'wallet') {
    for (const [id,n] of balances(item)) rows.unshift(['Take out '+n+' '+itemDef(id).name,()=>host.move(item.uid,{c:'out',id})]);
  } else if (at && host.move && accepts({id:'wallet'},item)) {
    const wallet = [...everyItem(host.ctx())].find(w=>w.id==='wallet' && roomIn(w,item)>0 && locate(host.ctx(),w.uid).root !== 'loot');
    if (wallet) rows.unshift(['Put in wallet',()=>host.move(item.uid,{c:'in',uid:wallet.uid})]);
  }
  if (at) for (const k of item.keys || []) rows.push([`Take off ${itemDef(k.id).name}${k.left!=null?' · '+k.left+' uses':''}`, () => host.move(k.uid, { c: at.c })]);
  if (touchLayout && at?.entry && itemDef(item.id).w !== itemDef(item.id).h) {
    const {x, y, r} = at.entry;
    rows.unshift(['Rotate', () => host.move(item.uid, { c: at.c, x, y, r: r ? 0 : 1 })]);
  }
  const type = itemDef(item.id).type;
  if(at?.entry && host.move && type==='backpack' && host.ctx().inv){
    const inv=host.ctx().inv, worn=inv.equip.backpack;
    const equip=leaveContents=>host.move(item.uid,{c:'equip',slot:'backpack',leaveContents});
    if(worn && inv.bag?.items.length && at.c!=='bag')
      rows.unshift(['Swap · Leave contents in old pack',()=>equip(true)]);
    rows.unshift([worn?'Swap · Transfer contents':'Equip backpack',()=>equip(false),true]);
  }
  if(at && host.move && isWear(itemDef(item.id)) && at.c!=='equip'){
    const slot=itemDef(item.id).slot;
    rows.unshift(['Equip · '+SLOT_NAME[slot],()=>host.move(item.uid,{c:'equip',slot}),true]);
  }
  if (at && host.move && itemDef(item.id).sidearm && at.slot !== 'sidearm') {
    const old=host.ctx().inv?.equip.sidearm;
    rows.unshift([old ? 'Replace sidearm' : 'Equip as sidearm',
      () => host.move(item.uid,{c:'equip',slot:'sidearm'}),true]);
  }
  if (at && at.root !== 'loot' && host.service && ['weapon','magazine'].includes(type)) {
    rows.unshift([type === 'weapon' ? 'Gunsmith' : 'Manage magazine', () => openBench(host, item.uid), true]);
    const put = (id, one) => () => { menuFor.loading = true; menuFor.unloading = false; return host.service('load', { uid: item.uid, ammo: id, one }); }, going = host.packing?.() === item.uid;
    let load = going ? [[host.unloading?.() ? 'Stop unloading' : 'Stop loading', () => host.stop()], ['Load one', null]] : roundsFor(host.ctx(), item).flatMap((id) => [[`Fill with ${itemDef(id).name}`, put(id)], [`Load one ${itemDef(id).name}`, put(id, true)]]);
    // Once you have started, these keep their places, so that a second click never lands on something else that has moved up.
    if (going) menuFor.loading = true; else if (!load.length && menuFor.loading) load = [[item.mag >= capacityOf(item) ? 'Full' : 'No more rounds', null], ['Load one', null]];
    // Keep Load one and Stop in place while counts change. A second click must
    // never undo the round just loaded or start filling a just-emptied magazine.
    if (!going && (item.mag > 0 || menuFor.unloading)) {
      const unload = item.mag > 0 ? ['Unload ammo', () => {
        menuFor.unloading = true;
        return host.service('unload', { uid: item.uid });
      }] : ['Empty', null];
      if (menuFor.loading && !menuFor.unloading) load.push(unload);
      else load.unshift(unload);
    }
    if (!going && type === 'weapon' && seatedShut(host.ctx(), item)) load.unshift(['Take magazine out', () => host.service('eject', { uid: item.uid })]);
    rows.unshift(...load);
  }
  if (!rows.length && !touchLayout) { closeMenu(); return; }
  // A finger cannot hover, so what a mouse is told by the tooltip is said here.
  const count = ['weapon', 'magazine'].includes(type) && item.magazine !== null && h('b', {}, ` ${item.mag || 0}/${capacityOf(item)}`);
  let head = touchLayout || item.dogtag ? h('div.about', {}, describe(item), host.price && h('div.price', {}, host.price(item))) : h('div.head', {}, itemDef(item.id).name, count);
  // In landscape the full weapon description can push all actions below the fold.
  if(type==='med'&&!touchLayout)head.append(treatmentBadges(itemDef(item.id)));
  if (touchLayout && at?.root === 'loot' && innerHeight < 500 && type!=='med') {
    head = h('details', { open: !!menu.firstChild?.open, ontoggle: () => {
      if (menu && head === menu.firstChild) positionMenu();
    } }, h('summary.head', {}, itemDef(item.id).name, count), head);
  }
  // What a row does is looked up when it is pressed, and the buttons are only made again when they say something else:
  // while rounds go in this happens ten times a second, and a press on a button that has been replaced does nothing.
  const said = rows.map((r) => r[0] + !r[1]).join('\n'); menuFor.rows = rows;
  if (said === menuFor.said) { menu.firstChild.replaceWith(head); return; }
  menuFor.said = said;
  menu.replaceChildren(head, ...rows.map(([t, f], i) => h('button', { disabled: !f, onclick: async () => {
    const [, f, away] = menuFor.rows[i];
    if (away) { closeMenu(); f(); } else { await f(); refreshMenu(); }
  } }, t)));
  if (touchLayout) menu.append(h('button', { onclick: closeMenu }, 'Close'));
  document.body.append(menu);
  positionMenu();
}
function positionMenu() {
  const b = menu.getBoundingClientRect();
  // It moves only as far as it must to fit, and then stays there.
  menuFor.y = Math.max(8, Math.min(menuFor.y, innerHeight - b.height - 8));
  menu.style.left = `${Math.max(8, Math.min(menuFor.x, innerWidth - b.width - 8))}px`; menu.style.top = `${menuFor.y}px`;
}

const tileItems=new WeakMap(), lit=new Set();
function clearFits(){
  for(const el of lit)el.classList.remove('compatible-item');
  lit.clear();
}

export function pairFits(a,b){
  const da=itemDef(a.id),db=itemDef(b.id);
  if(da.type==='weapon')return matchesGun(a,b);
  if(db.type==='weapon')return matchesGun(b,a);
  if(da.type==='magazine'&&db.type==='ammo')return matchesGun({id:da.gunId},b);
  if(db.type==='magazine'&&da.type==='ammo')return matchesGun({id:db.gunId},a);
  return false;
}

function showCompatibility(item){
  clearFits();
  const equip=host?.ctx?.()?.inv?.equip;
  if(!equip)return;
  for(const el of document.querySelectorAll('.item,.slot[data-slot]')){
    const it=tileItems.get(el),slot=el.dataset.slot;
    if(it?it!==item&&pairFits(item,it):slot&&!el.dataset.from&&equip[slot]!==item&&fitsSlot(slot,item)&&compatibleWear(equip,slot,item)){
      el.classList.add('compatible-item');lit.add(el);
    }
  }
}

function mouseWays(el,item){
  if(touchLayout||!el.oncontextmenu||!host?.quick||!el._inventoryUid)return null;
  const at=locate(host.ctx(),item.uid);
  if(!at)return null;
  const into=openFor(item.uid);
  const action=into?'Put in '+itemDef(into.id).name:at.root==='loot'?'Take':
    (typeof host.across==='function'?host.across():host.across)||(host.ctx().stash?(at.root==='stash'?'Move to kit':'Move to stash'):'Move across');
  return h('div.tip-ways.mouse-ways',{},'Right-click · Actions',h('span',{},'Shift-click · '+action),
    item.n>1&&h('span',{},'Ctrl-drag · Split'),itemDef(item.id).w!==itemDef(item.id).h&&h('span',{},'Drag + R · Rotate'));
}
let tip = null;
export function hideTip() { clearFits();tip?.remove(); tip = null; }
/** What the buttons of a controller do with it, at the foot of its card. */
function padWays(el) {
  if (!capFor('press') || !el.oncontextmenu) return null;
  const into = openFor(el._inventoryUid), loot = locate(host?.ctx() || {}, el._inventoryUid)?.root === 'loot', across = into ? 'Put in '+itemDef(into.id).name : !loot && host?.quick && (typeof host.across === 'function' ? host.across() : host.across || 'Move across');
  return h('div.tip-ways', {}, ...(loot ? [['press', 'Take'], ['turn', 'Actions'], into && ['quick', across]] : [['press', 'Actions'], across && ['quick', across]]).filter(Boolean).map(([job, does]) => h('span', {}, capFor(job), does)));
}
export function showTip(item, el, label) {
  hideTip();
  const d=itemDef(item.id);
  tip = h('div.tip', {style:'--grade:'+RARITY_COLOUR[d.rarity]},h('div.tip-image',{},h('img',{src:icon(d.id,item),alt:''})),describe(item), (label || host?.price) && h('div.price', {}, label || host.price(item)), padWays(el)||mouseWays(el,item));
  showCompatibility(item);
  document.body.append(tip);
  if(tip.offsetHeight>innerHeight-14)tip.classList.add('dense-tip');
  const a = el.getBoundingClientRect(), b = tip.getBoundingClientRect();
  // With a controller the thing beside it is where you go next, so the card stands beside the whole box, not beside the thing.
  const g = document.documentElement.classList.contains('padded') && el.closest?.('.finds .grid,.packwin'), c = g ? g.getBoundingClientRect() : a;
  const right = c.right + 10, left = c.left - b.width - 10;
  tip.style.left = `${right + b.width <= innerWidth ? right : left >= 6 ? left : Math.max(6, a.right + 10 + b.width > innerWidth ? a.left - b.width - 10 : a.right + 10)}px`;
  tip.style.top = `${Math.max(6, Math.min(a.top, innerHeight - b.height - 8))}px`;
}

const bar = (label, f, text) => h('div.stat', {}, h('span', {}, label), h('i', {}, h('u', { style: `width:${Math.round(Math.max(0.02, Math.min(1, f)) * 100)}%` })), h('em', {}, text));

/** Cut into the stock, one for each and every fifth across the rest, as far as there is wood for it. The ones for a boss come first, in brass. */
function notches({ kills, bosses }) {
  const n = Math.min(kills, 40), lines = []; let seed = 7; const off = () => ((seed = seed * 73 % 101) / 101 - 0.5) * 1.6;
  for (let i = 0; i < n; i++) { const g = Math.floor(i / 5) * 27, k = i % 5, tone = i < bosses ? '#ffce85' : 'currentColor', at = 3 + g + k * 4.6;
    lines.push(k < 4 ? `<path stroke="${tone}" d="M${(at + off()).toFixed(1)} 2L${(at + off()).toFixed(1)} 15"/>` : `<path stroke="${tone}" d="M${g} ${(12 + off()).toFixed(1)}L${g + 20} ${(4 + off()).toFixed(1)}"/>`); }
  const el = h('i.notches', { 'aria-hidden': 'true' }); el.innerHTML = `<svg viewBox="-2 0 ${Math.ceil(n / 5) * 27} 17" height="17" fill="none" stroke-width="1.7" stroke-linecap="round">${lines.join('')}</svg>`; return el;
}
/** What you need to know to decide whether to carry it. */
export function describe(item) {
  const d = itemDef(item.id), out = [h('div.t', { style: `color:${RARITY_COLOUR[d.rarity]}` }, d.name), h('div.sub', {}, `${RARITY[d.rarity]} · ${sizeOf(item).join('×')} · ${weightOf(item).toFixed(2)} kg · worth ${mk(valueOf(item))}`)];
  const ctx=host?.ctx?.(),comparisons=compare(ctx?.inv,item);
  if(ctx?.inv){
    let owned=0;
    for(const it of everyItem({inv:ctx.inv,stash:ctx.stash}))if(item.id===it.id)owned+=it.n||1;
    out.push(h('div.loot-yield',{},h('b',{},comparisons.shift().replace(' · base value','')),
      h('span',{},(ctx.stash?'Kit + stash':'Carrying')+' × '+owned.toLocaleString('en-US'))));
  }
  const sound=headsetLines(item.id);
  if(sound.length)out.push(h('div.gs-deltas',{},sound.map(([t,good])=>h(good?'span.gain':'span.cost',{},t))));
  const armor=ARMOUR_ITEMS[item.id];
  if(armor || d.type==='backpack'){
    const penalty=Number(((armor || d).bulk*100).toFixed(1));
    const wear=Math.round(((armor?.repairWear ?? 1)-1)*100);
    out.push(h('div.sub',{},[d.family,armor && d.grid && d.grid.join('×')+' pockets',
      penalty?'−'+penalty+'% speed':'No speed penalty',
      exertion(d.id) && '+'+Math.round(100*exertion(d.id))+'% sprint drain',
      wear && (wear>0?'+':'')+wear+'% repair wear',
      armor?.repairCost && 'Repair ×'+armor.repairCost,
      armor?.hearing && '−'+Math.round(100*armor.hearing)+'% hearing'].filter(Boolean).join(' · ')));
  }
  if (['mod','ammo','magazine'].includes(d.type) && host?.ctx) {
    const equip=host.ctx().inv?.equip;
    const guns=WEAPON_SLOTS.map(k=>equip?.[k]).filter(g=>g && matchesGun(g,item));
    if (equip)out.push(h('div.kit-fit'+(guns.length?'.yes':''),{},guns.length?'Fits · '+guns.map(g=>itemDef(g.id).name).join(', '):'No matching weapon equipped'));
    if (d.type==='mod'){
      const delta=partChanges(modEffects(null,itemDef),modEffects({mods:{[d.slot]:item}},itemDef));
      out.push(h('div.sub',{},d.slot.toUpperCase(),delta.length?' · From bare weapon':''));
      if(delta.length)out.push(h('div.gs-deltas',{},delta.map(c=>h(c.better?'span.gain':'span.cost',{},c.label+' '+c.value))));
    }
  }
  for(const line of comparisons)out.push(h('div.sub',{},line));
  for(const line of host?.extras?.(item)||[])out.push(h('div.dispatch-request',{},line));
  if(host?.locked?.(item))out.push(h('div.dispatch-request',{},'Locked · protected at home'));
  if (host?.insured?.(item)) out.push(h('div.sub', {}, insuranceMark(), 'Insured until lost · Marchetti'));
  if(item.dogtag) {
    const t=item.dogtag;
    const row=(label,value)=>h('div',{},h('small',{},label),h('span',{},value));
    out.push(h('section.id-plate',{},h('strong',{},t.name),
      h('b',{},(item.id==='l-scav-tags'?'Weasel':t.hawk?'Hawk':'Viper')+' · '+rankOf(t.level)+' · Level '+t.level),
      row('Killed by',t.killer || 'Unattributed'),
      row('Cause',[t.cause,t.part && partName(t.part)].filter(Boolean).join(' · ')),
      hasItem(t.weapon) && row('Weapon',itemDef(t.weapon).name),
      row('Sector',[mapDef(t.map)?.name,t.metres && t.metres+' m'].filter(Boolean).join(' · '))));
  }
  for (const w of host?.wanted?.(item) || []) out.push(h(`div.wants.${w.kind}`, {}, marks([w]), h('span', {}, needText(w))));
  if (d.type === 'weapon') {
    const w = playerWeapon(item.id), fx = modEffects(item, itemDef);
    const fitted=Object.values(item.mods || {}).filter(Boolean);
    out.push(h('div.gun-class', {}, className(item.id)));
    const story = storyOf(item); if (story) out.push(h('div.gun-story', {}, story.kills > 0 && notches(story), h('small', {}, inWords(item).join(' · '))));
    if(fitted.length) out.push(h('div.kit-fit.yes',{},fitted.map(m=>itemDef(m.id).name).join(' · ')));
    if (item.layers) out.push(h('div.sub', {}, 'Fires first · '+feedText(item)));
    out.push(h('div.sub', {}, `${d.sidearm ? 'Sidearm · ' : ''}${w.calibre} · ${w.modes.map((m) => (m === 'auto' ? 'automatic' : m === 'burst' ? `${w.burst}-round burst` : 'single')).join(' / ')} · ${item.magazine === null ? 'No magazine' : item.mag ? itemDef(item.ammoId).name : 'Empty'}`), w.hush && h('div.sub', {}, 'Built-in silencer'),
      bar('Accuracy', 1 - w.spread * fx.spread * fx.ads / 0.075, `${(w.spread * fx.spread * fx.ads * 57.3).toFixed(1)}°`), bar('Fire rate', w.rpm / 900, `${w.rpm} rpm`),
      bar('Recoil', w.recoilPerShot * fx.recoil / 0.09, w.recoilPerShot * fx.recoil < 0.018 ? 'low' : w.recoilPerShot * fx.recoil < 0.032 ? 'medium' : 'high'), bar('Handling', w.ergonomics, ''),
      bar('Condition', item.durability / 100, `${Math.round(item.durability)}/${Math.round(item.maxDurability)}`));
  } else if (d.type === 'magazine') {
    out.push(h('div.sub', {}, (item.mag || 0) + '/' + d.capacity + ' · ' + (item.layers ? 'First · '+feedText(item) : item.mag ? itemDef(item.ammoId).name : 'Empty')));
  } else if (d.type === 'ammo') {
    const a = ammo(item.id);
    out.push(bar('Accuracy',a.accuracy/165,a.accuracy),bar('Velocity',a.velocity/1000,a.velocity+' m/s'),
      bar('Damage',a.damage/118,a.damage),bar('Penetration',a.pen/62,a.pen),
      bar('Jam chance',a.jam/.005,(a.jam*100).toFixed(2)+'%'),
      h('div.sub',{},'100 is standard accuracy. Worn guns can jam more often.'),
      ['12g','20g'].includes(a.calibre) && h('div.sub',{},a.single?'Single slug':'Damage per pellet'));
  }
  else if (armor && !armor.class) out.push(h('div.sub',{},'Unarmored · Storage only'));
  else if (armor) { const a = armor; out.push(bar('Class', a.class / 6, a.class), bar('Condition', item.durability / a.maxDurability, `${Math.round(item.durability)}/${Math.round(item.maxDurability)}`), h('div.sub', {}, `Covers ${a.covers.map((c) => partName(c).toLowerCase()).join(', ')}`));
    if(a.slot==='helmet' && a.face)out.push(h('div.sub',{},({open:'Face and jaw exposed',visor:'Face shield · Jaw exposed',mask:'Full face and jaw protection'})[a.face]));
  }
  else if (d.points) {
    const left=item.left??d.uses;
    out.push(bar(d.points,left/d.uses,left+'/'+d.uses));
  }
  else if (d.type === 'wallet') {
    out.push(h('div.sub', {}, walletUnits(item)+' / '+d.room+' units'));
    for (const [id,n] of balances(item)) out.push(h('div.sub', {}, itemDef(id).name+' × '+n));
  }
  else if (d.type === 'keyring') out.push(h('div.sub', {}, item.keys?.length ? item.keys.map((k) => itemDef(k.id).name).join(', ') : `No keys on it. Room for ${d.room}`));
  else if (d.grid) out.push(h('div.sub', {}, `Holds ${d.grid[0]} x ${d.grid[1]}${item.pack?.items.length ? ` · ${item.pack.items.length} things in it, ${item.pack.items.reduce((n, e) => n + weightOf(e.item), 0).toFixed(1)} kg` : ''}`));
  else if (d.type === 'med') out.push(treatmentBadges(d),h('div.sub', {}, `${d.level ? `Level ${d.level} · ` : ''}${d.time} s${d.pool ? ` · up to ${d.each} HP per use · ${Math.ceil(item.left ?? d.pool)}/${d.pool} left` : d.uses > 1 ? ` · ${item.left ?? d.uses} uses left` : ''}`));
  if(d.battery)out.push(h('div.sub',{},'Battery '+(d.battery-(item.drained||0))+' of '+d.battery+' s'));
  if(d.type==='key'&&d.uses)out.push(h('div.sub',{},item.left+' / '+d.uses+' uses'));
  if (d.eat) {
    const e = d.eat, by = (n) => `${n > 0 ? '+' : '−'}${Math.abs(n)}`;
    out.push(h('div.sub', {}, [e.food && `Food ${by(e.food)}`, e.water && `Water ${by(e.water)}`, e.calm && (e.calm > 0 ? 'Steadies your hands' : 'Sets your heart going'), `${d.time} s`, d.uses > 1 && `${item.left ?? d.uses} of ${d.uses} left`].filter(Boolean).join(' · ')));
  }
  if (d.type==='med') out.push(h('p',{},treatmentNote(d)));
  else if (!item.dogtag && (d.desc || weaponDesc(item.id))) out.push(h('p', {}, d.desc || weaponDesc(item.id)));
  if (item.intel) out.push(writing(item, !!host?.packing));
  if (item.fir) out.push(h('div.sub.good', {}, '✓ Raid find'));
  return out;
}
const weaponDesc = (id) => itemDef(id).type === 'weapon' && weapon(id).desc;
