/**
 * Between saying you will go and being there: who you are, what shape you are in, what you carry and what you came for.
 * The map is built and the graphics made ready behind it, and only then does the raid begin, so nobody is waiting for you
 * while you read. Main.js drives it: `step()` as things get done, `hold()` until there has been time to read, `off()`.
 */
import { h } from './dom.js';
import { threatText } from '../../shared/data/threat.js';
import { icon } from './icons.js';
import { mapPlan } from './hud.js';
import { itemDef } from '../../shared/items/registry.js';
import { everyItem } from '../../shared/items/inventory.js';
import { mapDef, loadMap } from '../../shared/world/maps/index.js';
import { questsFor } from '../../shared/data/quests.js';
import { SKILLS, skillLevel } from '../../shared/data/traders.js';
import { whose, levelAs, coatOf } from '../../shared/data/sides.js';

/** Long enough to read, in seconds. A key or a tap goes in sooner. */
export const READ = 7;
const SLOTS = [['primary', 'In hand'], ['secondary', 'Second'], ['helmet', 'Head'], ['body', 'Body'], ['backpack', 'Back']];

/** `look` is the figure and the bars, `bar` how far to the next level, `line` turns a goal into words. */
export function loadingScreen(p, o, { look, bar, line }) {
  const scav = o.role === 'scav', side = scav ? 'scav' : 'contractor', me = whose(p, side), def = mapDef(o.map);
  const row = (it, where) => {
    const d = itemDef(it.id), worn = it.maxDurability && Math.round(it.durability / it.maxDurability * 100);
    return h('div.ld-item', {}, h('img', { src: icon(it.id, it), alt: '' }), h('div', {}, h('b', {}, d.name), h('span', {}, [where, it.mag !== undefined && d.type === 'weapon' && `${it.mag} loaded`, worn && `${worn}%`].filter(Boolean).join(' · '))));
  };
  const bits = new Map();
  if (!scav) for (const it of everyItem({ inv: { ...p.inv, equip: {} } })) bits.set(it.id, (bits.get(it.id) || 0) + (it.n || 1));
  const gear = scav ? [h('p', {}, `Borrowed kit: ${coatOf(p).name.toLowerCase()}. You find out what when you get there. Keep what you carry out.`)]
    : [...SLOTS.filter(([s]) => p.inv.equip[s]).map(([s, where]) => row(p.inv.equip[s], where)), bits.size > 0 && h('div.ld-bits', {}, [...bits].slice(0, 14).map(([id, n]) => h('span', { title: itemDef(id).name }, h('img', { src: icon(id), alt: itemDef(id).name }), n > 1 && h('em', {}, n))))];

  const jobs = questsFor(side).filter((q) => me.quests[q.id]?.s === 'active').map((q) => {
    const left = q.goals.map((g, i) => [g, me.quests[q.id].g[i], g.n || 1]).filter(([, have, n]) => have < n), here = left.filter(([g]) => !g.map || g.map === o.map);
    return { q, left: here.length ? here : left, here: here.length > 0 };
  }).filter((j) => j.left.length).sort((a, b) => b.here - a.here).slice(0, 4);
  // No ways out on it: which of them are open is settled when you arrive.
  const small = innerHeight <= 460, map = loadMap(o.map), stars = questsFor(side).filter((q) => me.quests[q.id]?.s === 'active').flatMap((q) => q.goals.filter((g, i) => g.zone && (!g.map || g.map === o.map) && me.quests[q.id].g[i] < (g.n || 1)));
  const plan = mapPlan(map, null, [], stars, small ? 4 : Math.max(8, Math.floor(Math.min(innerWidth * 0.5 / map.w, innerHeight * 0.5 / map.h))), small);
  const skills = scav ? [['Reputation', p.scav.rep], ['Wait for the next coat', `${coatOf(p).wait} min`]].map(([a, b]) => h('div.rec', {}, h('span', {}, a), h('b', {}, b)))
    : Object.entries(SKILLS).map(([id, k]) => { const l = skillLevel(p.skills[id] || 0, id); return h('div.skill', {}, h('span', {}, k.name), h('i', {}, h('u', { style: `width:${l * 10}%` })), h('em', {}, l)); });

  const fill = h('u'), says = h('span', {}, 'Getting ready');
  const el = h(`section.loading.${def.id}`, { 'aria-label': 'Loading the raid' },
    h('header', {}, h('h1', {}, def.name), h('p', {}, [`${def.minutes} minutes`, ...threatText(def)].join('  ·  '))),
    h('div.ld-cols', {},
      h('div', {}, h('h2', {}, scav ? 'Scavenger' : p.name, h('em', {}, `Level ${levelAs(p, side)}`)), bar(side), look),
      h('div', {}, h('h2', {}, 'Gear'), gear),
      h('div', {}, h('h2', {}, 'Tasks'), jobs.length ? jobs.map(({ q, left, here }) => h(`div.ld-job${here ? '' : '.away'}`, {}, h('b', {}, q.name, !here && h('small', {}, ' not on this map')), left.slice(0, 3).map(([g, have, n]) => h('span', {}, stars.includes(g) && h('i', {}, '★ '), `${line(g)} (${have}/${n})`)))) : h('p', {}, 'Nothing taken on. Go for the loot, and come back.')),
      h('div', {}, h('h2', {}, scav ? 'Standing' : 'Skills'), skills),
      h('div.ld-map', {}, plan)),
    h('footer', {}, h('i', {}, fill), says));

  const began = performance.now(); let go = null, gone = false;
  // Nothing meant for this page may reach the raid underneath: the click that skips it must not fire a gun.
  const block = (e) => { if (e.type === 'keydown' && /^F\d+$/.test(e.key)) return; e.stopImmediatePropagation(); if (e.cancelable && e.type !== 'touchstart') e.preventDefault(); if (/down|start/.test(e.type) && !e.repeat) go?.(); };
  const KINDS = ['keydown', 'pointerdown', 'mousedown', 'touchstart', 'wheel', 'contextmenu'];
  for (const k of KINDS) window.addEventListener(k, block, { capture: true, passive: false });
  return {
    el,
    step(f, text) { fill.style.width = `${f * 100}%`; says.textContent = text; },
    /** Resolves when it has been up long enough, or sooner if you are done with it. */
    hold: () => new Promise((done) => {
      const left = READ * 1000 - (performance.now() - began), t = setTimeout(() => go?.(), Math.max(0, left));
      go = () => { go = null; clearTimeout(t); done(); };
    }),
    off() { if (gone) return; gone = true; for (const k of KINDS) window.removeEventListener(k, block, { capture: true }); el.classList.add('off'); setTimeout(() => el.remove(), 350); },
  };
}
