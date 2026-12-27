import { settings } from './settings.js';
import { h } from './dom.js';

// Confirm on a different button so a double tap on Give up cannot forfeit the kit.
export function raidMenu({ local, resume, leave, aimSetting, editControls, pads, full, onMovement }) {
  const screen = h('div.pause');
  const show = () => screen.replaceChildren(
    h('h2', {}, 'The raid does not wait'),
    h('button.go', { onclick: resume }, 'Carry on'),
    h('button', { onclick: confirmLeave }, 'Give up'),
    ...(full ? [full] : []), h('button.settings-open',{onclick:()=>screen.replaceChildren(
      settings({pads,editControls:aimSetting?editControls:null,aimSetting,onMovement}),
      h('button.go',{onclick:show},'Back'))},'Settings'));
  function confirmLeave() {
    screen.replaceChildren(
      h('h2', {}, 'Leave this raid?'),
      h('div', {}, local ? 'You will lose the loot from this run.' : 'You will lose the gear and loot you are carrying.'),
      h('button.go', { onclick: resume }, 'Stay in raid'),
      h('button.hot', { onclick: leave }, 'Confirm and leave'));
  }
  show();
  return screen;
}
