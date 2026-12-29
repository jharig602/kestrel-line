import { insuranceMark } from './insurance.js';
import { h } from './dom.js';
import { glyph, matchesGun, findText } from './kitGuide.js';
import { itemDef, capacityOf } from '../../shared/items/registry.js';
import { WEAPON_SLOTS, everyItem } from '../../shared/items/inventory.js';
import { spareLocations } from '../../shared/items/magazines.js';
import { weapon, modEffects } from '../../shared/items/weapons.js';
import { icon } from './icons.js';

// Highlight the existing cells in place. A search must never repack a grid,
// change the move target or hide a container that holds a matching item.
export function locker(inv, stash, grid, state, open, insured) {
  const guns=WEAPON_SLOTS.map(k=>inv.equip[k]).filter(Boolean);
  const gun=guns.find(i=>i.uid===state.uid) || guns[0];
  if (!gun) state.fit=false;
  const matches=h('output',{'aria-live':'polite'});
  const search=h('input.locker-search',{type:'search',placeholder:'Gear, caliber or injury',value:state.text || '',
    'aria-label':'Search stash, including containers',oninput:()=>{state.text=search.value;update();},
    onkeydown:e=>{if(e.key==='Escape'){state.text=search.value='';update();}e.stopPropagation();}});
  const fit=gun && h('button.small',{'aria-pressed':String(!!state.fit),title:'Matching magazines, rounds and attachments',
    onclick:()=>{state.fit=!state.fit;update();}},'Fits gun');
  const pick=gun && h('select.locker-pick',{'aria-label':'Match to weapon',onchange:()=>{
    state.uid=pick.value;state.fit=true;update();
  }},guns.map(i=>h('option',{value:i.uid,selected:i.uid===gun.uid},itemDef(i.id).name)));
  const tiles=new Map(stash.items.map(({item})=>[item.uid,item]));
  const guide=h('aside.load-guide');
  const results=h('div.dispatch-paths');
  const tools=h('div.kit-tools',{style:glyph('inspect')},search,fit,pick,matches,results);
  function update(){
    const target=guns.find(i=>i.uid===pick?.value) || gun;
    const words=(state.text || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    const active=words.length>0 || state.fit;
    function hit(i){
      return ((!state.fit || matchesGun(target,i)) && words.every(w=>findText(i).includes(w))) ||
        i.pack?.items.some(e=>hit(e.item)) || i.keys?.some(hit) || i.funds?.some(e=>hit(e.item));
    }
    let count=0;
    const paths=[];
    function scan(item,path){
      const name=itemDef(item.id).name, label=[...path,name];
      if(path.length && (!state.fit||matchesGun(target,item)) && words.every(w=>findText(item).includes(w)))paths.push(label.join(' › '));
      for(const e of item.pack?.items||[])scan(e.item,label);
      for(const k of item.keys||[])scan(k,label);
      for(const e of item.funds||[])scan(e.item,label);
    }
    if(active)for(const item of tiles.values())scan(item,[]);
    for(const el of grid.children){
      const item=tiles.get(el._inventoryUid);
      if(!item)continue;
      const match=!active || !!hit(item);
      el.classList.toggle('dimmed',!match);
      el.classList.toggle('located',!!active && match);
      if(match)count++;
    }
    if(fit)fit.setAttribute('aria-pressed',String(!!state.fit));
    matches.textContent=count+'/'+tiles.size;
    matches.title=paths.join(' · ')||'Matching stacks or containers';
    results.hidden=!paths.length;
    results.textContent=paths.slice(0,10).join('   •   ')+(paths.length>10?'  +'+(paths.length-10):'');
    if(target && guide.dataset.gun!==target.uid){
      guide.dataset.gun=target.uid;
      const def=weapon(target.id), fx=modEffects(target,itemDef);
      const parts=Object.values(target.mods || {}).filter(Boolean);
      const magazines=spareLocations(inv,target);
      const loose=[...everyItem({inv})].reduce((n,i)=>n+(itemDef(i.id).type==='ammo' && matchesGun(target,i)?i.n:0),0);
      const row=(label,value,warning=false)=>h('div.guide-row',{},label,h(warning?'b.alert':'b',{},value));
      const seated=target.magazine!==null;
      guide.replaceChildren(h('small',{},'Carried gear'),h('strong',{},insured?.(target) && insuranceMark(),itemDef(target.id).name),
        h('img',{src:icon(target.id,target),alt:''}),
        row(def.calibre,seated?target.mag+' / '+capacityOf(target):'No mag',!target.mag),
        ...(itemDef(target.id).magId ? [row('Loaded spares',magazines.length,!magazines.length)] : []),
        row('Loose rounds',loose),row('Condition',Math.round(target.durability)+' / '+Math.round(target.maxDurability)),
        row('Zoom',fx.zoom.toFixed(2)+'×'),row('Recoil',Math.round(fx.recoil*100)+'%'),
        h('small',{},'Attachments · '+parts.length),
        ...parts.map(m=>h('div.guide-part',{},h('img',{src:icon(m.id),alt:''}),itemDef(m.id).name)),
        h('button.qm-icon',{style:glyph('bench'),onclick:()=>open(target.uid)},'Edit weapon'));
    }
  }
  update();
  return {tools,guide:gun && guide};
}
