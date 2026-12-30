import { isInsured, insuranceMark } from './insurance.js';
/** All unclaimed items live in the save. Only selection and scroll position are local. */
import { h, mk, clock } from './dom.js';
import { icon } from './icons.js';
import { itemDef } from '../../shared/items/registry.js';
import { glyph } from "./kitGuide.js";
import { allowedIn, locate, makeInvGrid, sizeOf, canPlace, EQUIP_SLOTS, fitsSlot, compatibleWear } from '../../shared/items/inventory.js';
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
  const existing = !pick&&state.uid ? locate({inv:p.inv,stash:p.stash},state.uid) : null;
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
      h('button.parcel-pick',{onpointerdown:e=>drag(e,item,0),onclick:()=>select(uid),'aria-pressed':String(pick?.item===item)},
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
  const rig=p.inv.equip.body;
  const rigSize=rig&&itemDef(rig.id).grid;
  const rigGrid=rigSize&&(rig.pack||makeInvGrid(...rigSize));
  const labels={primary:'Primary',secondary:'Secondary',sidearm:'Sidearm',helmet:'Head',body:'Body',backpack:'Back',ears:'Ears',eyes:'Eyes',face:'Face',hands:'Hands',feet:'Feet'};
  const place=(to,label)=>{
    if(!current||state.sending)return;
    const note=description(current)+' → '+label;
    if(!pick)send('move',{uid:current.uid,to},note);
    else if(to.c==='stash')send(pick.op,{uid:current.uid,action:'place',x:to.x,y:to.y,r:to.r},note);
    else send(pick.op,{uid:current.uid,action:'loadout',to},note);
  };
  const fits=(slot)=>current&&!p.inv.equip[slot]&&fitsSlot(slot,current)&&compatibleWear(p.inv.equip,slot,current);
  const equipment=h('div.mail-slots',{},['primary','secondary','sidearm','helmet','body','backpack','ears','face','eyes','hands','feet'].map(slot=>{
    const it=p.inv.equip[slot],ok=fits(slot),name=labels[slot];
    return h('button.mail-slot.'+slot+(ok?'.mail-target':''),{
      'data-slot':slot,title:it?description(it):name,'aria-label':name+' · '+(it?description(it):ok?'Equip '+description(current):'Empty'),
      'aria-pressed':String(!!it&&it===current),disabled:!it&&!ok,
      onclick:()=>it?select(it.uid):place({c:'equip',slot},name),
      onpointerdown:e=>it&&drag(e,it,0)
    },h('small',{},name),it?image(it):h('i.symbol.empty-gear',{style:glyph(slot),'aria-hidden':'true'}),
      it&&isInsured(p,it)&&insuranceMark(),it&&h('b',{},itemDef(it.id).name),ok&&h('b',{},'Equip here'));
  }));
  const area=grid=>grid.w*grid.h-grid.items.reduce((sum,e)=>{const [w,h]=sizeOf(e.item,e.r);return sum+w*h;},0);
  const position=(x,y,w=1,height=1)=>'grid-column:'+(x+1)+' / span '+w+';grid-row:'+(y+1)+' / span '+height;
  const [w,height]=current?sizeOf(current,state.r):[];
  let stashPlaces=0,bodyPlaces=EQUIP_SLOTS.filter(fits).length;
  function drawGrid(grid,c,label,holder=null){
    if(!grid||!grid.w||!grid.h)return null;
    const targets=[],isStash=c==='stash',same=existing?.c===c;
    const carrying=existing?.c==='equip'&&existing.slot==='backpack'&&p.inv.bag?.items.length;
    if(current&&allowedIn(c,current,holder)&&c!=='pack:'+current.uid&&
        !(existing?.slot==='backpack'&&c==='bag')&&!(carrying&&holder)){
      for(let y=0;y<grid.h;y++)for(let x=0;x<grid.w;x++){
        if(same && x===existing.entry.x && y===existing.entry.y && !!state.r===!!existing.entry.r)continue;
        if(!canPlace(grid,current,x,y,state.r,same?current.uid:null))continue;
        const to={c,x,y,r:state.r||0};
        // Overlap legal footprints in reading order. A tap anywhere inside
        // one works, with the exact top-left cell taking precedence.
        targets.push(h('button.mail-space.mail-target',{
          style:position(x,y,w,height)+';--sw:'+w+';--sh:'+height,
          'aria-label':label+' · column '+(x+1)+', row '+(y+1),
          onclick:()=>place(to,label)
        }));
      }
    }
    if(isStash)stashPlaces=targets.length;
    else bodyPlaces+=targets.length;
    const board=h('div.mail-grid',{'data-grid':c,style:'--cols:'+grid.w+';--rows:'+grid.h},
      grid.items.map(({item,x,y,r})=>{
        const [iw,ih]=sizeOf(item,r),covered=isInsured(p,item);
        const title=description(item)+(covered?' · Insured':'');
        return h('button.mail-stored',{title,'aria-label':title,'aria-pressed':String(existing?.item===item),
          style:position(x,y,iw,ih),onclick:()=>select(item.uid,r),onpointerdown:e=>drag(e,item,r)},
          h('img',{alt:'',src:icon(item.id,item),draggable:false,style:r?'transform:rotate(90deg);width:'+(100*ih/iw)+'%;height:'+(100*iw/ih)+'%':''}),
          covered&&insuranceMark(),item.n>1&&h('small',{},item.n));
      }),targets);
    return isStash?board:h('section.mail-compartment',{'data-ready':String(!!targets.length),style:'--width:'+grid.w},
      h('div',{},h('b',{},label),h('span',{},area(grid)+' free')),board);
  }
  const body=h('div.mail-equipped.scroll',{},equipment,
    h('div.mail-compartments',{},
      rigGrid&&drawGrid(rigGrid,'pack:'+rig.uid,'Armor pockets',rig),
      drawGrid(p.inv.pockets,'pockets','Pockets'),
      drawGrid(p.inv.secure,'secure','Secure'),
      drawGrid(p.inv.bag,'bag','Backpack')));
  const board=drawGrid(p.stash,'stash','Stash'), free=area(p.stash);
  // Tap/click uses the exact same destinations as a mouse drag. Keep touch
  // scrolling native, including when the gesture begins over an item.
  function drag(e,it,r){
    if(e.button!==0||e.pointerType!=='mouse'||state.sending)return;
    const {clientX,clientY,pointerId}=e;
    let ghost,over;
    const move=v=>{
      if(v.pointerId!==pointerId)return;
      if(!ghost){
        if(Math.hypot(v.clientX-clientX,v.clientY-clientY)<6)return;
        if(state.uid!==it.uid)select(it.uid,r);
        ghost=image(it);ghost.className='mail-ghost';document.body.append(ghost);
      }
      ghost.style.left=v.clientX+'px';ghost.style.top=v.clientY+'px';
      over?.classList.remove('drop-here');
      over=document.elementFromPoint(v.clientX,v.clientY)?.closest('.mailbox .mail-target');
      over?.classList.add('drop-here');
    };
    const finish=v=>{
      if(v.pointerId!=null&&v.pointerId!==pointerId)return;
      document.removeEventListener('pointermove',move);
      document.removeEventListener('pointerup',finish);
      document.removeEventListener('pointercancel',finish);
      window.removeEventListener('blur',finish);
      ghost?.remove();over?.classList.remove('drop-here');
      if(ghost&&v.type==='pointerup'&&state.uid===it.uid&&over?.isConnected)over.click();
    };
    document.addEventListener('pointermove',move);
    document.addEventListener('pointerup',finish);
    document.addEventListener('pointercancel',finish);
    window.addEventListener('blur',finish);
  }
  const timers = pending.map(r=>{
    const el = h('time');
    el.tick = time=>{el.textContent='Arrives in '+clock(Math.max(0,(r.at-time)/1000));};
    el.tick(now);
    return h('div.mail-pending',{},h('b',{},r.from==='Marchetti'?'Insurance':title(r.from),' · ',r.items.length),el);
  });

  return h('section.mailbox.mail-three',{role:'dialog','aria-label':'Field mail','aria-modal':'true'},
    h('header',{},h('h2',{},'Field mail'),h('span',{},'No expiry'),h('strong',{},mk(p.money)),
      h('button.later',{onclick:close},'Close')),
    h('div.mail-body',{},
      h('div.mail-inbox',{},h('div.mail-tools',{},h('b',{},'Mail'),h('span',{},ready.length+' ready')),
        h('div.mail-tabs',{},filter(null,ready.length),
          h('button.history',{'aria-pressed':String(!!state.sales),onclick:history},'Buy back',h('span',{},p.buybackCount||0)),
          sources.map(s=>filter(s,ready.filter(row=>row.source===s).length))),
        state.sales ? h('div.mail-list.scroll',{},state.sales.map(receipt),
          !state.sales.length && h('p.mail-empty',{},state.message==='Loading sales…'?state.message:'No recent sales.')) :
        h('div.mail-list.scroll',{},rows.map(parcel),!state.filter && timers,
          !state.filter && p.mail.length>0 && h('section.notices',{},h('h3',{},'Messages'),[...p.mail].reverse().map(text=>h('p',{},text))),
          !ready.length && !pending.length && h('p.mail-empty',{},'No items waiting.')),
        actions),
      h('div.mail-kit',{},h('div.mail-tools',{},h('b',{},'Your Viper'),h('span',{},'Equipped'),
        current&&w!==height&&h('button',{onclick:()=>{state.r=state.r?0:1;redraw();}},'Rotate')),body),
      h('div.mail-stash',{},
        h('div.mail-tools',{},h('b',{},'Stash'),h('span',{className:free?'':'mail-full'},free?free+' free':'Full'),
          h('button',{onclick:()=>send('sort',{},'Stash tidied')},'Tidy')),
        h('div.mail-scroll.scroll',{},board))),
    h('div.mail-guide',{'aria-live':'polite'},current?h('button',{onclick:()=>select(current.uid)},
      description(current)+' · '+w+'×'+height+'   /   '+(bodyPlaces||stashPlaces?
        (bodyPlaces&&stashPlaces?'Choose a highlighted space on your Viper or in the stash':bodyPlaces?'Choose a highlighted space on your Viper':'Choose a highlighted stash space'):
        'No open space in this orientation')+'   ×') :
      state.message||'Select or drag an item from Mail. Choose an open slot on your Viper or a space in the stash.'));
}
