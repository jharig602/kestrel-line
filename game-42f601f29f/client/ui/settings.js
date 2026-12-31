import { layoutPanel } from './hudLayout.js';
import { displayPanel } from './display.js';
import { h } from './dom.js';
import { movementPanel } from './movement.js';
import { canLock, wantsLock, setLock } from '../mouseLock.js';
import { audio, setVolume, setBus } from '../audio.js';

const channels=[
  ['volume','Game volume',.7],['handling','Gear / actions',.85],['soundtrack','All music',1],
  ['music','Lobby / Hideout',.35],['shelter','Bivouac',.35],
  ['deploy','Loading into raid',.35],['results','Raid results',.35],
  ['landscape','In raid',.12],['boss','Bosses / Events',.17]
];
function mixer() {
  const pane=h('div.mix-board');
  function row([key,name,defaultLevel]) {
    let last=audio[key]||defaultLevel;
    const value=h('output');
    const fader=h('input',{type:'range',min:0,max:100,step:1,'aria-label':name,
      oninput:()=>set(Number(fader.value)/100)});
    const mute=h('button',{onclick:()=>set(audio[key]?0:last)});
    function set(v) {
      if(audio[key])last=audio[key];
      if(key==='volume')setVolume(v);else setBus(key,v);
      draw();
    }
    function draw() {
      const n=Math.round(100*audio[key]);
      fader.value=n;
      value.textContent=n+'%';
      mute.setAttribute('aria-pressed',String(!n));
      mute.textContent=n?'Mute':'Restore';
      mute.setAttribute('aria-label',mute.textContent+' '+name);
      pane.classList.toggle('silent',!audio.soundtrack);
    }
    draw();
    return h('div.mix-line',{'data-mix':key},h('span',{},name),fader,value,mute);
  }
  pane.append(...channels.map(row),h('p',{},'Game volume affects all sound. Muting music keeps footsteps, gunfire and environmental sounds on.'));
  return pane;
}

function mouseRow() {
  const b=h('button',{type:'button',onclick:()=>{setLock(!wantsLock());draw();}});
  function draw() {
    const on=wantsLock();
    b.textContent='Keep the mouse in the window · '+(on?'On':'Off');
    b.setAttribute('aria-pressed',String(on));
  }
  draw();
  return [b,h('p',{},'For more than one screen. In a raid the mouse cannot leave the game. Esc, the bag and the map let it go.')];
}

export function settings({pads,editControls,onMovement,aimSetting}) {
  const group=h('div.settings-tabs'),page=h('div.settings-content');
  const views={
    Audio:mixer,Display:displayPanel,HUD:layoutPanel,
    Movement:()=>movementPanel(onMovement),
    Controls:()=>h('div.settings-input',{},
      h('button.go',{onclick:pads},'Controller settings  ›'),
      h('p',{},'Set up your controller, bindings and aim assist.'),
      !editControls && canLock() && mouseRow(),
      aimSetting,editControls && h('button',{onclick:editControls},'Edit touch controls  ›'),
      !editControls && h('p',{},'Keyboard defaults · Shift to sprint, C to crouch and X to go prone. Change Hold or Toggle under Movement.'))
  };
  function select(name) {
    for(const btn of group.children)btn.setAttribute('aria-pressed',String(btn.value===name));
    page.replaceChildren(views[name]());
    page.scrollTop=0;
  }
  for(const name of Object.keys(views))group.append(h('button',{value:name,onclick:()=>select(name)},name));
  select('Audio');
  return h('section.settings',{},h('h3',{},'Settings'),group,page);
}
