import { healthBars, foodWater } from './healthBars.js';
/** Raid panels. Only the server-supplied, already searched part of a body is visible. */
import { h, mk } from './dom.js';
import { cap, capFor } from './padGlyph.js';
import {showFinds,findMount,mountLayer} from './findMounts.js';
import {CELL} from './icons.js';
import { kitEl, gridEl, bodyEl } from './inv.js';
import { itemDef } from '../../shared/items/registry.js';
import { everyItem, sizeOf, unpacked } from '../../shared/items/inventory.js';
import { injuryRows, injuryBadge } from './injuryStatus.js';
import { partName } from '../../shared/items/body.js';
import { feltAs } from '../../shared/sim/health.js';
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

const searchAreas={helmet:'Head',guns:'Guns',body:'Gear',pockets:'Pockets',backpack:'Pack'};

function searchSteps(box) {
  // Only server messages advance a step. The fill is cosmetic and never
  // unlocks a grid, even when the search is paused for another action.
  const s=box.search;
  return h('div.search-steps',{'aria-label':'Body search'},RAID.FRISK.map(([area])=>{
    const current=s?.at===area, pending=s?.rest.includes(area);
    const name=searchAreas[area] || area;
    const state=current?'Searching':pending?'Waiting':'Searched';
    return h('span.'+(current?'scanning':pending?'waiting':'done'),{'aria-label':name+' · '+state},
      current && h('i',{'aria-hidden':'true',style:'--left:'+Math.max(0,s.left-(performance.now()-box.at)/1000)+'s;--from:'+Math.max(0,Math.min(1,1-s.left/s.time))}),
      h('b',{},!current&&!pending?'✓ ':'',name));
  }));
}

function source(box, take, touch, toggle, {all,key}={}, display) {
  if (!box) return [ground()];
  const isBody = !!box.grid.parts;
  const it = box.evidence?.items[0]?.item;
  const slot=it && gridEl(box.evidence, 'evidence');
  if(it){
    display.quest=findMount(it.id);
    if(display.quest)showFinds(box.evidence,slot,new Map(),CELL);
  }
  const evidence = it ? h('div.quest-pickup', {}, slot,
    h('div', {}, h('small', {}, box.fixture?'Personal request':'Personal quest item'), h('b', {}, itemDef(it.id).name)),
    h('button.small', { onclick: () => take(it.uid) }, 'Take'))
    : display.quest && h('div.quest-pickup', {},
       h('span',{'aria-hidden':'true',style:'flex:none;width:'+CELL+'px;height:'+CELL+'px;opacity:.72;background:'+mountLayer(display.quest.base)}),
       h('div',{},h('small',{},display.quest.name),h('b',{},'Hand removed')));
  const n = isBody ? null : box.grid.items.length + Number(!!it);
  const status = isBody ? (box.search ? 'Searching · '+searchAreas[box.search.at] : 'Searched') : n ? n+(n===1?' item':' items') : 'Empty';
  const caption = h('div.find-head',{}, h('small',{},isBody?'Body search':box.fixture?'Inspection':'Container'),
    h('b',{},box.name), h('span',{role:'status'},status));
  const items=isBody ? bodyEl(box) : gridEl(box.grid,'loot');
  if(!isBody&&!box.holder)showFinds(box.grid,items,display.seen,CELL);
  const pending=isBody && !!box.search && !items.querySelector('.slots .item,.bags .grid');
  return [caption, isBody && searchSteps(box), evidence,
    all && h('button.take-all',{disabled:!(isBody?[...everyItem({loot:box.grid})].length:n),onclick:all},key&&cap(key('next')),'Take all'),
    key ? h('div.take-note',{},h('span',{},cap(key('press')),' Take'),h('span',{},cap(key('turn')),' Actions'),isBody && toggle)
      : h('div.take-note',{},touch?'Tap to queue':'Shift-click to queue',
        h('span',{},touch?'Hold for actions':'Right-click for actions'),isBody && toggle),
    pending && h('div.search-note',{},'Gear appears as each area is searched.'),
    items];
}

export function makeFieldKit(figure, close, touch) {
  const time = h('time.kit-clock',{title:'Time remaining'});
  const needs=foodWater(true);
  const supplies=h('div.needs.kit-needs',{hidden:true},needs.food,needs.water);
  const injuries = h('div.injuries'), meters=healthBars();
  const med = h('div.medhint',{},h('div.field-label',{},'Condition'),meters.el,h('div.scanner',{},figure.el),
    injuries,h('p.hint',{},'Match the symbols. Drag medicine onto the injury.'));
  const gear = h('div.worn');
  const left = h('div.left', {'aria-label':'Equipment'},gear);
  const storage=h('div.carried',{'aria-label':'Carried items'});
  const right = h('div.finds');
  function showEmpty(on) {
    right.classList.toggle('all-slots',on);
    emptySlots.setAttribute('aria-pressed',String(on));
    emptySlots.textContent=on?'Hide empty':'Show empty';
  }
  const emptySlots=h('button.small.search-empty',{title:'Empty equipment slots on this body',
    onclick:()=>showEmpty(!right.classList.contains('all-slots'))});
  // Scroll within the actual drag surfaces. Never clone, resize or hide a grid.
  function jumpTo(target){
    if(!target)return;
    const pane=target.closest('.bagscreen > div');
    if(!pane)return;
    const a=target.getBoundingClientRect(),b=pane.getBoundingClientRect();
    pane.scrollTop+=a.top-b.top-12;
    pane.scrollLeft=0;
    el.querySelector('.section-focus')?.classList.remove('section-focus');
    target.classList.add('section-focus');
  }
  const shortcut=(label,get)=>h('button.kit-link',{onclick:()=>jumpTo(get())},label);
  const jump=shortcut('Condition',()=>med);
  jump.classList.add('med-jump');
  const pack=shortcut('Pack',()=>storage.querySelector('[data-c="bag"]')?.parentElement);
  const loot=shortcut('Loot',()=>right.querySelector('.their .bags'));
  loot.title='Jump to searched pockets and backpack';
  const prevKey=h('span.kit-pad'),nextKey=h('span.kit-pad'),closeKey=h('kbd',{},'Esc');
  const links=h('nav.kit-links',{'aria-label':'Inventory sections'},
    prevKey,shortcut('Gear',()=>gear),shortcut('Pockets',()=>storage),pack,jump,loot,nextKey);
  // Keep the inventory grids still while the player queues more items.
  const transfer=h('div.kit-transfer');
  const head = h('header.kit-head',{}, h('h1',{},'Inventory'),time,supplies,transfer,links,
    !touch && h('button.kit-close',{onclick:close},'Close',closeKey));
  const el = h('div.bagscreen',{},head,left,storage,right);
  // Small displays keep the loot pane open beside one scrollable loadout.
  // Match the existing redraw on resize and retain a drop target for every item.
  const compact=matchMedia('(max-width:1099px)');
  function arrange(){
    const narrow=compact.matches;
    const dock=narrow?left:el;
    if(storage.parentElement!==dock)dock.insertBefore(storage,narrow?gear:right);
    const clinic=narrow || !right.classList.contains('on-ground') ? left : right;
    if(med.parentElement!==clinic)clinic.insertBefore(med,clinic===left?null:clinic.firstChild);
    el.classList.toggle('narrow-kit',narrow);
  }
  compact.addEventListener('change',arrange);
  let lastBox, lastHealth, display={seen:new Map()};
  return {
    el,
    update(health,treating,clock,late,blood,me) {
      // Eating and drinking can change these while injuries stay identical.
      supplies.hidden=!me;
      if(me)needs.update(me);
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
        const q=health[part], felt=feltAs(part,q);
        const row=h('div.wound-row',{},h('b',{},Math.ceil(q.hp)+'/'+q.max),partName(part),
          h('div.wound-list',{},kinds.map(kind=>injuryBadge(kind))),felt&&h('small.wound-cost',{},felt[0].toUpperCase()+felt.slice(1)));
        row.dataset.wound=kinds[0];
        return row;
      }) : [h('span.stable',{},'No injuries')]));
    },
    render({inv,kg,hand,box,action}, money, cancel, take,calls=[],ways) {
      prevKey.replaceChildren(...[capFor('partPrev')].filter(Boolean)); nextKey.replaceChildren(...[capFor('partNext')].filter(Boolean));
      closeKey.replaceChildren(capFor('back')||'Esc');
      const moving=cancel&&['transfer','backpack'].includes(action?.kind);
      transfer.replaceChildren(...(moving?[cancel]:[]));
      const reset=lastBox!==box?.id;
      if(reset)display={seen:new Map()};
      lastBox=box?.id;
      const y=left.scrollTop, x=left.scrollLeft, top=right.scrollTop, scroll=right.scrollLeft;
      const sy=storage.scrollTop, sx=storage.scrollLeft;
      const kit=kitEl(inv);
      const bags=kit.querySelector('.bags');
      pack.hidden=!inv.bag;
      loot.hidden=!box?.grid.parts;
      if(inv.equip[hand]) kit.querySelector('[data-slot="'+hand+'"]')?.classList.add('in-hand');
      gear.replaceChildren(h('div.gear-head',{},h('div.field-label',{},'Equipment',h('span',{},kg.toFixed(1)+' kg'))),
        ...(calls.length?[h('div.crew-calls',{},calls)]:[]),...(cancel&&!moving?[cancel]:[]),kit,wallet(inv,money));
      storage.replaceChildren(h('div.gear-head',{},h('div.field-label',{},'Storage'),pockets(inv)),
        h('div.kit',{},bags));
      right.classList.toggle('on-ground',!box);
      right.classList.toggle('on-body',!!box?.grid.parts);
      if(reset)showEmpty(true);
      right.replaceChildren(...source(box,take,touch,emptySlots,ways,display).filter(Boolean));
      loot.disabled=!right.querySelector('.their .bags .grid');
      arrange();
      storage.scrollTop=sy; storage.scrollLeft=sx;
      left.scrollTop=y; left.scrollLeft=x;
      right.scrollTop=reset?0:top; right.scrollLeft=reset?0:scroll;
    },
  };
}
