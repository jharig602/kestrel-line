import { h } from './dom.js';
import { threatText } from '../../shared/data/threat.js';

export function briefing(def, number) {
  const light = { dusk: 'Dusk', night: 'Night', dark: 'Underground' }[def.light];
  const heading = h('h1', {}, def.name);
  const details = h('div.brief-meta', {}, light, h('i'), def.minutes + ' min', h('i'),
    h('span', {title:'Danger ' + def.danger + ' of 3'}, '◆'.repeat(def.danger) + '◇'.repeat(3 - def.danger)));
  return h('section.briefing.' + def.id, {}, h('div.route-art'), h('div.brief-copy', {},
    h('div.route-kicker', {}, 'Raid briefing', h('b', {}, 'Route ' + String(number).padStart(2,'0'))),
    heading, details, h('p.brief-who', {}, threatText(def).map((t, i) => h(i ? 'span' : 'b', {}, t))), h('p', {}, def.blurb)));
}
