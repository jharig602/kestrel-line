import { healthBars } from './healthBars.js';
/** Raid panels. Only the server-supplied, already searched part of a body is visible. */
import { h, mk } from './dom.js';
import { kitEl, gridEl, bodyEl } from './inv.js';
import { itemDef } from '../../shared/items/registry.js';
import { sizeOf, unpacked } from '../../shared/items/inventory.js';
import { injuryRows, injuryBadge } from './injuryStatus.js';
import { partName } from '../../shared/items/body.js';
import { RAID } from '../../shared/tuning.js';

export function spaceIn(grid) {
  const total = grid.w * grid.h;
  let free = total;
  for (const {item,r} of grid.items) {
    const [w, height] = sizeOf(item,r);
    free -= w * height;
  }
  return { free, total };
}

function pockets(inv) {
  const grid = inv.bag || inv.pockets;
  const { free, total } = spaceIn(grid);
  return h('div.space', {}, h('span',{},inv.bag ? 'Pack' : 'Pockets'),
    h('b',{},free ? free+' / '+total+' free' : 'Full'),
    h('i',{'aria-hidden':'true',style:'--free:'+100*free/total+'%'}));
}

function wallet(inv, money) {
  let found = 0;
  for (const it of unpacked({inv})) {
    const d = itemDef(it.id);
    if (d.type === 'cash' || d.type === 'money') found += it.n * d.price;
  }
  return h('div.purse', {}, h('span',{},'Carried ', h('b',{},mk(found))), h('span',{},'At home ',h('b',{},mk(money))));
}

function ground() {
  return h('div.empty', {'data-ground':'1'},
    h('i.drop-symbol', {'aria-hidden':'true'}),
    h('strong',{},'Drop on ground'),
    h('span',{},'Drag an item here to leave it behind.'));
}

function source(box, take, touch) {
  if (!box) return [ground()];
  const isBody = !!box.grid.parts;
  const it = box.evidence?.items[0]?.item;
  const evidence = it && h('div.quest-pickup', {}, gridEl(box.evidence, 'evidence'),
    h('div', {}, h('small', {}, 'Personal quest item'), h('b', {}, itemDef(it.id).name)),
    h('button.small', { onclick: () => take(it.uid) }, 'Take'));
  const n = isBody ? null : box.grid.items.length + Number(!!it);
  const status = isBody ? (box.search ? 'Searching' : 'Searched') : n ? n+(n===1?' item':' items') : 'Empty';
  const caption = h('div.find-head',{}, h('small',{},isBody?'Field search':'Container'),
    h('b',{},box.name), h('span',{},status));
  // One pip per search area. Do not infer hidden gear from the timer.
  const track = isBody && h('div.search-track',{'aria-hidden':'true'}, RAID.FRISK.map(([area])=>
    h('i.'+(box.search?.at===area ? 'active' : box.search?.rest.includes(area) ? 'waiting' : 'done'))));
  return [caption, track, evidence,
    h('div.take-note',{},touch?'Tap to queue':'Shift-click to queue',h('span',{},touch?'Hold for actions':'Right-click for actions')),
    isBody ? bodyEl(box) : gridEl(box.grid,'loot')];
}

export function makeFieldKit(figure, close, touch) {
  const time = h('time.kit-clock',{title:'Time remaining'});
  const injuries = h('div.injuries'), meters=healthBars();
  const med = h('div.medhint',{},h('div.field-label',{},'Condition'),meters.el,h('div.scanner',{},figure.el),
    injuries,h('p.hint',{},'Match the symbols. Drag medicine onto the injury.'));
  const gear = h('div.worn');
  const left = h('div.left', {},med,gear);
  const right = h('div.finds');
  const jump = h('button.med-jump',{onclick:()=>{
    if (left.scrollTop && left.scrollTop+left.clientHeight>=left.scrollHeight-2) left.scrollTop=0;
    else left.scrollTop=left.scrollHeight;
  }},'Condition');
  // Keep the inventory grids still while the player queues more items.
  const transfer=h('div.kit-transfer');
  const head = h('header.kit-head',{}, h('h1',{},'Inventory'),time,transfer,jump,
    !touch && h('button.kit-close',{onclick:close},'Close',h('kbd',{},'Esc')));
  const el = h('div.bagscreen',{},head,left,right);
  let lastBox, lastHealth;
  return {
    el,
    update(health,treating,clock,late,blood) {
      if (time.textContent!==clock) time.textContent=clock;
      time.classList.toggle('late',late);
      // Blood can recover without any change to the injury list.
      meters.update(health,blood);
      if (!health) return;
      const hurt=injuryRows(health);
      const key=treating+'|'+hurt.map(({part,kinds})=>
        [part,Math.ceil(health[part].hp),health[part].max,...kinds].join('/')).join('|');
      if (lastHealth===key) return;
      lastHealth=key;
      figure.update(health,treating);
      jump.textContent=hurt.length ? 'Injuries · '+hurt.length : 'Condition';
      jump.dataset.wound=hurt[0]?.kinds[0]||'';
      injuries.replaceChildren(...(hurt.length ? hurt.map(({part,kinds})=>{
        const q=health[part];
        const row=h('div.wound-row',{},h('b',{},Math.ceil(q.hp)+'/'+q.max),partName(part),
          h('div.wound-list',{},kinds.map(kind=>injuryBadge(kind))));
        row.dataset.wound=kinds[0];
        return row;
      }) : [h('span.stable',{},'No injuries')]));
    },
    render({inv,kg,hand,box,action}, money, cancel, take,calls=[]) {
      const moving=cancel&&['transfer','backpack'].includes(action?.kind);
      transfer.replaceChildren(...(moving?[cancel]:[]));
      const reset=lastBox!==box?.id;
      lastBox=box?.id;
      const y=left.scrollTop, x=left.scrollLeft, top=right.scrollTop, scroll=right.scrollLeft;
      const kit=kitEl(inv);
      if(inv.equip[hand]) kit.querySelector('[data-slot="'+hand+'"]')?.classList.add('in-hand');
      gear.replaceChildren(h('div.gear-head',{},h('div.field-label',{},'Equipment',h('span',{},kg.toFixed(1)+' kg')),pockets(inv)),
        wallet(inv,money),...(calls.length?[h('div.crew-calls',{},calls)]:[]),...(cancel&&!moving?[cancel]:[]),kit);
      right.classList.toggle('on-ground',!box);
      right.classList.toggle('on-body',!!box?.grid.parts);
      right.replaceChildren(...source(box,take,touch).filter(Boolean));
      left.scrollTop=y; left.scrollLeft=x;
      right.scrollTop=reset?0:top; right.scrollLeft=reset?0:scroll;
    },
  };
}
