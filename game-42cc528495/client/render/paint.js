/**
 * Every texture in the game, painted at load. Nothing is downloaded and nothing is stored:
 * a wall is a few hundred strokes on a small canvas.
 */

import { THREE } from './surface.js';
import { MAT, isSolid } from '../../shared/sim/materials.js';
import { DECK } from '../../shared/sim/deck.js';
import { SURFACES } from '../../shared/world/floors.js';
import { makeRng } from '../../shared/core/rng.js';

const rng = makeRng(77);
const rnd = (a = 1, b = 0) => b + rng.next() * (a - b);

function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }

function speckle(g, w, h, n, cols, s0 = 1, s1 = 3) {
  for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const s = rnd(s1, s0); g.fillRect(rnd(w), rnd(h), s, s); }
}

function texture(c, { repeat = true, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Soft grey noise laid over the ground close up, so it never looks like a flat picture. */
export function detailTexture() {
  const [c, g] = canvas(256);
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5200; i++) {
    const v = Math.round(rnd(200, 60)), r = rnd(5, 0.6);
    g.fillStyle = `rgba(${v},${v},${v},${rnd(0.3, 0.05)})`;
    const x = rnd(256), y = rnd(256);
    for (const ox of [0, 256, -256]) for (const oy of [0, 256, -256]) { g.beginPath(); g.arc(x + ox, y + oy, r, 0, 7); g.fill(); }
  }
  return texture(c, { srgb: false });
}

/** Big soft shapes that wrap round: fog banks, and the shadows of clouds. */
export function cloudTexture() {
  const S = 128, [c, g] = canvas(S), img = g.createImageData(S, S), TAU = Math.PI * 2, waves = [];
  for (let k = 0; k < 26; k++) { const o = 1 + Math.floor(k / 5); waves.push([Math.round(rnd(o + 1.5, -o - 0.5)), Math.round(rnd(o + 1.5, -o - 0.5)), rnd(TAU), 1 / o]); }
  const v = new Float32Array(S * S); let lo = 1e9, hi = -1e9;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let s = 0; for (const [a, b, p, w] of waves) s += Math.sin((a * x + b * y) / S * TAU + p) * w; v[y * S + x] = s; lo = Math.min(lo, s); hi = Math.max(hi, s); }
  v.forEach((s, i) => { img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = (s - lo) / (hi - lo) * 255; img.data[i * 4 + 3] = 255; });
  g.putImageData(img, 0, 0);
  return texture(c, { srgb: false });
}

/** Wall faces. Each canvas covers two metres of wall. */
export function wallTextures() {
  const out = {};
  const make = (id, base, draw) => { const [c, g] = canvas(256); g.fillStyle = base; g.fillRect(0, 0, 256, 256); draw(g); out[id] = texture(c); };

  make(MAT.CONCRETE, '#7d8086', (g) => {
    speckle(g, 256, 256, 1500, ['#70737a', '#8b8f95', '#666a70'], 1, 4);
    g.strokeStyle = 'rgba(30,32,36,.5)'; g.lineWidth = 3; g.strokeRect(0, 0, 256, 256); g.strokeRect(128, 0, 0, 256);
    for (const [x, y] of [[20, 24], [108, 24], [148, 24], [236, 24], [20, 200], [108, 200], [148, 200], [236, 200]]) { g.fillStyle = '#4c4f55'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); }
  });
  make(MAT.BRICK, '#4b3733', (g) => {
    for (let r = 0; r < 16; r++) for (let k = -1; k < 5; k++) {
      const v = rnd(18, -18);
      g.fillStyle = `rgb(${122 + v},${76 + v * 0.7},${64 + v * 0.6})`;
      g.fillRect(k * 64 + (r % 2 ? 32 : 0) + 2, r * 16 + 2, 60, 12);
    }
    speckle(g, 256, 256, 500, ['rgba(0,0,0,.2)', 'rgba(255,230,210,.12)'], 1, 4);
  });
  make(MAT.SHEET, '#5d6b78', (g) => {
    for (let x = 0; x < 256; x += 16) { const l = g.createLinearGradient(x, 0, x + 16, 0); l.addColorStop(0, 'rgba(255,255,255,.18)'); l.addColorStop(0.5, 'rgba(0,0,0,.28)'); l.addColorStop(1, 'rgba(255,255,255,.1)'); g.fillStyle = l; g.fillRect(x, 0, 16, 256); }
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(132,72,40,${rnd(0.4, 0.1)})`; g.fillRect(rnd(256), rnd(256), rnd(9, 2), rnd(60, 8)); }
  });
  make(MAT.PLYWOOD, '#9a7a50', (g) => {
    for (let i = 0; i < 90; i++) { g.strokeStyle = `rgba(74,50,26,${rnd(0.3, 0.06)})`; g.lineWidth = rnd(2.4, 0.6); const y = rnd(256); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(80, y + rnd(12, -12), 160, y + rnd(12, -12), 256, y); g.stroke(); }
    g.strokeStyle = 'rgba(40,26,14,.7)'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 256); g.strokeRect(128, 0, 128, 256);
  });
  make(MAT.ROCK, '#555c66', (g) => {
    for (let i = 0; i < 260; i++) { const v = rnd(110, 48); g.fillStyle = `rgba(${v},${v + 5},${v + 14},.5)`; g.beginPath(); const x = rnd(256), y = rnd(256); g.moveTo(x, y); g.lineTo(x + rnd(46, -46), y + rnd(20, -20)); g.lineTo(x + rnd(46, -46), y + rnd(34, -10)); g.fill(); }
  });
  return out;
}

export function fenceTexture() {
  const [c, g] = canvas(128);
  g.strokeStyle = '#9aa6b2'; g.lineWidth = 3;
  for (let i = -128; i < 256; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.moveTo(i + 128, 0); g.lineTo(i, 128); g.stroke(); }
  return texture(c);
}

/** Round soft blob: glows, smoke, blood, footprints. */
export function blobTexture() {
  const [c, g] = canvas(64);
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return texture(c, { repeat: false });
}
export function splatTexture() {
  const [c, g] = canvas(128);
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(64, 64, 24, 0, 7); g.fill();
  for (let i = 0; i < 34; i++) { const a = rnd(6.28), d = rnd(56, 18), s = rnd(9, 1.5) * (1 - d / 80); g.beginPath(); g.ellipse(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, s * 1.8, s, a, 0, 7); g.fill(); }
  return texture(c, { repeat: false });
}

// ---------------------------------------------------------------------------
// The ground
// ---------------------------------------------------------------------------

export const GROUND_PX = 32;

function surfaceTiles() {
  const S = 192, out = {};           // 192px = 8 metres before it repeats
  const make = (id, base, draw) => { const [c, g] = canvas(S); g.fillStyle = base; g.fillRect(0, 0, S, S); draw(g); out[id] = c; };
  const soft = (g, n, cols, r0, r1, a) => { for (let i = 0; i < n; i++) { g.globalAlpha = rnd(a, a * 0.3); g.fillStyle = cols[i % cols.length]; const x = rnd(S), y = rnd(S), r = rnd(r1, r0); for (const ox of [0, S, -S]) for (const oy of [0, S, -S]) { g.beginPath(); g.ellipse(x + ox, y + oy, r, r * 0.7, 0.4, 0, 7); g.fill(); } } g.globalAlpha = 1; };

  make('snow', '#b9c5d2', (g) => { soft(g, 130, ['#d3dde8', '#a3b1c1', '#c9d5e1'], 5, 26, 0.35); soft(g, 150, ['#e9f0f7'], 0.5, 1.6, 0.6); });
  make('road', '#4a4e55', (g) => { soft(g, 90, ['#3d4148', '#5a5e66', '#686d75'], 4, 22, 0.3); speckle(g, S, S, 900, ['#5d626a', '#363a40', '#6f747c'], 1, 2); });
  make('rock', '#4a4e56', (g) => { soft(g, 120, ['#3a3e46', '#5b606a', '#30343b'], 3, 18, 0.4); speckle(g, S, S, 300, ['#6b717c', '#2b2f35'], 1, 3); });
  make('metal', '#59616a', (g) => {
    soft(g, 40, ['#4a525b', '#68717b', '#6b5548'], 5, 20, 0.25);
    g.strokeStyle = 'rgba(18,22,28,.7)'; g.lineWidth = 1.6; for (let i = 0; i <= S; i += 48) { g.strokeRect(i, 0, 0, S); g.strokeRect(0, i, S, 0); }
    g.fillStyle = 'rgba(190,200,212,.18)'; for (let y = 6; y < S; y += 12) for (let x = 6 + (y % 24 ? 6 : 0); x < S; x += 12) g.fillRect(x, y, 4, 1.4);
  });
  make('tile', '#8d9390', (g) => {
    for (let y = 0; y < S; y += 24) for (let x = 0; x < S; x += 24) { const v = ((x + y) / 24) % 2 ? 0 : 34; const k = rnd(10, -10); g.fillStyle = `rgb(${150 - v + k},${152 - v + k},${146 - v + k})`; g.fillRect(x + 1, y + 1, 22, 22); }
    soft(g, 26, ['#5e5a50', '#6b675c'], 4, 16, 0.25);
  });
  make('wood', '#6d4f34', (g) => {
    for (let y = 0; y < S; y += 12) { let x = -rnd(60); while (x < S) { const w = rnd(90, 40), v = rnd(16, -16); g.fillStyle = `rgb(${116 + v},${84 + v * 0.8},${56 + v * 0.6})`; g.fillRect(x, y, w - 1, 11); x += w; } }
    for (let i = 0; i < 160; i++) { g.fillStyle = 'rgba(40,24,12,.16)'; g.fillRect(rnd(S), rnd(S), rnd(26, 6), 1); }
  });
  return out;
}

let tiles = null;

/** Paint one floor: surfaces, drifts at the edges, dirt, litter, and shade where walls stand. */
export function paintFloor(map, z, exits) {
  tiles ||= surfaceTiles();
  // The same rug in the same room every time: people learn a place by its stains.
  rng.restore(map.w * 7919 + map.h * 131 + z);
  const f = map.floors[z], P = GROUND_PX;
  const [c, g] = canvas(f.w * P, f.h * P);
  const at = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? 'rock' : SURFACES[f.surface[y * f.w + x]]);
  const wall = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? MAT.ROCK : f.walls.cells[y * f.w + x]);

  for (const [name, tile] of Object.entries(tiles)) {
    g.fillStyle = g.createPattern(tile, 'repeat');
    g.beginPath();
    for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) if (at(x, y) === name) g.rect(x * P, y * P, P + 0.5, P + 0.5);
    g.fill();
  }

  if (z === 0 && map.light !== 'dark') {
    // Snow does not stop at a ruler line. Drift it over the edges of anything outdoors.
    for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
      if (at(x, y) !== 'road') continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (at(x + dx, y + dy) !== 'snow' && !(isSolid(wall(x + dx, y + dy)) && wall(x + dx, y + dy) !== MAT.VOID)) continue;
        for (let k = 0; k < 6; k++) { g.fillStyle = `rgba(196,208,220,${rnd(0.5, 0.15)})`; g.beginPath(); g.ellipse((x + 0.5 + dx * rnd(0.62, 0.2) + (dx ? 0 : rnd(0.5, -0.5))) * P, (y + 0.5 + dy * rnd(0.62, 0.2) + (dy ? 0 : rnd(0.5, -0.5))) * P, rnd(13, 4), rnd(9, 3), rnd(3), 0, 7); g.fill(); }
      }
    }
    // Old tracks through the snow, and older ones on the road.
    for (let i = 0; i < 34; i++) {
      let x = rnd(f.w), y = rnd(f.h), a = rnd(6.28);
      for (let k = 0; k < 40; k++) { a += rnd(0.25, -0.25); x += Math.cos(a) * 0.7; y += Math.sin(a) * 0.7; if (at(Math.floor(x), Math.floor(y)) !== 'snow') break; const s = k % 2 ? 0.14 : -0.14; g.fillStyle = 'rgba(92,108,128,.42)'; g.beginPath(); g.ellipse((x - Math.sin(a) * s) * P, (y + Math.cos(a) * s) * P, 4, 2.2, a, 0, 7); g.fill(); }
    }
  }
  for (const q of map.zones) {
    if ((q.z || 0) !== z || q.surface !== 'road' || z !== 0) continue;
    const w = q.x1 - q.x0 + 1, h = q.y1 - q.y0 + 1;
    if (Math.max(w, h) < 14 || map.light === 'dark') continue;
    const tall = h > w;
    g.save();
    g.strokeStyle = 'rgba(208,200,160,.5)'; g.lineWidth = 4; g.setLineDash([34, 30]);
    g.beginPath();
    if (tall) { const x = (q.x0 + w / 2) * P; g.moveTo(x, q.y0 * P); g.lineTo(x, (q.y1 + 1) * P); } else { const y = (q.y0 + h / 2) * P; g.moveTo(q.x0 * P, y); g.lineTo((q.x1 + 1) * P, y); }
    g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(18,20,24,.3)'; g.lineWidth = 7;
    for (let k = 0; k < 6; k++) { const o = rnd(0.85, 0.15); g.beginPath(); if (tall) { const x = (q.x0 + w * o) * P; g.moveTo(x, q.y0 * P); g.bezierCurveTo(x + rnd(40, -40), (q.y0 + h * 0.3) * P, x + rnd(40, -40), (q.y0 + h * 0.6) * P, x + rnd(20, -20), (q.y1 + 1) * P); } else { const y = (q.y0 + h * o) * P; g.moveTo(q.x0 * P, y); g.bezierCurveTo((q.x0 + w * 0.3) * P, y + rnd(40, -40), (q.x0 + w * 0.6) * P, y + rnd(40, -40), (q.x1 + 1) * P, y); } g.stroke(); }
    g.restore();
  }

  // Cracks and black ice on the roads, wear in the doorways, a carpet where somebody lived.
  const free = (x, y) => wall(Math.floor(x), Math.floor(y)) === MAT.OPEN;
  for (let i = f.w * f.h * 0.022; i > 0; i--) {
    const x = rnd(f.w), y = rnd(f.h), s = at(Math.floor(x), Math.floor(y));
    if (s !== 'road' && s !== 'rock' || !free(x, y)) continue;
    if (rng.chance(0.55)) {
      g.strokeStyle = 'rgba(14,16,20,.55)'; g.lineWidth = rnd(1.8, 0.8); g.beginPath(); let a = rnd(6.28), px = x * P, py = y * P; g.moveTo(px, py);
      for (let k = 0; k < 9; k++) { a += rnd(0.8, -0.8); px += Math.cos(a) * rnd(13, 5); py += Math.sin(a) * rnd(13, 5); g.lineTo(px, py); if (rng.chance(0.25)) { g.lineTo(px + rnd(14, -14), py + rnd(14, -14)); g.moveTo(px, py); } } g.stroke();
    } else if (map.light !== 'dark') {
      const w = rnd(1.5, 0.5) * P, l = g.createRadialGradient(x * P, y * P, 0, x * P, y * P, w); l.addColorStop(0, 'rgba(150,178,206,.42)'); l.addColorStop(0.75, 'rgba(120,148,178,.26)'); l.addColorStop(1, 'rgba(120,148,178,0)');
      g.save(); g.translate(x * P, y * P); g.rotate(rnd(3)); g.scale(1, rnd(0.7, 0.35)); g.translate(-x * P, -y * P); g.fillStyle = l; g.fillRect(x * P - w, y * P - w, w * 2, w * 2);
      g.strokeStyle = 'rgba(225,238,250,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x * P - w * 0.4, y * P - w * 0.2); g.lineTo(x * P + w * 0.3, y * P - w * 0.32); g.stroke(); g.restore();
    }
  }
  for (const q of map.zones) {
    if ((q.z || 0) !== z || q.surface !== 'wood') continue;
    const w = Math.min(5, q.x1 - q.x0 - 1), h = Math.min(3.4, q.y1 - q.y0 - 1);
    if (w < 2 || h < 1.6) continue;
    const [base, line] = [['#7a2f2c', '#d8b878'], ['#2f4f63', '#d9d2b8'], ['#5b3f63', '#d3a86a'], ['#3d5a43', '#e0cfa0']][Math.floor(rnd(4))];
    const x = rnd(q.x1 - w, q.x0 + 1), y = rnd(q.y1 - h, q.y0 + 1);
    let clear = true; for (let a = x; a < x + w; a++) for (let b = y; b < y + h; b++) if ([MAT.CONCRETE, MAT.BRICK, MAT.SHEET, MAT.PLYWOOD].includes(wall(Math.floor(a), Math.floor(b)))) clear = false;
    if (!clear) continue;
    g.save(); g.translate(x * P, y * P); g.globalAlpha = 0.86; g.fillStyle = base; g.fillRect(0, 0, w * P, h * P);
    g.strokeStyle = line; g.lineWidth = 3; g.strokeRect(6, 6, w * P - 12, h * P - 12); g.lineWidth = 1.5; g.strokeRect(13, 13, w * P - 26, h * P - 26);
    for (let k = 26; k < w * P - 20; k += 20) { g.save(); g.translate(k, h * P / 2); g.rotate(0.785); g.strokeRect(-6, -6, 12, 12); g.restore(); }
    g.globalAlpha = 1; for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(20,14,12,.12)'; g.fillRect(rnd(w * P), rnd(h * P), rnd(26, 4), rnd(8, 2)); } g.restore();
  }
  // Yellow lines where machinery is, worn through by years of boots.
  if (z === 0) for (const q of map.zones) {
    if ((q.z || 0) !== z || q.surface !== 'metal' || !q.name) continue;
    g.save(); g.strokeStyle = 'rgba(214,172,52,.5)'; g.lineWidth = 5; g.setLineDash([rnd(60, 30), 5, 18, 7]); g.strokeRect((q.x0 + 1.4) * P, (q.y0 + 1.4) * P, (q.x1 - q.x0 - 1.8) * P, (q.y1 - q.y0 - 1.8) * P); g.restore();
  }

  // Litter: paper indoors, oil outdoors, old blood here and there.
  for (let i = f.w * f.h * 0.09; i > 0; i--) {
    const x = rnd(f.w), y = rnd(f.h), s = at(Math.floor(x), Math.floor(y));
    if (wall(Math.floor(x), Math.floor(y)) !== MAT.OPEN) continue;
    g.save(); g.translate(x * P, y * P); g.rotate(rnd(6.28));
    if (s === 'wood' || s === 'tile') { if (rng.chance(0.6)) { g.fillStyle = `rgba(222,214,192,${rnd(0.75, 0.35)})`; g.fillRect(-4, -5.5, 8, 11); g.fillStyle = 'rgba(60,60,70,.4)'; for (let k = -4; k < 4; k += 2) g.fillRect(-3, k, 6, 0.8); } else if (rng.chance(0.12)) { g.fillStyle = 'rgba(70,16,14,.5)'; g.beginPath(); g.ellipse(0, 0, rnd(20, 7), rnd(12, 5), 0, 0, 7); g.fill(); } }
    else if (s !== 'snow' && rng.chance(0.5)) { g.fillStyle = `rgba(16,18,20,${rnd(0.35, 0.1)})`; g.beginPath(); g.ellipse(0, 0, rnd(26, 5), rnd(15, 4), 0, 0, 7); g.fill(); }
    g.restore();
  }

  // Exits are marked on the ground, the way somebody would actually mark them.
  for (const e of exits) {
    if (e.z !== z) continue;
    g.save(); g.translate(e.x * P, e.y * P);
    g.strokeStyle = e.require ? 'rgba(226,170,80,.75)' : 'rgba(110,214,150,.75)'; g.lineWidth = 5; g.setLineDash([16, 10]);
    g.beginPath(); g.arc(0, 0, e.radius * P, 0, 7); g.stroke();
    g.restore();
  }

  // Shade against the foot of every wall.
  g.save(); g.shadowColor = 'rgba(6,8,12,.75)'; g.shadowBlur = 15; g.fillStyle = 'rgba(12,14,18,.9)';
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) { const m = wall(x, y); if (isSolid(m) && ![MAT.VOID, MAT.FENCE, MAT.TREE].includes(m)) g.fillRect(x * P + 1, y * P + 1, P - 2, P - 2); }
  g.restore();
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    const d = f.deck[y * f.w + x];
    if (d === DECK.STAIR_UP || d === DECK.STAIR_DOWN) { g.fillStyle = d === DECK.STAIR_UP ? 'rgba(120,210,160,.35)' : 'rgba(20,24,30,.9)'; g.fillRect(x * P, y * P, P, P); }
  }
  return texture(c, { repeat: false });
}
