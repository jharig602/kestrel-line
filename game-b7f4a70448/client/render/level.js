/**
 * A map, built.
 *
 * Reads the same compiled floors the simulation runs on, so what is drawn solid IS solid.
 * Walls are cut at head height and there are no roofs: the camera looks into every room,
 * and the fog - not the architecture - is what keeps secrets.
 */

import { THREE, U, FLOOR_H, WALL_H, Builder, surface, matrixAt } from './surface.js';
import { paintFloor, wallTextures, fenceTexture, detailTexture } from './paint.js';
import { MAT, isSolid, isOpaque } from '../../shared/sim/materials.js';
import { DECK } from '../../shared/sim/deck.js';
import { lineOfSight } from '../../shared/sim/grid.js';
import { surfaceAt } from '../../shared/world/floors.js';
import { makeRng } from '../../shared/core/rng.js';

const WALLS = [MAT.CONCRETE, MAT.BRICK, MAT.ROCK, MAT.SHEET, MAT.PLYWOOD];
const LAMP_PX = 4;
let shared = null;

const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

/** How each time of day looks. */
export const MOOD = {
  dusk: { sky: 0x8fa6c8, ground: 0x6a6672, fill: 0.55, hemi: 1.05, sun: 0xffc9a0, sunI: 1.9, from: [-16, 22, 12], back: 0x1a212c, lamp: 0.75, torch: 0.25, snow: 1 },
  night: { sky: 0x6f8fc4, ground: 0x46506c, fill: 0.7, hemi: 0.8, sun: 0xa9c4ff, sunI: 1.15, from: [14, 24, 10], back: 0x0d131d, lamp: 1, torch: 0.42, snow: 1 },
  dark: { sky: 0x5f6f86, ground: 0x3a3632, fill: 0.4, hemi: 0.5, sun: 0x8fa4c8, sunI: 0.22, from: [6, 26, 8], back: 0x050608, lamp: 1, torch: 1.05, snow: 0 },
};

/** `exits` are the ways out that are yours this raid: only those are lit and painted. */
export function buildLevel(map, exits = map.extracts) {
  shared ||= { walls: wallTextures(), fence: fenceTexture(), detail: detailTexture() };
  U.uDetail.value = shared.detail;
  U.uSize.value.set(map.w, map.h);

  const root = new THREE.Group();
  const disposables = [];
  const level = { map, root, floors: [], lanterns: [], mood: MOOD[map.light] || MOOD.dusk };

  map.floors.forEach((f, z) => {
    const lanterns = placeLanterns(map, z, exits);
    const lamp = { value: bakeLight(map, z, lanterns, level.mood) };
    const dim = { value: 1 };
    const opts = { lamp, dim };
    const group = new THREE.Group();
    const edge = new THREE.Group();          // railings: visible from below even when the floor is not
    group.position.y = edge.position.y = z * FLOOR_H;
    root.add(group, edge);
    disposables.push(lamp.value);

    const mesh = (b, mat, { cast = true, receive = true, into = group } = {}) => {
      if (b.empty) return null;
      const m = new THREE.Mesh(b.build(), mat);
      m.castShadow = cast; m.receiveShadow = receive;
      m.matrixAutoUpdate = false;
      into.add(m);
      disposables.push(m.geometry, mat);
      return m;
    };
    const lambert = (o = {}, s = {}) => surface(new THREE.MeshLambertMaterial({ vertexColors: true, ...o }), { ...opts, ...s });

    const tex = paintFloor(map, z, exits);
    disposables.push(tex);
    mesh(deckGeometry(map, z), lambert({ map: tex }, { detail: true }), { cast: z > 0 });

    for (const id of WALLS) {
      const [faces, caps] = wallGeometry(map, z, id);
      mesh(faces, lambert({ map: shared.walls[id] }));
      mesh(caps, lambert());
    }
    const props = new Builder(), glass = new Builder(), fence = new Builder(), trees = new Builder(), rails = new Builder();
    furnish(map, z, { props, glass, fence, trees });
    if (z === 0) { const land = new Builder(); beyondTheMap(map, land, trees); mesh(land, lambert(), { cast: false }); }
    for (const l of lanterns) lantern(props, l);
    mesh(props, lambert());
    mesh(glass, lambert({ transparent: true, opacity: 0.32, depthWrite: false }), { cast: false });
    mesh(fence, lambert({ map: shared.fence, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide }), { cast: false });
    mesh(trees, lambert({}, { veil: true }));
    if (z > 0) { railings(map, z, rails); mesh(rails, lambert(), { into: edge }); }

    level.floors.push({ group, edge, dim, lamp, lanterns });
    level.lanterns.push(...lanterns);
  });

  // Whatever is past the edge of the map is more of the same.
  const beyond = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ color: level.mood.back }));
  beyond.rotation.x = -Math.PI / 2; beyond.position.set(map.w / 2, -0.4, map.h / 2);
  root.add(beyond);
  disposables.push(beyond.geometry, beyond.material);

  /** Show what somebody standing on floor z should see. */
  level.standOn = (z) => {
    level.floors.forEach((f, k) => { f.group.visible = k <= z; f.dim.value = k < z ? 0.62 : 1; });
  };
  level.dispose = () => { for (const d of disposables) d.dispose(); };
  level.standOn(0);
  return level;
}

// ---------------------------------------------------------------------------
// Light
// ---------------------------------------------------------------------------

/** Lanterns stand on the floor against walls, one per few metres of room. Some are dead. */
function placeLanterns(map, z, exits) {
  const f = map.floors[z], rng = makeRng(map.w * 31 + map.h * 7 + z), out = [];
  const open = (x, y) => x > 0 && y > 0 && x < f.w && y < f.h && !isSolid(f.walls.cells[y * f.w + x]);
  const add = (x, y, colour, r, power) => out.push({ x, y, z, colour, r, power });

  for (const q of map.zones) {
    if ((q.z || 0) !== z || !q.surface || !q.name) continue;
    const outdoors = q.surface === 'road' && map.light !== 'dark';
    const step = outdoors ? 13 : 7;
    for (let y = q.y0 + 1; y <= q.y1; y += step) for (let x = q.x0 + 1; x <= q.x1; x += step) {
      if (rng.chance(0.16)) continue;
      let best = null, score = -1;
      for (let k = 0; k < 26; k++) {
        const tx = rng.int(x, Math.min(q.x1, x + step - 1)), ty = rng.int(y, Math.min(q.y1, y + step - 1));
        if (!open(tx, ty) || f.deck[ty * f.w + tx] !== DECK.SOLID) continue;
        const walls = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !open(tx + a, ty + b));
        const s = (walls.length === 1 || walls.length === 2 ? 2 : 0) + rng.next();
        if (s > score && !out.some((o) => Math.hypot(o.x - tx, o.y - ty) < 4)) { score = s; best = [tx, ty, walls[0]]; }
      }
      if (!best) continue;
      const [ox, oy] = best[2] || [0, 0];
      const cold = q.surface === 'tile' || q.surface === 'metal';
      add(best[0] + 0.5 + ox * 0.32, best[1] + 0.5 + oy * 0.32, cold ? [0.72, 0.9, 1] : [1, 0.66, 0.34], outdoors ? 9.5 : 8, rng.range(0.7, 1));
    }
  }
  for (const e of exits) if (e.z === z) add(e.x, e.y, e.require ? [1, 0.62, 0.2] : [0.32, 1, 0.55], 6, 0.8);
  return out;
}

/** Light per quarter-metre, with walls in the way. Alpha marks indoors, which stops snow. */
function bakeLight(map, z, lanterns, mood) {
  const f = map.floors[z], P = LAMP_PX, W = f.w * P, H = f.h * P;
  const acc = new Float32Array(W * H * 3);
  const g = f.walls;
  for (const l of lanterns) {
    const x0 = Math.max(0, Math.floor((l.x - l.r) * P)), x1 = Math.min(W - 1, Math.ceil((l.x + l.r) * P));
    const y0 = Math.max(0, Math.floor((l.y - l.r) * P)), y1 = Math.min(H - 1, Math.ceil((l.y + l.r) * P));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const wx = (x + 0.5) / P, wy = (y + 0.5) / P, d = Math.hypot(wx - l.x, wy - l.y);
      if (d >= l.r || isOpaque(g.cells[Math.floor(wy) * f.w + Math.floor(wx)])) continue;
      if (!lineOfSight(g, l.x, l.y, wx, wy)) continue;
      const k = (1 - d / l.r) ** 2 * l.power * mood.lamp / (0.55 + d * 0.16), i = (y * W + x) * 3;
      acc[i] += l.colour[0] * k; acc[i + 1] += l.colour[1] * k; acc[i + 2] += l.colour[2] * k;
    }
  }
  // Bleed two samples into the walls, so a lit room has lit walls.
  for (let pass = 0; pass < 2; pass++) {
    const src = acc.slice();
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (!isOpaque(g.cells[Math.floor(y / P) * f.w + Math.floor(x / P)])) continue;
      for (let c = 0; c < 3; c++) { const i = (y * W + x) * 3 + c; acc[i] = Math.max(src[i], src[i - 3], src[i + 3], src[i - W * 3], src[i + W * 3]); }
    }
  }
  const data = new Uint8Array(W * H * 4);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, s = surfaceAt(map, (x + 0.5) / P, (y + 0.5) / P, z);
    for (let c = 0; c < 3; c++) data[i * 4 + c] = Math.min(255, acc[i * 3 + c] * 200);
    data[i * 4 + 3] = s === 'snow' || s === 'road' || s === 'rock' ? 0 : 255;
  }
  const t = new THREE.DataTexture(data, W, H, THREE.RGBAFormat);
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}

function lantern(b, l) {
  if (Math.abs(l.colour[1] - 1) < 0.01 && l.colour[0] < 0.4 || (l.colour[2] === 0.2)) { b.box(l.x + 0.9, 0, l.y - 0.9, 0.12, 0.5, 0.12, l.colour[0] < 0.5 ? '#5dff9c' : '#ffb347', 0.4, 0); return; }
  b.box(l.x, 0, l.y, 0.24, 0.07, 0.24, '#22262b');
  b.box(l.x, 0.07, l.y, 0.16, 0.24, 0.16, l.colour[2] > 0.8 ? '#e8f6ff' : '#ffd9a0', 0, 0);
  b.box(l.x, 0.31, l.y, 0.22, 0.05, 0.22, '#22262b');
}

// ---------------------------------------------------------------------------
// Structure
// ---------------------------------------------------------------------------

function deckGeometry(map, z) {
  const f = map.floors[z], b = new Builder(), white = [1, 1, 1], dark = [0.32, 0.33, 0.36];
  if (z === 0) {
    b.quad([0, 0, f.h], [f.w, 0, f.h], [f.w, 0, 0], [0, 0, 0], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], white);
    return b;
  }
  const solid = (x, y) => x >= 0 && y >= 0 && x < f.w && y < f.h && f.deck[y * f.w + x] !== DECK.NONE;
  for (let y = 0; y < f.h; y++) {
    for (let x = 0; x < f.w; x++) {
      if (!solid(x, y)) continue;
      let x1 = x; while (solid(x1 + 1, y)) x1++;
      b.quad([x, 0, y + 1], [x1 + 1, 0, y + 1], [x1 + 1, 0, y], [x, 0, y], [0, 1, 0], [[x / f.w, 1 - (y + 1) / f.h], [(x1 + 1) / f.w, 1 - (y + 1) / f.h], [(x1 + 1) / f.w, 1 - y / f.h], [x / f.w, 1 - y / f.h]], white);
      for (let k = x; k <= x1; k++) {
        if (!solid(k, y + 1)) b.quad([k, -0.35, y + 1], [k + 1, -0.35, y + 1], [k + 1, 0, y + 1], [k, 0, y + 1], [0, 0, 1], [[0, 0], [0, 0], [0, 0], [0, 0]], dark);
      }
      x = x1;
    }
  }
  return b;
}

/** The country carries on past the edge: you are in a cutting, not on a tray. */
function beyondTheMap(map, land, trees) {
  const out = map.light !== 'dark', R = 26, S = 2, col = new THREE.Color(out ? '#aebccb' : '#101216');
  const inside = (x, y) => x > -0.5 && y > -0.5 && x < map.w + 0.5 && y < map.h + 0.5;
  const high = (x, y) => {
    if (!out) return 2.08;
    const d = Math.max(-x, -y, x - map.w, y - map.h, 0);
    if (d < 1.5) return 1.9;                               // tucked under the rim
    return 2 + hash(x + 40, y + 40) * 1.1 + Math.min(3, d * (y > map.h ? 0.02 : 0.13));
  };
  for (let y = -R; y < map.h + R; y += S) for (let x = -R; x < map.w + R; x += S) {
    if (inside(x + S / 2, y + S / 2)) continue;
    const p = [[x, y + S], [x + S, y + S], [x + S, y], [x, y]].map(([a, b]) => [a, high(a, b), b]);
    const nx = (p[0][1] - p[1][1] + p[3][1] - p[2][1]) / (2 * S), nz = (p[3][1] - p[0][1] + p[2][1] - p[1][1]) / (2 * S), l = Math.hypot(nx, 1, nz);
    const v = 0.88 + hash(y + 60, x + 60) * 0.14;
    land.quad(p[0], p[1], p[2], p[3], [nx / l, 1 / l, nz / l], [[0, 0], [1, 0], [1, 1], [0, 1]], [col.r * v, col.g * v, col.b * v]);
    // Not on the south lip, where they would stand between you and the camera.
    if (out && hash(x + 77, y + 77) < 0.3 && y < map.h + 1 || out && y > map.h + 5 && hash(x + 77, y + 77) < 0.3) tree(trees, x + 1, y + 1, high(x + 1, y + 1) - 0.3, hash(x + 90, y + 90), hash(y + 91, x + 91));
  }
}

function tree(trees, cx, cy, up, r, r2) {
  const h = 2.7 + r * 1.5, w = 0.95 + r2 * 0.35;
  trees.add(TRUNK, matrixAt(cx, up + 0.6, cy, 1.1, 1.2, 1.1), '#4a3a2e');
  for (let k = 0; k < 4; k++) {
    const t = k / 4, y0 = up + 0.75 + t * h * 0.78, ry = r * 6 + k;
    trees.add(CONE, matrixAt(cx, y0 + h * 0.19, cy, w * (1 - t * 0.72), h * 0.38, w * (1 - t * 0.72), ry), ['#34503f', '#3a5a48', '#426650', '#4b7259'][k], 0.35);
    trees.add(CONE, matrixAt(cx, y0 + h * 0.25, cy, w * 0.72 * (1 - t * 0.72), h * 0.28, w * 0.72 * (1 - t * 0.72), ry), '#b9c8d4', 0.2);
  }
}

function heightOf(map, z, x, y) {
  const f = map.floors[z];
  if (x < 0 || y < 0 || x >= f.w || y >= f.h) return 1.2;
  const m = f.walls.cells[y * f.w + x];
  if (m === MAT.ROCK) return map.light === 'dark' ? 2.1 : 2.0 + hash(x, y) * 1.5;
  return WALLS.includes(m) ? WALL_H : 0;
}

function wallGeometry(map, z, id) {
  const f = map.floors[z], faces = new Builder(), caps = new Builder();
  const tint = (h, k) => { const v = 0.5 + 0.5 * h; return [v * k, v * k, v * k]; };
  const outdoors = map.light !== 'dark';
  const c = new THREE.Color();
  const capOf = (x, y) => {
    if (!outdoors) c.set(id === MAT.ROCK ? '#101216' : '#2b3038');
    else c.set(id === MAT.ROCK ? '#c3cfdc' : { [MAT.CONCRETE]: '#a9b3bf', [MAT.BRICK]: '#b7b9be', [MAT.SHEET]: '#9fb0c0', [MAT.PLYWOOD]: '#c7a878' }[id]);
    const v = 0.9 + hash(y, x) * 0.16;
    return [c.r * v, c.g * v, c.b * v];
  };
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if (f.walls.cells[y * f.w + x] !== id) continue;
    const h = heightOf(map, z, x, y), cap = capOf(x, y);
    caps.quad([x, h, y + 1], [x + 1, h, y + 1], [x + 1, h, y], [x, h, y], [0, 1, 0], [[0, 0], [1, 0], [1, 1], [0, 1]], cap);
    const side = (nx, ny, a, b, u0, k) => {
      const low = heightOf(map, z, x + nx, y + ny);
      if (low >= h - 0.01) return;
      const p = (q, yy) => [q[0], yy, q[1]];
      faces.quad(p(a, low), p(b, low), p(b, h), p(a, h), [nx, 0, ny], [[u0 / 2, low / 2], [(u0 + 1) / 2, low / 2], [(u0 + 1) / 2, h / 2], [u0 / 2, h / 2]], tint(low ? 0.6 : 0.1, k), tint(1, k));
    };
    side(0, 1, [x, y + 1], [x + 1, y + 1], x, 1);
    side(0, -1, [x + 1, y], [x, y], -x, 1);
    side(1, 0, [x + 1, y + 1], [x + 1, y], -y, 0.92);
    side(-1, 0, [x, y], [x, y + 1], y, 0.92);
  }
  return [faces, caps];
}

/** A rail along every drop, except where a wall already stands. */
function railings(map, z, b) {
  const f = map.floors[z];
  const deck = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? DECK.NONE : f.deck[y * f.w + x]);
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    if (deck(x, y) === DECK.NONE || isSolid(f.walls.cells[y * f.w + x])) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (deck(x + dx, y + dy) !== DECK.NONE) continue;
      const cx = x + 0.5 + dx * 0.48, cy = y + 0.5 + dy * 0.48, w = dx ? 0.06 : 1, d = dx ? 1 : 0.06;
      b.box(cx, 0.86, cy, w, 0.06, d, '#8c97a3', 0, 0); b.box(cx, 0.44, cy, w, 0.04, d, '#6d7783', 0, 0);
      b.box(cx - (dx ? 0 : 0.48), 0, cy - (dx ? 0.48 : 0), 0.06, 0.9, 0.06, '#6d7783', 0, 0);
      b.box(cx, -0.3, cy, dx ? 0.05 : 1, 0.3, dx ? 1 : 0.05, '#3a4048', 0, 0);
    }
  }
}

// ---------------------------------------------------------------------------
// Things standing about
// ---------------------------------------------------------------------------

const CONE = new THREE.ConeGeometry(1, 1, 7, 1), TRUNK = new THREE.CylinderGeometry(0.11, 0.17, 1, 6), LUMP = new THREE.IcosahedronGeometry(1, 1), DRUM = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);

function furnish(map, z, { props, glass, fence, trees }) {
  const f = map.floors[z];
  const at = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? MAT.ROCK : f.walls.cells[y * f.w + x]);
  const boxes = new Map(map.containers.filter((c) => c.z === z).map((c) => [`${Math.floor(c.x)},${Math.floor(c.y)}`, c]));
  const wallish = (m) => WALLS.includes(m) || m === MAT.GLASS;

  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    const m = at(x, y), cx = x + 0.5, cy = y + 0.5, r = hash(x, y), r2 = hash(y + 9, x + 3);
    const d = f.deck[y * f.w + x];
    if (d === DECK.STAIR_UP) { for (let k = 0; k < 6; k++) props.box(x + 0.08 + k * 0.155, 0, cy, 0.155, 0.16 + k * 0.17, 0.9, k % 2 ? '#8f9aa5' : '#a4afba'); props.box(cx, 0, y + 0.03, 1, 1.25, 0.06, '#5dd39a', 0, 0.6); }
    if (d === DECK.STAIR_DOWN) { for (let k = 0; k < 5; k++) props.box(x + 0.1 + k * 0.19, 0.01, cy, 0.17, 0.02, 0.86, ['#aab5c0', '#87919b', '#626b74', '#434a52', '#2a2f36'][k], 0, 0); props.box(cx, 0, y + 0.03, 1, 0.5, 0.06, '#5dd39a', 0, 0.4); }

    const c = boxes.get(`${x},${y}`);
    if (c) { container(props, c, facing(at, x, y)); continue; }

    if (m === MAT.SNOWBANK) {
      const outside = map.light !== 'dark';
      for (let k = 0; k < 3; k++) trees.add(LUMP, matrixAt(cx + (hash(x + k, y) - 0.5) * 0.6, 0.12, cy + (hash(x, y + k) - 0.5) * 0.6, 0.62, 0.72 + hash(k, x) * 0.5, 0.62, k), outside ? '#cfd9e4' : '#5a5f69', 0.35);
    } else if (m === MAT.TREE) {
      tree(trees, cx, cy, 0, r, r2);
    } else if (m === MAT.GLASS) {
      const across = wallish(at(x - 1, y)) || wallish(at(x + 1, y));
      const base = map.light === 'dark' ? '#3a4048' : '#8d8f94';
      props.box(cx, 0, cy, 1, 0.75, 1, base);
      props.box(cx, WALL_H - 0.12, cy, across ? 1 : 0.24, 0.12, across ? 0.24 : 1, '#3b424b');
      props.box(across ? x + 0.03 : cx, 0.75, across ? cy : y + 0.03, 0.06, WALL_H - 0.75, 0.06, '#3b424b', 0, 0);
      glass.box(cx, 0.75, cy, across ? 1 : 0.05, WALL_H - 0.87, across ? 0.05 : 1, '#a8d8ee', 0, 0);
    } else if (m === MAT.FENCE) {
      props.box(cx, 0, cy, 0.08, 2, 0.08, '#5d6873');
      for (const [dx, dy] of [[1, 0], [0, 1]]) {
        const n = at(x + dx, y + dy);
        if (!isSolid(n) || n === MAT.TREE) continue;
        const a = [cx, 0, cy], e = [cx + dx, 0, cy + dy], nrm = [dy, 0, dx], col = [0.8, 0.85, 0.9];
        fence.quad(a, e, [e[0], 1.95, e[2]], [a[0], 1.95, a[2]], nrm, [[0, 0], [1, 0], [1, 2], [0, 2]], col);
        props.limb([cx, 1.95, cy], [cx + dx, 1.95, cy + dy], 0.05, '#77828d');
      }
    } else if (m === MAT.LOW) clutter(props, map, x, y, z, r, r2, at);
  }
}

/** Which way a thing against a wall should face: towards the open side. South if it can. */
function facing(at, x, y) {
  for (const [dx, dy, a] of [[0, 1, 0], [1, 0, Math.PI / 2], [-1, 0, -Math.PI / 2], [0, -1, Math.PI]]) if (!isSolid(at(x + dx, y + dy))) return a;
  return 0;
}

/** Places a part in a container's own space: x across, y up, f towards you. */
function rig(b, cx, cy, a) {
  const s = Math.sin(a), c = Math.cos(a);
  return (x, y, f, sx, sy, sz, col, shade) => b.box(cx + x * c + f * s, y, cy - x * s + f * c, sx, sy, sz, col, a, shade);
}

function container(b, c, a) {
  const p = rig(b, c.x, c.y, a);
  switch (c.kind) {
    case 'crate':
      p(0, 0, 0, 0.94, 0.72, 0.8, '#5c6b46'); p(0, 0.72, 0, 0.98, 0.08, 0.84, '#6f8055'); p(-0.3, 0, 0.02, 0.08, 0.81, 0.86, '#3f4a30'); p(0.3, 0, 0.02, 0.08, 0.81, 0.86, '#3f4a30'); p(0, 0.42, 0.42, 0.3, 0.1, 0.03, '#d8cfa0', 0); break;
    case 'medbox':
      p(0, 0, 0, 0.8, 0.55, 0.6, '#dfe4e6'); p(0, 0.55, 0, 0.82, 0.07, 0.62, '#c3cbd0'); p(0, 0.625, 0, 0.34, 0.012, 0.1, '#2f9e6b', 0); p(0, 0.627, 0, 0.1, 0.012, 0.34, '#2f9e6b', 0); p(0, 0.18, 0.31, 0.26, 0.08, 0.02, '#2f9e6b', 0); p(0, 0.09, 0.31, 0.08, 0.26, 0.02, '#2f9e6b', 0); break;
    case 'toolbox':
      p(0, 0, 0, 0.88, 0.78, 0.56, '#a8402f'); for (let k = 0; k < 4; k++) p(0, 0.08 + k * 0.17, 0.285, 0.78, 0.13, 0.02, k % 2 ? '#8a3325' : '#b94a37', 0); p(0, 0.78, 0, 0.9, 0.06, 0.58, '#2c3036'); break;
    case 'locker':
      p(0, 0, 0, 0.92, 1.75, 0.62, '#56707c'); p(-0.23, 0.08, 0.315, 0.42, 1.6, 0.02, '#64818e', 0); p(0.23, 0.08, 0.315, 0.42, 1.6, 0.02, '#64818e', 0); for (const x of [-0.23, 0.23]) for (let k = 0; k < 3; k++) p(x, 1.35 + k * 0.07, 0.328, 0.26, 0.025, 0.01, '#2c3a42', 0); break;
    case 'cabinet':
      p(0, 0, 0, 0.8, 1.35, 0.66, '#9a917c'); for (let k = 0; k < 4; k++) { p(0, 0.05 + k * 0.32, 0.335, 0.72, 0.28, 0.02, '#aba28c', 0); p(0, 0.2 + k * 0.32, 0.35, 0.2, 0.03, 0.02, '#4a463c', 0); } p(0.1, 1.35, 0, 0.3, 0.1, 0.36, '#d9d2bc'); break;
    case 'ammobox':
      p(-0.18, 0, 0, 0.42, 0.42, 0.7, '#4d5638'); p(-0.18, 0.42, 0, 0.44, 0.05, 0.72, '#5f6a45'); p(0.26, 0, 0.05, 0.36, 0.3, 0.6, '#454d33'); p(0.26, 0.3, 0.05, 0.38, 0.04, 0.62, '#5a6442'); p(-0.18, 0.2, 0.355, 0.28, 0.08, 0.01, '#d6b24a', 0); break;
    case 'safe':
      p(0, 0, 0, 0.86, 0.98, 0.78, '#31363d'); p(0, 0.08, 0.395, 0.72, 0.82, 0.03, '#434a53', 0); p(0.12, 0.42, 0.42, 0.18, 0.18, 0.04, '#c9a24a', 0); p(-0.22, 0.38, 0.42, 0.05, 0.26, 0.05, '#aeb6bf', 0); break;
    default: p(0, 0, 0, 0.8, 0.6, 0.8, '#6b5636');
  }
}

function clutter(b, map, x, y, z, r, r2, at) {
  const cx = x + 0.5, cy = y + 0.5, s = surfaceAt(map, cx, cy, z);
  if (s === 'wood') {
    // Tables and beds: neighbours join into one long top.
    b.box(cx, 0.62, cy, 1.0, 0.07, 1.0, r > 0.5 ? '#7a5a3a' : '#6c4f34');
    for (const [dx, dy] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) b.box(cx + dx, 0, cy + dy, 0.08, 0.62, 0.08, '#463222');
    if (r > 0.35) b.box(cx + (r2 - 0.5) * 0.4, 0.69, cy + (r - 0.5) * 0.4, 0.26, 0.05 + r2 * 0.16, 0.2, ['#c9c0a4', '#6c7f8f', '#8b4438', '#3d5148'][Math.floor(r2 * 4)], r * 3);
    if (r2 > 0.6) b.box(cx - 0.2, 0.69, cy + 0.25, 0.09, 0.2, 0.09, '#3f6b57');
  } else if (s === 'tile') {
    b.box(cx, 0, cy, 1, 0.8, 1, '#aeb6ba'); b.box(cx, 0.8, cy, 1.02, 0.05, 1.02, '#d0d6d8');
    if (r > 0.6) b.box(cx, 0.85, cy, 0.4, 0.16, 0.3, '#7d868c', r * 3);
  } else if (r < 0.34) {
    for (const [dx, dy, k] of [[-0.24, -0.2, 0], [0.25, -0.16, 1], [0.02, 0.26, 2]]) {
      const col = ['#8a4a34', '#40607a', '#6b6f45'][Math.floor(hash(x + k, y) * 3)];
      b.add(DRUM, matrixAt(cx + dx, 0.42, cy + dy, 0.46, 0.84, 0.46), col, 0.4); b.add(DRUM, matrixAt(cx + dx, 0.85, cy + dy, 0.4, 0.02, 0.4), '#2d3238');
    }
  } else {
    const wide = isSolid(at(x + 1, y)) || isSolid(at(x - 1, y));
    b.box(cx, 0, cy, 0.96, 0.62 + r * 0.25, 0.92, r2 > 0.5 ? '#7d6240' : '#6b5538', wide ? 0 : (r - 0.5) * 0.3);
    b.box(cx, 0.62 + r * 0.25, cy, 0.99, 0.05, 0.95, '#8d714c', wide ? 0 : (r - 0.5) * 0.3);
    if (r > 0.7) b.box(cx + 0.1, 0.9, cy - 0.05, 0.52, 0.4, 0.5, '#84683f', r2 * 2);
  }
}
