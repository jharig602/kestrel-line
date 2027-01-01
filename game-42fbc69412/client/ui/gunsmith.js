import { seatedShut } from '../../shared/items/magazines.js';
import { handling, ui } from '../audio.js';
import { insuranceMark } from './insurance.js';
import { hardwareKg } from '../../shared/sim/weapon.js';
import { ACTION } from '../../shared/tuning.js';
import { feedText } from '../../shared/items/feed.js';
import { readings as loadoutReadings } from './tradeValues.js';
import { glyph, partChanges } from './kitGuide.js';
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
const picture = (id,item) => h('img', { src: icon(id,item), alt: '' });
const button = (text, onclick, disabled = false) => h('button', { onclick, disabled }, text);
const name = item => itemDef(item.id).name;
const line = (item, title, sub, ...actions) => h('div.gs-row', {}, picture(item.id,item),
  h('div.gs-desc', {}, h('b', {}, title), h('small', {}, sub), AMMO[item.id] && h('small.gs-ballistics',{},ammoStats(AMMO[item.id]))), actions);

const sockets=['optic','muzzle','laser','light','grip','stock'];
// Show the same multipliers used by the simulation. Every comparison is
// against the equipped gun, even after trying several parts in a row.
function compareReadings(base,trial=base) {
  return loadoutReadings(base,trial).map(({label,key,changed,better,from,to,before,after})=>{
    const limit=key==='kg'?9:key==='zoom'?3:1.6;
    const gauge=n=>Math.min(100,100*n/limit).toFixed(2)+'%';
    return h('div'+(changed?(better?'.gs-better':'.gs-worse'):''),
      {style:'--level:'+gauge(to)+';--base:'+gauge(from),title:label+' · '+before+(changed?' → '+after:'')},
      h('small',{},label),changed&&h('span.gs-before',{},before+' → '),h('b',{},after));
  });
}

// Keep only ids while the authoritative inventory can be replaced underneath us.
export function openBench(host, uid) {
  closeBench();
  ui('drawer');
  let tab = 'Ammo', waiting = false, message = '', parent = null;
  let partQuery='',slotFilter='',expanded=false,ownedOnly=false;
  let confirmSlot = -1, shown, model, live = null;
  const root = h('div.gs-wrap', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Gunsmith',
    onclick: e => { if (e.target === root) closeBench(); } });
  const card = h('div.gs-card');
  if(host.preparing)root.classList.add('prep-bench');
  root.append(card); document.body.append(root);
  function select(id, page, slot='') { partQuery=''; slotFilter=slot; expanded=false; uid = id; tab = page; message = ''; draw(); }
  async function act(op, args = {}) {
    if (waiting || !active || active.root !== root) return;
    waiting = true;
    const part = (op==='fit'||op==='strip') && locate(host.ctx(),args.part)?.item;
    const r = await host.service(op, { uid, ...args });
    if(!r.err && part) handling(op,itemDef(part.id));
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
    const studio=!!(gun && stash);
    card.classList.toggle('gs-studio',studio);
    card.classList.toggle('gs-expanded',studio&&expanded);
    const rack=studio && ['primary','secondary','sidearm'].map(k=>inv.equip[k]).filter(Boolean);
    const switcher=studio && rack.some(i=>i.uid!==uid) && h('select.gs-switch',{
      'aria-label':'Switch equipped weapon',onchange:e=>{parent=null;confirmSlot=-1;select(e.target.value,'Ammo');}},
      [item,...rack.filter(i=>i.uid!==uid)].map(i=>h('option',{value:i.uid},name(i))));
    const heading = h('div.gs-top', {}, parent && button('‹ Back', () => {
      const back = parent; parent = null; select(back, 'Mags');
    }), h('div', {}, h('small', {}, host.insured?.(item) && insuranceMark(), gun ? 'Gunsmith' : 'Magazine', '  /  ', location(item), ' · ', classes[classOf(spec.id)]),
      switcher || h('strong', {}, name(item))),
      studio&&h('div.gs-spec',{},h('b',{},spec.calibre),h('span',{},spec.rpm+' RPM'),h('span.gs-condition',{title:'Condition · current / maximum'},'Condition '+Math.round(item.durability)+' / '+Math.round(item.maxDurability))),
      studio&&host.range&&h('button.gs-range',{onclick:()=>{closeBench();host.range(item);}},'Test at range'),
      button('Close', closeBench));
    const tabs = ['Ammo', ...(d.magId ? ['Mags'] : []), ...(gun ? ['Parts'] : []), ...(gun && stash ? ['Builds'] : [])];
    const nav = h('div.gs-tabs', {}, tabs.map(t => h('button', { 'aria-pressed': String(t === tab),
      style:glyph(t.toLowerCase()), onclick: () => select(uid, t) }, t)));
    const list = h('div.gs-list');
    if (gun && shown!==modelKey(item)) {
      shown=modelKey(item);
      model=previewGun(item,studio);
    }
    const summary = h('div.gs-summary', {}, gun ? h('div.turntable',{},model,h('small',{},'Drag to rotate')) : picture(item.id),
      h('div.gs-count', {}, h('b', {}, !seated ? 'No mag' : item.mag), seated && ' / ' + capacity,
        h('small', {}, item.mag ? itemDef(item.ammoId).name : spec.calibre + ' · Empty')),
      h('div.gs-meter', {}, Array.from({ length: capacity }, (_, i) => h(i < item.mag ? 'i.filled' : 'i'))));
    const readings=h('div.gs-readings');
    const table=summary.querySelector('.turntable');
    const slots=spec.sidearm?sockets.slice(0,4):sockets;
    const view=(canvas,extra=null)=>{
      const size=button(expanded?'Restore':'Enlarge',()=>{
        expanded=!expanded;
        card.classList.toggle('gs-expanded',expanded);
        size.textContent=expanded?'Restore':'Enlarge';
      });
      table.replaceChildren(canvas,h('div.gs-tools',{},
        h('small',{},'Drag to rotate'),button('Side',()=>canvas.setView('side')),
        button('Flip',()=>canvas.setView('flip')),button('Reset',()=>canvas.setView('reset')),size,extra));
    };
    if(studio){
      view(model);
      const compatible=new Set(owned.filter(i=>itemDef(i.id).type==='mod'&&fitsPart(item,i)).map(i=>i.id));
      if(host.magPrice)for(const d of itemsWhere(d=>d.type==='mod'&&d.atVessel&&fitsPart(item,d)))compatible.add(d.id);
      const bar=h('div.gs-sockets',{},slots.map(slot=>{
        const part=item.mods[slot],selected=slotFilter===slot;
        const count=[...compatible].filter(id=>id!==part?.id&&itemDef(id).slot===slot).length;
        return h('button'+(part?'.mounted':''),{'aria-pressed':String(selected),
          'data-socket':slot,style:glyph(slot),'aria-label':slot,title:slot+' · '+(part?name(part):'Empty')+' · '+count+' alternatives',onclick:()=>select(uid,'Parts',selected?'':slot)},
          part?picture(part.id):h('i.symbol',{'aria-hidden':'true'}),h('span',{},slot,count>0&&h('b.gs-options',{},String(count))));
      }));
      readings.replaceChildren(...compareReadings(item));
      summary.append(bar,readings);
    }
    // A temporary fitting is local to this drawing of the bench. No inventory
    // objects change, and a fresh inventory or tab always restores the real gun.
    let comparing = null;
    function partRow(part, title, description, action) {
      const def = itemDef(part.id), row = line(part, title, description, action);
      const photo = row.firstChild;
      const fitted=item.mods[def.slot]?.uid===part.uid && !!part.uid;
      if(studio){
        row.dataset.search=[def.name,def.slot,def.desc].join(' ').toLowerCase();
        const origin=fitted?'Mounted':part.uid?location(part):'Vessel';
        row.dataset.origin=fitted?'mounted':part.uid?'owned':'shop';
        const change=partChanges(modEffects(item,itemDef),modEffects({id:item.id,mods:{...item.mods,[def.slot]:part}},itemDef));
        const desc=row.querySelector('.gs-desc');
        desc.title=def.desc;
        desc.querySelector('small').textContent=origin+' · '+Math.round(def.kg*1000)+' g';
        if(!fitted && change.length) desc.append(h('div.gs-deltas',{},change.map(c=>
          h(c.better?'span.gain':'span.cost',{},c.label+' '+c.value))));
        else desc.append(h('div.gs-note',{},def.desc));
      }
      const inspect = h('button.gs-inspect', {title: 'Preview ' + def.name, 'aria-label': 'Preview ' + def.name,
        'aria-pressed': 'false', onclick: () => {

          const status = card.querySelector('.gs-status');
          if (comparing) comparing.setAttribute('aria-pressed', 'false');
          function restoreSocket(){
            const last=summary.querySelector('.gs-preview');
            if(last){last.querySelector('.ghost-fit').remove();last.classList.remove('gs-preview');}
          }
          if(studio)restoreSocket();
          if (comparing === inspect) {
            comparing = null;
            if(studio){
              view(model);
              readings.replaceChildren(...compareReadings(item));
              card.classList.remove('gs-trial');
              if(host.range)heading.querySelector('.gs-range').disabled=false;
            }else table.replaceChildren(model, h('small', {}, 'Drag to rotate'));
            status.textContent = 'Equipped build';
            return;
          }
          comparing = inspect;
          inspect.setAttribute('aria-pressed', 'true');
          const trial = { ...item, mods: { ...item.mods, [def.slot]: { id: def.id } } };
          let closeup = false, original=false, assembled=null, isolated=null;
          const compare=h('button.gs-compare',{onclick:()=>{original=!original;closeup=false;display();}});
          const socket=studio && summary.querySelector('[data-socket="'+def.slot+'"]');
          const toggle = h('button.gs-toggle', {onclick: () => {
            closeup = !closeup; original=false; display();
          }});
          function display() {
            toggle.textContent = closeup ? 'See on gun' : 'Inspect part';
            const canvas=closeup ? (isolated ||= previewGun(part,studio)) : original ? model : (assembled ||= previewGun(trial,studio));
            if(studio){
              const old=table.querySelector('canvas');
              if(!closeup && old && old!==isolated && old!==canvas) canvas.matchView(old);
              restoreSocket();
              if(!original && socket){
                socket.classList.add('gs-preview');
                socket.append(h('img.ghost-fit',{src:icon(def.id),alt:''}));
              }
              compare.textContent=original?'Show trial':'Original';
              view(canvas,[!fitted && compare,toggle,button('Cancel',()=>inspect.click())]);
              table.append(h('div.gs-caption',{},h('b',{},original?'Original':closeup?'Part detail':fitted?'Fitted':'Trial'),original?name(item):def.name));
              card.classList.add('gs-trial');
              if(host.range)heading.querySelector('.gs-range').disabled=true;
              readings.replaceChildren(...compareReadings(item,original?item:trial));
              status.textContent=original||fitted?'Equipped build':
                'Preview only · '+def.name+' · '+(item.mods[def.slot]?'Replaces '+name(item.mods[def.slot]):'Empty '+def.slot+' slot')+' · Current → trial';
            }else table.replaceChildren(canvas,toggle);
          }
          display();
          if(!studio)status.textContent = 'Preview · ' + def.name + ' · Tap its icon again to reset';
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
      else if (seatedShut(ctx, item) && !busy) {
        if (item.mag) list.append(line({ id: item.ammoId }, itemDef(item.ammoId).name,
          item.mag + (item.layers ? ' mixed' : ' loaded'), button('Unload', () => act('unload'))));
        list.append(hint('Take the magazine out to load it, or load a spare.'));
      }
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
      if (stash && host.magPrice) for (const id of [d.magId, d.extendedId, d.reserveId]) list.append(button(
        (id === d.reserveId ? (itemDef(id).drum ? 'Buy drum · ' : 'Buy reserve · ') : id === d.extendedId ? 'Buy XL · ' : 'Buy empty mag · ') + itemDef(id).capacity + ' rd · ' + host.magPrice(id),
        () => act('buy', { id, from: 'vessel', n: 1 })));
      else if (!mags.length) list.append(hint('No matching spares in your gear.'));
    } else if (tab === 'Builds') {
      for (let n=0; n<3; n++) {
        const saved = host.builds()[item.id + '/' + n];
        const description = saved && [...saved.parts.map(id => itemDef(id).name),
          ...(saved.mag ? [itemDef(saved.mag).capacity + ' rd'] : [])].join(' · ');
        const snapshot=saved && {...item,mods:Object.fromEntries(saved.parts.map(id=>[itemDef(id).slot,{id}])),magazine:saved.mag?{id:saved.mag}:null};
        list.append(line(snapshot || {id:item.id}, 'Build ' + (n+1), saved ? description || 'Bare' : 'Empty',
          button(confirmSlot === n ? 'Replace?' : 'Save', () => {
            if (saved && confirmSlot !== n) { confirmSlot = n; draw(); return; }
            confirmSlot = -1; act('saveBuild', { slot:n });
          }), button('Apply', () => act('applyBuild', { slot:n }), !saved)));
      }
      list.append(hint('Uses your loose parts and magazines. Ammo stays in each magazine.'));
    } else {
      const fx = modEffects(item, itemDef);
      list.append(hint(studio?'Hardware · '+hardwareKg(item).toFixed(2)+' kg · Extra weight slows swaps.':
        'Fitted parts and magazine · '+hardwareKg(item).toFixed(2)+' kg. Heavier gear on either gun slows the swap.'));
      if(studio&&host.magPrice){
        const all=button(slotFilter?'All slots':'All parts',()=>{ownedOnly=false;select(uid,'Parts');});
        all.setAttribute('aria-pressed',String(!slotFilter&&!ownedOnly));
        list.prepend(h('div.gs-filters',{},all,h('button',{'aria-pressed':String(ownedOnly),onclick:()=>{
          ownedOnly=!ownedOnly;draw();card.querySelector('.gs-list').scrollTop=0;
        }},'Owned only'), h('span',{},slotFilter || 'All slots')));
      }
      for (const slot of slots) {
        if(studio && slotFilter && slot!==slotFilter)continue;
        const fitted = item.mods[slot];
        const marker=h('small', {}, slot);list.append(marker);
        if (fitted) list.append(partRow(fitted, name(fitted), 'Fitted · '+Math.round(itemDef(fitted.id).kg*1000)+' g', button('Remove', () => act('strip', { part: fitted.uid }))));
        const options = owned.filter(i => itemDef(i.id).slot === slot && fitsPart(item,i));
        for (const m of options) {
          const after = modEffects({ id: item.id, mods: { ...item.mods, [slot]: m } }, itemDef);
          const diff = [['recoil','Kick'],['loud','Noise'],['zoom','Zoom'],['ads','Aim spread'],['spread','Spread'],['moving','Move spread'],['hip','Hip spread']]
            .filter(([k]) => fx[k] !== after[k]).map(([k,label]) => label + ' ' + Math.round(fx[k]*100) + '→' + Math.round(after[k]*100) + '%');
          list.append(partRow(m, name(m), ['Swap weight '+Math.round(itemDef(m.id).kg*1000)+' g',...diff].join(' · '), button(fitted ? 'Replace' : 'Fit', () => act('fit', { part: m.uid }))));
        }
        if (stash && host.magPrice && !ownedOnly) for (const option of itemsWhere(d => d.type === 'mod' && d.slot === slot && fitsPart(item,d))) {
          if (!option.atVessel || fitted?.id === option.id || options.some(i=>i.id === option.id)) continue;
          list.append(partRow(option, option.name, option.desc, button('Buy ' + host.magPrice(option.id),
            () => act('buy', { id:option.id, from:'vessel', n:1 }))));
        }
        if(studio && !marker.nextElementSibling){
          if(slotFilter) list.append(hint(ownedOnly?'No owned parts in this slot. Turn off Owned only to see offers.':'No compatible parts in stock.'));
          else marker.remove();
        }
        if ((!stash || !host.magPrice) && !options.length && !fitted) list.append(hint('No compatible parts in ' + (stash ? 'your gear or stash.' : 'your gear.')));
      }
      if(studio && !slotFilter && !list.querySelector('.gs-row')) list.append(hint(ownedOnly?'No matching parts in your kit or stash.':'No compatible parts available.'));
      if(!studio)summary.append(h('small', {}, 'Zoom ' + fx.zoom.toFixed(2) + '× · Recoil ' + Math.round(fx.recoil * 100) + '%'));
    }
    if(studio&&tab==='Parts'&&host.magPrice){
      const controls=list.querySelector('.gs-filters');
      const rows=[...list.querySelectorAll('.gs-row')];
      const sections=[...list.querySelectorAll('small')].filter(e=>e.parentNode===list);
      const text=h('input.gs-search',{type:'search',placeholder:'Search compatible parts','aria-label':'Search compatible parts',
        value:partQuery,oninput:e=>{partQuery=e.target.value;apply();list.scrollTop=0;}});
      const count=h('span',{'aria-live':'polite'});
      function apply(){
        const words=partQuery.toLowerCase().trim().split(/\s+/);
        let found=0;
        for(const row of rows){
          row.hidden=!words.every(w=>row.dataset.search.includes(w));
          if(!row.hidden)found++;
        }
        for(const marker of sections){
          let visible=false;
          for(let row=marker.nextElementSibling;row?.classList.contains('gs-row');row=row.nextElementSibling){
            if(!row.hidden){visible=true;break;}
          }
          marker.hidden=!visible;
        }
        count.textContent=found+' / '+rows.length;
      }
      controls.append(h('div.gs-search-line',{},text,count));
      apply();
    }
    card.classList.remove('gs-trial');
    const scroll = card.querySelector('.gs-list')?.scrollTop || 0;
    card.replaceChildren(heading, summary, h('div.gs-work', {}, nav, list),
      h('div.gs-status', { role: 'status' }, busy && h('i.feed-round'+(unloading?'.reverse':''), {
        style:`--round:${host.roundTime?.() || ACTION.ROUND}s`}), host.swapping?.() || (busy && (unloading ? 'Unloading rounds' : 'Loading rounds')) || message || (tab === 'Parts' ? 'Tap a part icon to preview it on your gun' : stash ? 'Gear and stash' : 'Carried gear only · Raid still running')));
    if (card.dataset.tab === tab && card.dataset.slot===slotFilter) list.scrollTop = scroll;
    card.dataset.slot=slotFilter;
    card.dataset.tab = tab;
    if (busy) live = { uid, tab, unloading, next:card.querySelector('.gs-count small'), order:card.querySelector('.gs-order'), count: card.querySelector('.gs-count b'), meter: card.querySelector('.gs-meter'), piles: tab !== 'Ammo' ? [] : [...card.querySelectorAll('[data-ammo]')].map((e) => [e.dataset.ammo, e]) };
  }
  active = { root, draw };
  draw();
  return ()=>{if(active?.root===root)closeBench();};
}

window.addEventListener('keydown', e => {
  if (!active) return;
  if(e.target?.classList?.contains('gs-search')&&e.code!=='Tab'){
    e.stopImmediatePropagation();
    if(e.code==='Escape'){
      e.preventDefault();
      if(e.target.value){e.target.value='';e.target.oninput(e);}
      else e.target.blur();
    }
    return;
  }
  if (e.code === 'Tab' && active.root.querySelector('.gs-studio')) {
    const focusable=[...active.root.querySelectorAll('button:enabled,select,input,canvas')].filter(el=>el.getClientRects().length);
    const i=focusable.indexOf(document.activeElement);
    if(i<0 || (e.shiftKey?i===0:i===focusable.length-1)){
      e.preventDefault(); focusable[e.shiftKey?focusable.length-1:0]?.focus();
    }
    e.stopImmediatePropagation();return;
  }
  if (e.code === 'Escape' || e.code === 'Tab') { e.preventDefault(); closeBench(); }
  if (e.target.tagName !== 'CANVAS' || !e.key.startsWith('Arrow')) e.stopImmediatePropagation();
}, true);
