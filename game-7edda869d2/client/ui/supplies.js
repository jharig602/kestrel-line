import { ownSide } from './mySide.js';
import { h, mk } from './dom.js';
import { icon } from './icons.js';
import { ROMAN, TOP } from '../../shared/data/stationLevels.js';
import { itemDef } from '../../shared/items/registry.js';

import { supplies } from './preflight.js';

export function progress({total,owned}) {
  return h('span.parts-meter',{'aria-hidden':'true'},h('i',{style:'width:'+(total?100*owned/total:100)+'%'}));
}

/** `give(id)` hands in what there is of one part, for something that is built over several raids. */
export function shopping({parts},find,fir,give) {
  const row=({id,have,need,missing,done})=>h(find?'button.camp-need.parts-count.stock-link':'div.camp-need.parts-count',
    {onclick:find?()=>find({id,fir}):null,'data-material':id,title:'Find '+itemDef(id).name+' in stash',style:'--stock:'+Math.min(100,100*have/need)+'%'},
    h('img',{src:icon(id),alt:''}),h('span',{},itemDef(id).name),
    h(missing?'b':'b.enough',{},have+' / '+need,h('small',{},(missing?'Need '+missing:done>=need?'✓ Handed in':'✓ In stock')+(done&&done<need?' · '+done+' in':'')+(find?'  ›':''))));
  return parts.map(part=>give?h('div.part-line',{},row(part),
    part.done<part.need&&part.stock>0&&h('button.small.hand-part',{'aria-label':'Hand in '+itemDef(part.id).name,onclick:e=>{e.currentTarget.disabled=true;give(part.id);}},'Hand in')):row(part));
}

export function construction(stations,level,count,cash,ready,state,illustration,select,given=()=>({}),corner=[]) {
  const stock=new Map();
  // What the Weasels could teach you now is on the same list: it said "Ready 0" beside a 1 on the tab, and nobody could find it.
  const items=[...stations,...corner].map(s=>{
    const n=level(s),next=s.cost[n];
    const parts=next&&supplies(next[1],id=>{
      if(!stock.has(id))stock.set(id,count(id));
      return stock.get(id);
    },given(s.id));
    return {s,n,parts,price:next?.[0],status:!next?'Complete':ready.has(s.id)?'Ready':'Missing'};
  });
  const filters=['All','Ready','Missing','Complete'];
  const by=status=>items.filter(r=>status==='All'||r.status===status);
  const list=h('div.module-list'),tabs=h('div.camp-switch',{'aria-label':'Station status',role:'group'});
  function choose(status) {
    state.stationFilter=status;
    for(const button of tabs.children)button.setAttribute('aria-pressed',String(button.value===status));
    const shown=by(status).sort((a,b)=>filters.indexOf(a.status)-filters.indexOf(b.status));
    list.replaceChildren(...shown.map(({s,n,parts,price,status})=>{
      const cost=price>cash?mk(price-cash)+' short':mk(price);
      return h('button.module-row.station-card'+(status==='Ready'?'.can-build':''),{'data-station':s.id,onclick:()=>select(corner.includes(s)?'corner':s.id,s.id)},
        illustration(corner.includes(s)?'corner':s.id),h('span.station-copy',{},
          h('strong',{},corner.includes(s)?'Weasel · '+s.name:s.name,h('em.numeral'+(n?'.on':'')+(n>=TOP?'.top':''),{},n?ROMAN[n]:'New')),
          h('span',{},parts?s.text[n+1]:s.text[n]),
          parts&&progress(parts),
          h('small',{},parts?(status==='Ready'?'Ready · '+(n?'Upgrade':'Build'):parts.owned+' / '+parts.total+' parts'):'✓ Finished',
            parts&&h('b',{className:price>cash?'short':''},cost))));
    }));
    if(!shown.length)list.append(h('p.hint',{},'No stations in this group.'));
  }
  for(const status of filters)tabs.append(h('button',{value:status,onclick:()=>choose(status)},status,' ',by(status).length));
  choose(state.stationFilter||'All');
  return h('section.station-ledger',{},h('header',{},h('div.camp-label',{},'Construction · Raid finds in stash or on your '+ownSide()),
    h('h2',{},'Station overview'),h('button',{onclick:()=>select('corner')},corner.length?corner.length+' ready · Weasel ›':'Weasel ›'),h('button',{onclick:()=>select('craft')},'Workshop ›')),tabs,list);
}
