import { h } from './dom.js';
import { icon } from './icons.js';
import { itemDef } from '../../shared/items/registry.js';
import { countIn } from '../../shared/items/inventory.js';
import { STATIONS } from '../../shared/data/traders.js';
import { RECIPES } from '../../shared/data/workshop.js';

export function workshop(p,state,want,select){
  const tabs=h('div.recipe-tabs'),rows=h('div.recipes');
  const have=id=>countIn([p.stash],id);
  function choose(group) {
    state.recipeGroup=group;
    for(const btn of tabs.children)btn.setAttribute('aria-pressed',String(btn.value===group));
    rows.replaceChildren(...RECIPES.filter(r=>r.group===group).map(r=>{
      const station=STATIONS.find(s=>s.id===r.station),locked=(p.stations[r.station]||0)<r.level;
      const d=itemDef(r.id),needs=Object.entries(r.needs);
      return h('div.recipe',{},h('div.output',{},h('img',{src:icon(r.id),alt:''}),h('strong',{},d.name,r.n>1?' × '+r.n:'')),
        h('small',{},station.name+' · '+(r.level?'Level '+r.level:'Starter')+(d.type==='weapon'?' · Unloaded':'')),
        needs.map(([id,n])=>h('div.camp-need',{},h('img',{src:icon(id),alt:''}),itemDef(id).name,h(have(id)>=n?'b.enough':'b',{},have(id)+' / '+n))),
        locked?h('button',{onclick:()=>select(r.station)},'Upgrade '+station.name+' ›'):
          h('button.camp-enter',{disabled:needs.some(([id,n])=>have(id)<n),onclick:async e=>{
            const btn=e.currentTarget;btn.disabled=true;
            try {await want('craft',{id:r.id},'good');} finally {btn.disabled=false;}
          }},'Craft to stash'));
    }));
  }
  for(const group of new Set(RECIPES.map(r=>r.group)))tabs.append(h('button',{value:group,onclick:()=>choose(group)},group));
  choose(state.recipeGroup||'Meals');
  return h('section.workshop',{},h('h2',{},'Workshop'),tabs,h('p',{},'Uses stash items. Crafted gear has no raid checkmark.'),rows);
}
