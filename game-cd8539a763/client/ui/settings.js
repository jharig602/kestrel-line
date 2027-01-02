import { canInstall, installApp } from '../installApp.js';
import { layoutPanel } from './hudLayout.js';
import { displayPanel } from './display.js';
import { h } from './dom.js';
import { movementPanel } from './movement.js';
import { canLock, wantsLock, setLock } from '../mouseLock.js';
import { audio, setVolume, setBus, ui } from '../audio.js';
import { stepsRow } from './firstSteps.js';
import { faults } from '../faults.js';

const channels=[
  ['volume','Game volume',.7],['handling','Gear / actions',.85],['environment','Environment',1],
  ['soundtrack','All music',1],
  ['music','Menu and Bivouac',.35],
  ['deploy','Loading into raid',.35],['results','Raid results',.35],
  ['boss','Bosses / Events',.17]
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
  const b=h('button',{type:'button',onclick:()=>{setLock(!wantsLock());ui('toggle');draw();}});
  function draw() {
    const on=wantsLock();
    b.textContent='Keep the mouse in the window · '+(on?'On':'Off');
    b.setAttribute('aria-pressed',String(on));
  }
  draw();
  return [b,h('p',{},'For more than one screen. In a raid the mouse cannot leave the game. Esc, the bag and the map let it go.')];
}

/** Only where the browser offers it, and not in the app itself. */
function installRow() {
  if(!canInstall())return null;
  const b=h('button',{type:'button',onclick:async()=>{
    b.disabled=true;
    const yes=await installApp();
    b.textContent=yes?'Installed':'Not installed';
  }},'Install as an app');
  return h('div.settings-input',{},b,h('p',{},'Its own window and icon, with nothing to download. It keeps the save you have in this browser.'));
}

/** Only there once something has gone wrong. Nothing is sent: they copy it and pass it on themselves. */
function problemRow() {
  const f=faults(); if(!f.count)return null;
  const says=h('p',{},'The game noted '+f.count+(f.count===1?' problem':' problems')+' on this device. The report has no names or save numbers in it, and nothing is sent by itself.');
  const copy=h('button',{onclick:async()=>{
    const text=f.text(navigator.userAgent+' '+innerWidth+'x'+innerHeight);
    try{await navigator.clipboard.writeText(text);copy.textContent='Copied';}
    catch{says.replaceWith(h('textarea',{readonly:true,rows:8},text));}
  }},'Copy problem report');
  const row=h('div.settings-input',{},copy,h('button',{onclick:()=>{f.clear();row.remove();}},'Clear'),says);
  return row;
}

export function settings({pads,editControls,onMovement,aimSetting,raids}) {
  const group=h('div.settings-tabs'),page=h('div.settings-content');
  const views={
    Audio:mixer,Display:displayPanel,HUD:layoutPanel,
    Movement:()=>movementPanel(onMovement),
    Controls:()=>h('div.settings-input',{},
      h('button.go',{onclick:pads},'Controller settings  ›'),
      h('p',{},'Set up your controller, bindings and aim assist.'),
      !editControls && canLock() && mouseRow(),
      aimSetting,editControls && h('button',{onclick:editControls},'Edit touch controls  ›'),
      stepsRow(raids),
      installRow(),
      !editControls && h('p',{},'Keyboard defaults · Shift to sprint, C to crouch and X to go prone. Change Hold or Toggle under Movement.'),
      problemRow())
  };
  function select(name) {
    for(const btn of group.children)btn.setAttribute('aria-pressed',String(btn.value===name));
    page.replaceChildren(views[name]());
    page.scrollTop=0;
  }
  for(const name of Object.keys(views))group.append(h('button',{value:name,onclick:()=>{ui('click');select(name);}},name));
  select('Audio');
  return h('section.settings',{},h('h3',{},'Settings'),group,page);
}
