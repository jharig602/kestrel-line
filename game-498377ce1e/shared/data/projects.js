/**
 * Everything in the Bivouac that is built with money and parts: the stations, and what the Roughnecks teach you in their corner of it.
 * The levels of both are in `profile.stations`. Parts already handed in for the next level are in `profile.parts`, as
 * { station: { item: n } }, and stay there until it is built.
 */
import { SCAVENGER } from '../tuning.js';
import { raise, TOP } from './stationLevels.js';
import { STATIONS } from './traders.js';

const { SEARCH, STAMINA, PATCH, FACE, POCKETS } = SCAVENGER.CORNER;
const off = (list) => list.map((x) => Math.round((1 - x) * 100)), room = (k) => (k ? k[0] * k[1] : 8);

/** These help in Roughneck raids and nowhere else. An id is for ever: it is in the saves. */
const taught = [
  { id: 'rn-search', name: 'Scrounger', text: off(SEARCH).map((n) => (n ? `Search boxes and bodies ${n}% faster` : 'You search like anybody else')),
    cost: [[12000, { 'l-torch': 1, 'l-brush': 2 }], [42000, { 'l-goggles': 1, 'l-saw': 1 }], [115000, { 'l-camera': 1, 'l-ratchet': 3 }]] },
  { id: 'rn-pockets', name: 'Deep Pockets', text: POCKETS.map((k) => `${room(k)} pockets in the borrowed coat`),
    cost: [[14000, { 'l-thread': 3, 'l-scissors': 1 }], [48000, { 'l-thread': 4, 'l-clamp': 2 }], [130000, { 'l-thread': 5, 'l-spool': 2 }]] },
  { id: 'rn-legs', name: 'Street Legs', text: off(STAMINA).map((n) => (n ? `Running tires you ${n}% less` : 'You tire like anybody else')),
    cost: [[12000, { 'l-rusks': 3, 'l-water': 2 }], [40000, { 'l-oats': 2, 'l-chocolate': 2 }], [110000, { 'l-feast': 2, 'l-flask': 2 }]] },
  { id: 'rn-patch', name: 'Patch Job', text: off(PATCH).map((n) => (n ? `Common medicine goes on ${n}% faster` : 'Common medicine takes as long as it says')),
    cost: [[15000, { 'l-soap': 2, 'l-scissors': 1 }], [46000, { 'l-antibiotic': 1, 'l-thermometer': 2 }], [120000, { 'l-oximeter': 1, 'l-stethoscope': 1, 'l-saline': 3 }]] },
  { id: 'rn-face', name: 'Known Face', text: FACE.map((n) => `Maren pays ${Math.round((SCAVENGER.CANTEEN + n) * 100)}% of what your finds are worth`),
    cost: [[10000, { 'l-coffee': 1, 'l-cocoa': 1 }], [38000, { 'l-brandy': 1, 'l-harmonica': 1 }], [105000, { 'l-brandy': 2, 'l-railclock': 1 }]] },
];
export const CORNER = taught.map(raise);
export const PROJECTS = [...STATIONS, ...CORNER];
export const project = (id) => PROJECTS.find((s) => s.id === id);
export const inCorner = (id) => CORNER.some((s) => s.id === id);

/** What the next level costs, as [money, { item: n }], or undefined when there is none. */
export const nextOf = (p, s) => s.cost[p.stations?.[s.id] || 0];
/** Parts already handed in for it. */
export const handedIn = (p, id) => p.parts?.[id] || {};
/** What is still missing of it, as { item: n }, with the stash not looked at. */
export function stillNeeds(p, s) {
  const given = handedIn(p, s.id);
  return Object.fromEntries(Object.entries(nextOf(p, s)?.[1] || {}).map(([id, n]) => [id, n - (given[id] || 0)]).filter(([, n]) => n > 0));
}
/** Only what the next level asks for, and no more of it than that. Anything else in a save was never paid for. */
export function mendParts(p) {
  const out = {}, all = p.parts && typeof p.parts === 'object' ? p.parts : {};
  for (const s of PROJECTS) for (const [id, n] of Object.entries(nextOf(p, s)?.[1] || {})) {
    const got = Math.min(n, Math.floor(Number(all[s.id]?.[id]) || 0));
    if (got > 0) (out[s.id] ??= {})[id] = got;
  }
  return out;
}

/** What the corner does for a Roughneck in a raid, by its levels. */
export function cornerOf(p) {
  const at = (id) => Math.min(TOP, p.stations?.[id] || 0);
  return { search: SEARCH[at('rn-search')], stamina: STAMINA[at('rn-legs')], patch: PATCH[at('rn-patch')], pockets: POCKETS[at('rn-pockets')] };
}
/** What Maren gives, as a share of the worth. */
export const canteenRate = (p) => SCAVENGER.CANTEEN + FACE[Math.min(TOP, p?.stations?.['rn-face'] || 0)];
