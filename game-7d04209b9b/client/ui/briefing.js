import { minuteAt, timeText, phase, terrain } from '../../shared/world/day.js';
import { h } from './dom.js';
import { threatText } from '../../shared/data/threat.js';

export function briefing(def, number) {
  const light = h('time.field-time', { title:'Local time · 8× speed' });
  light.tick = () => {
    const m = minuteAt(), label = timeText(m) + '  ' + (def.light === 'dark' ? 'Underground' : phase(m)+' · '+terrain(def.id));
    if (light.textContent !== label) light.textContent = label;
  };
  light.tick();
  const heading = h('h1', {}, def.name);
  const details = h('div.brief-meta', {}, light, h('i'), def.minutes + ' min', h('i'),
    h('span', {title:'Danger ' + def.danger + ' of 3'}, '◆'.repeat(def.danger) + '◇'.repeat(3 - def.danger)));
  return h('section.briefing.' + def.id, {}, h('div.route-art'), h('div.brief-copy', {},
    h('div.route-kicker', {}, 'Raid briefing', h('b', {}, 'Route ' + String(number).padStart(2,'0'))),
    heading, details, h('p.brief-who', {}, threatText(def).map((t, i) => h(i ? 'span' : 'b', {}, t))), h('p', {}, def.blurb)));
}
