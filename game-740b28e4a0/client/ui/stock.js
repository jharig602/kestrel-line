import { tradeRow, choice, sortOptions } from './tradeDesk.js';
import { orderRows } from './tradeValues.js';
import { treatmentBadges, treatmentText } from './treatment.js';
import { rotation, askPrice } from '../../shared/data/rotation.js';
import { matchesGun, findText } from './kitGuide.js';
import { ARMOUR_ITEMS } from '../../shared/items/armour.js';
import { itemDef } from '../../shared/items/registry.js';
import { className } from '../../shared/data/training.js';
import { WEAPONS } from '../../shared/items/weapons.js';
import { AMMO, ammoStats } from '../../shared/items/ammo.js';
import { h, mk } from './dom.js';
import { icon, RARITY_COLOUR } from './icons.js';
import { marks, showTip, hideTip } from './inv.js';
import { touchLayout } from '../touch.js';

const sections = {wearable:'Wearables',utility:'Field tools',weapon:'Guns',magazine:'Magazines',ammo:'Ammo',mod:'Attachments',body:'Armor',helmet:'Helmets',
  backpack:'Bags',case:'Cases',grenade:'Grenades',med:'Medicine',food:'Food & drink',drone:'Drones',key:'Keys',money:'Currency'};
function entry(item,cost,lock,sale) {
  const d=itemDef(item.id), gun=WEAPONS[d.gunId || d.id], type=d.tag==='food'?'food':d.type;
  const group=d.sidearm ? 'Sidearms' : sections[type] || 'Other';
  const text=[findText(item),d.name, group, gun ? className(gun.id) : '', gun?.family, gun?.id.split('-')[0], d.family, gun?.family==='LMG'?'light machine gun':'', gun?.family==='SMG'?'submachine gun':'', d.sidearm ? 'guns '+d.id.split('-')[0]+' '+(d.desc || '') : '', d.slot, d.tag, d.type, gun?.calibre, AMMO[item.id]?.calibre,item.dogtag?.name].join(' ').toLowerCase();
  return {item,d,cost,lock,sale,group,text};
}

export function catalogue(tier,stock,sales,cycle=rotation()) {
  if(sales) return sales.map(s=>entry(s.item,s.price,0,s.id));
  return stock.flatMap(([need,...ids])=>ids.map(id=>{
    const d=itemDef(id), n=Math.min(30,d.stack || 1);
    const cost=askPrice(tier,id,n,cycle);
    const item={id,n,fir:false};
    if(d.type==='weapon') Object.assign(item,{mag:0,durability:100,maxDurability:100,mods:{},...(d.magId?{magazine:{id:d.magId}}:{})});
    if(d.uses||d.pool)item.left=d.uses||d.pool;
    const life=ARMOUR_ITEMS[id]?.maxDurability;
    if(life) Object.assign(item,{durability:life,maxDurability:life});
    return entry(item,cost,need>tier?need:0);
  }));
}

/** Handlers, buybacks and the exchange share one view preference per device. */
const VIEW='kestrel.shelf';
let view=null;
export function shelfView() {
  if(!view) { try { view=globalThis.localStorage?.getItem(VIEW); } catch { /* this visit only */ } if(view!=='list') view='grid'; }
  return view;
}
export function setShelfView(v) { view=v; try { localStorage.setItem(VIEW,v); } catch { /* this visit only */ } }

export function stockPanel({cycle=rotation(),left=3,equip={},state,t,tier,money,total,wants,flip,order,trade,offers,refresh}) {
  const board=!!offers, history=state.history;
  const rows=board ? offers.map(offer=>({...entry(offer.item,offer.price,0),offer})) : catalogue(tier,t.stock,history ? state.sales || [] : null,cycle);
  const groups=[...new Set(rows.map(row=>row.group))].sort();
  if(!groups.includes(state.group)&&!(history&&!state.sales))state.group='';
  const ctx={...trade,state,wants,order,offers};
  const wished=id=>!!trade.profile.logistics?.wishes?.[id];
  const shelf=h('div.quote-list'), count=h('span.supply-count'), action=h('div.supply-action');
  const search=h('input.supply-query',{type:'search',value:state.query,placeholder:board?'Find listing':'Search all stock', 'aria-label':board?'Search the exchange':'Search stock or sales',
    oninput:e=>{state.query=e.target.value;filter();},
    onkeydown:e=>{
      if(e.key==='Escape'&&state.query&&!e.isComposing){
        e.preventDefault();e.stopPropagation();state.query=search.value='';filter();
      }
    }});
  const select=h('select',{'aria-label':'Category',onchange:e=>{state.group=e.target.value;filter();}},
    ['',...groups].map(name=>h('option',{value:name,selected:state.group===name},name||'All types')));
  const ready=h('button.small.ready-filter',{'aria-pressed':String(!!state.ready),title:'Unlocked items you can afford',
    onclick:()=>{state.ready=!state.ready;ready.setAttribute('aria-pressed',String(state.ready));filter();}},'Can buy');
  const guns=['primary','secondary','sidearm'].map(k=>equip[k]).filter(Boolean);
  const match=guns.length>0 && h('button.small.supply-fit',{title:'Ammo, magazines and parts for '+guns.map(g=>itemDef(g.id).name).join(', '),
    'aria-pressed':String(!!state.fit),onclick:()=>{state.fit=!state.fit;match.setAttribute('aria-pressed',String(state.fit));filter();}},'Fits kit');
  function tile(row) {
    const {item,d,cost,lock,sale}=row, soldOut=!sale&&item.id===cycle.short&&!left, blocked=soldOut||lock||cost>money;
    const units=item.n>1?' ×'+item.n:'';
    const name=(item.dogtag?.name || d.name)+units;
    const hint=soldOut?'Sold out until midnight UTC':lock?'Loyalty '+lock+' required':cost>money?'Short '+mk(cost-money):sale?'Buy back':'Buy';
    const armor=ARMOUR_ITEMS[d.id];
    const gear=armor || d.type==='backpack' ? [
      armor && (armor.class?'Class '+armor.class:'Unarmored'), d.family, d.grid && d.grid.join('×')+(armor?' pockets':' storage'),
      d.kg+' kg', '−'+Number(((armor || d).bulk*100).toFixed(1))+'% speed'
    ].filter(Boolean).join(' · ') : d.lineSupply ? d.desc : '';
    const label=[name,d.type==='med'&&treatmentText(d),gear,mk(cost),hint].filter(Boolean).join(' · ');
    const buy=()=>{if(!blocked && !state.busy){hideTip();order(row);}};
    const cell=h('button.goods'+(lock?'.locked':blocked?'.short':'')+(d.w===1?'.single':''),{
      style:'grid-column:span '+d.w+';grid-row:span '+d.h+';--rare:'+RARITY_COLOUR[d.rarity],
      'data-item':item.id,'aria-label':label,'aria-disabled':String(!!blocked),
      onclick:()=>{
        if(!touchLayout) return buy();
        action.replaceChildren(h('span',{},name,treatmentBadges(d),gear && d.type!=='med' && h('small',{},gear),AMMO[item.id] && h('small',{},ammoStats(AMMO[item.id]))),h('button.small',{disabled:!!blocked,onclick:buy},hint+(blocked?'':' · '+mk(cost))));
      }},
      h('i.goods-art',{style:'background-image:url('+icon(item.id,item)+')'}),
      treatmentBadges(d,true),
      d.w>1 && h('span.goods-name',{},d.name),
      (lock || units) && h('small',{},lock?'L'+lock:units),
      h('em',{},soldOut?'Sold out':cost.toLocaleString('en-US')),
      h('span.need-marks',{},marks(wants(item))));
    cell.onpointerenter=e=>{if(e.pointerType!=='touch')showTip(item,cell,hint+' · '+mk(cost));};
    cell.onpointerleave=hideTip;
    return cell;
  }
  const sort=choice('Sort by',sortOptions,state.sort,v=>{state.sort=v;filter();});
  const show=choice('Show listings',[['','All listings'],['wish','Wishlist'],['need','Still needed'],
    ...(board?[['player','Players'],['own','My listings']]:[])],state.show,v=>{state.show=v;filter();});
  const layout=h('button.small.trade-view',{onclick:()=>{setShelfView(shelfView()==='grid'?'list':'grid');filter();}});
  const reset=h('button.small',{onclick:()=>{
    state.query=search.value=state.group=select.value=state.sort=sort.value=state.show=show.value='';
    state.fit=state.ready=false;state.selected=null;
    ready.setAttribute('aria-pressed','false');
    if(match)match.setAttribute('aria-pressed','false');
    filter();
  }},'Clear');
  for(const r of rows)r.soldOut=!board&&!r.sale&&r.item.id===cycle.short&&!left;
  // Search the whole catalogue, but build detailed cards only as they approach
  // the viewport. Remember depth across purchases so scroll restoration still works.
  const batch=36;
  let more=null,scrollHost;
  function nearEnd(){
    if(more && more.getBoundingClientRect().top<scrollHost.getBoundingClientRect().bottom+350)more.click();
  }
  if(!board && typeof window!=='undefined')requestAnimationFrame(()=>{
    if(!shelf.isConnected)return;
    scrollHost=shelf.closest('.shop');
    if(scrollHost){scrollHost.addEventListener('scroll',nearEnd,{passive:true});nearEnd();}
  });
  const refine=h('button.small.refine',{'aria-expanded':String(!!state.expanded),onclick:()=>{
    state.expanded=!state.expanded;
    refine.setAttribute('aria-expanded',String(state.expanded));
    extra.hidden=!state.expanded;
  }});
  const extra=h('div.supply-filters.extra-filters',{hidden:!state.expanded},sort,show,match,ready,reset);
  function filter(){
    const n=[state.sort&&state.sort!==sortOptions[0][0],state.show,state.ready,state.fit&&guns.length].filter(Boolean).length;
    refine.textContent='Filters'+(n?' · '+n:'')+(state.expanded?' −':' +');
    hideTip();action.replaceChildren();
    const words=state.query.toLowerCase().trim().split(/\s+/);
    const visible=orderRows(rows.filter(r=>
      (!guns.length || !state.fit || guns.some(g=>matchesGun(g,r.item))) &&
      (!state.group || r.group===state.group) &&
      (!state.ready || (!r.offer?.mine&&!r.lock&&r.cost<=money&&!r.soldOut)) &&
      (state.show!=='wish'||wished(r.item.id)) && (state.show!=='need'||trade.needs.has(r.item.id)) &&
      (state.show!=='own'||r.offer?.mine) && (state.show!=='player'||r.offer?.player) &&
      words.every(w=>r.text.includes(w)||r.offer?.who?.toLowerCase().includes(w))),state.sort);
    count.textContent=visible.length+' / '+rows.length;
    const grid=shelfView()==='grid';
    layout.textContent=grid?'List view':'Grid view';
    // Listings keep the seller, exact offer ID and separate transaction button
    // in either view. Inspecting a card must never buy or withdraw it.
    shelf.className=grid?(board?'quote-list exchange-grid':'supply-grid'):'quote-list';
    ctx.collapse=null;
    const key=JSON.stringify([t?.id,history,grid,state.query,state.ready,state.fit,state.group,state.show,state.sort]);
    if(key!==state.depthKey){state.depthKey=key;state.depth=batch;}
    let shown=0;
    const render=grid&&!board?tile:r=>tradeRow(r,ctx);
    shelf.replaceChildren();
    more=null;
    function reveal(depth){
      const next=visible.slice(shown,depth).map(render);
      shown+=next.length;
      if(more)more.remove();
      more=null;
      shelf.append(...next);
      if(shown<visible.length){
        more=h('button.catalog-more',{onclick:()=>{state.depth=shown+batch;reveal(state.depth);}},
          'Show more  ·  '+shown+' of '+visible.length);
        shelf.append(more);
      }
    }
    reveal(board||typeof window==='undefined'?visible.length:state.depth);
    if(!visible.length)shelf.append(h('p.hint',{},history&&!state.sales?state.error||'Loading sales…':
      !rows.length?(board?'There are no listings right now.':'No recent sales.'):'No matches. Clear the filters to see everything.'));
  }
  filter();
  const tab=(on,fn,name,cls)=>h('button.small.'+cls,{'aria-pressed':String(on),onclick:fn},name);
  return h('div.supply.trade-browser',{},h('div.supply-tools',{},
    h('div.supply-tabs',{},board?[h('strong',{},'Line Exchange'),h('button.small',{onclick:refresh},'Refresh')]:
        [tab(!history,()=>flip(false),'For sale','for-sale'),tab(history,()=>flip(true),'Buy back ('+total+')','buy-history')],
        layout,count),
    h('div.supply-filters.primary-filters',{},search,select,refine),extra,action),
    !board&&!history&&h('details.quote-day',{},h('summary',{},'Daily supply · '+itemDef(cycle.deal).name+' −15%'),'Shortage +18% · '+itemDef(cycle.short).name+' ('+left+'/3 left) · Surplus −15% · '+itemDef(cycle.deal).name+' · Wanted +35% · '+itemDef(cycle.wanted).name+' · 00:00 UTC'),
    history&&h('p.hint',{},'Your sales across all handlers and Mail, at the original price.'),
    shelf);
}
