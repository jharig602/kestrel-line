import { hardwareKg } from '../../shared/sim/weapon.js';
import { ACTION } from '../../shared/tuning.js';
import { feedText } from '../../shared/items/feed.js';
import { h } from './dom.js';
import { icon } from './icons.js';
import { modelKey, previewGun } from './armory.js';
import { itemDef, fitsMag, capacityOf, fitsPart, itemsWhere } from '../../shared/items/registry.js';
import { classes, classOf } from '../../shared/data/training.js';
import { AMMO, ammoStats } from '../../shared/items/ammo.js';
import { weapon, modEffects } from '../../shared/items/weapons.js';
import { everyItem, locate } from '../../shared/items/inventory.js';

let active = null;
export function closeBench() { active?.root.remove(); active = null; }
export function refreshBench() { active?.draw(); }

const labels = { rig: 'Armor', pockets: 'Pockets', bag: 'Bag', secure: 'Secure', stash: 'Stash', equip: 'Equipped' };
const picture = id => h('img', { src: icon(id), alt: '' });
const button = (text, onclick, disabled = false) => h('button', { onclick, disabled }, text);
const name = item => itemDef(item.id).name;
const line = (item, title, sub, ...actions) => h('div.gs-row', {}, picture(item.id),
  h('div.gs-desc', {}, h('b', {}, title), h('small', {}, sub), AMMO[item.id] && h('small.gs-ballistics',{},ammoStats(AMMO[item.id]))), actions);

// Keep only ids while the authoritative inventory can be replaced underneath us.
export function openBench(host, uid) {
  closeBench();
  let tab = 'Ammo', waiting = false, message = '', parent = null;
  let confirmSlot = -1, shown, model, live = null;
  const root = h('div.gs-wrap', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Gunsmith',
    onclick: e => { if (e.target === root) closeBench(); } });
  const card = h('div.gs-card');
  root.append(card); document.body.append(root);
  function select(id, page) { uid = id; tab = page; message = ''; draw(); }
  async function act(op, args = {}) {
    if (waiting || !active || active.root !== root) return;
    waiting = true;
    const r = await host.service(op, { uid, ...args });
    waiting = false;
    if (active?.root !== root) return;
    message = r.err || ({ buy:'Added to stash', saveBuild:'Build saved', applyBuild:'Build applied' }[op] || '');
    if (!r.err && op === 'insert') { uid = args.uid || uid; parent = null; }
    draw();
  }
  function draw() {
    const { inv, stash } = host.ctx(), ctx = { inv, stash }, at = locate(ctx, uid);
    if (!at) { closeBench(); return; }
    const item = at.item, d = itemDef(item.id), gun = d.type === 'weapon';
    const spec = weapon(d.gunId || item.id), capacity = capacityOf(item), full = item.mag >= capacity;
    const seated = !d.magId || item.magazine, busy = host.packing?.() === uid;
    const unloading = busy && host.unloading?.();
    // Rounds are moving: change the numbers and leave the buttons where they are, or a click on Stop finds nothing under it.
    if (busy && live?.uid === uid && live.tab === tab && live.unloading === unloading) {
      if (live.order) live.order.textContent = item.mag ? 'Fires first · '+feedText(item) : 'Empty';
      live.next.textContent = item.mag ? itemDef(item.ammoId).name : 'Empty';
      live.count.textContent = item.mag; [...live.meter.children].forEach((c, i) => c.classList.toggle('filled', i < item.mag));
      for (const [id, el] of live.piles) el.textContent = [...everyItem(ctx)].reduce((n, i) => n + (i.id === id ? i.n : 0), 0) + ' loose';
      return;
    }
    live = null;
    const owned = [...everyItem(ctx)], location = i => labels[locate(ctx, i.uid)?.root];
    const heading = h('div.gs-top', {}, parent && button('‹ Back', () => {
      const back = parent; parent = null; select(back, 'Mags');
    }), h('div', {}, h('small', {}, gun ? 'Gunsmith' : 'Magazine', '  /  ', location(item), ' · ', classes[classOf(spec.id)]),
      h('strong', {}, name(item))), button('Close', closeBench));
    const tabs = ['Ammo', ...(d.magId ? ['Mags'] : []), ...(gun ? ['Parts'] : []), ...(gun && stash ? ['Builds'] : [])];
    const nav = h('div.gs-tabs', {}, tabs.map(t => h('button', { 'aria-pressed': String(t === tab),
      onclick: () => select(uid, t) }, t)));
    const list = h('div.gs-list');
    if (gun && shown!==modelKey(item)) {
      shown=modelKey(item);
      model=previewGun(item);
    }
    const summary = h('div.gs-summary', {}, gun ? h('div.turntable',{},model,h('small',{},'Drag to rotate')) : picture(item.id),
      h('div.gs-count', {}, h('b', {}, !seated ? 'No mag' : item.mag), seated && ' / ' + capacity,
        h('small', {}, item.mag ? itemDef(item.ammoId).name : spec.calibre + ' · Empty')),
      h('div.gs-meter', {}, Array.from({ length: capacity }, (_, i) => h(i < item.mag ? 'i.filled' : 'i'))));
    if (gun && stash) summary.append(button('Test at range', () => {
      closeBench(); host.range(item);
    }));
    // A temporary fitting is local to this drawing of the bench. No inventory
    // objects change, and a fresh inventory or tab always restores the real gun.
    let comparing = null;
    function partRow(part, title, description, action) {
      const def = itemDef(part.id), row = line(part, title, description, action);
      const photo = row.firstChild;
      const inspect = h('button.gs-inspect', {title: 'Preview ' + def.name, 'aria-label': 'Preview ' + def.name,
        'aria-pressed': 'false', onclick: () => {
          const table = summary.querySelector('.turntable');
          const status = card.querySelector('.gs-status');
          if (comparing) comparing.setAttribute('aria-pressed', 'false');
          if (comparing === inspect) {
            comparing = null;
            table.replaceChildren(model, h('small', {}, 'Drag to rotate'));
            status.textContent = 'Equipped build';
            return;
          }
          comparing = inspect;
          inspect.setAttribute('aria-pressed', 'true');
          const trial = { ...item, mods: { ...item.mods, [def.slot]: { id: def.id } } };
          let closeup = false;
          const toggle = h('button.gs-toggle', {onclick: () => {
            closeup = !closeup; display();
          }});
          function display() {
            toggle.textContent = closeup ? 'See on gun' : 'Inspect part';
            table.replaceChildren(previewGun(closeup ? part : trial), toggle);
          }
          display();
          status.textContent = 'Preview · ' + def.name + ' · Tap its icon again to reset';
        }});
      photo.replaceWith(inspect); inspect.append(photo);
      return row;
    }
    const hint = text => h('p', {}, text);
    if (tab === 'Ammo') {
      if (seated) list.append(h('p.gs-order',{}, item.mag ? 'Fires first · '+feedText(item) : 'Last round loaded fires first.'));
      const piles = new Map();
      for (const i of owned) if (AMMO[i.id]?.calibre === spec.calibre)
        piles.set(i.id, (piles.get(i.id) || 0) + i.n);
      if (!seated) list.append(button('Choose a magazine', () => select(uid, 'Mags')));
      else if (unloading) {
        const loose = owned.reduce((sum,i) => sum + (i.id === item.ammoId ? i.n : 0), 0);
        const row = line({ id: item.ammoId }, itemDef(item.ammoId).name, loose + ' loose',
          button('Stop', () => { host.stop(); draw(); }));
        row.querySelector('small').dataset.ammo = item.ammoId;
        list.append(row);
      } else {
        if (item.mag && !busy) list.append(line({ id: item.ammoId }, itemDef(item.ammoId).name,
          item.mag + (item.layers ? ' mixed' : ' loaded'), button('Unload', () => act('unload'))));
        for (const [ammo, n] of piles) {
          const row = line({ id: ammo }, itemDef(ammo).name, n + ' loose',
            button('+1', () => act('load', { ammo, one: true }), full),
            busy ? button('Stop', () => { host.stop(); draw(); }) : button('Fill', () => act('load', { ammo }), full));
          row.querySelector('small').dataset.ammo = ammo;
          list.append(row);
        }
        if (!piles.size) list.append(hint(stash ? 'No loose rounds. Check Vessel’s stock.' : 'No matching loose rounds in your gear.'));
      }
      if (gun && d.magId && seated && !busy) list.append(button('Eject magazine', () => act('eject')));
      if (!gun) for (const g of owned.filter(i => i.id === d.gunId))
        list.append(line(g, name(g), location(g) + ' · ' + g.mag + ' loaded',
          button(g.magazine ? 'Swap' : 'Insert', () => act('insert', { uid: g.uid, part: uid }))));
    } else if (tab === 'Mags') {
      if (seated) list.append(line(item.magazine, 'Fitted · ' + item.mag + '/' + capacity,
        item.layers ? feedText(item) : item.mag ? itemDef(item.ammoId).name : 'Empty', button('Eject', () => act('eject'))));
      const mags = owned.filter(i => fitsMag(item, i));
      for (const m of mags) list.append(line(m, location(m) + ' · ' + m.mag + '/' + capacityOf(m),
        m.layers ? feedText(m) : m.mag ? itemDef(m.ammoId).name : 'Empty',
        stash && locate(ctx, m.uid).root === 'stash' && button('Take', () => act('quick', { uid: m.uid })),
        button('Pack', () => { parent = uid; select(m.uid, 'Ammo'); }),
        button(seated ? 'Swap' : 'Insert', () => act('insert', { part: m.uid }))));
      if (stash) for (const id of [d.magId, d.extendedId, d.reserveId]) list.append(button(
        (id === d.reserveId ? (itemDef(id).drum ? 'Buy drum · ' : 'Buy reserve · ') : id === d.extendedId ? 'Buy XL · ' : 'Buy empty mag · ') + itemDef(id).capacity + ' rd · ' + host.magPrice(id),
        () => act('buy', { id, from: 'vessel', n: 1 })));
      else if (!mags.length) list.append(hint('No matching spares in your gear.'));
    } else if (tab === 'Builds') {
      for (let n=0; n<3; n++) {
        const saved = host.builds()[item.id + '/' + n];
        const description = saved && [...saved.parts.map(id => itemDef(id).name),
          ...(saved.mag ? [itemDef(saved.mag).capacity + ' rd'] : [])].join(' · ');
        list.append(line(item, 'Build ' + (n+1), saved ? description || 'Bare' : 'Empty',
          button(confirmSlot === n ? 'Replace?' : 'Save', () => {
            if (saved && confirmSlot !== n) { confirmSlot = n; draw(); return; }
            confirmSlot = -1; act('saveBuild', { slot:n });
          }), button('Apply', () => act('applyBuild', { slot:n }), !saved)));
      }
      list.append(hint('Uses your loose parts and magazines. Ammo stays in each magazine.'));
    } else {
      const fx = modEffects(item, itemDef);
      list.append(hint('Fitted parts and magazine · '+hardwareKg(item).toFixed(2)+' kg. Heavier gear on either gun slows the swap.'));
      for (const slot of ['optic','muzzle','laser','light','grip','stock']) {
        if (spec.sidearm && ['grip','stock'].includes(slot)) continue;
        const fitted = item.mods[slot];
        list.append(h('small', {}, slot));
        if (fitted) list.append(partRow(fitted, name(fitted), 'Fitted · '+Math.round(itemDef(fitted.id).kg*1000)+' g', button('Remove', () => act('strip', { part: fitted.uid }))));
        const options = owned.filter(i => itemDef(i.id).slot === slot && fitsPart(item,i));
        for (const m of options) {
          const after = modEffects({ mods: { ...item.mods, [slot]: m } }, itemDef);
          const diff = [['recoil','Kick'],['loud','Noise'],['zoom','Zoom'],['ads','Aim spread'],['spread','Spread'],['moving','Move spread'],['hip','Hip spread']]
            .filter(([k]) => fx[k] !== after[k]).map(([k,label]) => label + ' ' + Math.round(fx[k]*100) + '→' + Math.round(after[k]*100) + '%');
          list.append(partRow(m, name(m), ['Swap weight '+Math.round(itemDef(m.id).kg*1000)+' g',...diff].join(' · '), button(fitted ? 'Replace' : 'Fit', () => act('fit', { part: m.uid }))));
        }
        if (stash) for (const option of itemsWhere(d => d.type === 'mod' && d.slot === slot && fitsPart(item,d))) {
          if (!option.atVessel || fitted?.id === option.id || options.some(i=>i.id === option.id)) continue;
          list.append(partRow(option, option.name, option.desc, button('Buy ' + host.magPrice(option.id),
            () => act('buy', { id:option.id, from:'vessel', n:1 }))));
        }
        if (!stash && !options.length && !fitted) list.append(hint('No compatible parts in ' + (stash ? 'your gear or stash.' : 'your gear.')));
      }
      summary.append(h('small', {}, 'Zoom ' + fx.zoom.toFixed(2) + '× · Recoil ' + Math.round(fx.recoil * 100) + '%'));
    }
    const scroll = card.querySelector('.gs-list')?.scrollTop || 0;
    card.replaceChildren(heading, summary, h('div.gs-work', {}, nav, list),
      h('div.gs-status', { role: 'status' }, busy && h('i.feed-round'+(unloading?'.reverse':''), {
        style:`--round:${host.roundTime?.() || ACTION.ROUND}s`}), host.swapping?.() || (busy && (unloading ? 'Unloading rounds' : 'Loading rounds')) || message || (tab === 'Parts' ? 'Tap a part icon to preview it on your gun' : stash ? 'Gear and stash' : 'Carried gear only · Raid still running')));
    if (card.dataset.tab === tab) list.scrollTop = scroll;
    card.dataset.tab = tab;
    if (busy) live = { uid, tab, unloading, next:card.querySelector('.gs-count small'), order:card.querySelector('.gs-order'), count: card.querySelector('.gs-count b'), meter: card.querySelector('.gs-meter'), piles: tab !== 'Ammo' ? [] : [...card.querySelectorAll('[data-ammo]')].map((e) => [e.dataset.ammo, e]) };
  }
  active = { root, draw };
  draw();
}

window.addEventListener('keydown', e => {
  if (!active) return;
  if (e.code === 'Escape' || e.code === 'Tab') { e.preventDefault(); closeBench(); }
  if (e.target.tagName !== 'CANVAS' || !e.key.startsWith('Arrow')) e.stopImmediatePropagation();
}, true);
