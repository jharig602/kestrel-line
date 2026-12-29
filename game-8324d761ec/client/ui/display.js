import { h } from './dom.js';

// These are browser preferences. Never send them to a squad or a save slot.
const key='kestrel.display';
const choices=[
  ['contrast','High contrast','Darker panels and brighter text on the HUD, menus and item cards.'],
  ['labels','Item labels','Show names on larger inventory items. Counts and condition stay visible.'],
  ['hints','Shortcut strip','Show keyboard or controller shortcuts during a raid.'],
  ['steady','Reduce motion','Disable menu transitions and animated highlights.']
];
const prefs={contrast:false,labels:true,hints:true,steady:false};
try {
  const saved=JSON.parse(localStorage.getItem(key));
  for(const [id] of choices) if(typeof saved?.[id]==='boolean')prefs[id]=saved[id];
} catch {}
function apply(){
  for(const [id] of choices)document.documentElement.classList.toggle('display-'+id,prefs[id]);
}
if(typeof document!=='undefined' && document.documentElement?.classList)apply();

export function displayPanel(){
  const panel=h('div.screen-options');
  function render(){
    panel.replaceChildren(...choices.map(([id,label,note])=>h('button.screen-option',{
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
