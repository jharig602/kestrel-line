/**
 * Recordings that were never recorded: every sound with any weight to it, worked out sample by
 * sample. Pure arithmetic with no audio API in it, so it can be measured without a browser.
 *
 * A gunshot has no note in it. It is a spike of pressure, a rush of gas, the same thing again off
 * every hard surface near by, and then the valley handing it back. Anything that slides in pitch
 * is a toy, and that rule holds for the whole file.
 */

const TAU = Math.PI * 2;

/** One-pole low-pass, whose cutoff may move. Two in a row is steep enough for air and walls. */
function lowpass(x, R, f, times = 1) {
  for (let k = 0; k < times; k++) { let y = 0; for (let i = 0; i < x.length; i++) { const c = typeof f === 'function' ? f(i / R) : f; y += (1 - Math.exp(-TAU * Math.min(c, R * 0.45) / R)) * (x[i] - y); x[i] = y; } }
  return x;
}
function highpass(x, R, f) { const a = 1 - Math.exp(-TAU * f / R); let y = 0; for (let i = 0; i < x.length; i++) { y += a * (x[i] - y); x[i] -= y; } return x; }
function mixIn(out, x, at, g) { const s = Math.round(at); for (let i = 0; i < x.length && s + i < out.length; i++) out[s + i] += x[i] * g; return out; }
function finish(x, R, peak = 0.95) {
  let m = 1e-9; for (const v of x) m = Math.max(m, Math.abs(v));
  const fade = Math.min(x.length, Math.round(R * 0.08));
  for (let i = 0; i < x.length; i++) x[i] *= peak / m * Math.min(1, (x.length - i) / fade);
  return x;
}

/** The pressure wave itself: up in no time, down through zero, and a slower suck back. */
const wave = (t, T) => (t < 0 ? 0 : (1 - t / T) * Math.exp(-t / T));

/** What the muzzle does, before anything around it answers. */
function muzzle(R, rng, s) {
  const x = new Float32Array(Math.round(R * 0.4)), gas = new Float32Array(x.length);
  for (let i = 0; i < x.length; i++) {
    const t = i / R;
    gas[i] = rng.range(-1, 1) * Math.min(1, t / 0.0004) * (Math.exp(-t / 0.004) + s.gas * Math.exp(-t / s.burn) + 0.16 * Math.exp(-t / (s.burn * 3.2)));
  }
  lowpass(gas, R, (t) => 700 + s.bright * Math.exp(-t / (s.burn * 0.75)), 2);
  for (let i = 0; i < x.length; i++) { const t = i / R; x[i] = wave(t, 0.00042) * s.snap + wave(t, 0.0021) * 0.9 + wave(t - 0.0006, 0.0075) * s.thump + gas[i] * 1.8; }
  return x;
}

/** Metal on metal: a cluster of ringing modes with no common note, hit by a click. */
export function clack(R, rng, { size = 1, ring = 0.018, body = 0.5 } = {}) {
  const x = new Float32Array(Math.round(R * 0.16)), modes = Array.from({ length: 9 }, (_, k) => [(900 + k * 730 + rng.range(-260, 260)) / size, rng.range(0.3, 1) / (1 + k * 0.18), ring * rng.range(0.5, 1.4), rng.next() * TAU]);
  for (let i = 0; i < x.length; i++) {
    const t = i / R; let v = rng.range(-1, 1) * Math.exp(-t / 0.0025) * 1.5 + rng.range(-1, 1) * Math.exp(-t / 0.014) * 0.35;
    for (const [f, g, d, p] of modes) v += Math.sin(TAU * f * t + p) * g * 0.32 * Math.exp(-t / d);
    x[i] = v + wave(t, 0.004) * body;
  }
  return finish(lowpass(x, R, 7500), R, 0.8);
}

/** Calibres in the order the wire sends them: 9mm, 5.45, 7.62, 12 gauge. */
export const GUNS = [
  { snap: 0.9, thump: 0.42, gas: 0.42, burn: 0.017, bright: 5600, tail: 0.13, roll: 0.30, drive: 2.3 },
  { snap: 1.5, thump: 0.50, gas: 0.50, burn: 0.022, bright: 7200, tail: 0.17, roll: 0.42, drive: 2.7 },
  { snap: 1.3, thump: 0.82, gas: 0.62, burn: 0.030, bright: 4300, tail: 0.21, roll: 0.55, drive: 2.8 },
  { snap: 0.7, thump: 1.05, gas: 0.80, burn: 0.040, bright: 2600, tail: 0.22, roll: 0.55, drive: 2.6 },
];

/** `space` is what is round it: 'open' has the valley in it, 'room' has walls, 'far' is only what carries. */
export function shot(R, rng, cal, space) {
  const s = GUNS[cal] || GUNS[1], dry = muzzle(R, rng, s), len = space === 'room' ? 0.85 : space === 'far' ? 2.6 : 2.0, out = new Float32Array(Math.round(R * len));
  if (space !== 'far') mixIn(out, dry, 0, 1);

  // The nearest surfaces: the ground at once, then whatever is standing about. Each one is duller.
  const bounces = space === 'room' ? 16 : 6;
  for (let k = 0; k < bounces; k++) {
    const at = space === 'room' ? 0.0022 + k * 0.0034 * rng.range(0.7, 1.4) : k ? 0.012 + k * 0.017 * rng.range(0.6, 1.5) : 0.0035;
    mixIn(out, lowpass(dry.slice(), R, (space === 'room' ? 5200 : space === 'far' ? 650 : 3400) / (1 + k * 0.22)), at * R, (space === 'room' ? 0.46 : 0.34) * 0.86 ** k * rng.range(0.7, 1.15) * (rng.chance(0.5) ? 1 : -1));
  }
  // Too loud for the ear, and for any microphone. This is most of what "loud" sounds like.
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * s.drive);
  // The part you feel in your chest, laid back on top because the clipping above eats it.
  if (space !== 'far') for (let i = 0; i < R * 0.12; i++) { const t = i / R; out[i] += s.thump * 1.5 * (wave(t, 0.0042) + 0.55 * wave(t - 0.003, 0.0085)); }

  // And then the place it happened in.
  const tail = new Float32Array(out.length);
  if (space === 'room') {
    for (let i = 0; i < tail.length; i++) { const t = i / R; tail[i] = rng.range(-1, 1) * Math.min(1, t / 0.006) * (Math.exp(-t / 0.085) + 0.22 * Math.exp(-t / 0.24)); }
    mixIn(out, lowpass(tail, R, (t) => 900 + 3600 * Math.exp(-t / 0.13), 2), 0, 1.5 * (0.75 + s.tail));
  } else {
    // Ridges answer one after another, each softer edged and lower than the one before.
    const ridges = Array.from({ length: 7 }, (_, k) => [0.05 + k * 0.13 * rng.range(0.75, 1.25) + k * k * 0.018, rng.range(0.55, 1) * 0.72 ** k, 0.05 + k * 0.035]);
    for (let i = 0; i < tail.length; i++) {
      const t = i / R; let e = 0.5 * Math.exp(-t / 0.16) * Math.min(1, t / 0.01) + 0.22 * Math.exp(-t / s.roll) * Math.min(1, t / 0.05);
      for (const [at, g, w] of ridges) if (t > at) { const u = (t - at) / w; e += g * 0.55 * Math.min(1, u * 3) * Math.exp(-u); }
      tail[i] = rng.range(-1, 1) * e;
    }
    lowpass(tail, R, (t) => 240 + (space === 'far' ? 700 : 1900) * Math.exp(-t / 0.33), 2);
    mixIn(out, tail, 0, (space === 'far' ? 5.5 : 1.75) * (0.6 + s.tail * 2.2));
    if (space === 'far') { const boom = new Float32Array(out.length); mixIn(boom, dry, R * 0.004, 1); mixIn(out, lowpass(boom, R, 520, 2), 0, 2.2); }
  }
  return finish(highpass(out, R, 28), R);
}

/** With a can on it: a hard puff, and mostly the sound of the action. */
export function hushed(R, rng, cal) {
  const s = GUNS[cal] || GUNS[1], out = new Float32Array(Math.round(R * 0.4));
  for (let i = 0; i < out.length; i++) { const t = i / R; out[i] = rng.range(-1, 1) * Math.min(1, t / 0.0015) * (Math.exp(-t / 0.016) + 0.22 * Math.exp(-t / 0.07)); }
  lowpass(out, R, (t) => 650 + 2300 * Math.exp(-t / 0.03), 2);
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i] * 2.4 + wave(i / R, 0.0035) * 0.55 * s.thump);
  mixIn(out, clack(R, rng, { size: 1.1 }), R * 0.012, 0.3); mixIn(out, clack(R, rng, { size: 0.95 }), R * 0.052, 0.2);
  return finish(out, R, 0.8);
}

/** A round going past faster than its own noise. Two sharp edges, a third of a millisecond apart. */
export function crack(R, rng) {
  const out = new Float32Array(Math.round(R * 0.3));
  for (let i = 0; i < out.length; i++) { const t = i / R; out[i] = wave(t, 0.00016) * 1.6 - wave(t - 0.00034, 0.00018) * 1.4 + rng.range(-1, 1) * (0.4 * Math.exp(-t / 0.003) + 0.07 * Math.exp(-t / 0.05)); }
  for (const at of [0.006, 0.019, 0.041]) mixIn(out, lowpass(out.slice(0, Math.round(R * 0.02)), R, 4200), at * R * rng.range(0.8, 1.2), 0.3);
  return finish(highpass(out, R, 500), R);
}

/** A round arriving: the slap, then bits of whatever it was. */
export function impact(R, rng, hard = true) {
  const out = new Float32Array(Math.round(R * 0.35));
  for (let i = 0; i < out.length; i++) { const t = i / R; out[i] = rng.range(-1, 1) * (Math.exp(-t / 0.004) + 0.2 * Math.exp(-t / 0.035)) + wave(t, hard ? 0.0014 : 0.005) * 0.9; }
  lowpass(out, R, (t) => (hard ? 900 : 300) + (hard ? 5200 : 1500) * Math.exp(-t / 0.02));
  for (let k = hard ? 9 : 4; k > 0; k--) { const g = new Float32Array(Math.round(R * 0.012)); for (let i = 0; i < g.length; i++) g[i] = rng.range(-1, 1) * Math.exp(-i / R / 0.002); mixIn(out, lowpass(g, R, rng.range(1400, 5200)), R * rng.range(0.03, 0.28), rng.range(0.05, 0.22)); }
  return finish(out, R, 0.9);
}

/** Something heavy and soft being hit. */
export function thud(R, rng, deep = 1) {
  const out = new Float32Array(Math.round(R * 0.26));
  for (let i = 0; i < out.length; i++) { const t = i / R; out[i] = wave(t, 0.0011 * deep) * 1.2 + wave(t - 0.0012, 0.0026 * deep) + rng.range(-1, 1) * 1.1 * Math.exp(-t / (0.013 * deep)); }
  return finish(lowpass(out, R, 1300 / deep, 2), R, 0.9);
}

/**
 * Somebody shouting behind a scarf. A throat is a ragged train of puffs, not a clean wave, and
 * half of a shout is breath. `beats` is [pitch, seconds, mouth open 0-1] for each syllable.
 */
export function bark(R, rng, base, beats) {
  const total = beats.reduce((n, b) => n + b[1], 0), out = new Float32Array(Math.round(R * (total + 0.12)));
  let phase = 0, start = 0, jitter = 1; const st = [[0, 0], [0, 0], [0, 0], [0, 0]];
  for (const [p, d, open] of beats) {
    const n = Math.round(R * d), s0 = Math.round(R * start), size = rng.range(0.94, 1.06);
    for (let i = 0; i < n; i++) {
      const u = i / n, env = Math.min(1, u / 0.1) * Math.min(1, (1 - u) / 0.45) ** 1.3, f0 = base * p * (1.1 - 0.24 * u) * jitter;
      phase += f0 / R; if (phase >= 1) { phase -= 1; jitter = 1 + rng.range(-0.045, 0.045); }
      const puff = phase < 0.42 ? Math.sin(Math.PI * phase / 0.42) ** 2 : phase < 0.5 ? -(0.5 - phase) * 7 : 0;
      const src = puff * 0.9 + rng.range(-1, 1) * (0.2 + 0.3 * (1 - env)) * (0.4 + puff);
      const f1 = (360 + 420 * open * Math.sin(Math.PI * Math.min(1, u * 1.4 + 0.15))) * size;
      let v = 0;
      [[f1, 95, 1], [(1080 + 330 * open) * size, 130, 0.62], [2450 * size, 210, 0.3], [3350 * size, 300, 0.14]].forEach(([f, bw, g], k) => {
        const r = Math.exp(-Math.PI * bw / R), y = src * (1 - r) + 2 * r * Math.cos(TAU * f / R) * st[k][0] - r * r * st[k][1];
        st[k][1] = st[k][0]; st[k][0] = y; v += y * g;
      });
      out[s0 + i] += Math.tanh(v * 1.6) * env;
    }
    start += d * 0.94;
  }
  return finish(lowpass(highpass(out, R, 140), R, 2600), R, 0.8);
}
