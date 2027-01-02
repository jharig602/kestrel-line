/** Which side somebody is on. Asked once, before their first raid. Equal in every way but the cloth, the tag and the name. */
import { h } from './dom.js';
import { factionBadge } from './factionBadge.js';

const SIDES = [
  ['viper', 'Viper', 'Hired by the railway’s old partners. Olive and sand uniforms.', 'Known on the Line from the first winter.'],
  ['hawk', 'Hawk', 'Contractors from across the border. Slate blue uniforms.', 'They hold Hawksgate, a walled town on the far side.'],
];
export function sideChoice(pick) {
  let busy = false;
  const go = async (id) => { if (busy) return; busy = true; try { await pick(id); } finally { busy = false; } };
  return h('div.side-choice', {}, h('h3', {}, 'Choose your side'),
    h('p', {}, 'Both start with the same gear, prices and jobs. You keep this side for the whole game.'),
    h('div.side-cards', {}, SIDES.map(([id, name, who, where]) => h('button.side-card.' + id, { onclick: () => go(id) },
      factionBadge(name, 96), h('b', {}, name), h('span', {}, who), h('small', {}, where)))),
    h('p.hint', {}, 'Weasels are the locals. You can go in as one of them too, whichever side you pick.'));
}
