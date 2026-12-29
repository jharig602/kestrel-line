/**
 * Clay.
 *
 * Shapes pressed together into one skin: a sleeve runs into a shoulder, a strap sinks into a coat,
 * and wherever two things meet there is a crease with shade in it. Anything soft is made this way
 * (surface.js Builder is for things with corners). Each lump is only worked out near itself, so a
 * whole person takes a few milliseconds.
 */

import { THREE } from './surface.js';

const FAR = 1e3, tint = new THREE.Color();

export class Clay {
  constructor(step = 0.02) { this.step = step; this.lumps = []; }

  /** `k` is how far it melts into what is already there, in metres. `over` cuts away everything below a height. */
  put(lo, hi, far, colour, { k = 0.03, kind = 0, over = -FAR, under = FAR } = {}) { this.lumps.push({ lo: [lo[0], Math.max(lo[1], over), lo[2]], hi: [hi[0], Math.min(hi[1], under), hi[2]], far, colour, k, kind, over, under }); return this; }

  ball(x, y, z, a, b, c, colour, o) {
    const r = Math.min(a, b, c);
    return this.put([x - a, y - b, z - c], [x + a, y + b, z + c], (X, Y, Z) => {
      const p = (X - x) / a, q = (Y - y) / b, s = (Z - z) / c, d = Math.sqrt(p * p + q * q + s * s), g = Math.sqrt(p * p / a / a + q * q / b / b + s * s / c / c);
      return g > 1e-4 ? d * (d - 1) / g : -r;
    }, colour, o);
  }

  /** A box by its middle, with its edges rubbed off by `r`, turned about y and tipped about z. */
  slab(x, y, z, sx, sy, sz, r, colour, o = {}) {
    const c = Math.cos(o.ry || 0), s = Math.sin(o.ry || 0), ct = Math.cos(o.tip || 0), st = Math.sin(o.tip || 0), hx = sx / 2 - r, hy = sy / 2 - r, hz = sz / 2 - r, e = o.ry || o.tip ? Math.hypot(sx, sy, sz) / 2 : 0;
    return this.put([x - (e || sx / 2), y - (e || sy / 2), z - (e || sz / 2)], [x + (e || sx / 2), y + (e || sy / 2), z + (e || sz / 2)], (X, Y, Z) => {
      const dx = X - x, dy = Y - y, dz = Z - z, u = dx * c - dz * s, w = dx * s + dz * c, a = Math.abs(u * ct + dy * st) - hx, b = Math.abs(dy * ct - u * st) - hy, d = Math.abs(w) - hz;
      const A = Math.max(a, 0), B = Math.max(b, 0), D = Math.max(d, 0); return Math.sqrt(A * A + B * B + D * D) + Math.min(Math.max(a, b, d), 0) - r;
    }, colour, o);
  }

  /** From one point to another, thick at each end as asked. */
  tube(A, B, r0, r1, colour, o) {
    const r = Math.max(r0, r1), dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], l = dx * dx + dy * dy + dz * dz;
    return this.put([0, 1, 2].map((k) => Math.min(A[k], B[k]) - r), [0, 1, 2].map((k) => Math.max(A[k], B[k]) + r), (X, Y, Z) => {
      const x = X - A[0], y = Y - A[1], z = Z - A[2], t = Math.min(1, Math.max(0, (x * dx + y * dy + z * dz) / l)), a = x - dx * t, b = y - dy * t, c = z - dz * t;
      return Math.sqrt(a * a + b * b + c * c) - (r0 + (r1 - r0) * t);
    }, colour, o);
  }

  /** A hoop lying flat: a belt, a collar, a brim, a quilted panel. */
  ring(x, y, z, rx, rz, t, colour, o = {}) {
    const m = Math.min(rx, rz), tall = o.tall || 1;
    return this.put([x - rx - t, y - t * tall, z - rz - t], [x + rx + t, y + t * tall, z + rz + t], (X, Y, Z) => {
      const p = (X - x) / rx, q = (Z - z) / rz, d = (Math.sqrt(p * p + q * q) - 1) * m, v = (Y - y) / tall; return Math.sqrt(d * d + v * v) - t;
    }, colour, o);
  }

  /** Pour it into a Builder. `bone(x, y, z)` says what each point hangs from: [a, b, share of b]. */
  into(b, bone) {
    const h = this.step, pad = 4, lo = [FAR, FAR, FAR], hi = [-FAR, -FAR, -FAR];
    for (const l of this.lumps) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], l.lo[k]); hi[k] = Math.max(hi[k], l.hi[k]); }
    const o = lo.map((v) => v - h * pad), n = lo.map((v, k) => Math.ceil((hi[k] - v) / h) + pad * 2 + 1), W = n[0], D = n[0] * n[1];
    const f = new Float32Array(D * n[2]).fill(FAR), best = new Float32Array(D * n[2]).fill(FAR), who = new Uint8Array(D * n[2]);
    this.lumps.forEach((l, id) => {
      const a = l.lo.map((v, k) => Math.max(0, Math.floor((v - o[k]) / h) - pad)), z = l.hi.map((v, k) => Math.min(n[k] - 1, Math.ceil((v - o[k]) / h) + pad));
      for (let k = a[2]; k <= z[2]; k++) for (let j = a[1]; j <= z[1]; j++) for (let i = a[0], q = k * D + j * W + i; i <= z[0]; i++, q++) {
        const y = o[1] + j * h, d = Math.max(l.far(o[0] + i * h, y, o[2] + k * h), l.over - y, y - l.under), was = f[q];
        if (d < best[q] + 0.002) { best[q] = d; who[q] = id; }
        if (was >= FAR) f[q] = d; else { const e = Math.max(l.k - Math.abs(was - d), 0) / l.k; f[q] = Math.min(was, d) - e * e * l.k * 0.25; }
      }
    });
    // The field between grid points, for normals and for how shut-in a point is.
    const at = (x, y, z) => {
      const X = Math.min(W - 1.001, Math.max(0, (x - o[0]) / h)), Y = Math.min(n[1] - 1.001, Math.max(0, (y - o[1]) / h)), Z = Math.min(n[2] - 1.001, Math.max(0, (z - o[2]) / h)), i = X | 0, j = Y | 0, k = Z | 0, u = X - i, v = Y - j, w = Z - k, q = k * D + j * W + i;
      const m = (p) => Math.min(f[p], 0.12);
      return ((m(q) * (1 - u) + m(q + 1) * u) * (1 - v) + (m(q + W) * (1 - u) + m(q + W + 1) * u) * v) * (1 - w) + ((m(q + D) * (1 - u) + m(q + D + 1) * u) * (1 - v) + (m(q + D + W) * (1 - u) + m(q + D + W + 1) * u) * v) * w;
    };
    const ids = new Int32Array(D * n[2]).fill(-1), corner = [0, 1, W, W + 1, D, D + 1, D + W, D + W + 1], edges = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]];
    const cols = this.lumps.map((l) => { tint.set(l.colour); return [tint.r, tint.g, tint.b]; });
    for (let k = 0; k < n[2] - 1; k++) for (let j = 0; j < n[1] - 1; j++) for (let i = 0; i < W - 1; i++) {
      const q = k * D + j * W + i; let inside = 0;
      for (const c of corner) if (f[q + c] < 0) inside++;
      if (!inside || inside === 8) continue;
      let x = 0, y = 0, z = 0, m = 0;
      for (const [a, c] of edges) {
        const fa = f[q + corner[a]], fc = f[q + corner[c]]; if (fa < 0 === fc < 0) continue;
        const t = fa / (fa - fc); x += (a & 1) + ((c & 1) - (a & 1)) * t; y += (a >> 1 & 1) + ((c >> 1 & 1) - (a >> 1 & 1)) * t; z += (a >> 2) + ((c >> 2) - (a >> 2)) * t; m++;
      }
      x = o[0] + (i + x / m) * h; y = o[1] + (j + y / m) * h; z = o[2] + (k + z / m) * h;
      const e = h * 0.7; let nx = at(x + e, y, z) - at(x - e, y, z), ny = at(x, y + e, z) - at(x, y - e, z), nz = at(x, y, z + e) - at(x, y, z - e); const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      let near = q, d = FAR; for (const c of corner) if (best[q + c] < d) { d = best[q + c]; near = q + c; }
      const lump = this.lumps[who[near]], c = cols[who[near]], open = Math.min(1, Math.max(0, at(x + nx * 0.035, y + ny * 0.035, z + nz * 0.035) / 0.035)) * 0.55 + Math.min(1, Math.max(0, at(x + nx * 0.075, y + ny * 0.075, z + nz * 0.075) / 0.075)) * 0.45, s = 0.3 + 0.7 * open;
      ids[q] = b.p.length / 3; b.p.push(x, y, z); b.n.push(nx, ny, nz); b.c.push(c[0] * s, c[1] * s, c[2] * s); b.uv.push(lump.kind, 0); b.hang?.(bone(x, y, z));
    }
    const face = (a, c, d, e, flip) => { if (a < 0 || c < 0 || d < 0 || e < 0) return; if (flip) b.i.push(a, d, c, a, e, d); else b.i.push(a, c, d, a, d, e); };
    for (let k = 1; k < n[2] - 1; k++) for (let j = 1; j < n[1] - 1; j++) for (let i = 1; i < W - 1; i++) {
      const q = k * D + j * W + i, s = f[q] < 0;
      if (s !== f[q + 1] < 0) face(ids[q - W - D], ids[q - D], ids[q], ids[q - W], !s);
      if (s !== f[q + W] < 0) face(ids[q - 1 - D], ids[q - 1], ids[q], ids[q - D], !s);
      if (s !== f[q + D] < 0) face(ids[q - 1 - W], ids[q - W], ids[q], ids[q - 1], !s);
    }
    return b;
  }
}
