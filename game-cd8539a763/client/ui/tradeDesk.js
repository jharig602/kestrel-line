import { isWear } from '../../shared/items/lineSupply.js';
import { h, mk } from './dom.js';
import { icon, RARITY_COLOUR } from './icons.js';
import { marks, showTip, hideTip } from './inv.js';
import { itemDef } from '../../shared/items/registry.js';
import { ammoStats, AMMO } from '../../shared/items/ammo.js';
import { treatmentBadges } from './treatment.js';
import { bestOffer } from '../../shared/data/traders.js';
import { readings, facts, kitMatches, counterQuote, unitCost, boardLow } from './tradeValues.js';

export function choice(label,options,current,change){
  return h('select',{'aria-label':label,onchange:e=>change(e.target.value)},
    options.map(([value,name])=>h('option',{value,selected:value===(current||'')},name)));
}
export const sortOptions=[['','Default'],['unit','Unit price'],['low','Price ↑'],['high','Price ↓'],['name','Name A–Z']];

function comparison(item,other){
  const d=itemDef(item.id);
  if(other&&d.type==='mod'){
    const next={...other,mods:{...other.mods,[d.slot]:item}};
    const changes=readings(other,next).filter(r=>r.changed);
    const fitted=other.mods[d.slot];
    return h('div.quote-stats',{},h('span',{},fitted?'Replaces '+itemDef(fitted.id).name:'Empty '+d.slot+' slot'),
      !changes.length&&'No change in measured stats',
      changes.map(r=>h('span.'+(r.better?'gain':'cost'),{},r.label+' '+r.before+' → '+r.after)));
  }
  const vs=other&&(isWear(d)||['weapon','body','helmet','backpack'].includes(d.type));
  const old=new Map(vs?facts(other):[]);
  return h('div.quote-stats',{},facts(item).map(([label,value])=>{
    const was=old.get(label);
    return h('span',{},label+' ',was!=null&&was!==value&&h('small',{},was+' → '),h('b',{},value));
  }));
}

const each=n=>n.toLocaleString('en-US',{maximumFractionDigits:2})+' mk each';
export function listingGuide(item,offers,profile,cycle){
  const low=boardLow(item,offers),sell=bestOffer(profile,item,cycle);
  return h('div.quote-prices',{},
    h('span',{},low==null?'No competing listing':'Board low · '+each(low)),
    sell&&h('span',{},sell.trader.name+' pays '+mk(sell.price)));
}

function details(row,ctx){
  const {profile,cycle,wishlist}=ctx,{item,d,cost,offer}=row;
  const pairs=kitMatches(profile.inv.equip,item);
  const part=['mod','ammo','magazine'].includes(d.type);
  const price=counterQuote(profile,item,cycle);
  const low=offer&&boardLow(item,ctx.offers,offer.id);
  const resale=bestOffer(profile,item,cycle);
  const wish=profile.logistics?.wishes?.[item.id];
  const stats=h('div');
  const label=([slot,g])=>slot+' · '+itemDef(g.id).name;
  const select=pairs.length>1 && choice('Equipped comparison',pairs.map((pair,i)=>[String(i),label(pair)]),'0',i=>{
    stats.replaceChildren(comparison(item,pairs[Number(i)][1]));
  });
  stats.append(comparison(item,pairs[0]?.[1]));
  return h('section.quote-detail',{},
    (part||pairs.length>0)&&h('div.quote-line',{},h('strong',{},part?'Fits':'Compared with'),
      select || (pairs.length?label(pairs[0]):part?'No equipped weapon':'No equipped match')),
    stats, AMMO[item.id]&&h('div',{},ammoStats(AMMO[item.id])),
    d.desc&&h('div.quote-desc',{},d.desc),
    h('div.quote-prices',{},
      low!=null&&h('span',{},'Other listings from '+each(low)),
      (offer||row.sale||price&&price.price<cost)&&h('span',{},price?price.name+' new · '+mk(price.price):'No unlocked stock'),
      resale&&h('span',{},resale.trader.name+' pays '+mk(resale.price)),
      !row.lock&&!row.soldOut&&!offer?.mine&&h('span',{},cost>profile.money?'Short '+mk(cost-profile.money):mk(profile.money-cost)+' left after purchase')),
    h('div.quote-line',{},h('button.small',{onclick:()=>wishlist(item.id)},wish?'Edit wishlist ×'+wish:'Add to wishlist'),
      h('small',{},'Handler prices use current loyalty and daily supply.')));
}

// Keep inspection and purchase separate on pointer, touch and controller.
export function tradeRow(row,ctx){
  const {item,d,cost,offer,lock,sale}=row;
  const {profile,state,order,wants}=ctx;
  const key=offer?.id||sale||item.id;
  const own=offer?.mine,blocked=!own&&(row.soldOut||lock||cost>profile.money);
  const verb=own?'Take down':row.soldOut?'Sold out':lock?'Loyalty '+lock:blocked?'Short '+mk(cost-profile.money):sale?'Buy back':'Buy';
  const name=(item.dogtag?.name?d.name+' · '+item.dogtag.name+' Lv '+item.dogtag.level:d.name)+(item.n>1?' ×'+item.n:'');
  const need=ctx.needs.get(item.id);
  const unit=item.n>1?each(unitCost(row)):'';
  const tag=offer?(own?'Your listing':(offer.player?'Player · ':'')+offer.who):row.group;
  const more=h('div.quote-more');
  const inspect=h('button.quote-item',{'aria-label':'Inspect '+name,onclick:()=>{
    hideTip();
    const old=state.selected;
    state.selected=old===key?null:key;
    ctx.collapse?.();
    setOpen(state.selected===key);
  }},
    h('i.quote-icon',{style:'background-image:url('+icon(item.id,item)+');--grade:'+RARITY_COLOUR[d.rarity]}),
    h('span.quote-copy',{},h('b',{},name),h('small',{},[tag,unit].filter(Boolean).join(' · ')),
      treatmentBadges(d),need&&h('small.quote-need',{},need),h('span.need-marks',{},marks(wants(item)))));
  function setOpen(open){
    inspect.setAttribute('aria-expanded',String(open));
    more.replaceChildren(...(open?[details(row,ctx)]:[]));
    if(open)ctx.collapse=()=>setOpen(false);
  }
  setOpen(state.selected===key);
  inspect.onpointerleave=hideTip;
  inspect.onpointerenter=e=>{if(e.pointerType!=='touch'&&inspect.getAttribute('aria-expanded')!=='true')showTip(item,inspect,mk(cost));};
  return h('div.quote-row'+(own?'.mine':''),{'data-item':item.id},inspect,
    h('button.quote-buy',{disabled:!!blocked,'aria-label':verb+' · '+name+' · '+mk(cost),onclick:()=>{
      if(!blocked&&!state.busy){hideTip();order(row);}
    }},h('b',{},mk(cost)),h('small',{},verb)),more);
}

export function tradeContext(profile,cycle,shortages,wishlist){
  const needs=new Map();
  for(const q of shortages){
    const line=q.fir?'Raid find required ×'+q.n:q.kind==='wish'?'Wishlist ×'+q.n:'Craft ×'+q.n;
    needs.set(q.id,[needs.get(q.id),line].filter(Boolean).join(' · '));
  }
  return {profile,cycle,needs,wishlist};
}
