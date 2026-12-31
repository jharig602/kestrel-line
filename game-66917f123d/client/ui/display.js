import { h } from './dom.js';

// These are browser preferences. Never send them to a squad or a save slot.
const key='kestrel.display';
const choices=[
  ['contrast','High contrast','Darker panels and brighter text on the HUD, menus and item cards.'],
  ['labels','Item labels','Show names on larger inventory items. Counts and condition stay visible.'],
  ['hints','Shortcut strip','Show keyboard or controller shortcuts during a raid.'],
  ['patterns','Colorblind cues','Distinguish injuries and item matches with labels, patterns and outlines.'],
  ['steady','Reduce motion','Disable menu transitions and animated highlights.']
];
const prefs={contrast:false,labels:true,hints:true,steady:false,patterns:false,text:100,scale:100};
const sizes=[90,100,110,120];
try {
  const saved=JSON.parse(localStorage.getItem(key));
  for(const id of ['text','scale'])if(sizes.includes(saved?.[id]))prefs[id]=saved[id];
  for(const [id] of choices) if(typeof saved?.[id]==='boolean')prefs[id]=saved[id];
} catch {}
function apply(){
  const style=document.documentElement.style;
  document.documentElement.classList.toggle('scaled-reading',prefs.text!==100);
  document.documentElement.classList.toggle('scaled-menu',prefs.scale!==100);
  style?.setProperty?.('--read-size',String(prefs.text/100));
  style?.setProperty?.('--menu-size',String(prefs.scale/100));
  for(const [id] of choices)document.documentElement.classList.toggle('display-'+id,prefs[id]);
}
if(typeof document!=='undefined' && document.documentElement?.classList)apply();

export function displayPanel(){
  const panel=h('div.screen-options');
  function sizePicker(id,label){
    return h('label.size-choice',{},label,h('select',{'aria-label':label,onchange:e=>{
      prefs[id]=Number(e.target.value);apply();
      try{localStorage.setItem(key,JSON.stringify(prefs));}catch{}
    }},sizes.map(n=>h('option',{value:n,selected:prefs[id]===n},n+'%'))));
  }
  function render(){
    panel.replaceChildren(sizePicker('text','Reading text'),sizePicker('scale','Menu controls'),
      h('p.hint',{},'Change raid panel sizes separately under HUD. Inventory grids keep their true dimensions.'),...choices.map(([id,label,note])=>h('button.screen-option',{
      'aria-pressed':String(prefs[id]),onclick:e=>{
        prefs[id]=!prefs[id];
        apply();
        try {localStorage.setItem(key,JSON.stringify(prefs));}catch{}
        e.currentTarget.setAttribute('aria-pressed',String(prefs[id]));
        e.currentTarget.querySelector('b').textContent=prefs[id]?'On':'Off';
      }
    },h('span',{},label,h('small',{},note)),h('b',{},prefs[id]?'On':'Off'))));
  }
  render();
  return panel;
}
