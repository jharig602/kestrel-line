/** The strip under a raid report: up to three things one more raid could finish, and where. shared/data/closest.js picks them. */
import { h } from './dom.js';
import { goalLine } from './menu.js';
import { itemDef } from '../../shared/items/registry.js';
import { mapDef } from '../../shared/world/maps/index.js';
import { quest } from '../../shared/data/quests.js';
import { mk } from './dom.js';

const n = (x) => Math.floor(x).toLocaleString('en-US'), more = (k) => (k ? ` · and ${k} more step${k > 1 ? 's' : ''}` : '');
const SAY = {
  job: (r) => [r.name, `${goalLine(quest(r.id).goals[r.i])}${r.need > 1 ? ` · ${n(r.have)} of ${n(r.need)}` : ''}${more(r.more)}`],
  mission: (r) => [r.name, `${r.text}${r.need > 1 ? ` · ${n(r.have)} of ${n(r.need)}` : ''}`],
  build: (r) => [`${r.name} ${['I', 'II', 'III', 'IV', 'V'][r.level - 1] || r.level}`, `Still needs ${r.items.map(([id, k]) => `${k} × ${itemDef(id).name}`).join(', ')}${r.more ? ` and ${r.more} more` : ''}`],
  level: (r) => [`Level ${r.level}`, `${n(r.need - r.have)} XP to go`],
};

/** `onGo(map)` opens the way in with that map picked. Without it, where a squad chooses together, the map is only named. */
export function nextRaid(next, role, onGo) {
  if (!next?.rows?.length) return null;
  const map = next.map && mapDef(next.map), helps = next.rows.filter((r) => r.here && r.kind === 'job').length;
  return h('section.next-raid', { 'aria-label': 'One more raid' }, h('h3', {}, 'One', h('br'), 'more raid'),
    h('ul', {}, next.rows.map((r) => { const [name, text] = SAY[r.kind](r); return h('li', { title: `${name}: ${text}` }, h('b', {}, name), h('span', {}, text), h('i', { style: `--done:${Math.round(r.frac * 100)}%` })); })),
    !map ? null : onGo ? h('button.go', { onclick: () => onGo(next.map) }, `${map.name}  ›`) : h('strong', {}, helps ? `Best on ${map.name}` : map.name));
}
