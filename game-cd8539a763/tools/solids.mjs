/**
 * What is really standing in each solid square, measured from the models themselves.
 *
 *   node tools/solids.mjs [map,map]        how much of what stops a bullet can be seen, by kind of thing
 *   node tools/solids.mjs --write          measure every map and write shared/world/shapes.js, which is what bullets go by
 *
 * RUN THE SECOND ONE whenever a model, a fitting or a map has changed. test/solids.mjs says so if it was forgotten.
 * The level is built as the game builds it, without a screen, and cut through at eight heights. Each cut is a grid of ten centimetre cells.
 */
import { spawn } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CELLS, LAYER, LAYERS, SHAPED } from '../shared/world/solids.js';

const nothing = () => {};
/** A page with nothing on it: enough for the painters to paint and nobody to look. */
function blankPage() {
  if (globalThis.document) return;
  const context = (c) => new Proxy({ canvas: c }, { set: () => true, get: (o, k) => (k === 'canvas' ? c : k === 'getImageData' || k === 'createImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(4 * (w ?? x) * (h ?? y)).fill(255), width: w ?? x, height: h ?? y })
    : k === 'measureText' ? () => ({ width: 10 }) : /^create/.test(String(k)) ? () => ({ addColorStop: nothing, setTransform: nothing }) : nothing) });
  const element = () => { const c = { width: 1, height: 1, style: {}, dataset: {}, classList: { add: nothing, remove: nothing }, append: nothing, appendChild: nothing, setAttribute: nothing, addEventListener: nothing, toDataURL: () => '' }; c.getContext = () => context(c); return c; };
  globalThis.document = { createElement: element, createElementNS: element, body: element(), documentElement: element(), querySelector: () => null, addEventListener: nothing };
  const blank = new Proxy(class {}, { construct: () => new Proxy({}, { get: () => nothing, set: () => true }) }); globalThis.Path2D ??= blank;
  globalThis.Image ??= class { set src(v) {} addEventListener() {} }; globalThis.window ??= globalThis; globalThis.OffscreenCanvas ??= class { constructor(w, h) { Object.assign(this, element(), { width: w, height: h }); } };
}
export const HEIGHTS = Array.from({ length: LAYERS }, (_, k) => (k + 0.5) * LAYER);

const SHAPED_NAMES = /^(tree|crate|locker)/;
/** One Uint8Array per floor and height: 1 where the cut meets a surface. */
export async function cuts(map) {
  blankPage();
  const { buildLevel } = await import('../client/render/level.js'), { THREE, FLOOR_H } = await import('../client/render/surface.js'), { heightAt } = await import('../shared/world/maps/grades.js');
  const level = buildLevel(map), W = map.w * CELLS, H = map.h * CELLS, out = map.floors.map(() => HEIGHTS.map(() => new Uint8Array(W * H))), used = {};
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), M = new THREE.Matrix4(), N = new THREE.Matrix4();
  const line = (g, x0, y0, x1, y1) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * CELLS * 2)); for (let k = 0; k <= n; k++) { const x = Math.floor((x0 + (x1 - x0) * k / n) * CELLS), y = Math.floor((y0 + (y1 - y0) * k / n) * CELLS); if (x >= 0 && y >= 0 && x < W && y < H) g[y * W + x] = 1; } };
  const cut = (z, low) => {
    const lo = Math.min(A.y, B.y, C.y) - low, hi = Math.max(A.y, B.y, C.y) - low;
    HEIGHTS.forEach((h, k) => { if (h < lo || h > hi) return; const y = h + low, at = []; for (const [p, q] of [[A, B], [B, C], [C, A]]) if ((p.y - y) * (q.y - y) <= 0 && p.y !== q.y) { const t = (y - p.y) / (q.y - p.y); at.push(p.x + (q.x - p.x) * t, p.z + (q.z - p.z) * t); } if (at.length >= 4) line(out[z][k], at[0], at[1], at[2], at[3]); });
  };
  const floorOf = (o) => { for (; o; o = o.parent) if (o.parent === level.root) return Math.round(o.position.y / FLOOR_H); return -1; };
  level.root.updateMatrixWorld(true);
  level.root.traverse((o) => {
    if (!o.isMesh || !o.geometry?.attributes.position) return; const m = o.material, z = floorOf(o); if (z < 0 || z >= map.floors.length || m.colorWrite === false || m.blending === THREE.AdditiveBlending) return;
    const p = o.geometry.attributes.position, uv = o.geometry.attributes.uv, ix = o.geometry.index, n = ix ? ix.count : p.count, leafy = o.isInstancedMesh && o.geometry.userData.wood === undefined;
    const range = o.geometry.drawRange, first = range.start || 0, wood = o.geometry.userData.wood, last = wood ?? Math.min(n, first + (Number.isFinite(range.count) ? range.count : n));
    for (let e = 0; e < (o.isInstancedMesh ? o.count : 1); e++) {
      if (o.isInstancedMesh) { o.getMatrixAt(e, N); M.multiplyMatrices(o.matrixWorld, N); } else M.copy(o.matrixWorld);
      for (let i = first; i < last; i += 3) {
        const a = ix ? ix.getX(i) : i, b = ix ? ix.getX(i + 1) : i + 1, c = ix ? ix.getX(i + 2) : i + 2; if (leafy && uv && [a, b, c].some((j) => uv.getX(j) > 0.0125)) continue;
        A.fromBufferAttribute(p, a).applyMatrix4(M); B.fromBufferAttribute(p, b).applyMatrix4(M); C.fromBufferAttribute(p, c).applyMatrix4(M); const mx = (A.x + B.x + C.x) / 3, my = (A.z + B.z + C.z) / 3;
        if (mx < 0 || my < 0 || mx >= map.w || my >= map.h) continue; cut(z, z * FLOOR_H + (map.land?.heights ? heightAt(map, mx, my) : 0));
      }
    }
  });
  level.dispose?.(); return out;
}
/** The same, filled in: a cell with a surface on all four sides of it, before that kind of square runs out, is inside something. */
export function fill(map, z, layer) {
  const { w, h } = map, W = w * CELLS, cells = map.floors[z].walls.cells, side = new Uint8Array(layer.length);
  // Along each row of squares, and then down each column, one run of the same material at a time.
  const runs = (n, m, step, across, sub, subAcross, a, b) => {
    for (let j = 0; j < n; j++) for (let i = 0; i < m;) {
      const kind = cells[j * across + i * step]; let e = i + 1; while (e < m && cells[j * across + e * step] === kind) e++;
      if (kind) for (let q = 0; q < CELLS; q++) {
        // A face exactly on the far edge of the last square is written down as the first cell of the next.
        const base = (j * CELLS + q) * subAcross, past = e < m ? layer[base + e * CELLS * sub] : 1; let seen = 0;
        for (let k = i * CELLS; k < e * CELLS; k++) { const c = base + k * sub; seen |= layer[c]; if (seen) side[c] |= a; }
        seen = past; for (let k = e * CELLS - 1; k >= i * CELLS; k--) { const c = base + k * sub; seen |= layer[c]; if (seen) side[c] |= b; }
      }
      i = e;
    }
  };
  runs(h, w, 1, w, 1, W, 1, 2); runs(w, h, w, 1, W, 1, 4, 8); // the last row of a run sits on such an edge as well: the row before it is as good
  for (let i = 0; i < side.length; i++) side[i] = side[i] === 15 ? 1 : 0; return side;
}

/** One map, packed: every different cut once, every different pile of cuts once, and which pile each square has. */
export async function pack(map) {
  const cut = await cuts(map), slices = new Map([['0'.repeat(CELLS * CELLS), 0]]), piles = new Map([[Array(LAYERS).fill(0).join(), 0]]), floors = [], W = map.w * CELLS;
  const number = (m, key) => { if (!m.has(key)) m.set(key, m.size); return m.get(key); };
  map.floors.forEach((f, z) => {
    const full = cut[z].map((g) => fill(map, z, g)), at = [];
    f.walls.cells.forEach((c, i) => { if (!SHAPED.has(c)) return; const x = i % map.w * CELLS, y = Math.floor(i / map.w) * CELLS;
      at.push(number(piles, full.map((g) => { let key = ''; for (let b = 0; b < CELLS; b++) for (let a = 0; a < CELLS; a++) key += g[(y + b) * W + x + a]; return number(slices, key); }).join())); });
    floors.push(b64(Uint16Array.from(at)));
  });
  const bits = new Uint8Array(slices.size * 13); [...slices.keys()].forEach((key, n) => { for (let k = 0; k < key.length; k++) if (key[k] === '1') bits[n * 13 + (k >> 3)] |= 1 << (k & 7); });
  return { floors, piles: b64(Uint16Array.from([...piles.keys()].flatMap((k) => k.split(',').map(Number)))), slices: b64(bits) };
}
const b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');
/** Every map, each in a process of its own. */
export async function packAll(ids) {
  // Each high-resolution cut holds several complete floors. Keep peak memory
  // bounded even when new districts are added or a QA suite is running.
  const one = (id) => new Promise((done, fail) => {
    const p = spawn(process.execPath, [fileURLToPath(import.meta.url), id, '--pack'], { stdio: ['ignore', 'pipe', 'inherit'] });
    let t = '';
    p.stdout.on('data', d => { t+=d; });
    p.on('error',fail);
    p.on('close',(code,signal)=>{
      const start=t.indexOf('{"floors');
      if(code!==0||start<0)return fail(Error('Cannot measure '+id+' ('+(signal||code)+')'));
      try { done([id,JSON.parse(t.slice(start))]); } catch(e) { fail(e); }
    });
  });
  const out=[];
  for(let i=0;i<ids.length;i+=2)out.push(...await Promise.all(ids.slice(i,i+2).map(one)));
  return Object.fromEntries(out);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const { loadMap, mapIds } = await import('../shared/world/maps/index.js'), { MATERIALS } = await import('../shared/sim/materials.js'), W = CELLS * CELLS, rows = {}, name = process.argv[2];
  if (process.argv.includes('--pack')) { const said = JSON.stringify(await pack(loadMap(name))); await new Promise((done) => process.stdout.write(said, done)); process.exit(0); }
  if (name === '--write') {
    const all = await packAll(mapIds()), file = fileURLToPath(new URL('../shared/world/shapes.js', import.meta.url));
    writeFileSync(file, `// Written by tools/solids.mjs --write. Do not edit: change the models or the map and run it again.\nexport const SHAPES = {\n${Object.entries(all).map(([id, q]) => `  ${id}: ${JSON.stringify(q)},`).join('\n')}\n};\n`);
    console.log(Object.entries(all).map(([id, q]) => `${id} ${Math.round(JSON.stringify(q).length / 1024)} KB`).join(', ')); process.exit(0);
  }
  for (const id of (name || mapIds().join()).split(',')) {
    const map = loadMap(id), cut = await cuts(map);
    map.floors.forEach((f, z) => { const full = cut[z].map((g) => fill(map, z, g)); f.walls.cells.forEach((c, i) => {
      if (!MATERIALS[c]?.solid || MATERIALS[c].name === 'void') return; const row = rows[`${MATERIALS[c].name} ${id}`] ||= { squares: 0, part: HEIGHTS.map(() => 0), none: 0, where: [] }, x = i % map.w * CELLS, y = Math.floor(i / map.w) * CELLS; row.squares++; let any = 0;
      full.forEach((g, k) => { let s = 0; for (let b = 0; b < CELLS; b++) for (let a = 0; a < CELLS; a++) s += g[(y + b) * map.w * CELLS + x + a]; row.part[k] += s / W; any += s; }); if (!any) { row.none++; row.where.push([i % map.w, Math.floor(i / map.w), z].join()); }
    }); });
  }
  console.table(Object.fromEntries(Object.entries(rows).sort().map(([k, r]) => [k, { squares: r.squares, 'nothing drawn': r.none, ...Object.fromEntries(HEIGHTS.map((h, q) => [h.toFixed(2), Math.round(100 * r.part[q] / r.squares) + '%'])) }])));
  for (const [k, r] of Object.entries(rows)) if (r.none && SHAPED_NAMES.test(k)) console.log(`${k}, nothing drawn: ${r.where.slice(0, 40).join('  ')}`);
  process.exit(0);
}
