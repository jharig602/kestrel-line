import { treatmentBadges, treatmentText } from './treatment.js';
import { rotation, askPrice } from '../../shared/data/rotation.js';
import { matchesGun, findText } from './kitGuide.js';
import { ARMOUR_ITEMS } from '../../shared/items/armour.js';
import { itemDef } from '../../shared/items/registry.js';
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
  const text=[findText(item),d.name, group, gun?.family, gun?.id.split('-')[0], d.family, gun?.family==='LMG'?'light machine gun':'', gun?.family==='SMG'?'submachine gun':'', d.sidearm ? 'guns '+d.id.split('-')[0]+' '+(d.desc || '') : '', d.slot, d.tag, d.type, gun?.calibre, AMMO[item.id]?.calibre,item.dogtag?.name].join(' ').toLowerCase();
  return {item,d,cost,lock,sale,group,text};
}

export function catalogue(tier,stock,sales,cycle=rotation()) {
  if(sales) return sales.map(s=>entry(s.item,s.price,0,s.id));
  return stock.flatMap(([need,...ids])=>ids.map(id=>{
    const d=itemDef(id), n=Math.min(30,d.stack || 1);
    const cost=askPrice(tier,id,n,cycle);
    const item={id,n,fir:false};
    if(d.type==='weapon') Object.assign(item,{mag:0,durability:100,maxDurability:100});
    if(d.uses||d.pool)item.left=d.uses||d.pool;
    const life=ARMOUR_ITEMS[id]?.maxDurability;
    if(life) Object.assign(item,{durability:life,maxDurability:life});
    return entry(item,cost,need>tier?need:0);
  }));
}

export function stockPanel({cycle=rotation(),left=3,equip={},state,t,tier,money,total,wants,flip,order}) {
  const history=state.history, rows=catalogue(tier,t.stock,history ? state.sales || [] : null,cycle);
  const groups=[...new Set(rows.map(row=>row.group))].sort();
  const shelf=h('div.supply-grid'), count=h('span.supply-count'), action=h('div.supply-action');
  const search=h('input.supply-query',{type:'search',value:state.query,placeholder:'Gear, caliber or injury', 'aria-label':'Search stock or sales',
    oninput:e=>{state.query=e.target.value;filter();}});
  const select=h('select',{'aria-label':'Category',onchange:e=>{state.group=e.target.value;filter();}},
    ['',...groups].map(name=>h('option',{value:name,selected:state.group===name},name||'All types')));
  const ready=h('button.small.ready-filter',{'aria-pressed':String(state.ready),title:'Unlocked items you can afford',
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
  function filter(){
    hideTip();action.replaceChildren();
    const words=state.query.toLowerCase().trim().split(/\s+/);
    const visible=rows.filter(r=>(!guns.length || !state.fit || guns.some(g=>matchesGun(g,r.item))) && (!state.group || r.group===state.group) && (!state.ready || (!r.lock && r.cost<=money && (r.sale||left||r.item.id!==cycle.short))) && words.every(w=>r.text.includes(w)));
    count.textContent=visible.length+' / '+rows.length+' · mk';
    shelf.replaceChildren(...visible.map(tile));
    if(!visible.length) shelf.append(h('p.hint',{}, history && !state.sales ? state.error || 'Loading sales…' :
      !rows.length?'No recent sales.':'No matches. Try another category or clear search.'));
  }
  filter();
  const tab=(on,fn,name,cls)=>h('button.small.'+cls,{'aria-pressed':String(on),onclick:fn},name);
  return h('div.supply',{},h('div.supply-tools',{},
    h('div.supply-tabs',{},tab(!history,()=>flip(false),'For sale','for-sale'),tab(history,()=>flip(true),'Buy back ('+total+')','buy-history'),match,count),
    h('div.supply-filters',{},search,select,ready),action),
    !history&&h('p.hint',{},'Today · Shortage +18% · '+itemDef(cycle.short).name+' ('+left+'/3 left) · Surplus −15% · '+itemDef(cycle.deal).name+' · Wanted +35% · '+itemDef(cycle.wanted).name+' · Resets 00:00 UTC'),
    history && h('p.hint',{},'Your sales across all handlers and Mail, at the original price.'),shelf);
}
