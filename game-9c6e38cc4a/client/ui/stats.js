/**
 * How your raids have gone. Everything on this page comes out of the raid log the server keeps
 * (server/record.js); nothing here is worked out twice, so the page and the exported file agree.
 */

import { h, mk, clock } from './dom.js';
import { icon } from './icons.js';
import { partName } from './inv.js';
import { itemDef, hasItem } from '../../shared/items/registry.js';
import { mapDef, mapIds } from '../../shared/world/maps/index.js';
import { counted, sums } from '../../shared/data/raidlog.js';
import { KIND_NAME } from '../kinds.js';

const whole = (n) => Math.round(n || 0).toLocaleString('en-US');
const pc = (n, of) => (of ? `${Math.round(100 * n / of)}%` : '-');
const place = (id) => (mapIds().includes(id) ? mapDef(id).name : id);
const thing = (id) => (id && hasItem(id) ? itemDef(id).name : null);
const RESULT = { extracted: 'Got out', killed: 'Killed', missing: 'Left behind', unfinished: 'Cut off' };
const ended = (r) => (r.gaveUp ? 'Gave up' : r.away ? 'Lost connection' : RESULT[r.how] || r.how);
const day = (at) => new Date(at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/** `st` keeps which map is picked and which raid is open, so a redraw leaves the page as it was. */
export function statsPage(data, st, { redraw, save, copy }) {
  if (!data) return h('div.stats.scroll', {}, h('p.sub', {}, 'Looking it up...'));
  const every = data.raids, maps = [...new Set(every.map((r) => r.map))];
  if (!maps.includes(st.only)) st.only = null;
  const some = every.filter((r) => !st.only || r.map === st.only), list = counted(some), s = sums(some);

  const head = h('div.stathead', {},
    h('div.picks', {}, [null, ...maps].map((m) => h(`button.small${st.only === m ? '.on' : ''}`, { onclick: () => { st.only = m; redraw(); } }, m ? place(m) : 'All maps'))),
    h('div.picks', {}, h('button.small', { disabled: !every.length, onclick: save }, 'Save as a file'), h('button.small', { disabled: !every.length, onclick: copy }, 'Copy')));
  if (!some.length) return h('div.stats.scroll', {}, head, h('p.sub', {}, 'Every raid you go on from now on is written down here: how long you lasted, how far you walked, what you hit, what hit you, and what you found.'));

  const total = (key) => list.reduce((n, r) => n + (r[key] || 0), 0), tile = (name, big, small) => h('div.tile', {}, h('span', {}, name), h('b', {}, big), h('em', {}, small));
  const kills = list.reduce((n, r) => n + r.kills.length, 0);
  const tiles = h('div.tiles', {},
    tile('Got out', pc(s.out, s.raids), `${s.out} of ${s.raids} raids`), tile('Time', clock(s.seconds), `${(total('seconds') / 3600).toFixed(1)} hours in all`),
    tile('Steps', whole(s.steps), `${(total('metres') / 1000).toFixed(1)} km in all`), tile('Accuracy', s.accuracy ? pc(s.accuracy, 1) : '-', `${whole(total('hits'))} of ${whole(total('shots'))} shots`),
    tile('Damage dealt', whole(s.dealt), `${whole(total('dealt'))} in all`), tile('Damage taken', whole(s.taken), `${whole(total('taken'))} in all`),
    tile('Kills', s.kills.toFixed(1), `${kills} in all`), tile('Loot', mk(s.found), `best ${mk(Math.max(0, ...list.map((r) => r.found || 0)))}`));

  const died = list.filter((r) => r.how === 'killed'), n = {};
  for (const r of died) { const k = r.by ? KIND_NAME[r.by.kind] || 'somebody' : 'bleeding out'; n[k] = (n[k] || 0) + 1; }
  const deaths = died.length > 0 && h('div.panel', {}, h('h3', {}, 'What kills you'),
    Object.entries(n).sort((a, b) => b[1] - a[1]).map(([k, c]) => h('div.skill', {}, h('span', {}, k[0].toUpperCase() + k.slice(1)), h('i', {}, h('u', { style: `width:${c / died.length * 100}%` })), h('em', {}, c))),
    h('p.sub', {}, `From ${Math.round(s.metres)} m on average. ${s.unseen} of ${died.length} by somebody you could not see.`));

  const row = (r) => {
    const open = st.open === r.at, done = r.how !== 'unfinished';
    return h(`div.raid${r.how === 'extracted' ? '.out' : ''}${open ? '.open' : ''}`, {},
      h('button', { ariaExpanded: String(open), onclick: () => { st.open = open ? null : r.at; redraw(); } }, h('b', {}, ended(r)), h('span', {}, `${place(r.map)}${r.role === 'scav' ? ', as a local' : ''}`), h('span', {}, done ? clock(r.seconds) : ''), h('span', {}, done ? `${r.kills.length} kill${r.kills.length === 1 ? '' : 's'}` : ''), h('span', {}, done ? mk(r.found) : ''), h('em', {}, day(r.at))),
      open && detail(r));
  };
  return h('div.stats.scroll', {}, head, h('div.lab', {}, 'An average raid'), tiles, deaths, h('div.panel', {}, h('h3', {}, 'Raids'), h('div.raids', {}, [...some].reverse().slice(0, 60).map(row))));
}

function detail(r) {
  if (r.how === 'unfinished') return h('div.detail', {}, h('p', {}, 'The page was closed, or the game stopped, before this one was over.'));
  const b = r.by, gun = b && thing(b.gun);
  const line = (a, v) => h('div', {}, h('span', {}, a), h('b', {}, v));
  return h('div.detail', {},
    b && h('p', {}, `${b.bled ? 'Bled out after a hit' : 'Killed'} by ${KIND_NAME[b.kind] ? `a ${KIND_NAME[b.kind]}`.replace('a another', 'another') : 'somebody'} from ${b.metres} m${gun ? ` with a ${gun}` : ''}${b.part ? `, in the ${partName(b.part).toLowerCase()}` : ''}. ${b.seen ? 'You could see them.' : 'You could not see them.'}`),
    h('div.lines', {}, line('Steps', `${whole(r.steps)} (${whole(r.metres)} m)`), line('Accuracy', r.shots ? `${pc(r.hits, r.shots)} of ${r.shots} shots` : 'No shots'), line('Damage dealt', whole(r.dealt)), line('Damage taken', whole(r.taken)),
      line('First hurt', r.firstHurt === null || r.firstHurt === undefined ? 'Never' : `after ${clock(r.firstHurt)}`), line('After you at once', r.hunted ?? 0), line('Healed', whole(r.healed)), line('Searched', r.opened ?? 0), line('Experience', `+${r.xp ?? 0}`), line('Went in with', `${thing(r.took?.gun) || 'no gun'}, ${mk(r.took?.worth || 0)}`)),
    r.kills.length > 0 && h('p', {}, `Your kills: ${r.kills.map((k) => `${KIND_NAME[k.kind] || 'somebody'} at ${clock(k.t || 0)} from ${k.m} m`).join(', ')}.`),
    r.loot?.length > 0 && h('div.found', {}, r.loot.filter(([id]) => thing(id)).map(([id, n]) => h('span', {}, h('i', { style: `background-image:url(${icon(id)})` }), `${thing(id)}${n > 1 ? ` x${n}` : ''}`))));
}
