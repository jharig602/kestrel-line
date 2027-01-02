import { presets, upscaling, setUpscaling, samplingPreview } from '../upscaling.js';
import { h } from './dom.js';

// These are browser preferences. Never send them to a squad or a save slot.
const key='kestrel.display';
const choices=[
  ['contrast','High contrast','Darker panels and brighter text on the HUD, menus and item cards.'],
  ['labels','Item labels','Show names on larger inventory items. Counts and condition stay visible.'],
  ['hints','Shortcut strip','Show keyboard or controller shortcuts during a raid.'],
  ['patterns','Colorblind cues','Distinguish injuries and item matches with labels, patterns and outlines.'],
  ['steady','Reduce motion','Disable menu transitions and animated highlights.'],
  ['grid','Map grid','Show the 25 m letter-and-number grid on maps and location labels.']
];
const prefs={contrast:false,labels:true,hints:true,steady:false,patterns:false,grid:true,text:100,scale:100};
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
  const note=h('p.hint',{'aria-live':'polite'});
  const mode=h('select',{'aria-label':'3D resolution',onchange:update},
    presets.map(([value,title])=>h('option',{value,selected:value===upscaling.mode},title)));
  const strength=h('select',{'aria-label':'Sharpening',onchange:update},
    [0,25,50,75,100].map(n=>h('option',{value:n,selected:n===upscaling.strength},n+'%')));
  function describe(){
    const {mode,ratio,smart}=upscaling;
    strength.disabled=mode==='off';
    if(ratio<1){
      const target=samplingPreview(ratio);
      const size=target?target.width+' × '+target.height+' scene. ':'';
      const limit=target?.limited?'Limited to '+(target.scale===1?'native':target.scale+'×')+' at this display size. ':'';
      note.textContent=size+limit+(target?.scale===1
        ? 'Only sharpening is active. Extra samples would exceed the 8.3 MP budget or device limits.'
        : 'Downsamples before sharpening. High GPU cost. The scene is capped at 8.3 MP or device limits.');
      return;
    }
    if(smart){
      note.textContent=(ratio===1?'Draws every pixel':'Draws '+Math.round(100/ratio)+'% per axis')+' and builds the picture from many frames. Fine lines and roofs stay calm. '+(ratio===1?'Costs a little more than native.':'Sharper than FSR 1 at the same size.')+' Works on any graphics card.';
      return;
    }
    note.textContent=mode==='off'?'The game adjusts resolution to keep up with your frame rate.':
      mode==='native'?'Full game resolution with adaptive sharpening. Best for fine details when performance is good.':
      'AMD FSR 1 scales the 3D scene from '+Math.round(100/ratio)+'% per axis. Text and HUD stay at full size.';
  }
  function update(){setUpscaling(mode.value,Number(strength.value));describe();}
  describe();
  function render(){
    panel.replaceChildren(h('label.size-choice',{},'3D resolution',mode),
      h('label.size-choice',{},'Sharpening',strength),note,
      sizePicker('text','Reading text'),sizePicker('scale','Menu controls'),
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
