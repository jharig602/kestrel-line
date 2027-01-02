import { manualCycles, pumpCycles } from './rifleEffects.js';
/**
 * Recordings that were never recorded: every sound with any weight to it, worked out sample by
 * sample. Pure arithmetic with no audio API in it, so it can be measured without a browser.
 *
 * A gunshot has no note in it: a spike of pressure, then gas, whose high end is gone in a few
 * milliseconds while the low end is still arriving. Anything that slides in pitch is a toy.
 *
 * The GUN and the PLACE are made separately. `shot` is what leaves the barrel with nothing round
 * it; `place` is how a room, a hall, a tunnel or a valley answers a single click. audio.js plays
 * one through the other, so any gun can be fired anywhere and sound like it was.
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

/** Everything between two pitches. Run twice, so the edges are clean. */
function band(x, R, lo, hi) {
  const f = Math.sqrt(lo * hi), q = f / (hi - lo), w = TAU * Math.min(f, R * 0.45) / R, al = Math.sin(w) / (2 * q), a0 = 1 + al, b0 = al / a0, a1 = -2 * Math.cos(w) / a0, a2 = (1 - al) / a0;
  for (let k = 0; k < 2; k++) { let x1 = 0, x2 = 0, y1 = 0, y2 = 0; for (let i = 0; i < x.length; i++) { const y = b0 * (x[i] - x2) - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; x[i] = y; } }
  return x;
}
const loud = (x) => { let s = 1e-12; for (const v of x) s += v * v; return Math.sqrt(s); };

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

/** Where the noise of a shot lives, and how long each part of it lasts, in seconds. */
const BANDS = [[42, 110, 0.044], [110, 320, 0.034], [320, 1000, 0.022], [1000, 3500, 0.0125], [3500, 11000, 0.0066]];

/**
 * Every gun, by ear. `mix` is how much of each band above, `burn` stretches the lot, `snap` is the
 * length of the first spike in milliseconds, `push` the slower shove behind it, `grit` how ragged
 * the gas is. `bore` is what the barrel and the box round it favour: from, to, how much. `act` is
 * the working of the gun: how loud, how heavy, and how long after.
 */
export const GUNS = {
  'shotgun-sluice': {mix:[1.41,.31,1.72,.29,.66],bore:[131,196,1.62],burn:1.36,snap:.79,push:1.13,grit:.72,drive:1.25,level:.99,act:[1.02,1.31,.081]},
  'shotgun-thresher': {mix:[1.12,.2,2.21,.34,.58],bore:[98,154,1.74],burn:1.22,snap:.9,push:1.27,grit:.84,drive:1.38,level:1,act:[.88,1.12,.062]},
  'shotgun-plover': {mix:[1.7,.27,.62,.33,1.19],bore:[430,611,1.25],burn:1.08,snap:.64,push:.77,grit:.61,drive:1.28,level:.95,act:[.84,1.26,.058]},
  'pistol-needle': {mix:[.16,.24,1.24,.41,1.71],bore:[2720,3510,1.22],burn:.52,snap:.41,push:.24,grit:.44,drive:1.2,level:.76,act:[.6,.86,.031]},
  'smg-stoker': {mix:[.88,.24,.31,.42,1.66],bore:[2620,3310,1.48],burn:.58,snap:.36,push:.4,grit:.69,drive:1.49,level:.86,act:[.79,1.02,.04]},
  'carbine-bearing': {mix:[1.11,.92,.58,1.05,.94],bore:[512,744,1.44],burn:1.06,snap:.6,push:.9,grit:.59,drive:1.4,level:.95,act:[.89,1.16,.058]},
  'rifle-curlew': {mix:[.52,1.31,.18,.95,1.12],bore:[770,1010,1.34],burn:1.16,snap:.71,push:.88,grit:.44,drive:1.3,level:.94,act:[.71,1.41,manualCycles['rifle-curlew'].eject]},
  'rifle-thistle': {mix:[1.42,.71,.33,.28,1.05],bore:[301,402,1.42],burn:1.58,snap:.84,push:1.17,grit:.57,drive:1.33,level:.99,act:[.83,1.58,manualCycles['rifle-thistle'].eject]},
  'rifle-skua': {mix:[.94,1.52,.26,.61,.72],bore:[430,583,1.31],burn:1.42,snap:.67,push:1.11,grit:.66,drive:1.35,level:.99,act:[.88,1.49,.081]},
  'rifle-gannet': {mix:[2.62,.18,.41,.33,.92],bore:[71,98,1.76],burn:2.21,snap:1.12,push:1.55,grit:.82,drive:1.34,level:1,act:[.95,1.78,manualCycles['rifle-gannet'].eject]},
  'carbine-nightmail': {mix:[.18,.96,.34,1.77,.72],bore:[1410,1890,1.52],burn:.74,snap:.36,push:.42,grit:.62,drive:1.34,level:.9,act:[.92,1.09,.034]},
  'smg-lowtide': {mix:[.61,1.44,.38,.19,.27],bore:[340,452,1.39],burn:.7,snap:.52,push:.46,grit:.35,drive:1.12,level:.74,act:[.88,1.31,.056]},
  'shotgun-highwater': {mix:[2.22,.44,.93,.19,.52],bore:[74,121,1.81],burn:1.63,snap:1.02,push:1.38,grit:.66,drive:1.33,level:1,act:[1.01,1.94,manualCycles['shotgun-highwater'].eject]},
  'rifle-oldgrowth': {mix:[1.08,1.61,.28,.47,.36],bore:[268,371,1.28],burn:1.07,snap:.63,push:.98,grit:.37,drive:1.29,level:.94,act:[.66,1.42,.071]},
  'rifle-foolsgold': {mix:[1.71,.94,.22,.83,.88],bore:[486,652,1.33],burn:1.27,snap:.73,push:1.04,grit:.49,drive:1.27,level:.97,act:[.93,1.37,.068]},
  'carbine-callsign': {mix:[.47,1.36,.22,1.18,.38],bore:[655,790,1.66],burn:.89,snap:.4,push:.47,grit:.51,drive:1.33,level:.92,act:[.58,1.06,.036]},
  'smg-roomservice': {mix:[.52,.83,1.17,.27,1.02],bore:[640,848,1.44],burn:.6,snap:.4,push:.47,grit:.36,drive:1.36,level:.81,act:[.69,.94,.038]},
  'rifle-lockdown': {mix:[1.19,1.37,.71,.24,.9],bore:[196,284,1.55],burn:1.23,snap:.61,push:.88,grit:.94,drive:1.48,level:.99,act:[1.06,1.62,.061]},
  'carbine-tern': {mix:[.24,1.12,.88,.66,1.38],bore:[980,1340,1.17],burn:.92,snap:.43,push:.55,grit:.46,drive:1.32,level:.92,act:[.72,1.1,.043]},
  'pistol-hornet': {mix:[.21,.47,.58,1.61,1.12],bore:[2050,2680,1.31],burn:.55,snap:.27,push:.28,grit:.58,drive:1.18,level:.75,act:[.64,.78,.027]},
  'carbine-moth': {mix:[.82,1.29,.52,.36,.21],bore:[412,561,1.21],burn:.83,snap:.55,push:.74,grit:.33,drive:1.24,level:.87,act:[.7,1.21,.052]},
  'rifle-saddler': {mix:[.58,.92,1.34,.52,1.02],bore:[438,556,1.64],burn:.97,snap:.51,push:.83,grit:.41,drive:1.24,level:.93,act:[.82,1.23,manualCycles['rifle-saddler'].eject]},
  'rifle-boulder': {mix:[1.83,.69,1.14,.31,.41],bore:[152,218,1.6],burn:1.34,snap:.66,push:.97,grit:.97,drive:1.46,level:1,act:[1.12,1.93,.066]},
  'rifle-lantern': {mix:[.38,1.83,.31,.4,1.66],bore:[910,1190,1.27],burn:1.11,snap:.56,push:.86,grit:.48,drive:1.31,level:.95,act:[.86,1.3,.066]},
  'carbine-rook': {mix:[1.29,.47,1.3,.61,1.26],bore:[458,660,1.62],burn:.79,snap:.42,push:.79,grit:.55,drive:1.4,level:.92,act:[.81,1.02,.049]},
  'carbine-basin': {mix:[1.46,.73,.44,1.6,.15],bore:[245,342,1.34],burn:1.19,snap:.71,push:.92,grit:.63,drive:1.42,level:.97,act:[.94,1.28,.067]},
  'smg-spur': {mix:[.38,1.72,.29,.24,.78],bore:[211,284,1.58],burn:.66,snap:.47,push:.55,grit:.4,drive:1.5,level:.82,act:[1.07,1.13,.054]},
  'smg-kite': {mix:[.23,.44,.7,1.92,1.36],bore:[1220,1610,1.63],burn:.5,snap:.26,push:.45,grit:.58,drive:1.58,level:.84,act:[.74,.91,.03]},
  'shotgun-boar': {mix:[1.26,.25,2.04,.22,.83],bore:[109,177,1.7],burn:1.51,snap:.87,push:1.22,grit:.78,drive:1.21,level:1,act:[1.13,1.52,manualCycles['shotgun-boar'].eject]},
  'rifle-rampart': {mix:[.45,2.26,.23,.26,1.41],bore:[650,800,1.3],burn:1.28,snap:.52,push:1.08,grit:.52,drive:1.36,level:.99,act:[.91,1.4,.073]},
  'rifle-ash': {mix:[2.11,.24,.14,.72,1.65],bore:[88,122,1.7],burn:1.96,snap:1.05,push:1.42,grit:.73,drive:1.35,level:1,act:[.87,1.64,manualCycles['rifle-ash'].eject]},
  'rifle-hail': {mix:[.8,.52,1.5,2.1,.16],bore:[1350,1790,1.46],burn:.87,snap:.36,push:.68,grit:.76,drive:1.28,level:.93,act:[.96,1.52,.036]},
  'revolver-torch': {mix:[.26,.51,1.86,.37,1.4],bore:[2700,3500,1.18],burn:.57,snap:.28,push:.71,grit:.52,drive:1.18,level:.9,act:[.48,.72,.086]},
  'revolver-bison': {mix:[1.52,.38,.22,1.21,.49],bore:[291,388,1.37],burn:1.04,snap:.54,push:.89,grit:.39,drive:1.42,level:.96,act:[.58,.91,.092]},
  'rifle-sleet': {mix:[1.63, 0.06, 0.2, 2, 0.29],bore:[960,1334,1.16],burn:1.03,snap:0.54,push:0.66,grit:0.85,drive:1.32,level:0.94,act:[.78,1.81,0.055]},
  'rifle-anvil': {mix:[0.29, 2.04, 1.53, 0.06, 0.12],bore:[392,544,1.16],burn:1.21,snap:0.63,push:0.77,grit:0.80,drive:1.32,level:0.98,act:[.78,1.72,0.064]},
  'rifle-spire': {mix:[1.28, 0.1, 0.34, 1.19, 1.9],bore:[1210,1681,1.16],burn:1.44,snap:0.75,push:0.92,grit:0.76,drive:1.32,level:1.00,act:[.78,1.63,0.076]},
  'rifle-cirque': {mix:[2.4, 0.13, 1.24, 0.09, 0.33],bore:[142,197,1.16],burn:1.86,snap:0.97,push:1.19,grit:0.71,drive:1.32,level:1.00,act:[.78,1.54,manualCycles['rifle-cirque'].eject]},
  'shotgun-weir': {mix:[1.93, 0.19, 0.38, 0.37, 1.4],bore:[308,412,1.46],burn:1.16,snap:0.60,push:0.74,grit:0.67,drive:1.32,level:0.97,act:[.78,1.45,0.061]},
  'shotgun-alder': {mix:[0.56, 2, 0.24, 0.95, 0.23],bore:[360,470,1.48],burn:1.32,snap:0.69,push:0.84,grit:0.63,drive:1.32,level:1.00,act:[.78,1.36,manualCycles['shotgun-alder'].eject]},
  'smg-swift': {mix:[0.17, 0.2, 1.92, 0.12, 1.65],bore:[2180,3030,1.16],burn:0.73,snap:0.38,push:0.47,grit:0.58,drive:1.32,level:0.87,act:[.78,1.27,0.039]},
  'smg-shrew': {mix:[0.09, 0.61, 0.31, 0.25, 2.2],bore:[3800,5282,1.16],burn:0.54,snap:0.28,push:0.35,grit:0.54,drive:1.32,level:0.83,act:[.78,1.18,0.029]},
  'carbine-summit': {mix:[1.3, 0.2, 1.72, 0.07, 0.96],bore:[1840,2557,1.16],burn:1.06,snap:0.55,push:0.68,grit:0.49,drive:1.32,level:0.94,act:[.78,1.09,0.056]},
  'carbine-talus': {mix:[0.1, 1.7, 0.1, 1.4, 0.33],bore:[720,1000,1.16],burn:0.84,snap:0.44,push:0.54,grit:0.45,drive:1.32,level:0.89,act:[.78,1.00,0.045]},
  'revolver-wren': {mix:[0.32, 0.78, 0.52, 1.37, 0.46],bore:[1200,1608,1.2],burn:0.62,snap:0.31,push:0.35,grit:.55,drive:1.15,level:0.73,act:[.38,.73,.042]},
  'revolver-marshal': {mix:[0.42, 0.52, 1.24, 0.62, 1.2],bore:[1030,1380,1.2],burn:0.78,snap:0.39,push:0.44,grit:.55,drive:1.15,level:0.78,act:[.46,.92,.053]},
  'pistol-union': {mix:[0.76, 1.23, 0.49, 0.94, 0.44],bore:[900,1206,1.2],burn:0.81,snap:0.41,push:0.46,grit:.55,drive:1.15,level:0.79,act:[.72,.95,.044]},
  'pistol-fjord': {mix:[0.46, 0.62, 1.28, 1.24, 0.48],bore:[660,925,1.48],burn:0.91,snap:0.46,push:0.52,grit:.55,drive:1.15,level:0.81,act:[.68,1.02,.045]},
  'pistol-gilt': {mix:[1.26, 1.18, 0.54, 0.47, 0.96],bore:[590,790,1.2],burn:1.35,snap:0.68,push:0.77,grit:.55,drive:1.15,level:0.94,act:[.83,1.18,.059]},
  'shotgun-stub': {mix:[1.49,.63,1.12,.58,1.36],bore:[178,286,1.46],burn:1.06,snap:0.53,push:0.6,grit:.55,drive:1.15,level:0.86,act:[0,1,0]},
  'shotgun-twin': {mix:[1.44, 0.68, 0.42, 0.98, 0.82],bore:[492,659,1.2],burn:1.21,snap:0.6,push:0.69,grit:.55,drive:1.15,level:0.9,act:[0,1,0]},
  'pistol-zarya': {mix:[.14,.25,.94,1.1,1.82],bore:[2210,2750,1.42],burn:0.68,snap:0.34,push:0.39,grit:.55,drive:1.15,level:0.75,act:[.53,.74,.033]},
  'pistol-volna': {mix:[0.39, 0.55, 1.21, 0.66, 0.69],bore:[1840,2440,1.46],burn:0.59,snap:0.29,push:0.34,grit:.55,drive:1.15,level:0.73,act:[.47,.69,.030]},
  'pistol-jade': {mix:[0.12, 0.89, 0.38, 1.03, 1.45],bore:[1860,2492,1.2],burn:0.72,snap:0.36,push:0.41,grit:.55,drive:1.15,level:0.76,act:[.59,.76,.037]},
  'pistol-crane': {mix:[0.24, 0.39, 0.67, 1.48, 0.75],bore:[1740,2331,1.2],burn:0.65,snap:0.33,push:0.37,grit:.55,drive:1.15,level:0.74,act:[.56,.81,.04]},
  'pistol-brno': {mix:[0.32, 0.67, 1.51, 0.33, 0.52],bore:[905,1180,1.51],burn:0.75,snap:0.38,push:0.43,grit:.55,drive:1.15,level:0.77,act:[.63,.91,.043]},
  'pistol-adler': {mix:[0.93, 1.04, 0.81, 1.27, 0.48],bore:[804,1077,1.2],burn:0.84,snap:0.42,push:0.48,grit:.55,drive:1.15,level:0.8,act:[.74,1.02,.05]},

  'smg-dart': {mix:[.07,.36,.22,.46,1.41],bore:[4050,4900,1.42],burn:.37,snap:.29,push:.11,grit:.47,drive:1.12,level:.7,act:[.64,1.14,.021]},
  'smg-tug': {mix:[.23,.62,1.46,.18,.11],bore:[560,655,1.34],burn:.79,snap:.58,push:.4,grit:.76,drive:1.1,level:.76,act:[.75,1.38,.06]},
  'carbine-slate': {mix:[.41,.11,1.62,1.34,.13],bore:[1010,1250,1.21],burn:.72,snap:.38,push:.48,grit:.42,drive:1.22,level:.87,act:[.6,.92,.041]},
  'carbine-larch': {mix:[.12,1.26,.32,1.74,.49],bore:[240,340,1.37],burn:.99,snap:.43,push:.26,grit:.34,drive:1.19,level:.88,act:[.69,1.35,.053]},
  'rifle-pike': {mix:[1.58,.17,.37,.38,1.25],bore:[110,152,1.18],attack:1.5,burn:1.22,snap:.51,push:.92,grit:.48,drive:1.44,level:.98,act:[.89,1.45,.086]},
  'rifle-breakwater': {mix:[.32,1.74,1.4,.2,.62],bore:[335,410,1.4],burn:1.19,snap:.46,push:.46,grit:.84,drive:1.27,level:.94,act:[.83,1.49,.073]},
  'shotgun-heath': {mix:[.72,1.68,.26,.16,.29],bore:[155,185,1.81],burn:1.25,snap:.58,push:.74,grit:.57,drive:1.28,level:.93,act:[0,1,0]},
  'shotgun-patrol': {mix:[1.48,.23,1.28,.82,.28],bore:[810,970,1.79],burn:1.37,snap:.66,push:1,grit:.61,drive:1.33,level:.96,act:[.71,1.83,manualCycles['shotgun-patrol'].eject]},
  'smg-wasp': {mix:[.13,.17,.42,1.87,.22],bore:[3250,3980,1.27],burn:.42,snap:.35,push:.17,grit:.49,drive:1.13,level:.72,act:[.77,1.26,.023]},
  'shotgun-cairn': {mix:[.48,1.24,.2,1.5,.14],bore:[560,710,1.7],burn:1.32,snap:.5,push:.74,grit:.84,drive:1.46,level:.91,act:[1.03,1.18,manualCycles['shotgun-cairn'].eject]},
  'carbine-spruce': {mix:[.29,.28,1.61,.32,.71],bore:[1260,1460,1.69],burn:.86,snap:.46,push:.59,grit:.4,drive:1.18,level:.89,act:[.81,1.15,.05]},
  'rifle-heron': {mix:[.65,.38,1.44,.14,1.16],bore:[760,970,1.38],burn:1.16,snap:.42,push:.67,grit:.73,drive:1.3,level:.96,act:[.84,1.26,.045]},
  'pistol-mk3': { mix: [0.2, 0.6, 1.0, 1.15, 0.85], bore: [1500, 2300, 0.8], burn: 0.7, snap: 0.28, push: 0.25, grit: 0.4, drive: 1.0, level: 0.74, act: [0.5, 0.75, 0.034] },
  'smg-rattle': { mix: [0.3, 1.5, 0.45, 0.5, 0.14], bore: [230, 350, 1.0], burn: 0.8, snap: 0.4, push: 0.4, grit: 0.95, drive: 1.1, level: 0.74, act: [1.0, 1.5, 0.03] },
  'smg-cutter': { mix: [0.12, 0.35, 1.3, 0.8, 0.35], bore: [820, 1200, 1.3], burn: 0.55, snap: 0.3, push: 0.15, grit: 0.5, drive: 1.05, level: 0.72, act: [0.7, 0.9, 0.026] },
  'smg-pipit': { mix: [0.16, 0.5, 0.68, 1.25, 0.65], bore: [1550, 2100, 0.9], burn: 0.48, snap: 0.22, push: 0.18, grit: 0.33, drive: 1.12, level: 0.72, act: [0.55, 0.74, 0.021] },
  'carbine-line': { mix: [0.35, 0.7, 1.05, 1.05, 0.85], bore: [600, 900, 0.5], burn: 1.05, snap: 0.44, push: 0.55, grit: 0.6, drive: 1.35, level: 0.92, act: [0.6, 1.15, 0.044] },
  'carbine-rime': { mix: [0.26, 1.35, 0.24, 0.22, 1.55], bore: [365, 485, 1.04], burn: 0.95, snap: 0.38, push: 0.7, grit: 0.39, drive: 1.25, level: 0.91, act: [0.73, 1.04, 0.057] },
  'carbine-marker': { mix: [0.2, 0.32, 0.7, 1.5, 1.6], bore: [2400, 3600, 0.9], burn: 0.85, snap: 0.32, push: 0.25, grit: 0.4, drive: 1.35, level: 0.92, act: [0.45, 0.9, 0.038] },
  'carbine-switch': { mix: [0.29, 0.54, 1.32, 0.94, 0.72], bore: [1100, 1650, 1.15], burn: 0.78, snap: 0.41, push: 0.38, grit: 0.82, drive: 1.3, level: 0.9, act: [0.85, 1.33, 0.03] },
  'rifle-kestrel': { mix: [1.5, 1.15, 0.65, 0.65, 0.45], bore: [180, 280, 0.7], burn: 1.3, snap: 0.6, push: 0.9, grit: 0.5, drive: 1.5, level: 1, act: [0.7, 1.35, 0.06] },
  'rifle-signal': { mix: [1.35, 0.27, 0.16, 1.25, 0.32], bore: [1620, 2120, 1.35], attack: 1.6, burn: 1.48, snap: 0.48, push: 1.02, grit: 0.58, drive: 1.38, level: 1, act: [0.87, 1.55, 0.073] },
  'rifle-drift': { mix: [0.5, 0.8, 1.6, 0.6, 0.35], bore: [430, 640, 1.2], burn: 1.1, snap: 0.5, push: 0.6, grit: 1.0, drive: 1.5, level: 0.98, act: [0.85, 1.5, 0.05] },
  'rifle-registrar': { mix: [1.9, 0.9, 0.45, 0.9, 1.0], bore: [60, 95, 0.9], burn: 1.5, snap: 0.72, push: 1.1, grit: 0.35, drive: 1.4, level: 1, act: [0.5, 1.2, 0.07] },
  'shotgun-farm': { mix: [2.0, 1.6, 0.6, 0.2, 0.09], bore: [90, 150, 0.9], burn: 1.6, snap: 1.0, push: 1.4, grit: 0.7, drive: 1.3, level: 1, act: [0, 1, 0] },
  'shotgun-drover': { mix: [1.1, 1.7, 1.0, 0.42, 0.2], bore: [210, 330, 1.0], burn: 1.35, snap: 0.85, push: 1.0, grit: 0.8, drive: 1.4, level: 1, act: [0.55, 1.7,manualCycles['shotgun-drover'].eject] },
  'shotgun-bell': { mix: [1.5, 0.38, 1.16, 0.23, 0.065], bore: [485, 650, 1.56], burn: 1.51, snap: 0.94, push: 1.17, grit: 0.58, drive: 1.36, level: 1, act: [0.76, 1.88,manualCycles['shotgun-bell'].eject] },
};

/** What leaves the barrel, standing next to it, with nothing anywhere to send it back. */
export function shot(R, rng, id) {
  const s = GUNS[id] || GUNS['carbine-line'], n = Math.round(R * (0.16 + 0.2 * s.burn)), out = new Float32Array(n);
  // Gas does not hiss evenly. It tears, and every band tears in step.
  const tear = new Float32Array(n); let v = 1, to = 1;
  for (let i = 0; i < n; i++) { if (i % Math.max(1, Math.round(R * 0.0011)) === 0) to = 1 + s.grit * rng.range(-0.85, 1.1); v += (to - v) * 0.12; tear[i] = v; }
  [...BANDS.map((b, k) => [...b, s.mix[k]]), [s.bore[0], s.bore[1], 0.03, s.bore[2]]].forEach(([lo, hi, last, much]) => {
    const x = new Float32Array(n), tau = last * s.burn * rng.range(0.93, 1.08);
    for (let i = 0; i < n; i++) x[i] = rng.range(-1, 1);
    band(x, R, lo, Math.min(hi, R * 0.42));
    const even = Math.sqrt(n) / loud(x);
    for (let i = 0; i < n; i++) { const t = i / R; out[i] += x[i] * even * much * 0.62 * Math.min(1, t / 0.00025) * (Math.exp(-t / tau) + 0.06 * Math.exp(-t / (tau * 2.4))) * tear[i]; }
  });
  // The spike, the same spike off the ground a moment later, and the shove of air behind them.
  const T = s.snap / 1000, back = rng.range(0.0017, 0.0024);
  for (let i = 0; i < n; i++) { const t = i / R; out[i] += wave(t, T) * 2.8 * (s.attack || 1) + wave(t - back, T * 1.5) * 1.2 + wave(t, T * 6) * s.push * 1.6 + wave(t - 0.0012, 0.0062 * s.burn) * s.push * 1.5; }
  // Too loud for the ear, and for any microphone. Pushing and pulling do not clip the same.
  for (let i = 0; i < n; i++) { const q = out[i] * s.drive * 0.5; out[i] = q > 0 ? Math.tanh(q) : Math.tanh(q * 0.82) * 1.06; }
  highpass(out, R, 30);
  // Keep the initial pressure front above the slower gas and action, even
  // when a random resonance lands unusually hard late in the shot.
  if (s.attack) {
    const end = Math.floor(R * .008);
    let front = 0, tail = 0;
    for (let i=0; i<out.length; i++) {
      if (i<end) front = Math.max(front,Math.abs(out[i]));
      else tail = Math.max(tail,Math.abs(out[i]));
    }
    const gain = Math.max(1, tail * 1.06 / front);
    for (let i=0; i<end*1.4; i++) out[i] *= 1 + (gain-1)*Math.min(1,(1.4-i/end)/.4);
  }
  return finish(out, R, 0.95 * s.level);
}

/** With a can on it: a hard cough, and mostly the sound of the gun working. */
export function hushed(R, rng, id) {
  const s = GUNS[id] || GUNS['carbine-line'], n = Math.round(R * 0.34), out = new Float32Array(n);
  // Keep the characteristic resonance of each gun under the
  // muzzle device. Suppress the high crack without flattening the midrange.
  const [bass, low, mid, snap, air] = s.mix;
  const [loBody, hiBody, body] = s.bore;
  const bands = [
    [65 + low*32, 195 + bass*64, .24 + bass*.34, .033],
    [205 + mid*110, 495 + low*225, .29 + low*.37, .017],
    [(.58 + .22*s.burn)*loBody, (.65 + .20*s.burn)*hiBody, .44 + .56*body, .014 + .012*s.burn],
    [800 + snap*350, 1800 + air*870, .11 + snap*.16, .009],
  ];
  // A suppressed smoothbore keeps a broad, slower gas tail even before
  // the pump starts moving. Keep this separate from the case sound.
  if(id.startsWith('shotgun-')) bands.push([94,360,.38+.21*s.push,.045]);
  // Escaping gas at the cylinder gap has a short bright edge even with
  // a quiet load. It belongs to ignition, separate from the indexing click.
  if(id.startsWith('revolver-')) bands.push([2350,6650,.65+.22*s.snap,.007]);
  for (const [lo, hi, g, tau] of bands) {
    const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = rng.range(-1, 1); band(x, R, lo, hi); const even = Math.sqrt(n) / loud(x);
    for (let i = 0; i < n; i++) { const t = i / R; out[i] += x[i] * even * g * 0.5 * Math.min(1, t / 0.003) * (Math.exp(-t / (tau * (0.6 + 0.4 * s.burn))) + 0.1 * Math.exp(-t / 0.07)); }
  }
  for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] * 1.6 + wave(i / R, .0015 + .0013*s.burn) * .49 * s.push);
  return finish(out, R, 0.19);
}

// ---------------------------------------------------------------------------
// Places
// ---------------------------------------------------------------------------

/** metres: how big. dull: what each bounce does to the top end. last: how long low, middle and high ring on. */
export const PLACES = {
  room: { size: [5.2, 4.1, 2.6], keep: 0.72, dull: 4200, last: [0.34, 0.26, 0.13], tail: 0.5 },
  hall: { size: [19, 11, 6], keep: 0.84, dull: 5200, last: [1.5, 1.15, 0.5], tail: 0.85 },
  tunnel: { size: [38, 4.4, 3.2], keep: 0.9, dull: 3400, last: [2.5, 1.9, 0.6], tail: 1.0 },
  yard: { slaps: [[0.021, 0.8], [0.034, 0.62], [0.058, 0.7], [0.083, 0.42], [0.121, 0.36], [0.17, 0.22]], trees: 0.5 },
  valley: { slaps: [], trees: 1 },
};

/** How a place answers one click: left ear, right ear. Both are of unit strength. */
export function place(R, rng, name) {
  const p = PLACES[name], ears = [];
  const seconds = p.size ? Math.min(2.6, p.last[0] * 1.5 + 0.1) : 3.0, n = Math.round(R * seconds);
  // Both ears must be in the same room, so the big things are decided before either is worked out.
  const src = p.size?.map((d) => d * rng.range(0.28, 0.45)), me = p.size?.map((d) => d * rng.range(0.52, 0.7));
  const woods = Array.from({ length: 170 }, () => { const far = 14 + 520 * rng.next() ** 1.9; return [far, rng.range(-1, 1), rng.range(0.4, 1.2)]; });
  const ridges = [[0.62, 0.9, 0.09], [0.98, 0.55, 0.15], [1.45, 0.42, 0.21], [2.05, 0.22, 0.26]].map(([t, g, w]) => [t * rng.range(0.9, 1.1), g, w, rng.range(-0.7, 0.7)]);
  for (const ear of [-1, 1]) {
    const x = new Float32Array(n);
    if (p.size) {
      // Mirror the room in its own walls, over and over, and listen to every copy of the shot.
      const heaps = Array.from({ length: 4 }, () => new Float32Array(n)), N = 5;
      for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) for (let k = -2; k <= 2; k++) {
        const hits = Math.abs(i) + Math.abs(j) + Math.abs(k); if (!hits || hits > 7) continue;
        const at = [i, j, k].map((q, a) => (q % 2 ? (q + 1) * p.size[a] - src[a] : q * p.size[a] + src[a]) - me[a]); at[0] -= ear * 0.1;
        const d = Math.hypot(...at), t = (d - 1) / 343 * R; if (t < 1 || t >= n - 2) continue;
        const f = Math.floor(t), g = p.keep ** hits / d * 3, heap = heaps[Math.min(3, hits - 1 >> 1)]; heap[f] += g * (1 - t + f); heap[f + 1] += g * (t - f);
      }
      heaps.forEach((h, k) => mixIn(x, lowpass(h, R, p.dull / (1 + k * 0.7)), 0, 1));
      const early = loud(x), diffuse = new Float32Array(n);
      [[60, 400], [400, 2200], [2200, 8000]].forEach(([lo, hi], k) => { const q = new Float32Array(n); for (let i = 0; i < n; i++) q[i] = rng.range(-1, 1); band(q, R, lo, Math.min(hi, R * 0.42)); const e = Math.sqrt(n) / loud(q); for (let i = 0; i < n; i++) { const t = i / R; diffuse[i] += q[i] * e * [1, 0.8, 0.45][k] * 1000 ** (-t / p.last[k]) * Math.min(1, t / (0.012 + p.size[0] * 0.0012)); } });
      mixIn(x, diffuse, 0, p.tail * early / loud(diffuse));
    } else {
      const heaps = [5200, 2600, 1300, 620].map((f) => [f, new Float32Array(n)]);
      for (const [t, g] of p.slaps) { const at = Math.round((t + ear * rng.range(0, 0.0005)) * R), h = heaps[t < 0.07 ? 0 : 1][1]; for (let i = 0; i < R * 0.006; i++) h[at + i] += rng.range(-1, 1) * g * 1.4 * Math.exp(-i / R / 0.0014); h[at] += g * 3; }
      // Every trunk and bank sends a little back, later and duller the further off it is.
      for (const [far, side, g] of woods) {
        const at = Math.round(far * 2 / 343 * R), heap = heaps[far < 40 ? 0 : far < 110 ? 1 : far < 260 ? 2 : 3][1], w = R * (0.002 + far * 0.00011), k = p.trees * g * (1 + side * ear * 0.7) * 16 / far ** 1.05;
        for (let i = 0; i < w * 4 && at + i < n; i++) heap[at + i] += rng.range(-1, 1) * k * Math.exp(-i / w) * Math.min(1, i / (w * 0.3));
      }
      // Then the ridges, one after another. This is the roll you hear when it is all over.
      for (const [t0, g, w, side] of ridges) { const at = Math.round(t0 * R), h = heaps[t0 < 0.8 ? 2 : 3][1]; for (let i = 0; at + i < n; i++) { const u = i / R / w; if (u > 6) break; h[at + i] += rng.range(-1, 1) * g * p.trees * (1 + side * ear) * 0.3 * Math.min(1, u * 2) * Math.exp(-u); } }
      for (const [f, h] of heaps) mixIn(x, lowpass(h, R, f, 2), 0, 1);
    }
    for (let i = 0; i < n; i++) x[i] *= Math.min(1, (n - i) / (R * 0.2));
    // Separate the first hard wall returns from the diffuse body. Delay
    // the far ear by a fraction of a millisecond and absorb some treble.
    // The final stereo normalization keeps total impulse energy constant.
    const taps = name === 'hall' ? [[.032,.19,-1],[.057,.15,1],[.084,.11,-1]]
      : name === 'yard' ? [[.034,.21,1],[.058,.17,-1],[.121,.13,1]] : null;
    if (taps) {
      const energy = loud(x);
      for (const [time, strength, side] of taps) {
        const far = side !== ear;
        const i = Math.round((time + (far ? .00042 : 0)) * R);
        const gain = energy * strength * (far ? .71 : 1);
        x[i] += .57 * gain;
        x[i+1] += .31 * gain;
        x[i+2] += .12 * gain;
      }
    }
    highpass(x, R, 45); ears.push(x);
  }
  const g = Math.SQRT2 / Math.hypot(loud(ears[0]), loud(ears[1]));
  for (const x of ears) for (let i = 0; i < n; i++) x[i] *= g;
  return ears;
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

/** Somebody keying a radio: a click, a breath of static, and the squelch closing. */
export function squelch(R, rng, words = 2) {
  const gaps = Array.from({ length: words }, () => rng.range(0.07, 0.15)), out = new Float32Array(Math.round(R * (gaps.reduce((a, b) => a + b, 0) + 0.3)));
  const hum = new Float32Array(out.length); let at = 0.02;
  for (const d of gaps) { for (let i = Math.round(at * R); i < (at + d) * R; i++) hum[i] = rng.range(-1, 1) * (0.35 + 0.25 * Math.sin(i / R * 61) * Math.sin(i / R * 23)); at += d + 0.03; }
  for (let i = Math.round(at * R); i < (at + 0.09) * R && i < hum.length; i++) hum[i] = rng.range(-1, 1);
  band(hum, R, 700, 2900); mixIn(out, hum, 0, 1.6); mixIn(out, clack(R, rng, { size: 0.6, ring: 0.004, body: 0.1 }), 0, 0.4); mixIn(out, clack(R, rng, { size: 0.6, ring: 0.004, body: 0.1 }), (at + 0.09) * R, 0.5);
  return finish(out, R, 0.7);
}

/** Three decays from one blast. A short, ragged front, then displaced air
 * and a much slower low rumble. Cached by synthwork like the gun reports. */
export function blast(R, rng) {
  const out = new Float32Array(Math.round(R * 1.65));
  for (const [lo,hi,g,tau,delay] of [[750,7600,.75,.026,0],[145,780,1,.1,.005],[42,138,1.27,.35,.014]]) {
    const n = Math.min(out.length, Math.ceil(R * tau * 7));
    const x = new Float32Array(n);
    for (let i=0; i<n; i++) x[i] = rng.range(-1,1);
    band(x,R,lo,hi);
    const scale = g*Math.sqrt(n)/loud(x);
    for (let i=0;i<n;i++) x[i] *= scale * Math.exp(-i/(R*tau));
    mixIn(out,x,delay*R,1);
  }
  for (let i=0; i<out.length; i++) {
    const t=i/R;
    out[i] = Math.tanh((out[i]+wave(t,.003)*3+wave(t-.017,.007)*1.8)*.56);
  }
  return finish(highpass(out,R,32),R,.97);
}

// A short impact excites several modes of the struck object. Keep their
// frequencies fixed and let the thinner, brighter ones die first.
function contact(out, R, rng, at, gain, cutoff, decay, modes) {
  const start = Math.round(R * at), body = rng.range(.91, 1.08);
  const n = Math.min(out.length - start, Math.ceil(R * decay * 6));
  const low = 1 - Math.exp(-TAU * cutoff / R);
  let dust = 0;
  for (let i = 0; i < n; i++) {
    dust += low * (rng.range(-1, 1) - dust);
    out[start+i] += gain * dust * Math.exp(-i / (R * decay * (modes.length ? .34 : 1)));
  }
  for (let k = 0; k < modes.length; k++) {
    const freq = modes[k] * body * TAU / R, amp = gain * .53 / (1 + .4*k);
    for (let i = 0; i < n; i++) out[start+i] += amp * Math.sin(freq*i) * Math.exp(-i * (1+.45*k) / (R*decay));
  }
}

// Render the fragments into the original transient on the worker. Even
// a shotgun striking a fence uses just one buffer source per pellet.
export function debris(R, rng, kind) {
  // The earth profile is also used on exposed rock. Keep the hard
  // initial strike underneath the loose soil and gravel that follow.
  const out = impact(R, rng, kind !== 'wood');
  if (kind === 'steel') {
    contact(out, R, rng, .006, .19, 3800, .047, [482, 811, 1460, 2230]);
    contact(out, R, rng, rng.range(.082,.12), .105, 5100, .017, [790, 1950]);
  } else {
    const wood = kind === 'wood', earth = kind === 'earth';
    contact(out, R, rng, .019, .18, wood ? 1770 : earth ? 920 : 2900, .047, []);
    // Bursts of brittle chips, dry sticks snapping, or clods breaking up.
    const count = wood ? 6 : earth ? 17 : 10;
    for (let j = 0; j < count; j++) {
      const u = (j + rng.next()) / count;
      const t = .028 + u * (wood ? .19 : .28);
      const g = (.31 - .13*u) * rng.range(.68,1.15);
      if (wood) contact(out, R, rng, t, g, 3600, .006, [1130, 2500]);
      else if (earth) contact(out, R, rng, t, g, rng.range(700,1850), .011, []);
      else contact(out, R, rng, t, g, rng.range(2700,5700), .005, [2120, 4940]);
    }
  }
  return finish(highpass(out, R, 62), R, .9);
}

export function skip(R, rng) {
  const out = new Float32Array(Math.round(.14*R));
  contact(out, R, rng, 0, 1, 7200, .012, [1950,3260,4970]);
  contact(out, R, rng, rng.range(.035,.065), .47, 5300, .009, [1580,2940]);
  return finish(highpass(out,R,1200), R);
}

// Render one mechanism voice per cycle. Keep the two sliding strokes
// quieter than the extractor stop and the final lock.
export function boltCycle(R, rng, id) {
  const {lift, eject, close} = manualCycles[id];
  const [,size] = GUNS[id].act;
  const pump=pumpCycles[id];
  const out = new Float32Array(Math.ceil((close + (pump?.11:.22))*R));
  function strike(at,gain,scale,body) {
    // Short, damped receiver knocks. Leave the longer ring to falling brass.
    const x=clack(R,rng,{size:size*scale,ring:.009,body});
    mixIn(out,x,at*R,gain);
    contact(out,R,rng,at+.006,gain*.31,4200/size,.005,[]);
  }
  function slide(start,end) {
    const n = Math.round((end-start)*R);
    const scrape = new Float32Array(n);
    let grit=1;
    for(let i=0;i<n;i++){
      if(i%Math.round(.003*R)===0)grit=rng.range(.35,1.25);
      scrape[i]=rng.range(-1,1)*grit*Math.sin(Math.PI*i/n);
    }
    mixIn(out,band(scrape,R,650/size,4800/size),start*R,pump?.32:.17);
  }
  if(pump){
    // Fore-end slides on twin bars. Two shorter, rougher strokes and a
    // hard lock, with no bolt handle turn. The hull lands via caseContact.
    strike(lift,.46,1.28,.82);
    slide(lift+.003,eject);
    strike(eject,.94,.94,1.35);
    contact(out,R,rng,eject+.014,.23,3600,.008,[]);
    slide(eject+.019,close);
    strike(close,1,1.08,1.55);
    strike(close+.017,.47,.66,.64);
    return finish(highpass(out,R,72),R,.93);
  }
  strike(lift,.62,.86,.58);
  slide(lift+.009,eject);
  strike(eject,1,1,1.02);
  contact(out,R,rng,eject+.011,.22,7200,.004,[3390,5850]);
  slide(eject+(close-eject)*.48,close);
  strike(close,.82,1.15,1.24);
  strike(close+.046,.65,.91,.65);
  return finish(highpass(out,R,90),R,.90);
}

export function casing(R, rng, kind, single=false) {
  const out = new Float32Array(Math.round(.26*R));
  const hard = kind === 'steel' || kind === 'stone';
  const bed = kind === 'steel' ? [740,1280,2870] : kind === 'wood' ? [330,810] : [];
  const bounce = rng.range(.068,.116);
  for (const [at,scale] of [[0,1],[bounce,.42],[bounce*1.56,.19]]) {
    if (at && single) break;
    if (at && !hard && (kind === 'earth' || scale < .4)) break;
    contact(out, R, rng, at, scale, hard ? 5400 : 1100, kind === 'steel' ? .019 : .009, bed);
    if (kind !== 'earth') contact(out, R, rng, at+.001, scale*.87, 7100, hard ? .014 : .006, [2670,4190,6380]);
  }
  return finish(highpass(out,R,110), R);
}
