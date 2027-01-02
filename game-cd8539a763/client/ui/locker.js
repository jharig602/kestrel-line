import { ui } from '../audio.js';
import { scaleEquippedArt } from './equipmentGrid.js';
import { insuranceMark } from './insurance.js';
import { h } from './dom.js';
import { glyph, matchesGun, findText } from './kitGuide.js';
import { itemDef, capacityOf } from '../../shared/items/registry.js';
import { WEAPON_SLOTS, everyItem, sizeOf } from '../../shared/items/inventory.js';
import { spareLocations } from '../../shared/items/magazines.js';
import { weapon, modEffects } from '../../shared/items/weapons.js';
import { icon } from './icons.js';

import { matchesNeed, eligible, needName } from './itemLinks.js';

const filters=[
  ['','All items'],['weapon','Weapons'],['ammo','Ammo'],['magazine','Magazines'],
  ['mod','Attachments'],['gear','Gear & bags'],['med','Medical'],['food','Food & drink'],
  ['key','Keys'],['loot','Valuables & loot'],['fir','Found in raid'],['insured','Insured']
];

function inGroup(key,item,insured) {
  const d=itemDef(item.id);
  switch(key){
    case '': return true;
    case 'gear': return ['body','helmet','backpack','wearable','case'].includes(d.type);
    case 'food': return !!d.eat;
    case 'loot': return ['loot','doc','money','cash'].includes(d.type) && !d.eat;
    case 'fir': return !!item.fir;
    case 'insured': return !!insured?.(item);
    default: return d.type===key;
  }
}

// All predicates must hold on one item. A policy on a bag does not cover its contents.
// Each hit points back to the existing grid tile. Searching never moves an item.
export function locker(inv, stash, grid, state, open, insured, actions) {
  const guns=WEAPON_SLOTS.map(k=>inv.equip[k]).filter(Boolean);
  const gun=guns.find(i=>i.uid===state.uid) || guns[0];
  if (!gun) state.fit=false;
  const slots=stash.w*stash.h;
  const used=stash.items.reduce((n,{item,r})=>{const [w,h]=sizeOf(item,r);return n+w*h;},0);
  const space=h('div.locker-space',{title:(slots-used)+' of '+slots+' stash cells free. Items need a clear rectangle.'},
    h('span',{},slots===used?'Stash full':(slots-used)+' free cells'),
    h('i',{'aria-hidden':'true'},h('b',{style:'width:'+Math.min(100,100*used/slots)+'%'})));
  const matches=h('output',{'aria-live':'polite'});
  const search=h('input.locker-search',{type:'search',placeholder:state.need?needName(state.need):'Gear, caliber or injury',value:state.text || '',
    'aria-label':'Search stash, including containers',title:'Enter for next match · Shift+Enter for previous · Esc to clear',
    oninput:()=>{delete state.need;search.placeholder='Gear, caliber or injury';state.text=search.value;update(true);},
    onkeydown:e=>{
      if(e.key==='Escape' && !e.isComposing && !(state.text||state.group||state.fit||state.need))return;
      e.stopPropagation();
      if(e.isComposing)return;
      if(e.key==='Escape'){e.preventDefault();ui('click');reset();}
      if(e.key==='Enter'){e.preventDefault();ui('click');step(e.shiftKey?-1:1);}
    }});
  const fit=gun && h('button.small',{'aria-pressed':String(!!state.fit),title:'Matching magazines, rounds and attachments',
    onclick:()=>{ui('toggle');state.fit=!state.fit;update(true);}},'Fits gun');
  const pick=gun && h('select.locker-pick',{'aria-label':'Match to weapon',onchange:()=>{
    ui('click');state.uid=pick.value;state.fit=true;update(true);
  }},guns.map(i=>h('option',{value:i.uid,selected:i.uid===gun.uid},itemDef(i.id).name)));
  const group=h('select.locker-group',{'aria-label':'Filter stash',onchange:()=>{
    ui('click');state.group=group.value;update(true);
  }},filters.map(([value,label])=>h('option',{value,selected:value===(state.group||'')},label)));
  const arrow=(dir,label)=>h('button.locker-jump',{'aria-label':label,title:label,onclick:()=>{ui('click');step(dir);}},dir<0?'‹':'›');
  const prev=arrow(-1,'Previous match'), next=arrow(1,'Next match');
  const clear=h('button.locker-clear',{onclick:()=>{ui('click');reset();},'aria-label':'Clear stash filters'},'Clear');
  const where=h('div.locker-where',{'aria-live':'polite'});
  const nav=h('div.locker-nav',{},prev,matches,next,clear);
  const guide=h('aside.load-guide');
  // A single sticky surface keeps actions above both the filters and grid.
  const buttons=h('div.stash-actions',{},
    h('div.stash-total',{},h('b',{},'Stash'),h('span',{},actions.total)),
    h('button.small.stash-desk',{onclick:actions.desk,title:'Wishlist and surplus'},'Supply desk'),
    actions.edit&&h('button.small.stash-sections',{disabled:actions.busy,onclick:actions.edit,
      title:'Draw storage areas for Tidy up','data-active':actions.sectionCount?'yes':'no'},'Sections'),
    h('button.small.auto-equip',{disabled:actions.busy,onclick:actions.kit,title:'Fill empty slots and take supplies from the stash'},'Kit up'),
    actions.rules&&h('button.small.kit-rules',{onclick:actions.rules,title:'How much Kit up packs and Unpack leaves on you'},'Kit settings'),
    h('button.small.tidy-stash',{disabled:actions.busy,onclick:actions.tidy,title:actions.sectionCount?'File gear in its own box, then its section, then Overflow':'File loose items in cases and sort the stash'},'Tidy up'));
  const toggle=h('button.small.stash-filter-toggle',{onclick:()=>{
    ui('toggle');state.expanded=!state.expanded;
    disclosure();
  }});
  const tools=h('div.kit-tools.locker-tools',{},buttons,toggle,
    h('div.locker-row',{},h('label.locker-query',{style:glyph('inspect')},search),fit,pick),
    h('div.locker-row',{},group,space,nav),where);
  function disclosure(){
    const active=!!(state.need||state.text||state.group||state.fit);
    toggle.setAttribute('aria-expanded',String(!!state.expanded));
    toggle.textContent=(state.expanded?'Hide filters':'Search & filters')+(active?' · Active':'');
    tools.classList.toggle('expanded',!!state.expanded);
  }
  const byUid=new Map([...grid.children].filter(el=>el._inventoryUid!=null).map(el=>[el._inventoryUid,el]));
  const ordered=[...stash.items].sort((a,b)=>a.y-b.y||a.x-b.x);
  let hits=[],index=-1;
  function reset(){
    delete state.need;search.placeholder='Gear, caliber or injury';
    state.text=search.value='';state.group=group.value='';state.fit=false;
    update(true);
  }
  function step(dir){
    if(hits.length)show((index+dir+hits.length)%hits.length,true);
  }
  function show(i,reveal){
    hits[index]?.el.classList.remove('locker-current');
    index=i;
    const hit=hits[i];
    state.result=hit?.uid;
    matches.textContent=hit?(i+1)+' / '+hits.length:'No matches';
    matches.title=hit?hit.path:'Try another category or clear the filters';
    where.textContent=hit?.path||(state.need?'No '+needName(state.need)+' in stash':'');
    where.title=where.textContent;
    where.hidden=!hit&&!state.need;
    if(!hit)return;
    hit.el.classList.add('locker-current');
    if(!reveal)return;
    // Only scroll the stash pane, never the loadout or the whole page.
    const pane=grid.closest('.scroll');
    if(!pane)return;
    const box=pane.getBoundingClientRect(),tile=hit.el.getBoundingClientRect();
    const top=box.top+(pane.contains(tools)?tools.getBoundingClientRect().height:0);
    if(tile.top<top || tile.bottom>box.bottom){
      const spare=Math.max(0,box.bottom-top-tile.height);
      pane.scrollTop+=tile.top-top-spare/2;
    }
  }
  function update(reveal=false){
    disclosure();
    const target=guns.find(i=>i.uid===pick?.value) || gun;
    const words=(state.text || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    const active=!!(state.need || words.length || state.fit || state.group);
    function scan(item,el,path){
      const name=itemDef(item.id).name;
      const label=path?path+' › '+name:name;
      if((!state.need||matchesNeed(item,state.need)) && inGroup(state.group||'',item,insured) && (!state.fit||matchesGun(target,item))){
        const text=words.length?findText(item):'';
        if(words.every(w=>text.includes(w)))hits.push({uid:item.uid,el,
          path:label+(state.need?.fir?(eligible(item,state.need)?' · ✓ Raid find':item.fir?' · Empty first':' · No raid checkmark'):'')});
      }
      for(const e of item.pack?.items||[])scan(e.item,el,label);
      for(const k of item.keys||[])scan(k,el,label);
      for(const e of item.funds||[])scan(e.item,el,label);
    }
    hits=[];index=-1;
    for(const {item} of ordered){
      const el=byUid.get(item.uid);
      if(!el)continue;
      const before=hits.length;
      if(active)scan(item,el,'');
      el.classList.remove('locker-current');
      el.classList.toggle('dimmed',active && before===hits.length);
      el.classList.toggle('located',active && before<hits.length);
    }
    if(fit)fit.setAttribute('aria-pressed',String(!!state.fit));
    group.classList.toggle('filtered',!!state.group);
    nav.hidden=!active;space.hidden=active;
    prev.disabled=next.disabled=hits.length<2;
    prev.hidden=next.hidden=!hits.length;
    show(!hits.length?-1:reveal?0:Math.max(0,hits.findIndex(t=>t.uid===state.result)),reveal);
    if(open && target && guide.dataset.gun!==target.uid){
      guide.dataset.gun=target.uid;
      const def=weapon(target.id), fx=modEffects(target,itemDef);
      const parts=Object.values(target.mods || {}).filter(Boolean);
      const magazines=spareLocations(inv,target);
      const loose=[...everyItem({inv})].reduce((n,i)=>n+(itemDef(i.id).type==='ammo' && matchesGun(target,i)?i.n:0),0);
      const row=(label,value,warning=false)=>h('div.guide-row',{},label,h(warning?'b.alert':'b',{},value));
      const seated=target.magazine!==null;
      guide.replaceChildren(h('small',{},'Carried gear'),h('strong',{},insured?.(target) && insuranceMark(),itemDef(target.id).name),
        scaleEquippedArt(h('img',{src:icon(target.id,target),alt:''}),itemDef(target.id)),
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
  // Links from Deploy and Find must expose the same controls on short screens.
  tools.openSearch=category=>{
    state.expanded=true;
    reset();
    if(category){group.value=category;group.onchange();}
    (category?group:search).focus({preventScroll:true});
  };
  tools.reveal=()=>show(index,true);
  return {tools,guide:open && gun && guide};
}
