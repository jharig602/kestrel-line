import { SIM } from '../../shared/tuning.js';
import { label, style } from '../padmap.js';
import { h, clock, mk } from './dom.js';
import { healthTotals } from './healthBars.js';
import { injuryBadge, injuryGroups, injuryRows } from './injuryStatus.js';
import { cap } from './padGlyph.js';
import { routeRange } from './exfil.js';
import { atRisk, jobsHere, waysOut } from './pauseFacts.js';
import { settings } from './settings.js';
import { squadList } from './squad.js';

const EVERY = 250, FRESH = 5000, JOBS = 4, EXITS = 5;       // ms between looks, ms a hit is news, and how many of each there is room for
const some = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/**
 * Esc in a raid. The raid goes on behind it, so Carry on is always the first thing here and one press away.
 * `info()` is how things stand, asked for four times a second. `go` closes this and opens the map, the jobs or the bag.
 * What is redrawn has no buttons in it: a button that is replaced under a finger or a pointer is a press that goes nowhere.
 */
export function raidMenu({ local, resume, leave, aimSetting, editControls, pads, full, onMovement, info, go, touch, raids }) {
  const screen = h('div.pause.raid-pause', { role: 'dialog', 'aria-label': 'Raid menu' });
  const time = h('b'), bar = h('i'), place = h('span'), warning = h('div.pause-warning', { role: 'status' });
  const you = h('section'), out = h('section'), jobs = h('section.wide'), team = h('section.wide');
  let home = true, seen = -Infinity, keyed;
  const keys = [];
  /** The key that does this without coming here. On a controller they only work out in the raid, and the line under them says so. */
  const shortcut = (text, job, key, onclick) => { const at = h('span.pause-key'); if (job) keys.push([at, job, key]); return h('button', { type: 'button', onclick }, h('span', {}, text), at); };
  const hints = h('p.pause-hint', {}, 'The buttons shown work out in the raid');
  function drawKeys() {
    const now = `${label('map')}${style()}`; if (now === keyed) return; keyed = now;
    for (const [at, job, key] of keys) { const pad = label(job); at.replaceChildren(...(pad ? [cap(pad)] : key && !touch ? [h('kbd', {}, key)] : [])); }
    hints.hidden = !label('map');
  }

  function openSettings(tab) {
    home = false;
    const panel = settings({ pads, editControls: aimSetting ? editControls : null, aimSetting, onMovement, raids });
    screen.replaceChildren(panel, h('button.go', { onclick: show }, 'Back'));
    if (tab) [...panel.querySelectorAll('.settings-tabs button')].find((b) => b.value === tab)?.click();
  }
  // Confirm on a different button so a double tap on Give up cannot forfeit the kit.
  function confirmLeave() {
    home = false;
    const risk = !local && atRisk(info?.().inv, info?.().insured);
    screen.replaceChildren(h('div.pause-leave', {},
      h('h2', {}, 'Leave this raid?'),
      h('p', {}, local ? 'You will lose the loot from this run.' : 'You will lose the gear and loot you are carrying.'),
      risk && h('ul', {},
        h('li.lost', {}, h('b', {}, 'Lost'), `${some(risk.lost, 'item')}, worth about ${mk(risk.worth)}`),
        h('li.back', {}, h('b', {}, 'Insured'), risk.insured ? `${risk.insured} of those. Marchetti sends back what nobody took` : 'None of it'),
        h('li.safe', {}, h('b', {}, 'Secure container'), risk.safe ? `${some(risk.safe, 'item')} you keep` : 'Empty')),
      h('button.go', { onclick: resume }, 'Stay in raid'),
      h('button.hot', { onclick: leave }, 'Confirm and leave')));
  }

  function look(s, now) {
    const left = Math.max(0, s.left * SIM.DT), hit = now - s.hitAt < FRESH;
    time.textContent = clock(left); time.className = left < 180 ? 'late' : '';
    bar.style.width = `${s.total ? Math.min(100, 100 * s.left / s.total) : 0}%`;
    place.textContent = s.place;
    const says = hit ? 'You are being hit' : 'The raid keeps going while this is open';
    if (warning.textContent !== says) warning.textContent = says;
    screen.classList.toggle('under-fire', hit);

    const hp = healthTotals(s.health), wounds = injuryGroups(injuryRows(s.health));
    const meter = (name, n, text = `${n}%`) => h(`div.pause-meter${n < 30 ? '.bad' : n < 60 ? '.warn' : ''}`, {}, h('span', {}, name), h('i', {}, h('u', { style: `width:${n}%` })), h('b', {}, text));
    you.replaceChildren(h('h3', {}, 'You'), ...(hp ? [meter('Health', Math.round(100 * hp.hp / hp.max), `${hp.hp}/${hp.max}`)] : []), ...(Number.isFinite(s.blood) ? [meter('Blood', Math.round(s.blood))] : []),
      meter('Food', Math.ceil(s.me.food ?? 100)), meter('Water', Math.ceil(s.me.water ?? 100)),
      h('div.pause-wounds', {}, wounds.length ? wounds.map((w) => injuryBadge(w.kind, w.parts, wounds.length < 3)) : h('small', {}, 'No injuries')));

    const ways = waysOut(s.exits, s.me, s.map.basement), open = ways.filter((e) => !e.blocked).length;
    out.replaceChildren(h('h3', {}, 'Exits', h('small', {}, `${open} of ${ways.length} open`)), ...ways.slice(0, EXITS).map((e) => h(`div.pause-exit${e.blocked ? '.shut' : ''}`, {},
      h('i', { style: `transform:rotate(${e.way}deg)` }, '↑'), h('b', {}, e.name, e.pinned && h('small', {}, ' tracked')),
      h('span', {}, `${routeRange(e,e.metres)}${e.floor > 0 ? ', upstairs' : e.floor < 0 ? ', below' : ''}`), h('em', {}, e.blocked || (e.cost ? mk(e.cost) : 'Free')))));

    const list = jobsHere(s.tasks);
    jobs.replaceChildren(h('h3', {}, 'Quests here', list.length > 0 && h('small', {}, `${list.filter((q) => q.met).length} of ${list.length} done`)),
      ...(list.length ? list.slice(0, JOBS).map((q) => h(`div.pause-job${q.met ? '.met' : ''}`, { 'data-track': q.story ? 'story' : q.side }, h('i', {}, q.met ? '✓' : q.story ? '★' : '◆'),
        h('b', {}, q.name), h('em', {}, q.count), h('span', {}, q.text))) : [h('small', {}, 'Nothing to do on this map')]),
      ...(list.length > JOBS ? [h('small', {}, `and ${list.length - JOBS} more in the journal`)] : []));

    team.hidden = !s.mates.length;
    if (s.mates.length) team.replaceChildren(h('h3', {}, 'Squad'), h('div.pause-team', {}, squadList(s.mates, s.me, s.map.basement)));
  }

  function show() {
    home = true; seen = -Infinity; keys.length = 0; keyed = undefined;
    const first = info?.();
    screen.replaceChildren(h('div.pause-card', {},
      h('header', {}, h('div', {}, h('h2', {}, first?.map.name || 'The raid does not wait'), place), first && h('div.pause-clock', {}, time, h('small', {}, 'left'), h('div', {}, bar))),
      warning,
      h('nav.pause-do', {},
        h('button.go', { onclick: resume }, 'Resume raid'),
        h('div.pause-links', {},
          go && shortcut('Map', 'map', 'M', go.map), go && shortcut('Tasks', null, null, go.journal), go && shortcut('Bag', 'bag', 'Tab', go.bag),
          shortcut('Controls', null, null, () => openSettings('Controls')), h('button.settings-open', { type: 'button', onclick: () => openSettings() }, 'Settings'), full),
        hints, h('button.pause-quit', { onclick: confirmLeave }, 'Give up')),
      first && h('div.pause-know', {}, you, out, jobs, team)));
    drawKeys(); if (first) look(first, performance.now());
  }
  /** Called with every picture. */
  screen.tick = (now) => { if (!home || !info || now - seen < EVERY) return; seen = now; drawKeys(); look(info(), now); };
  /** Esc, or back on a controller: one step at a time, and out of here from the first page. */
  screen.back = () => { if (home) resume(); else show(); };
  show();
  return screen;
}
