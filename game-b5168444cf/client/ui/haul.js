import { isInsured, insuranceMark } from './insurance.js';
/** All unclaimed items live in the save. Only selection and scroll position are local. */
import { h, mk, clock } from './dom.js';
import { icon } from './icons.js';
import { itemDef } from '../../shared/items/registry.js';
import { sizeOf, canPlace, EQUIP_SLOTS, fitsSlot, compatibleWear } from '../../shared/items/inventory.js';
import { mailItems, mailQuote } from '../../shared/data/haul.js';
import { trader } from '../../shared/data/traders.js';
import { wanted } from '../../shared/data/wanted.js';

const title = source => source === 'Flea market' ? 'Line Exchange' : trader(source)?.name || source;
const description = it => itemDef(it.id).name + (it.dogtag?' · '+it.dogtag.name+' Lv '+it.dogtag.level:'') + (it.n > 1 ? ' × '+it.n : '');
/** It would go in an empty place on you, and not just into a bag. */
const wearable = (inv,it) => EQUIP_SLOTS.some(s=>!inv.equip[s] && fitsSlot(s,it) && compatibleWear(inv.equip,s,it));
const image = it => h('img',{src:icon(it.id,it),alt:'',draggable:false});

export function mailScreen(p, state, { now, send, close, redraw, history }) {
  const ready = mailItems(p,now), pending = p.returns.filter(r=>r.at>now);
  const needs = wanted(p);
  const sources = [...new Set(ready.map(row=>row.source))];
  if (!sources.includes(state.filter)) state.filter = null;
  const rows = state.sales ? [] : (state.filter ? ready.filter(row=>row.source===state.filter) : ready)
    .map(row=>({...row,offer:mailQuote(p,row.item,row.op==='haul'),need:needs(row.item)[0]}));
  const sellable = rows.filter(row=>row.offer);
  const ids = sellable.map(row=>row.item.uid);
  const quoted = sellable.reduce((sum,row)=>sum+row.offer.price,0);
  const needed = sellable.filter(row=>row.need).length;
  const skipped = rows.length - ids.length;
  // A different tab, delivery or price must never change an already reviewed sale.
  const reviewKey = JSON.stringify([state.filter,ids,quoted,needed,skipped]);
  if (state.review !== reviewKey) state.review = null;
  function review(on) {
    state.review = on ? reviewKey : null;
    state.confirm = state.uid = null;
    redraw();
  }
  const actions = state.sales ? h('div.mail-actions',{},'Last 200 items sold to handlers or from Mail. No timer.') : state.review
    ? h('div.mail-actions.mail-review',{},
        h('div',{'aria-live':'polite'},h('b',{},'Sell ',ids.length,ids.length===1?' item':' items',' · ',mk(quoted),'?'),
          (needed || skipped) ? h('small',{},[
            needed ? needed+' needed for tasks or upgrades' : '',
            skipped ? skipped+' stay in Mail' : ''
          ].filter(Boolean).join(' · ')) : null),
        h('button.confirm-all',{disabled:!!state.sending,onclick:()=>send('sellMail',{action:'sell',ids,quoted},
          'Sold '+ids.length+(ids.length===1?' item':' items')+' for '+mk(quoted))},'Confirm sale'),
        h('button.cancel-all',{onclick:()=>review(false)},'Cancel'))
    : h('div.mail-actions',{},
        h('button.go',{disabled:!rows.length,onclick:()=>send('fitMail',{action:'fit',ids:rows.map(row=>row.item.uid)})},'Stash what fits'),
        h('button.sell-all',{disabled:!ids.length || !!state.sending,onclick:()=>review(true)},'Sell all',ids.length ? ' · '+mk(quoted) : ''));
  const pick = rows.find(row=>row.item.uid===state.uid);
  const existing = p.stash.items.find(e=>e.item.uid===state.uid);
  const current = pick?.item || existing?.item;
  function select(uid, rotation=0) {
    state.uid = state.uid===uid ? null : uid;
    state.r = rotation;
    state.review = null;
    state.confirm = null;
    state.message = '';
    redraw();
  }
  const filter = (source,count) => h('button',{ 'aria-pressed': String(!state.sales && state.filter===source), onclick:()=>{
    state.sales=null; state.filter=source; state.uid=null; state.confirm=null; state.message=''; redraw(true);
  }},source ? title(source) : 'All', h('span',{},count));
  const parcel = ({item,source,op,offer,need}) => {
    const {uid} = item, [w,height] = sizeOf(item), confirming = state.confirm===uid;
    return h('article.enclosure',{'data-selected':String(pick?.item===item)},
      h('button.parcel-pick',{onclick:()=>select(uid),'aria-pressed':String(pick?.item===item)},
        image(item),h('div',{},h('small',{},title(source),'  /  ',w+' × '+height),h('b',{},description(item)),
          need && h('em',{},'Needed for '+need.name),
          item.mag !== undefined && h('span',{},item.mag+' loaded'))),
      h('div.parcel-buttons',{},
        h('div.parcel-keep',{},
          h('button.receive',{onclick:()=>send(op,{uid,action:'fit'},'Stashed '+description(item))},'Stash'),
          itemDef(item.id).type !== 'case' && h('button.carry-off',{title:'Put it on your Viper',onclick:()=>send(op,{uid,action:'carry'},'On your Viper: '+description(item))},wearable(p.inv,item)?'Equip':'Carry')),
        offer && h('button.trade-in',{onclick:()=>{
          if (need && !confirming) {state.review=null; state.confirm=uid; redraw(); return;}
          send(op,{uid,action:'sell',quoted:offer.price},'Sold to '+offer.name+' for '+mk(offer.price));
        }},confirming?'Confirm sale':('Sell · '+mk(offer.price)),h('small',{},offer.name))));
  };
  const receipt = ({id,item,price,handler}) => {
    const details = [
      item.mag !== undefined && item.mag+' loaded',
      item.maxDurability && Math.round(item.durability)+'/'+Math.round(item.maxDurability)+' condition',
      ...Object.values(item.mods || {}).filter(Boolean).map(part=>itemDef(part.id).name)
    ].filter(Boolean);
    return h('article.enclosure.receipt',{},
      h('div.parcel-pick',{},image(item),h('div',{},
        h('small',{},handler ? title(handler) : 'Maren'),h('b',{},description(item)),
        details.length>0 && h('span',{},details.join(' · ')))),
      h('div.parcel-buttons',{},h('button.trade-in',{disabled:!!state.sending || p.money<price,
        onclick:()=>send('buyBack',{id,quoted:price},'Recovered '+description(item))},
        p.money<price?'Need ':'Buy back · ',mk(price))));
  };
  const grid = p.stash, used = grid.items.reduce((sum,e)=>{const [w,height]=sizeOf(e.item,e.r);return sum+w*height;},0);
  const space = grid.w*grid.h-used;
  const position = (x,y,w=1,height=1) => 'grid-column:'+(x+1)+' / span '+w+';grid-row:'+(y+1)+' / span '+height;
  const places = [];
  if (current) {
    for(let y=0;y<grid.h;y++) for(let x=0;x<grid.w;x++) {
      if (!canPlace(grid,current,x,y,state.r,existing?.item.uid)) continue;
      places.push(h('button.mail-space',{style:position(x,y),'aria-label':'Place at column '+(x+1)+', row '+(y+1),onclick:()=>{
        const spot = {x,y,r:state.r};
        if (pick) send(pick.op,{uid:current.uid,action:'place',...spot},'Stashed '+description(current));
        else send('move',{uid:current.uid,to:{c:'stash',...spot}},'Moved '+description(current));
      }}));
    }
  }
  const board = h('div.mail-grid',{style:'--cols:'+grid.w+';--rows:'+grid.h},
    grid.items.map(({item,x,y,r})=>{
      const [w,height]=sizeOf(item,r);
      const covered = isInsured(p,item);
      const label = description(item) + (covered ? ' · Insured' : '');
      return h('button.mail-stored',{title:label,'aria-label':label,'aria-pressed':String(existing?.item===item),
        style:position(x,y,w,height),onclick:()=>select(item.uid,r)},
        h('img',{alt:'',src:icon(item.id,item),draggable:false,style:r?'transform:rotate(90deg);width:'+(100*height/w)+'%;height:'+(100*w/height)+'%':''}),
        covered && insuranceMark(), item.n>1 && h('small',{},item.n));
    }),places);
  const timers = pending.map(r=>{
    const el = h('time');
    el.tick = time=>{el.textContent='Arrives in '+clock(Math.max(0,(r.at-time)/1000));};
    el.tick(now);
    return h('div.mail-pending',{},h('b',{},r.from==='Marchetti'?'Insurance':title(r.from),' · ',r.items.length),el);
  });
  const [w,height] = current ? sizeOf(current,state.r) : [];
  return h('section.mailbox',{role:'dialog','aria-label':'Field mail','aria-modal':'true'},
    h('header',{},h('h2',{},'Field mail'),h('span',{},'No expiry'),h('strong',{},mk(p.money)),
      h('button.later',{onclick:close},'Close')),
    h('div.mail-body',{},
      h('div.mail-inbox',{},
        h('div.mail-tabs',{},filter(null,ready.length),
          h('button.history',{'aria-pressed':String(!!state.sales),onclick:history},'Buy back',h('span',{},p.buybackCount||0)),
          sources.map(s=>filter(s,ready.filter(row=>row.source===s).length))),
        state.sales ? h('div.mail-list.scroll',{},state.sales.map(receipt),
          !state.sales.length && h('p.mail-empty',{},state.message==='Loading sales…'?state.message:'No recent sales.')) :
        h('div.mail-list.scroll',{},rows.map(parcel),!state.filter && timers,
          !state.filter && p.mail.length>0 && h('section.notices',{},h('h3',{},'Messages'),[...p.mail].reverse().map(text=>h('p',{},text))),
          !ready.length && !pending.length && h('p.mail-empty',{},'No items waiting.')),
        actions),
      h('div.mail-stash',{},
        h('div.mail-tools',{},h('b',{},'Stash'),h('span',{},space+' free'),
          current && w!==height && h('button',{onclick:()=>{state.r=state.r?0:1;redraw();}},'Rotate'),
          h('button',{onclick:()=>send('sort',{},'Stash tidied')},'Tidy')),
        h('div.mail-scroll.scroll',{},board),
        h('div.mail-guide',{'aria-live':'polite'},current ? h('button',{onclick:()=>select(current.uid)},
          description(current)+' · '+w+'×'+height+'  /  '+(places.length?'Choose a green square':'No room')+'  ×') :
          state.message || 'Select an item to place or move it.'))));
}
