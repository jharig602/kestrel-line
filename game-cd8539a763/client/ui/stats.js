import { ownSide } from './mySide.js';
import { rankOf } from '../../shared/data/ranks.js';
/**
 * How your raids have gone. Everything on this page comes out of the raid log the server keeps
 * (server/record.js); nothing here is worked out twice, so the page and the exported file agree.
 */

import { h, mk, clock } from './dom.js';
import { icon } from './icons.js';
import { partName } from './inv.js';
import { itemDef, hasItem } from '../../shared/items/registry.js';
import { mapDef, mapIds } from '../../shared/world/maps/index.js';
import { counted, sums, sideOf, SIDES, partyOf, running, WHY } from '../../shared/data/raidlog.js';
import { kindName } from '../kinds.js';
import { heatPanel, routePicture } from './whereabouts.js';

const whole = (n) => Math.round(n || 0).toLocaleString('en-US');
const pc = (n, of) => (of ? `${Math.round(100 * n / of)}%` : '-');
const place = (id) => (mapIds().includes(id) ? mapDef(id).name : id);
const thing = (id) => (id && hasItem(id) ? itemDef(id).name : null);
const RESULT = { extracted: 'Got out', killed: 'Killed', missing: 'Left behind', unfinished: 'Cut off' };
const ended = (r) => (r.gaveUp ? 'Gave up' : r.away ? 'Lost connection' : RESULT[r.how] || r.how);
const long = (s) => (s < 60 ? `${Math.round(s || 0)} s` : s < 3600 ? `${Math.floor(s / 60)} min` : `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min`);
const day = (at) => new Date(at).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

/** `st` keeps which side and map are picked and which raid is open, so a redraw leaves the page as it was. */
export function statsPage(data, st, { redraw, save, copy, picture, prepare, archived, reviewRaid }) {
  if (!data) return h('div.stats.scroll', {}, h('p.sub', {}, 'Looking it up...'));
  const every = data.raids, maps = [...new Set(every.map((r) => r.map))];
  if (!maps.includes(st.only)) st.only = null;
  if (!SIDES[st.side]) st.side = null;
  const here = every.filter((r) => !st.only || r.map === st.only), some = here.filter((r) => !st.side || sideOf(r) === st.side), list = counted(some), s = sums(some);

  const pick = (key, k, name) => h(`button.small${st[key] === k ? '.on' : ''}`, { ariaPressed: String(st[key] === k), onclick: () => { st[key] = k; redraw(); } }, name);
  const head = h('div.stathead', {},
    h('div.picks', {}, pick('side', null, 'Combined'), Object.entries(SIDES).map(([k, name]) => pick('side', k, name))),
    h('div.picks', {}, [null, ...maps].map((m) => pick('only', m, m ? place(m) : 'All maps'))),
    h('div.picks', {}, h('button.small', { disabled: !every.length, onclick: save }, 'Save as a file'), h('button.small', { disabled: !every.length, onclick: copy }, 'Copy')));
  const t = data.totals, tile = (name, big, small) => h('div.tile', {}, h('span', {}, name), h('b', {}, big), h('em', {}, small));
  const ever = h('div.tiles.career-totals', {}, tile('Time played', long(data.time.played), 'with the game open'), tile('Time in raid', long(data.time.inRaid), data.time.played ? `${pc(data.time.inRaid, data.time.played)} of it` : ''),
    tile('Raids', whole(t.raids), `${t.out} out, ${t.died} killed, ${t.missing} left behind`), tile('Kills', whole(t.kills), `best haul ${mk(t.best)}`));
  // Two lives, and the one account they share.
  const two = data.sides, known = two.contractor.raids + two.scav.raids, rate = (r) => pc(r.out, r.out + r.died + r.missing), each = (name, f) => h('tr', {}, h('th', { scope: 'row' }, name), [two.contractor, two.scav, t].map((r) => h('td', {}, f(r))));
  const lives = h('div.panel', {}, h('h3', {}, ownSide()+' and Weasel careers'), h('table.sides', {}, h('thead', {}, h('tr', {}, h('td', {}, ''), [ownSide(), 'Weasel', 'Overall'].map((n) => h('th', { scope: 'col' }, n)))), h('tbody', {},
    h('tr', {}, h('th', { scope: 'row' }, 'Rank'), h('td', {}, rankOf(data.level)), h('td', {}, rankOf(data.scav.level)), h('td', {}, '-')),
    h('tr', {}, h('th', { scope: 'row' }, 'Level'), h('td', {}, data.level), h('td', {}, data.scav.level), h('td', {}, '-')),
    h('tr', {}, h('th', { scope: 'row' }, 'Reputation'), h('td', {}, '-'), h('td', {}, data.scav.rep), h('td', {}, '-')),
    each('Raids', (r) => whole(r.raids)), each('Got out', (r) => whole(r.out)), each('Survival rate', rate), each('Killed', (r) => whole(r.died)), each('Left behind', (r) => whole(r.missing)), each('Kills', (r) => whole(r.kills)), each('Best haul', (r) => mk(r.best)), each('In a row', (r) => whole(r.streak)))),
    t.raids > known && h('p.sub', {}, `${t.raids - known} raid${t.raids - known === 1 ? ' was' : 's were'} before the game wrote down which side you were on. ${t.raids - known === 1 ? 'It counts' : 'They count'} only in Overall.`));
  if (!every.length) return h('div.stats.scroll', {},
    h('div.records-intro',{},h('div',{},h('h2',{},t.raids?'No recent reports':'Your first raid'),
      h('p',{},'After each raid, review your route, hits, loot and survival here.')),
      prepare&&h('button.go',{onclick:prepare},'Prepare a raid')),
    t.raids>0&&ever,lives);

  // Both sides next to each other, and together. Time and loot are kept short, or it does not fit a phone.
  const cols = [['Combined', sums(here)], ...Object.entries(SIDES).map(([k, name]) => [name, sums(here.filter((r) => sideOf(r) === k))])];
  const line = (name, f) => h('tr', {}, h('th', { scope: 'row' }, name), cols.map(([, c]) => h('td', {}, c.raids ? f(c) : '-')));
  const sides = !st.side && h('div.panel', {}, h('h3', {}, `An average raid, side by side${st.only ? `, ${place(st.only)}` : ''}`),
    h('table.sides', {}, h('thead', {}, h('tr', {}, h('td', {}, ''), cols.map(([name]) => h('th', { scope: 'col' }, name)))), h('tbody', {},
      line('Raids', (c) => whole(c.raids)), line('Got out', (c) => `${c.out} (${pc(c.out, c.raids)})`), line('Killed', (c) => whole(c.died)), line('Left behind', (c) => whole(c.missing)),
      line('Time in all', (c) => long(c.total)), line('Average time', (c) => clock(c.seconds)), line('Average steps', (c) => whole(c.steps)), line('Accuracy', (c) => (c.accuracy ? pc(c.accuracy, 1) : '-')),
      line('Average damage dealt', (c) => whole(c.dealt)), line('Average damage taken', (c) => whole(c.taken)), line('Average kills', (c) => c.kills.toFixed(1)), line('Average loot', (c) => mk(c.found)), line('Best loot', (c) => mk(c.best)))),
    h('p.sub', {}, 'Finished raids only. Giving up, losing the connection and closing the page do not count here.'));

  const crowd = some.filter((r) => partyOf(r) > 1), pair = [['Alone', sums(some.filter((r) => partyOf(r) === 1))], ['In a squad', sums(crowd)]];
  const row2 = (name, f) => h('tr', {}, h('th', { scope: 'row' }, name), pair.map(([, c]) => h('td', {}, c.raids ? f(c) : '-')));
  const together = counted(crowd).length > 0 && h('div.panel', {}, h('h3', {}, 'Alone, and with friends'), h('table.sides', {}, h('thead', {}, h('tr', {}, h('td', {}, ''), pair.map(([name]) => h('th', { scope: 'col' }, name)))), h('tbody', {},
    row2('Raids', (c) => whole(c.raids)), row2('Got out', (c) => `${c.out} (${pc(c.out, c.raids)})`), row2('Average time', (c) => clock(c.seconds)), row2('Average kills', (c) => c.kills.toFixed(1)), row2('Average loot', (c) => mk(c.found)))),
    h('p.sub', {}, `In a squad you went down ${pair[1][1].downs.toFixed(1)} times a raid and got a friend up ${pair[1][1].lifts.toFixed(1)} times.${pair[1][1].mates ? ` A friend's bullet killed you ${pair[1][1].mates === 1 ? 'once' : `${pair[1][1].mates} times`}.` : ''}`));

  const total = (key) => list.reduce((n, r) => n + (r[key] || 0), 0);
  const kills = list.reduce((n, r) => n + r.kills.length, 0);
  const tiles = h('div.tiles', {},
    tile('Got out', pc(s.out, s.raids), `${s.out} of ${s.raids} raids`), tile('Time in raid', clock(s.seconds), `${long(total('seconds'))} in all`),
    tile('Steps', whole(s.steps), `${(total('metres') / 1000).toFixed(1)} km in all`), tile('Accuracy', s.accuracy ? pc(s.accuracy, 1) : '-', `${whole(total('hits'))} of ${whole(total('shots'))} shots`),
    tile('Damage dealt', whole(s.dealt), `${whole(total('dealt'))} in all`), tile('Damage taken', whole(s.taken), `${whole(total('taken'))} in all`),
    tile('Kills', s.kills.toFixed(1), `${kills} in all`), tile('Loot', mk(s.found), `best ${mk(s.best)}`));

  const died = list.filter((r) => r.how === 'killed'), n = {};
  for (const r of died) { const k = r.by?.mate ? 'a friend' : r.by ? kindName(r.by) || 'somebody' : 'bleeding out'; n[k] = (n[k] || 0) + 1; }
  const deaths = died.length > 0 && h('div.panel', {}, h('h3', {}, 'What kills you'),
    Object.entries(n).sort((a, b) => b[1] - a[1]).map(([k, c]) => h('div.skill', {}, h('span', {}, k[0].toUpperCase() + k.slice(1)), h('i', {}, h('u', { style: `width:${c / died.length * 100}%` })), h('em', {}, c))),
    h('p.sub', {}, `From ${Math.round(s.metres)} m on average. ${s.unseen} of ${died.length} by somebody you could not see.`));

  const ran = running(some), smooth = ran && h('div.panel', {}, h('h3', {}, 'How smoothly it ran'),
    h('div.lines', {}, line2('Frames a second', whole(ran.fps)), line2('At its slowest', whole(ran.low)), line2('Time under 40', `${whole(ran.slow)}%`), line2('Skips a minute', ran.skips.toFixed(1)), line2('Longest skip', `${whole(ran.worst)} ms`), line2('Late news a minute', ran.late.toFixed(1))),
    h('p.sub', {}, `${ran.by.length ? `Skips mostly come from ${WHY[ran.by[0][0]] || 'something else'}. ` : ''}From ${ran.raids} raid${ran.raids === 1 ? '' : 's'} on this device. The saved file has the details, with the name of the graphics chip.`));

  const row = (r) => {
    const open = st.open === r.at, done = r.how !== 'unfinished';
    const report=done&&reviewRaid&&archived?.has(r.at);
    const toggle=()=>{st.open=open?null:r.at;redraw();};
    const summary={ariaExpanded:String(open),onclick:toggle};
    return h(`div.raid${r.how === 'extracted' ? '.out' : ''}${open ? '.open' : ''}`, {},
      h('div.raid-entry',{},
        h('button.raid-row',report?{'aria-haspopup':'dialog',onclick:e=>reviewRaid(r,e.currentTarget)}:summary,
          h('b',{},ended(r),h('small',{},report?'Full report  ›':open?'Hide summary':'Summary  ⌄')), h('span', {}, `${place(r.map)}${r.role === 'scav' ? ', as a Weasel' : ''}`, r.journey && h('small', {}, `Journey ${r.journey.id} · Leg ${r.journey.leg}${r.journey.bonus ? ' · +'+r.journey.bonus+'% XP' : ''}`)), h('span', {}, done ? clock(r.seconds) : ''), h('span', {}, done ? `${r.kills.length} kill${r.kills.length === 1 ? '' : 's'}` : ''), h('span', {}, done ? mk(r.found) : ''), h('em', {}, day(r.at))),
        report&&h('button.raid-summary',{...summary,title:'Show or hide raid summary','aria-label':'Summary · '+place(r.map)+' · '+day(r.at)},open?'−':'+')),
      open && detail(r));
  };
  return h('div.stats.scroll', {}, head, !st.side && [h('div.lab', {}, 'Since the beginning, both sides'), ever, !st.only && lives], h('div.lab', {}, `An average ${st.side ? `${SIDES[st.side].toLowerCase()} ` : ''}raid${st.only ? `, ${place(st.only)}` : ''}`), tiles, heatPanel(some, st, { redraw, picture }), sides, together, deaths, smooth, h('div.panel', {}, h('h3', {}, st.side ? `${SIDES[st.side]} raids` : 'Raids'), !some.length && h('p.sub', {}, 'None yet.'), !!some.length&&h('p.sub',{},'Select a raid to review it. Full reports are saved on this device. Older raids may have a summary only.'), h('div.raids', {}, [...some].reverse().slice(0, st.show).map(row)), some.length > st.show && h('button.small', { onclick: () => { st.show += 100; redraw(); } }, `Show more (${some.length - st.show} older)`)));
}

const line2 = (a, v) => h('div', {}, h('span', {}, a), h('b', {}, v));

/** How it went for whoever went in with you. */
const DID = { extracted: 'Got out', killed: 'Killed', missing: 'Left behind', 'in raid': 'Still in there' };
const crew = (mates) => h('div.crewtable', {}, h('table.sides', {}, h('thead', {}, h('tr', {}, ['Teammate', 'Result', 'Kills', 'Dealt', 'Taken', 'Downs', 'Loot'].map((n) => h('th', { scope: 'col' }, n)))),
  h('tbody', {}, mates.map((m) => h('tr', {}, h('th', { scope: 'row' }, m.name, m.hired && h('small', {}, ' hired')), [DID[m.how] || m.how, m.kills, whole(m.dealt), whole(m.taken), m.downs, m.hired ? '-' : mk(m.found)].map((v, i) => h(i === 0 && (m.how === 'killed' || m.how === 'missing') ? 'td.lost' : 'td', {}, v)))))));

function detail(r) {
  if (r.how === 'unfinished') return h('div.detail', {}, h('p', {}, 'The page was closed, or the game stopped, before this one was over.'));
  const b = r.by, gun = b && thing(b.gun);
  const line = line2;
  return h('div.detail', {},
    b && h('p', {}, b.kind==='landmine' ? 'Killed by a border mine.' : b.kind==='sniper' ? 'Shot by a perimeter sniper.' : b.kind === 'self' ? `${b.bled ? 'Bled out after' : 'Killed by'} your own grenade.` : `${b.bled ? 'Bled out after a hit' : 'Killed'} by ${b.mate ? 'a friend' : KIND_NAME[b.kind] ? `a ${KIND_NAME[b.kind]}`.replace('a another', 'another') : 'somebody'} from ${b.metres} m${gun ? ` with a ${gun}` : ''}${b.part ? `, in the ${partName(b.part).toLowerCase()}` : ''}. ${b.seen ? 'You could see them.' : 'You could not see them.'}`),
    h('div.lines', {}, line('Steps', `${whole(r.steps)} (${whole(r.metres)} m)`), line('Accuracy', r.shots ? `${pc(r.hits, r.shots)} of ${r.shots} shots` : 'No shots'), line('Damage dealt', whole(r.dealt)), line('Damage taken', whole(r.taken)),
      line('First hurt', r.firstHurt === null || r.firstHurt === undefined ? 'Never' : `after ${clock(r.firstHurt)}`), line('After you at once', r.hunted ?? 0), line('Healed', whole(r.healed)), line('Searched', r.opened ?? 0), line('Experience', `+${r.xp ?? 0}`), partyOf(r) > 1 && line('Squad', `${partyOf(r)} of you`), partyOf(r) > 1 && line('Went down', r.downs || 0), partyOf(r) > 1 && line('Friends got up', r.lifts || 0), r.ran && line('Frames a second', `${whole(r.ran.fps)}, slowest ${whole(r.ran.low)}`), r.ran && line('Skips', r.ran.skips ? `${whole(r.ran.skips)}, longest ${whole(r.ran.worst)} ms` : 'None'), line('Went in with', `${thing(r.took?.gun) || 'no gun'}, ${mk(r.took?.worth || 0)}`)),
    r.mates?.length > 0 && crew(r.mates), routePicture(r),
    r.kills.length > 0 && h('p', {}, `Your kills: ${r.kills.map((k) => `${kindName(k) || 'somebody'} at ${clock(k.t || 0)} from ${k.m} m`).join(', ')}.`),
    r.loot?.length > 0 && h('div.found', {}, r.loot.filter(([id]) => thing(id)).map(([id, n]) => h('span', {}, h('i', { style: `background-image:url(${icon(id)})` }), `${thing(id)}${n > 1 ? ` x${n}` : ''}`))));
}
