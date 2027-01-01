/**
 * The Tram Depot: six cars without their roofs (you look down into them), the rails they stand on, and six things to find your way by.
 * Plain shapes by Claude, to be going on with. Graphics is welcome to all of it.
 */
import { THREE } from './surface.js';

const RED = '#8a3d33', DEEP = '#5e2a25', CREAM = '#e3d6b4', IRON = '#2c3236', STEEL = '#8b9498', WOOD = '#8a6138', BRASS = '#b8924f', WARM = '#ffd591';
const DRUM = new THREE.CylinderGeometry(0.5, 0.5, 1, 20), WHEEL = DRUM.clone().rotateX(Math.PI / 2), LUMP = new THREE.DodecahedronGeometry(0.5), HEAP = new THREE.ConeGeometry(0.5, 1, 9);
const put = (b, shape, x, y, z, w, h, d, c) => b.add(shape, new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(w, h, d)), c, 0.2);

export const PENDANTS = [[24, 29.4], [40, 29.4], [60, 29.4], [80, 29.4], [26, 38.6], [54, 38.6], [86, 38.6], [24, 48], [48, 48], [72, 48], [86, 48], [24, 20], [48, 20], [76, 20]];

function car(b, t) {
  const x0 = t.x, x1 = t.x + t.w, door = (x) => [4, 5, 16, 17].includes(x);
  b.box(t.x + t.w / 2, 0.005, t.y + t.h / 2, t.w - 0.3, 0.035, t.h - 0.3, WOOD);
  for (let i = 1; i < 5; i++) b.box(t.x + t.w / 2, 0.04, t.y + i, t.w - 0.5, 0.006, 0.03, DEEP);
  for (const side of [0, 1]) {
    const y = t.y + (side ? t.h - 0.5 : 0.5);
    for (let i = 0; i < t.w; i++) {
      if (door(i)) { b.box(x0 + i + 0.5, 0.04, y, 0.98, 0.03, 0.7, STEEL); continue; }
      b.box(x0 + i + 0.5, 0, y, 1, 0.62, 0.86, RED); b.box(x0 + i + 0.5, 0.62, y, 1, 0.14, 0.9, CREAM); b.box(x0 + i + 0.5, 0.76, y, 1, 0.07, 0.72, DEEP);
      if (i % 4 === 2 || door(i - 1) || door(i + 1)) b.box(x0 + i + 0.5, 0.8, y, 0.16, 1.26, 0.5, CREAM);
    }
    // The top of the side, all the way along, over the doors too: what makes it read as one long car from above.
    b.box(t.x + t.w / 2, 2.06, y, t.w, 0.16, 0.74, DEEP); b.box(t.x + t.w / 2, 2.22, y, t.w - 0.2, 0.05, 0.42, CREAM);
  }
  for (const end of [0, 1]) {
    const x = end ? x1 - 0.5 : x0 + 0.5, out = end ? 1 : -1;
    for (let j = 1; j < t.h - 1; j++) { b.box(x, 0, t.y + j + 0.5, 0.86, 0.72, 1, RED); b.box(x, 0.72, t.y + j + 0.5, 0.9, 0.1, 1, CREAM); }
    b.box(x, 2.06, t.y + t.h / 2, 0.74, 0.16, t.h, DEEP);
    b.box(x + out * 0.52, 0.16, t.y + t.h / 2, 0.16, 0.2, t.h * 0.72, IRON);
    for (const k of [-1, 1]) put(b, WHEEL.clone().rotateY(Math.PI / 2), x + out * 0.47, 0.52, t.y + t.h / 2 + k * 1.3, 0.1, 0.3, 0.3, WARM);
    b.box(x - out * 1.05, 0.04, t.y + 1.7, 0.55, 0.92, 0.8, IRON); put(b, DRUM, x - out * 1.05, 1, t.y + 1.7, 0.42, 0.06, 0.42, BRASS);
  }
  for (let i = 3; i < t.w; i += 4) b.box(x0 + i + 0.5, 2.2, t.y + t.h / 2, 0.1, 0.07, t.h - 0.6, STEEL);
  for (let i = 3; i < t.w - 2; i += 6) put(b, DRUM, x0 + i, 1.06, t.y + 3.6, 0.05, 2.06, 0.05, BRASS);
}

/** Everything that belongs to the building and not to a room. */
export function tramHall(b, map) {
  const hall = map.zones.find((q) => q.id === 'hall');
  for (const y of map.land.rails) { b.box((hall.x0 + hall.x1 + 1) / 2, 0.004, y, hall.x1 - hall.x0 - 1.4, 0.05, 0.13, STEEL); b.box((hall.x0 + hall.x1 + 1) / 2, 0.003, y, hall.x1 - hall.x0 - 1.4, 0.02, 0.42, IRON); }
  for (const t of map.land.trams) car(b, t);
  for (const [x, y] of PENDANTS) { b.box(x + 0.5, 2.5, y, 0.05, 0.9, 0.05, IRON); put(b, DRUM, x + 0.5, 2.46, y, 0.74, 0.1, 0.74, '#3f5a52'); put(b, DRUM, x + 0.5, 2.39, y, 0.3, 0.07, 0.3, WARM); }
}

export const TRAM_LIGHT = {
  'tram-board': [[1, 0.72, 0.3], 7, 0.9, 1.9], 'paint-rig': [[0.5, 0.85, 1], 6, 0.7, 1.4], 'turning-lathe': [[1, 0.78, 0.45], 7, 0.9, 1.5],
  'old-clock': [[1, 0.94, 0.78], 8, 1, 2.6], 'sand-hopper': [[1, 0.66, 0.3], 6, 0.75, 2.2], 'coal-heap': [[1, 0.4, 0.14], 6, 0.8, 0.9],
};

/** True if it was one of ours. */
export function tramLandmark(b, m) {
  if (!TRAM_LIGHT[m.kind]) return false;
  const X = m.x + m.w / 2, Z = m.y + m.h / 2, box = (x, y, z, w, h, d, c) => b.box(X + x, y, Z + z, w, h, d, c), tube = (s, x, y, z, w, h, d, c) => put(b, s, X + x, y, Z + z, w, h, d, c);
  if (m.kind === 'tram-board') {
    for (const k of [-1, 1]) box(k * 1.3, 0, 0, 0.14, 1.1, 0.3, IRON);
    box(0, 1.1, 0, 2.94, 1.1, 0.5, IRON);
    for (let j = 0; j < 4; j++) { box(0, 1.2 + j * 0.24, 0.26, 2.74, 0.18, 0.03, '#11181b'); for (let i = 0; i < 9; i++) if ((i * 7 + j * 5) % 4) box(-1.2 + i * 0.3, 1.24 + j * 0.24, 0.28, 0.2, 0.1, 0.02, j ? CREAM : WARM); }
  } else if (m.kind === 'paint-rig') {
    box(0, 0, 0, 2.9, 0.16, 1.9, IRON); for (const k of [-1, 1]) { box(k * 1.3, 0.16, -0.7, 0.14, 1.9, 0.14, STEEL); box(k * 1.3, 0.16, 0.7, 0.14, 1.9, 0.14, STEEL); }
    box(0, 2.06, 0, 2.9, 0.12, 1.7, STEEL);
    for (const [k, c] of [[-0.85, RED], [0, CREAM], [0.85, '#476b62']]) { tube(DRUM, k, 0.56, 0, 0.66, 0.8, 0.66, c); tube(DRUM, k, 0.98, 0, 0.7, 0.05, 0.7, IRON); }
  } else if (m.kind === 'turning-lathe') {
    box(0, 0, 0, 3.9, 0.5, 1.5, '#41574f'); box(0, 0.5, 0, 3.7, 0.1, 1.2, STEEL); box(-1.5, 0.6, 0, 0.8, 0.95, 1.3, '#41574f'); box(1.55, 0.6, 0, 0.6, 0.8, 1, '#41574f');
    for (const k of [-0.6, 0.55]) { const disc = WHEEL.clone().rotateY(Math.PI / 2); put(b, disc, X + k, 1.05, Z, 0.16, 1.24, 1.24, STEEL); put(b, disc, X + k, 1.05, Z, 0.2, 0.44, 0.44, IRON); }
    box(0, 0.97, 0, 2.5, 0.16, 0.16, STEEL);
  } else if (m.kind === 'old-clock') {
    tube(DRUM, 0, 0.12, 0, 0.9, 0.24, 0.9, IRON); tube(DRUM, 0, 1.2, 0, 0.18, 2, 0.18, '#3f5a52'); box(0, 2.1, 0, 0.94, 0.94, 0.3, IRON);
    for (const k of [-1, 1]) { tube(WHEEL, 0, 2.57, k * 0.17, 0.82, 0.82, 0.03, '#fff1cf'); box(0, 2.55, k * 0.19, 0.05, 0.3, 0.02, IRON); box(0.1, 2.55, k * 0.19, 0.22, 0.05, 0.02, IRON); }
  } else if (m.kind === 'sand-hopper') {
    for (const i of [-1, 1]) for (const j of [-1, 1]) box(i * 0.8, 0, j * 0.8, 0.16, 1.1, 0.16, IRON);
    box(0, 1.1, 0, 1.94, 1.1, 1.94, '#6d7468'); box(0, 2.2, 0, 1.7, 0.03, 1.7, '#cdb27a'); tube(HEAP, 0, 2.4, 0, 1.4, 0.4, 1.4, '#d8bf88'); tube(DRUM, 0, 0.9, 0, 0.5, 0.5, 0.5, IRON); tube(HEAP, 0, 0.16, 0, 1.2, 0.34, 1.2, '#cdb27a');
  } else {
    box(0, 0, -0.95, 3, 0.5, 0.1, WOOD); for (const k of [-1, 1]) box(k * 1.45, 0, 0, 0.1, 0.5, 2, WOOD);
    // Lumps, biggest at the bottom and in the middle.
    for (let i = 0; i < 64; i++) { const a = i * 2.4, r = 0.17 * Math.sqrt(i), s = 0.5 - 0.03 * (i % 7), x = Math.cos(a) * r, z = Math.sin(a) * r * 0.62; tube(LUMP, x, Math.max(0.12, 0.95 - r * 0.72) - 0.08 * (i % 3), z, s, s * 0.8, s, i % 5 ? i % 2 ? '#1c2022' : '#272c2f' : '#3a4145'); }
  }
  return true;
}
