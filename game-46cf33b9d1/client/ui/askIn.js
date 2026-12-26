/** Somebody has typed in our number. Over everything on the menu; in a raid it waits on the pause screen, so it is never in the way of a fight. */
import { h } from './dom.js';
import { ui } from '../audio.js';

export function askIn(root, check, { busy }) {
  let say; const answer = new Promise((r) => { say = r; });
  const el = h('div.askin', { role: 'alertdialog' }, h('b', {}, 'Somebody wants to join your squad'), h('p', {}, 'Your friend\'s screen shows a check number. Let them in if it is ', h('strong', {}, check), '. If it is anything else, it is not them.'),
    h('div', {}, h('button.go', { onclick: () => say(true) }, 'Let them in'), h('button', { onclick: () => say(false) }, 'No')));
  root.append(el); ui('good'); busy();
  return { answer, close: () => el.remove() };
}
