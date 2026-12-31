/**
 * Where you and the people with you have been: heat over the map's own picture, or the way through one raid.
 * It all comes out of the raid log (server/walks.js). Nothing here knows of a raid that is still going on.
 */
import { h } from './dom.js';
import { survey } from './recon.js';
import { loadMap, mapDef, mapIds } from '../../shared/world/maps/index.js';
import { readTrail } from '../../shared/data/trail.js';

const RAMP = [[36, 74, 150], [40, 150, 170], [120, 200, 90], [250, 190, 60], [240, 80, 40], [255, 240, 220]], PX = 5;
const tint = (v) => { const x = Math.min(0.999, v) * (RAMP.length - 1), i = x | 0; return RAMP[i].map((c, j) => c + (RAMP[i + 1][j] - c) * (x - i)); };
export const WHO = { all: 'Everyone', you: 'You', mates: 'Teammates' }, WHAT = { walk: 'Walking', fight: 'Fights' };
const walked = (r) => !!r.way || (r.mates || []).some((m) => m.way);

/** Every line there is to draw for some raids. `every` is how many seconds one place stands for. */
export function linesOf(raids, who = 'all') {
  return raids.flatMap((r) => [...(who !== 'mates' ? [{ name: 'You', me: true, way: r.way, spots: r.spots, every: r.rough || 1 }] : []), ...(who !== 'you' ? (r.mates || []).map((m) => ({ ...m, every: 1 })) : [])]).filter((l) => l.way);
}
/** How much went on in each square metre, smoothed, and 1 for about the busiest. Null if nothing did. */
export function heatOf(w, h, lines, what = 'walk') {
  let a = new Float32Array(w * h), any = false;
  for (const l of lines) {
    const put = (x, y, n) => { if (x >= 0 && y >= 0 && x < w && y < h) { a[y * w + x] += n; any = true; } };
    if (what === 'fight') { for (const [, x, y] of l.spots || []) put(x, y, 1); continue; }
    let was = null, still = 0;
    for (const [x, y, z] of readTrail(l.way)) {
      // Going through one bag for two minutes should not drown out everything else. And between two places they walked.
      still = was && was[0] === x && was[1] === y ? still + 1 : 0; if (still < 6) put(x, y, l.every);
      if (was && was[2] === z) { const n = Math.min(40, Math.hypot(x - was[0], y - was[1]) | 0); for (let k = 1; k < n; k++) put(Math.round(was[0] + (x - was[0]) * k / n), Math.round(was[1] + (y - was[1]) * k / n), l.every * 0.5); }
      was = [x, y, z];
    }
  }
  if (!any) return null;
  const r = what === 'fight' ? 3 : 1;
  for (let pass = 0; pass < 3; pass++) for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const b = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) { const p = x + i * dx, q = y + i * dy; if (p >= 0 && q >= 0 && p < w && q < h) s += a[q * w + p]; } b[y * w + x] = s / (2 * r + 1); } a = b;
  }
  const lit = Array.from(a).filter((v) => v > 0).sort((p, q) => q - p), top = lit[Math.floor(lit.length * 0.02)] || 1;
  return a.map((v) => Math.sqrt(v / top));
}

function paint(canvas, map, draw) {
  canvas.width = map.w * PX; canvas.height = map.h * PX; const g = canvas.getContext('2d'), pic = survey(map);
  const all = () => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b1419'; g.fillRect(0, 0, canvas.width, canvas.height);
    if (pic?.canvas) { g.drawImage(pic.canvas, pic.x * PX, pic.y * PX, pic.w * PX, pic.h * PX); g.fillStyle = 'rgba(8,16,22,.38)'; g.fillRect(0, 0, canvas.width, canvas.height); }
    draw(g);
  };
  all(); if (pic && !pic.canvas) pic.ready?.then((ok) => { if (ok) all(); });
}
const label = (g, text, x, y, size, colour) => { g.font = `600 ${size}px sans-serif`; const half = g.measureText(text).width / 2 + 5; x = Math.max(half, Math.min(g.canvas.width - half, x)); g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 4; g.strokeStyle = '#0b1419'; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y); };
const COLOURS = ['#ffca85', '#7be0d0', '#c7a6ff', '#9fd46a', '#ff9f9f', '#8fc7ff', '#f0e38a'];

/** One raid: a line for everybody, where they fought, and where it ended for them. */
export function routePicture(r) {
  if (!walked(r) || !mapIds().includes(r.map)) return null;
  const map = loadMap(r.map), lines = linesOf([r]), canvas = h('canvas.whereabouts', { role: 'img', 'aria-label': `The way through ${mapDef(r.map).name}` });
  paint(canvas, map, (g) => {
    for (const [i, l] of [...lines.entries()].reverse()) {
      const at = readTrail(l.way), colour = COLOURS[i % COLOURS.length]; g.lineJoin = g.lineCap = 'round';
      for (const [wide, style] of [[l.me ? 8 : 6, '#0b1419'], [l.me ? 4 : 2.5, colour]]) { g.lineWidth = wide; g.strokeStyle = style; g.beginPath(); at.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo']((x + 0.5) * PX, (y + 0.5) * PX)); g.stroke(); }
      for (const [kind, x, y] of l.spots || []) { g.fillStyle = kind === 'd' ? '#ff5a48' : kind === 'k' ? '#fff' : colour; g.strokeStyle = '#0b1419'; g.lineWidth = 2; g.beginPath(); g.arc((x + 0.5) * PX, (y + 0.5) * PX, kind === 'b' ? 5 : 7, 0, 7); g.fill(); g.stroke(); }
      if (at.length) label(g, l.name, (at[0][0] + 0.5) * PX, at[0][1] * PX - 8, 20, colour);
    }
  });
  return h('div.route', {}, canvas, h('p.sub', {}, 'Names are where each of you started. White is somebody put down, red is where one of you fell, and the small dots are fights.'));
}

/** Heat for the raids picked above it. `st` keeps what is switched on. */
export function heatPanel(raids, st, { redraw, picture }) {
  const some = raids.filter((r) => walked(r) && mapIds().includes(r.map)), title = h('h3', {}, 'Where you go');
  if (!some.length) return h('div.panel', {}, title, h('p.sub', {}, 'From now on, each raid writes down where you and your teammates walked and fought. The map shows up here after your next one.'));
  const id = some.some((r) => r.map === st.only) ? st.only : some.at(-1).map, here = some.filter((r) => r.map === id), map = loadMap(id), who = WHO[st.who] ? st.who : 'all', what = WHAT[st.what] ? st.what : 'walk';
  const pick = (key, now, k, name) => h(`button.small${now === k ? '.on' : ''}`, { ariaPressed: String(now === k), onclick: () => { st[key] = k; redraw(); } }, name);
  const canvas = h('canvas.whereabouts', { role: 'img', 'aria-label': `${WHAT[what]} on ${mapDef(id).name}, ${WHO[who]}` }), heat = heatOf(map.w, map.h, linesOf(here, who), what);
  paint(canvas, map, (g) => {
    if (heat) {
      const small = document.createElement('canvas'); small.width = map.w; small.height = map.h; const q = small.getContext('2d'), im = q.createImageData(map.w, map.h);
      heat.forEach((v, i) => { if (v >= 0.1) im.data.set([...tint(v), Math.min(225, 70 + v * 190)], i * 4); }); q.putImageData(im, 0, 0); g.drawImage(small, 0, 0, canvas.width, canvas.height);
    }
    const used = []; for (const z of map.zones.filter((q) => q.name && !q.z && !q.openAir && !/^outer-/.test(q.id)).sort((a, b) => (b.x1 - b.x0) * (b.y1 - b.y0) - (a.x1 - a.x0) * (a.y1 - a.y0))) {
      const x = (z.x0 + z.x1 + 1) / 2 * PX, y = (z.y0 + z.y1 + 1) / 2 * PX; if (used.length > 17 || used.some(([p, q]) => Math.abs(p - x) < 130 && Math.abs(q - y) < 22)) continue; used.push([x, y]); label(g, z.name, x, y, 17, '#fff');
    }
  });
  return h('div.panel.heat', {}, h('h3', {}, `Where you go, ${mapDef(id).name}`),
    h('div.stathead', {}, h('div.picks', {}, Object.entries(WHO).map(([k, n]) => pick('who', who, k, n))), h('div.picks', {}, Object.entries(WHAT).map(([k, n]) => pick('what', what, k, n)), h('button.small', { onclick: () => picture(canvas, id) }, 'Save picture'))),
    canvas, h('p.sub', {}, `${heat ? 'Blue is quiet, red and white the busiest. ' : 'Nothing of that kind yet. '}From ${here.length} raid${here.length === 1 ? '' : 's'}${st.only ? '' : ', on the map you played last. Pick another one at the top'}.`));
}
