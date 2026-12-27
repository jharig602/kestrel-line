import { movementPanel } from './movement.js';
import { h } from './dom.js';

// Confirm on a different button so a double tap on Give up cannot forfeit the kit.
export function raidMenu({ local, resume, leave, volume, setVolume, aimSetting, editControls, pads, full, onMovement }) {
  const screen = h('div.pause');
  const level = h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: volume,
    oninput: e => setVolume(Number(e.target.value)) });
  const show = () => screen.replaceChildren(
    h('h2', {}, 'The raid does not wait'),
    h('button.go', { onclick: resume }, 'Carry on'),
    h('button', { onclick: confirmLeave }, 'Give up'),
    ...(full ? [full] : []), h('button.movement-open', { onclick: () => screen.replaceChildren(movementPanel(onMovement), h('button.go',{onclick:show},'Back')) }, 'Movement'), h('button', { onclick: pads }, 'Controller'), h('div.lab', {}, 'Volume', level), ...(aimSetting ? [aimSetting, h('button', { onclick: editControls }, 'Edit controls')] : []));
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
