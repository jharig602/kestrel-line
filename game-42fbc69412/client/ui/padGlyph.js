/**
 * A picture of a button, the way it looks on the controller in your hands.
 *
 * Everything is drawn here from plain shapes. No maker's logo is used anywhere: the button with the logo on it has no job.
 * Anything without a picture stays the word it was, so a name that is not known is never a blank.
 */
import { h } from './dom.js';
import { style, buttonName, styleOf, label } from '../padmap.js';

const NS = 'http://www.w3.org/2000/svg';
/** The four on the right, in the colours they are on that controller. */
const FACE = {
  xbox: { A: '#7fd06b', B: '#f0705f', X: '#5fa9f2', Y: '#f3cf4f' },
  playstation: { '✕': '#8fb4f0', '○': '#f0807c', '□': '#e59ad0', '△': '#6fd3b4' },
  steam: { A: '#e9eef2', B: '#e9eef2', X: '#e9eef2', Y: '#e9eef2' },
  nintendo: { A: '#e9eef2', B: '#e9eef2', X: '#e9eef2', Y: '#e9eef2' },
};
const SHAPE = { '✕': 'M8 8L16 16M16 8L8 16', '○': 'M12 7.200a4.800 4.800 0 1 0 .01 0z', '□': 'M7.800 7.800H16.200V16.200H7.800z', '△': 'M12 6.800L17 15.600H7z' };
const CROSS = 'M9 3H15V9H21V15H15V21H9V15H3V9H9z';
const ARM = { 'D-up': 'M9 3H15V9L12 12L9 9z', 'D-down': 'M9 21H15V15L12 12L9 15z', 'D-left': 'M3 9V15H9L12 12L9 9z', 'D-right': 'M21 9V15H15L12 12L15 9z' };
const SMALL = {
  View: 'M5 5H14V14H5zM10 14V19H19V10H14', Menu: 'M5 7H19M5 12H19M5 17H19', Create: 'M7 19V11M12 19V5M17 19V11', Options: 'M6 7H18M6 12H18M6 17H18',
  Touchpad: 'M3 6H21V18H3zM12 14V18', '•••': 'M6 12h.01M12 12h.01M18 12h.01', '−': 'M6 12H18', '+': 'M6 12H18M12 6V18',
};
const INK = '#e9eef2', DARK = '#141c23';

function svg(w, ...kids) {
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${w} 24`); s.setAttribute('aria-hidden', 'true'); s.style.width = `${w / 24 * 1.7}em`;
  for (const [tag, at, text] of kids) { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(at)) e.setAttribute(k, v); if (text) e.textContent = text; s.append(e); }
  return s;
}
const line = (d, colour = INK, width = 2) => ['path', { d, fill: 'none', stroke: colour, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }];
const word = (text, x, y, size, colour) => ['text', { x, y, 'font-size': size, 'font-weight': 700, 'font-family': 'Arial, Helvetica, sans-serif', 'text-anchor': 'middle', fill: colour }, text];

function draw(name, how) {
  const face = FACE[how]?.[name];
  if (face) return svg(24, ['circle', { cx: 12, cy: 12, r: 10.5, fill: DARK, stroke: face, 'stroke-width': 1.6 }], SHAPE[name] ? line(SHAPE[name], face) : word(name, 12, 16.900, 13.500, face));
  if (ARM[name]) return svg(24, ['path', { d: CROSS, fill: DARK, stroke: INK, 'stroke-width': 1.5, 'stroke-linejoin': 'round' }], ['path', { d: ARM[name], fill: INK }]);
  if (SMALL[name]) return svg(24, line(SMALL[name]));
  if (/^(L3|R3|Left stick|Right stick)$/.test(name)) {
    return svg(24, ['circle', { cx: 12, cy: 12, r: 10.5, fill: 'none', stroke: INK, 'stroke-width': 1.4 }], ['circle', { cx: 12, cy: 12, r: 7, fill: name[1] === '3' ? INK : DARK, stroke: INK, 'stroke-width': 1.4 }],
      word(name[0], 12, 15.600, 10, name[1] === '3' ? DARK : INK));
  }
  // Bumpers are flat, triggers stand up and hang over, and what is round the back leans.
  const back = /^[LR][45]$/.test(name), trigger = /^(LT|RT|L2|R2|ZL|ZR)$/.test(name), left = /L/.test(name);
  if (back || trigger || /^(LB|RB|L1|R1|L|R)$/.test(name)) {
    const d = back ? (left ? 'M3 4H25L29 20H7z' : 'M7 4H29L25 20H3z') : trigger ? (left ? 'M12 2H27a3 3 0 0 1 3 3V22H2V12A10 10 0 0 1 12 2z' : 'M20 2H5a3 3 0 0 0-3 3V22H30V12A10 10 0 0 0 20 2z') : left ? 'M10 5H28a2 2 0 0 1 2 2V19H2V13A8 8 0 0 1 10 5z' : 'M22 5H4a2 2 0 0 0-2 2V19H30V13A8 8 0 0 0 22 5z';
    return svg(32, ['path', { d, fill: DARK, stroke: INK, 'stroke-width': 1.6, 'stroke-linejoin': 'round' }], word(name, 16, trigger ? 17.500 : 16.400, 12, INK));
  }
  return null;
}

const kept = new Map();
/** The button called `name` as an element to put on the screen. `how` is whose controller, if not the one in your hands. */
export function cap(name, how = style()) {
  const id = how + name;
  if (!kept.has(id)) { const s = draw(name, how); kept.set(id, s && h('kbd.pad-cap', { role: 'img', 'aria-label': name, title: name }, s)); }
  return kept.get(id)?.cloneNode(true) || h('kbd', {}, name);
}
/** Button number `i` of this controller. */
export const capOf = (gp, i) => cap(buttonName(gp, i), styleOf(gp));
/** The button for this job on what is in your hands, or nothing while they are on the keys or the mouse. */
export const capFor = (job) => { const n = label(job); return n ? cap(n) : null; };
