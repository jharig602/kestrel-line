import { h } from './dom.js';
import { STATIONS } from '../../shared/data/traders.js';

// Navigation only. Costs, availability and confirmations stay on the destination screen.
const groups = [
  ['Before a raid', [
    ['region','Choose map','Deploy','location route district locks where'],
    ['jobs','See tasks on this map','Deploy','objectives quest location'],
    ['team','Start or join a squad','Deploy','invite link code multiplayer friends party'],
    ['presets','Equip a saved kit','Stash','loadout presets weapons insurance'],
    ['service','Clean weapons','Loadout','cleaning fouling maintenance gun'],
    ['care','Heal, eat or drink','Health','treat injuries food water medical wounds hospital'],
    ['range','Practice shooting','Bivouac','training reload target guns shooting range']
  ]],
  ['Gear and supplies', [
    ['gunsmith','Open Gunsmith','Loadout','ammo attachments mods magazines change weapon parts'],
    ['loadout','Edit loadout','Stash','equip weapons gear equipment armor helmet sidearm body'],
    ['stash','Search stash','Stash','inventory items backpack bag find gear ammunition ammo attachments armor repair'],
    ['unpack','Move gear to stash','Stash','unpack dump unload transfer keep kit'],
    ['kitset','Kit up and unpack settings','Loadout','kit up settings amounts auto equip supplies keep unpack dump how many magazines ammo painkillers'],
    ['traders','Buy or sell gear','Trade','shop trader vendor ammo armor prices stock'],
    ['mail','Collect deliveries','Mail','insurance returns rewards buy back'],
    ['flea','Line Exchange','Trade','flea market auctions listings'],
    ['desk','Check supplies','Supply desk','wishlist wish list missing shopping catalog shortages']
  ]],
  ['Progress', [
    ['tasks','Accept or hand in a task','Tasks','quests story turn in report collect reward missions'],
    ['contracts','Daily and weekly jobs','Tasks','contracts challenges quests'],
    ['build','Upgrade your base','Bivouac','build construction requirements stations bunker hideout'],
    ['craft','Craft items','Bivouac','recipes make workshop meals ammo equipment'],
    ['crew','Manage hired teammates','Bivouac','bunk room hire companion ai squad bots'],
    ['corner','Weasel Corner','Bivouac','scav rep reputation borrowed kit']
  ]],
  ['Your game', [
    ['skills','Check skills','Bivouac','levels progress training'],
    ['stats','Review raid history','Records','record stats statistics performance'],
    ['honors','View achievements','Records','pins medals rewards challenges'],
    ['record','Name and profile','You','rename rank records skills volume backup'],
    ['saves','Saved games & backups','Deploy','load new game save backup restore transfer'],
    ['settings','Change settings','Settings','controls bindings volume music sound audio movement display touch controller']
  ]],
  ['Stations', STATIONS.filter(k=>!['range','crew'].includes(k.id)).map(k=>[k.id,k.name,'Bivouac',
    ({rack:'coats clothing',gym:'training strength',shelves:'stash size storage',infirmary:'infirmary healing',bench:'tools'})[k.id] || ''])]
];

export function directory(open, close, keys) {
  const input=h('input',{type:'search',placeholder:'Try “ammo”, “invite” or “heal”',autocomplete:'off',
    'aria-label':'Find a menu or action',oninput:filter});
  const reset=h('button',{onclick:()=>{input.value='';filter();input.focus();}},'Clear');
  const results=h('div.find-results');
  const sections=groups.map(([name,items])=>[name,items.slice()]);
  if(keys)sections[3][1].push(['keys','See raid controls','Deploy','keyboard mouse shortcuts controller bindings']);
  function filter() {
    const words=input.value.toLowerCase().trim().split(/\s+/);
    reset.disabled=!input.value;
    results.replaceChildren();
    for(const [name,items] of sections){
      const rows=items.filter(([,label,place,tags])=>{
        const text=(label+' '+place+' '+tags).toLowerCase();
        return words.every(w=>text.includes(w));
      });
      if(rows.length)results.append(h('section',{},h('h4',{},name),rows.map(([id,label,place])=>
        h('button',{'data-jump':id,onclick:()=>{close();open(id);}},h('strong',{},label),h('span',{},place+'  ›')))));
    }
    if(!results.children.length)results.append(h('p',{role:'status'},'No matching actions. Try a shorter search or clear it to see all menus.'));
    results.scrollTop=0;
  }
  filter();
  const panel=h('section.action-finder',{role:'dialog','aria-modal':'true','aria-label':'Find an action',onkeydown:e=>{
    if(e.key==='Tab'){
      const stops=Array.from(panel.querySelectorAll('input,button')).filter(el=>!el.disabled);
      if(e.shiftKey && e.target===stops[0]){e.preventDefault();stops.at(-1).focus();}
      else if(!e.shiftKey && e.target===stops.at(-1)){e.preventDefault();stops[0].focus();}
      return;
    }
    if(e.isComposing)return;
    if(e.key==='Escape'){
      e.preventDefault();e.stopPropagation();
      if(input.value)reset.click();else close();
      return;
    }
    if(e.target!==input)return;
    const first=results.querySelector('button');
    if(first && e.key==='Enter'){e.preventDefault();first.click();}
    if(first && e.key==='ArrowDown'){e.preventDefault();first.focus();}
  }},h('header',{},h('h3',{},'Find an action'),h('button',{onclick:close},'Close')),
    h('div.find-query',{},input,reset),results);
  return panel;
}
