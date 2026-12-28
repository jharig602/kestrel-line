import { h } from './dom.js';
import { fieldRecipes, materials } from '../../shared/items/fieldWork.js';
import { itemDef } from '../../shared/items/registry.js';

export function workMenu(inv,open,toggle,submit) {
  const rows=fieldRecipes.map(recipe=>{
    const stock=materials(inv,recipe);
    return {recipe,stock,ready:stock.every(Boolean)};
  }).sort((a,b)=>Number(b.ready)-Number(a.ready));
  const ready=rows.filter(r=>r.ready).length;
  const button=h('button.small.work-toggle',{'aria-expanded':String(open),onclick:toggle},
    open?'Hide recipes':'Make supplies',ready?h('b',{},ready+' ready'):null);
  if(!open)return button;
  const panel=h('section.work-list',{'aria-label':'Field recipes'},
    h('p',{},'Use loose items from your bag or pockets. Stay still until done.'),
    rows.map(({recipe:r,stock,ready})=>{
      const parts=r.needs.map((id,i)=>h('span.'+(stock[i]?'have':'missing'),{},
        stock[i]?(stock[i].fir?'✓ ':''):'Need ',itemDef(id).name));
      return h('div.work-row'+(ready?'.ready':''),{},
        h('div',{},h('b',{},r.name),h('small',{},r.effect),h('div.work-parts',{},parts)),
        h('button.small',{disabled:!ready,'aria-label':r.name+' · '+r.time+'s',
          onclick:()=>submit('fieldWork',{recipe:r.id,inputs:stock.map(it=>it?.uid)})},
          (r.id==='stew'?'Eat':'Make')+' · '+r.time+'s'));
    }),
    rows.some(r=>r.stock.some(it=>it?.fir))&&h('p',{},'✓ Found in raid · Making supplies uses these items and removes their checkmark.'));
  return [button,panel];
}
