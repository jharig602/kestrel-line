import { ROMAN } from '../../shared/data/stationLevels.js';
import { supplies } from './preflight.js';
import { shopping, progress } from './supplies.js';
import { h } from './dom.js';
import { icon } from './icons.js';
import { itemDef } from '../../shared/items/registry.js';
import { countIn } from '../../shared/items/inventory.js';
import { STATIONS } from '../../shared/data/traders.js';
import { supply } from '../../shared/items/lineSupply.js';
import { RECIPES } from '../../shared/data/workshop.js';

export function workshop(p,state,want,select,find){
  const tabs=h('div.recipe-tabs'),rows=h('div.recipes');
  const stock=new Map();
  const have=id=>{
    if(!stock.has(id))stock.set(id,countIn([p.stash],id));
    return stock.get(id);
  };
  const toggle=h('button.recipe-filter',{onclick:()=>{state.craftReady=!state.craftReady;choose(state.recipeGroup);}});
  function choose(group) {
    state.recipeGroup=group;
    for(const btn of tabs.children)btn.setAttribute('aria-pressed',String(btn.value===group));
    toggle.hidden=group==='Archive';
    if(group==='Archive'){
      const relics=supply.filter(d=>d.origin);
      const count=relics.filter(d=>have(d.id)).length;
      rows.replaceChildren(h('p',{},count+' / '+relics.length+' on display · Keep pieces in your stash or cases to display them.'),
        ...relics.map(d=>h('div.recipe',{},h('div.output',{},h('img',{src:icon(d.id),alt:''}),h('strong',{},d.name)),
          h('small',{},d.desc.split(' · ')[1]),h(have(d.id)?'b.enough':'span',{},have(d.id)?'On display':'Missing'))));
      return;
    }
    const recipes=RECIPES.filter(r=>r.group===group).map(r=>{
      const station=STATIONS.find(s=>s.id===r.station),locked=(p.stations[r.station]||0)<r.level;
      const d=itemDef(r.id),needs=supplies(r.needs,have);
      return {r,d,needs,station,locked,ready:!locked&&needs.full};
    });
    const available=recipes.filter(x=>x.ready);
    toggle.setAttribute('aria-pressed',String(!!state.craftReady));
    toggle.textContent='Can craft · '+available.length+' / '+recipes.length+(state.craftReady?'  ×':'');
    rows.replaceChildren(...(state.craftReady?available:recipes).map(({r,d,needs,station,locked,ready})=>{
      return h('div.recipe'+(ready?'.supplied':''),{'data-recipe':r.id},h('div.output',{},h('img',{src:icon(r.id),alt:''}),h('strong',{},d.name,r.n>1?' × '+r.n:'')),
        h('small',{},station.name+' · '+(r.level?'Level '+ROMAN[r.level]:'Starter')+(d.type==='weapon'?' · Unloaded':'')),
        h('div.recipe-count',{},needs.owned+' / '+needs.total+' parts',h('b',{},have(r.id)+' in stash')),
        progress(needs),shopping(needs,find,false),
        locked?h('button',{onclick:()=>select(r.station)},'Upgrade '+station.name+' ›'):
          h('button.camp-enter',{disabled:!ready,onclick:async e=>{
            const btn=e.currentTarget;btn.disabled=true;
            try {await want('craft',{id:r.id},'good');} finally {btn.disabled=false;}
          }},'Craft to stash'));
    }));
    if(!rows.children.length)rows.append(h('p.hint',{},'Nothing ready in this group. ',h('button',{onclick:()=>{state.craftReady=false;choose(group);}},'Show all')));
  }
  for(const group of new Set([...RECIPES.map(r=>r.group),'Archive']))tabs.append(h('button',{value:group,onclick:()=>choose(group)},group));
  choose(state.recipeGroup||'Meals');
  return h('section.workshop',{},h('div.recipe-heading',{},h('h2',{},'Workshop'),toggle),tabs,h('p',{},'Uses stash items. Crafted gear has no raid checkmark.'),rows);
}
