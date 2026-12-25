/**
 * Everything that grew here, and the snow that has settled on it.
 *
 * A handful of plants are modelled once, branch by branch, and then stood all over the map at
 * different sizes and angles. They are drawn in patches, so the far side of the map costs nothing.
 *
 * Only a TREE tile stops anybody. Undergrowth is kept below the knee on open ground, because a
 * bush that looked like cover and was not would be the picture telling a lie.
 */

import { THREE, Builder, surface, matrixAt } from './surface.js';
import { MAT, isSolid } from '../../shared/sim/materials.js';
import { surfaceAt } from '../../shared/world/floors.js';
import { makeRng } from '../../shared/core/rng.js';

const PATCH = 24;                                   // metres of plants that are drawn, or not, together
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const rgb = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const SNOW = rgb('#cfdae6'), SNOW_SHADE = rgb('#9fb2c8'), NEEDLE = [rgb('#1d3329'), rgb('#3f6350')], BARK = rgb('#4a3a2e'), BIRCH = rgb('#b9b6ae'), RED = rgb('#b0452f'), STRAW = rgb('#a08a58'), STONE = '#737a84';
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const UP = new THREE.Vector3(0, 1, 0);

function vert(b, x, y, z, nx, ny, nz, c) {
  const l = Math.hypot(nx, ny, nz) || 1;
  b.p.push(x, y, z); b.n.push(nx / l, ny / l, nz / l); b.c.push(c[0], c[1], c[2]); b.uv.push(0, 0);
  return b.p.length / 3 - 1;
}

/**
 * One bough: a drooping spine with a finger of needles either side at every step, and snow
 * lying along the top of it. The gaps between the fingers are what make it look like a tree.
 */
function bough(b, rng, { a, y, len, drop, wide, dark, snow, from = 0.05, steps = 5 }) {
  const dx = Math.cos(a), dz = Math.sin(a), sx = -dz, sz = dx;
  const at = (s) => [dx * (from + len * s), y - drop * len * s ** 1.35 + len * 0.16 * s ** 4, dz * (from + len * s)];
  const needles = (s) => { const c = mix(NEEDLE[0], NEEDLE[1], s); return [c[0] * dark, c[1] * dark, c[2] * dark]; };
  const layer = (lift, reach, cols, keep) => {
    const spine = [];
    for (let k = 0; k <= steps; k++) {
      const s = k / steps, p = at(s);
      spine.push(vert(b, p[0], p[1] + lift * (1 - s * 0.6), p[2], dx * 0.45, 1, dz * 0.45, cols(s * 0.7)));
    }
    for (let k = 0; k < steps; k++) for (const side of [1, -1]) {
      if (rng.next() > keep) continue;
      const s = (k + 0.9) / steps, p = at(Math.min(1, s + 0.12)), w = wide * reach * Math.sin(Math.PI * Math.min(0.94, 0.2 + s * 0.74)) * rng.range(0.75, 1.15);
      const tip = vert(b, p[0] + sx * side * w, p[1] - w * 0.3 + lift * 0.35, p[2] + sz * side * w, dx * 0.4 + sx * side * 0.6, 0.85, dz * 0.4 + sz * side * 0.6, cols(0.45 + s * 0.55));
      if (side > 0) b.i.push(spine[k], tip, spine[k + 1]); else b.i.push(spine[k], spine[k + 1], tip);
    }
  };
  layer(0, 1, needles, 1);
  if (snow > 0) layer(0.055, 0.74, (s) => mix(SNOW_SHADE, SNOW, 0.35 + s * 0.65), snow);
}

/** A tapered three-sided stick from one point to another. Snow lies on top if it is asked to. */
function stick(b, A, B, t0, t1, col, snow = 0) {
  const d = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).normalize();
  const u = new THREE.Vector3().crossVectors(d, Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : UP).normalize(), v = new THREE.Vector3().crossVectors(u, d);
  const ring = (P, t, c) => [0, 1, 2].map((k) => { const q = k * 2.094 + 0.52, n = u.clone().multiplyScalar(Math.cos(q)).addScaledVector(v, Math.sin(q)); return vert(b, P[0] + n.x * t, P[1] + n.y * t, P[2] + n.z * t, n.x, n.y + 0.2, n.z, c); });
  const p = ring(A, t0, col.map((c) => c * 0.6)), q = ring(B, t1, col);
  for (let k = 0; k < 3; k++) { const m = (k + 1) % 3; b.i.push(p[k], q[k], q[m], p[k], q[m], p[m], p[k], q[m], q[k], p[k], p[m], q[m]); }
  if (snow && Math.abs(d.y) < 0.92) {
    const w0 = t0 * 0.9 + 0.008, w1 = t1 * 0.9 + 0.006, y0 = t0 + snow, y1 = t1 + snow;
    const e = [[A, -w0, y0 * 0.6], [A, w0, y0 * 0.6], [B, w1, y1 * 0.6], [B, -w1, y1 * 0.6]].map(([P, w, h]) => vert(b, P[0] + u.x * w, P[1] + h, P[2] + u.z * w, 0, 1, 0, SNOW));
    b.i.push(e[0], e[1], e[2], e[0], e[2], e[3], e[0], e[2], e[1], e[0], e[3], e[2]);
  }
}

function fir(seed, { H, R, rows, snow }) {
  const b = new Builder(), rng = makeRng(seed);
  stick(b, [0, 0, 0], [0, H * 0.9, 0], 0.15, 0.03, BARK);
  // A dark heart, so you do not see daylight through the middle of it.
  b.add(HEART, matrixAt(0, 0.4 + H * 0.4, 0, R * 0.42, H * 0.8, R * 0.42), '#14251d', 0.5);
  for (let k = 0; k < rows; k++) {
    const t = k / (rows - 1), y = 0.42 + (H - 0.55) * t ** 0.92, reach = R * (1 - t) ** 0.8 + 0.12, n = Math.round(9 - t * 5), turn = rng.next() * 6.3;
    for (let i = 0; i < n; i++) bough(b, rng, {
      a: turn + (i + rng.range(-0.22, 0.22)) * 6.283 / n, y: y + rng.range(-0.06, 0.06), len: reach * rng.range(0.82, 1.12), drop: 0.62 - t * 0.5,
      wide: 0.16 + reach * 0.24, dark: 0.55 + t * 0.5, snow, steps: t > 0.7 ? 3 : 5,
    });
  }
  bough(b, rng, { a: 1, y: H - 0.12, len: 0.12, drop: -2.4, wide: 0.07, dark: 1, snow: 1, steps: 2 });
  return b.build();
}

function birch(seed, H, bark) {
  const b = new Builder(), rng = makeRng(seed);
  const grow = (A, dir, len, t, depth) => {
    const B = [A[0] + dir[0] * len, A[1] + dir[1] * len, A[2] + dir[2] * len];
    stick(b, A, B, t, t * 0.62, depth > 1 ? bark : mix(bark, BARK, 0.7), depth < 3 ? 0.018 : 0);
    if (!depth) return;
    for (let k = 0; k < (depth === 3 ? 5 : 3); k++) {
      const q = rng.next() * 6.283, s = depth === 3 ? rng.range(0.45, 1) : rng.range(0.5, 1), out = rng.range(0.55, 0.95), up = rng.range(0.25, 0.7);
      const d = [dir[0] * 0.45 + Math.cos(q) * out, dir[1] * 0.35 + up, dir[2] * 0.45 + Math.sin(q) * out], l = Math.hypot(...d);
      grow([A[0] + dir[0] * len * s, A[1] + dir[1] * len * s, A[2] + dir[2] * len * s], d.map((c) => c / l), len * rng.range(0.36, 0.52), t * 0.5, depth - 1);
    }
  };
  grow([0, 0, 0], [0.06, 0.99, 0.05], H * 0.62, 0.1, 3);
  return b.build();
}

/** Creeping juniper: a low spread of boughs lying on the snow. */
function juniper(seed, R) {
  const b = new Builder(), rng = makeRng(seed);
  for (let k = 0; k < 3; k++) {
    const n = [9, 7, 4][k], turn = rng.next() * 6;
    for (let i = 0; i < n; i++) bough(b, rng, { a: turn + (i + rng.range(-0.3, 0.3)) * 6.283 / n, y: 0.14 + k * 0.13, len: R * [1, 0.72, 0.42][k] * rng.range(0.75, 1.15), drop: 0.16 - k * 0.16, wide: 0.2, dark: 0.7 + k * 0.2, snow: 0.8, steps: 4 });
  }
  return b.build();
}

/** Bare red stems out of one root. The only strong colour the winter left. */
function thicket(seed, H, n) {
  const b = new Builder(), rng = makeRng(seed);
  for (let i = 0; i < n; i++) {
    const q = rng.next() * 6.283, lean = rng.range(0.15, 0.75), h = H * rng.range(0.6, 1), c = mix(RED, BARK, rng.next() * 0.6);
    const m = [Math.cos(q) * lean * h * 0.45, h * 0.55, Math.sin(q) * lean * h * 0.45], e = [m[0] * 2.3, h, m[2] * 2.3];
    stick(b, [m[0] * 0.15, 0, m[2] * 0.15], m, 0.022, 0.017, c); stick(b, m, e, 0.017, 0.006, c, 0.012);
    const w = q + rng.range(-1, 1); stick(b, m, [m[0] + Math.cos(w) * 0.2, h * 0.86, m[2] + Math.sin(w) * 0.2], 0.013, 0.005, c, 0.01);
  }
  b.add(LUMP, matrixAt(0, 0, 0, 0.3, 0.1, 0.3), '#b4c2d0', 0.2);
  return b.build();
}

function grass(seed, n) {
  const b = new Builder(), rng = makeRng(seed);
  for (let i = 0; i < n; i++) {
    const q = rng.next() * 6.283, r = rng.next() * 0.16, x = Math.cos(q) * r, z = Math.sin(q) * r, h = rng.range(0.16, 0.42), l = rng.range(0.08, 0.26), w = 0.011, c = mix(STRAW, BARK, rng.next() * 0.55), nx = -Math.sin(q) * w, nz = Math.cos(q) * w;
    const v = [[x - nx, 0, z - nz, 0.5], [x + nx, 0, z + nz, 0.5], [x + Math.cos(q) * l * 0.5 + nx, h * 0.75, z + Math.sin(q) * l * 0.5 + nz, 0.9], [x + Math.cos(q) * l * 0.5 - nx, h * 0.75, z + Math.sin(q) * l * 0.5 - nz, 0.9], [x + Math.cos(q) * l, h, z + Math.sin(q) * l, 1.15]].map(([a, y, d, s]) => vert(b, a, y, d, 0, 1, 0.3, c.map((k) => k * s)));
    b.i.push(v[0], v[1], v[2], v[0], v[2], v[3], v[3], v[2], v[4]);
  }
  return b.build();
}

function stone(seed) {
  const b = new Builder(), rng = makeRng(seed);
  for (let k = 0; k < 3; k++) { const x = rng.range(-0.22, 0.22), z = rng.range(-0.2, 0.2), s = rng.range(0.12, 0.26); b.add(LUMP, matrixAt(x, s * 0.25, z, s * 1.2, s * 0.8, s, k), STONE, 0.2); b.add(LUMP, matrixAt(x - s * 0.05, s * 0.58, z - s * 0.3, s * 1.2, s * 0.5, s * 0.95, k), '#c3cfdc', 0.2); }
  return b.build();
}

const HEART = new THREE.ConeGeometry(1, 1, 7, 1, true), LUMP = new THREE.IcosahedronGeometry(1, 1);
let nursery = null;
const plants = () => (nursery ||= {
  fir: [fir(3, { H: 3.9, R: 1.3, rows: 11, snow: 0.86 }), fir(8, { H: 4.5, R: 1.2, rows: 12, snow: 0.7 }), fir(21, { H: 3.3, R: 1.25, rows: 9, snow: 0.95 }), fir(40, { H: 4.1, R: 1.05, rows: 11, snow: 0.8 })],
  birch: [birch(5, 4.2, BIRCH), birch(9, 3.7, BIRCH), birch(14, 3.4, BARK)],
  juniper: [juniper(2, 0.62), juniper(6, 0.78), juniper(11, 0.52)],
  thicket: [thicket(4, 0.72, 13), thicket(7, 0.58, 10), thicket(12, 0.85, 16)],
  grass: [grass(1, 16), grass(2, 24), grass(3, 11)],
  stone: [stone(1), stone(2), stone(3)],
});

/** Collects where things stand, then builds them all at once. */
export class Wild {
  constructor() { this.beds = new Map(); }

  add(kind, x, y, up, { size = 1, tall = size, r = hash(x * 3.1, y * 1.7) } = {}) {
    const all = plants()[kind], which = Math.floor(r * 997) % all.length, key = `${kind},${which},${Math.floor(x / PATCH)},${Math.floor(y / PATCH)}`;
    if (!this.beds.has(key)) this.beds.set(key, { geo: all[which], kind, at: [] });
    this.beds.get(key).at.push([matrixAt(x, up, y, size, tall, size, r * 6.283), 0.84 + hash(y, x) * 0.3, hash(x + 4, y)]);
    return this;
  }

  /** A tree, mostly fir. `far` ones are outside the fence and may be as tall as they like. */
  tree(x, y, up, far = false) {
    const r = hash(x, y), q = hash(y + 9, x + 3), s = far ? 1.05 + q * 0.55 : 0.86 + q * 0.28;
    return this.add(hash(x + 31, y + 17) < 0.14 ? 'birch' : 'fir', x, y, up, { size: s, tall: s * (0.92 + r * 0.22), r });
  }

  build(group, opts, disposables) {
    const mats = {}, tint = new THREE.Color();
    for (const { geo, kind, at } of this.beds.values()) {
      const big = kind === 'fir' || kind === 'birch';
      mats[kind] ||= surface(new THREE.MeshLambertMaterial({ vertexColors: true, side: big || kind === 'stone' ? THREE.FrontSide : THREE.DoubleSide }), { ...opts, veil: big, sway: kind !== 'stone', glint: true });
      if (kind === 'fir') mats[kind].side = THREE.DoubleSide;
      const m = new THREE.InstancedMesh(geo, mats[kind], at.length);
      at.forEach(([where, v, warm], i) => { m.setMatrixAt(i, where); m.setColorAt(i, tint.setRGB(v * (0.97 + warm * 0.07), v, v * (1.04 - warm * 0.08))); });
      m.castShadow = kind !== 'grass'; m.receiveShadow = true; m.matrixAutoUpdate = false;
      group.add(m); disposables.push({ dispose: () => m.dispose() });
    }
    disposables.push(...Object.values(mats));
  }
}

/**
 * What grows on the open ground: the same plants in the same places every raid. Thick against
 * walls, trees and fences where nobody walks, thin in the open, never on a road or a way in or out.
 */
export function undergrowth(map, wild) {
  const f = map.floors[0], at = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? MAT.ROCK : f.walls.cells[y * f.w + x]);
  const clear = [...map.spawns, ...map.extracts, ...map.containers].filter((q) => !q.z);
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if (isSolid(at(x, y)) || surfaceAt(map, x + 0.5, y + 0.5, 0) !== 'snow') continue;
    if (clear.some((q) => Math.hypot(q.x - x - 0.5, q.y - y - 0.5) < 1.8)) continue;
    const by = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => isSolid(at(x + a, y + b))), tree = by.some(([a, b]) => at(x + a, y + b) === MAT.TREE);
    const thick = Math.sin(x * 0.31 + 2) * Math.cos(y * 0.27 + x * 0.09) * 0.5 + 0.5;       // it grows in patches
    const p = (by.length ? 0.34 : 0.1) + thick * (tree ? 0.4 : 0.22), r = hash(x + 211, y + 97);
    if (r > p) continue;
    const [ox, oy] = by[0] || [0, 0], px = x + 0.5 + ox * 0.26 + (hash(x, y + 5) - 0.5) * 0.4, py = y + 0.5 + oy * 0.26 + (hash(x + 5, y) - 0.5) * 0.4, k = hash(x + 61, y + 43), s = 0.8 + hash(x + 8, y + 71) * 0.45;
    if (by.length && k < 0.42) wild.add('juniper', px, py, 0, { size: s, tall: s * 0.85 });
    else if (k < (by.length ? 0.66 : 0.3)) wild.add('thicket', px, py, 0, { size: s, tall: by.length ? s : s * 0.75 });
    else if (k < 0.92) { wild.add('grass', px, py, 0, { size: s }); if (k < 0.8) wild.add('grass', px + 0.34, py + 0.22 * (k - 0.5) * 4, 0, { size: s * 0.8 }); }
    else wild.add('stone', px, py, 0, { size: s * 0.9 });
  }
}

// ---------------------------------------------------------------------------
// Snow with a shape to it
// ---------------------------------------------------------------------------

/** Rolling noise with no corners in it. */
export function roll(x, y) {
  return Math.sin(x * 0.61 + Math.sin(y * 0.37) * 1.7) * 0.5 + Math.sin(y * 0.83 + x * 0.29) * 0.32 + Math.sin(x * 1.9 + y * 1.3) * 0.18;
}

/**
 * Drifts, over every SNOWBANK tile: one continuous mound, however the tiles are laid out. Its
 * skirt runs a little way out over the ground around it, below the ankle, so it has no hem.
 */
export function drifts(map, z, b, colour) {
  const f = map.floors[z], N = 5, REACH = 0.55, tile = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? MAT.ROCK : f.walls.cells[y * f.w + x]);
  const bank = (x, y) => tile(x, y) === MAT.SNOWBANK, stops = (x, y) => { const m = tile(x, y); return isSolid(m) && m !== MAT.FENCE && m !== MAT.TREE && m !== MAT.SNOWBANK; };
  const out = (x, y, i, j) => Math.hypot(Math.max(i - x, 0, x - i - 1), Math.max(j - y, 0, y - j - 1));
  /** Metres into the bank, or out of it if negative. A wall it leans on does not count as an edge. */
  const depth = (x, y) => {
    const cx = Math.floor(x), cy = Math.floor(y), inside = bank(cx, cy); let d = inside ? 0.8 : REACH;
    for (let j = cy - 1; j <= cy + 1; j++) for (let i = cx - 1; i <= cx + 1; i++) if (inside ? !bank(i, j) && !stops(i, j) : bank(i, j)) d = Math.min(d, out(x, y, i, j));
    return inside ? d : -d;
  };
  const high = (x, y) => {
    const t = Math.min(1, Math.max(0, (depth(x, y) + REACH * (0.72 + roll(x * 2.1, y * 2.1) * 0.28)) / 1.12));
    return t * t * (3 - 2 * t) * (1.02 + roll(x * 1.4 + 3, y * 1.4) * 0.3);
  };
  const c = rgb(colour);
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if (stops(x, y)) continue;
    let near = bank(x, y); for (let j = -1; j <= 1 && !near; j++) for (let i = -1; i <= 1; i++) near ||= bank(x + i, y + j);
    if (!near) continue;
    const base = b.p.length / 3, hs = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
      const px = x + i / N, py = y + j / N, h = high(px, py), e = 0.14, v = 0.66 + Math.min(1, h) * 0.38; hs.push(h);
      vert(b, px, h > 0.004 ? h : -0.02, py, high(px - e, py) - high(px + e, py), e * 2, high(px, py - e) - high(px, py + e), [c[0] * v, c[1] * v, c[2] * (v * 0.9 + 0.1)]);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const q = j * (N + 1) + i; if (hs[q] + hs[q + 1] + hs[q + N + 1] + hs[q + N + 2] < 0.012) continue;
      b.i.push(base + q, base + q + N + 1, base + q + N + 2, base + q, base + q + N + 2, base + q + 1);
    }
  }
}

/** Snow blown up against the foot of a wall. Shallow enough to stand on. */
export function banked(map, b) {
  const f = map.floors[0], c = rgb('#c3d0de');
  const wall = (x, y) => { const m = x < 0 || y < 0 || x >= f.w || y >= f.h ? MAT.ROCK : f.walls.cells[y * f.w + x]; return m === MAT.CONCRETE || m === MAT.BRICK || m === MAT.ROCK || m === MAT.SHEET || m === MAT.PLYWOOD; };
  const lies = (x, y) => !wall(x, y) && x >= 0 && y >= 0 && x < f.w && y < f.h && surfaceAt(map, x + 0.5, y + 0.5, 0) === 'snow';
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if (!lies(x, y)) continue;
    for (const [dx, dy] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) {
      if (!wall(x + dx, y + dy)) continue;
      const tx = dy ? 1 : 0, ty = dy ? 0 : 1, K = 4, more = (s) => lies(x + tx * s, y + ty * s) && wall(x + dx + tx * s, y + dy + ty * s), base = b.p.length / 3;
      const x0 = dy ? x : dx > 0 ? x + 1 : x, y0 = dx ? y : dy > 0 ? y + 1 : y;
      for (let k = 0; k <= K; k++) {
        const s = k / K, end = Math.min(1, more(-1) || wall(x - tx, y - ty) ? 1 : s * 1.6, more(1) || wall(x + tx, y + ty) ? 1 : (1 - s) * 1.6), wx = x0 + tx * s, wy = y0 + ty * s;
        const h = (0.17 + roll(wx * 1.3, wy * 1.3) * 0.13) * end, w = (0.42 + roll(wy * 1.1 + 7, wx * 0.9) * 0.22) * (0.3 + end * 0.7);
        for (const [q, u, v] of [[0, h, 1], [0.42, h * 0.36, 0.97], [1, 0.004, 0.9]]) vert(b, wx - dx * w * q, u, wy - dy * w * q, -dx * 0.55, 1, -dy * 0.55, [c[0] * v, c[1] * v, c[2] * v]);
      }
      const flip = dx + dy < 0 ? dy !== 0 : dx !== 0;
      for (let k = 0; k < K; k++) for (let q = 0; q < 2; q++) { const i = base + k * 3 + q, t = [i, i + 1, i + 4, i, i + 4, i + 3]; if (!flip) t.reverse(); b.i.push(...t); }
    }
  }
}
