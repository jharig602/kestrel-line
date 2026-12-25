/**
 * Every sound in the game, made from noise and oscillators. There are no audio files.
 *
 * World sounds are placed by what the SERVER said you heard - already displaced, already
 * muffled by walls - so nothing here knows more than you should.
 */

import { NOISE } from '../shared/sim/sound.js';
import { angleDelta } from '../shared/core/mathx.js';

let ac = null, out = null, wet = null, noiseBuf = null, windGain = null;
export const audio = { volume: Number(localStorage.getItem('kestrel.vol') ?? 0.7) };

/** Browsers only allow sound after a click, so this is called from the first one. */
export function wake() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ac = new AC();
  const squash = ac.createDynamicsCompressor(); squash.threshold.value = -16; squash.ratio.value = 5; squash.connect(ac.destination);
  out = ac.createGain(); out.gain.value = audio.volume; out.connect(squash);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // Outdoors is one long quiet echo.
  const ir = ac.createBuffer(2, ac.sampleRate * 1.7, ac.sampleRate);
  for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 3.4; }
  const conv = ac.createConvolver(); conv.buffer = ir; wet = ac.createGain(); wet.gain.value = 0.5; wet.connect(conv); conv.connect(out);
  const w = ac.createBufferSource(); w.buffer = noiseBuf; w.loop = true;
  const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 340; f.Q.value = 0.8;
  const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.09; lg.gain.value = 170; lfo.connect(lg); lg.connect(f.frequency); lfo.start();
  windGain = ac.createGain(); windGain.gain.value = 0; w.connect(f); f.connect(windGain); windGain.connect(out); w.start();
}
export function setVolume(v) { audio.volume = v; localStorage.setItem('kestrel.vol', v); if (out) out.gain.setTargetAtTime(v, ac.currentTime, 0.05); }
export function ambience(level) { if (windGain) windGain.gain.setTargetAtTime(level, ac.currentTime, 1.2); }

/** A burst of filtered noise. The building block for almost everything. */
function hiss(t, dur, { type = 'lowpass', f = 1000, f2 = f, q = 0.7, g = 0.5, a = 0.001 }, dest) {
  const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const b = ac.createBiquadFilter(); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
  const e = ac.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(b); b.connect(e); e.connect(dest); s.start(t, Math.random()); s.stop(t + dur + 0.02);
}
function tone(t, dur, f, f2, g, dest, type = 'sine') {
  const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  const e = ac.createGain(); e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(e); e.connect(dest); o.start(t); o.stop(t + dur + 0.02);
}

/** A place for a sound to come from: pan, level, and how much air is in the way. */
function place(pan, gain, muffle, echo = 0.2) {
  const p = ac.createStereoPanner(); p.pan.value = Math.max(-0.9, Math.min(0.9, pan));
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = muffle;
  const g = ac.createGain(); g.gain.value = gain;
  lp.connect(g); g.connect(p); p.connect(out);
  if (echo > 0) { const w = ac.createGain(); w.gain.value = echo; p.connect(w); w.connect(wet); }
  return lp;
}

const GUNS = [
  { crack: 2600, body: 150, dur: 0.16, g: 0.75 },   // 9mm
  { crack: 3600, body: 115, dur: 0.24, g: 0.95 },   // 5.45
  { crack: 2400, body: 78, dur: 0.36, g: 1.15 },    // 7.62
  { crack: 1500, body: 62, dur: 0.42, g: 1.25 },    // 12g
];

function gunshot(tag, dest, k = 1) {
  const t = ac.currentTime, quiet = tag >= 8, G = GUNS[tag % 8] || GUNS[1];
  if (quiet) { hiss(t, 0.09, { type: 'bandpass', f: 1500, f2: 500, q: 1.2, g: 0.5 * k }, dest); tone(t, 0.06, 240, 90, 0.35 * k, dest); return; }
  hiss(t, 0.035, { type: 'highpass', f: G.crack, g: 0.9 * G.g * k }, dest);
  hiss(t, G.dur, { f: G.crack, f2: 220, g: 0.95 * G.g * k }, dest);
  hiss(t + 0.02, G.dur * 2.6, { f: 700, f2: 90, g: 0.3 * G.g * k, a: 0.02 }, dest);
  tone(t, G.dur * 0.8, G.body * 1.9, G.body * 0.55, 0.9 * G.g * k, dest);
}

const STEP = { snow: [900, 0.13, 'lowpass', 0.5], road: [1700, 0.06, 'lowpass', 0.4], wood: [420, 0.09, 'lowpass', 0.8], tile: [2300, 0.05, 'bandpass', 0.5], metal: [1300, 0.13, 'bandpass', 0.9], rock: [1400, 0.07, 'lowpass', 0.4] };
export function footstep(surface, k, dest = null) {
  if (!ac) return;
  const [f, d, type, g] = STEP[surface] || STEP.road, t = ac.currentTime, to = dest || place((Math.random() - 0.5) * 0.15, 0.5, 8000, 0.03);
  hiss(t, d, { type, f: f * (0.85 + Math.random() * 0.3), f2: f * 0.4, g: g * k, a: 0.004 }, to);
  if (surface === 'snow') hiss(t + 0.045, 0.09, { type: 'bandpass', f: 2600, f2: 1500, q: 0.6, g: 0.18 * k }, to);
  if (surface === 'wood') tone(t, 0.07, 120, 70, 0.3 * k, to);
  if (surface === 'metal') tone(t, 0.16, 410 + Math.random() * 60, 380, 0.08 * k, to, 'triangle');
}

/** A grunt: two formants and a falling pitch. Enough to be a person, not enough to be words. */
function voice(tag, dest) {
  const t = ac.currentTime, who = tag % 10, what = Math.floor(tag / 10);
  const base = [118, 100, 74][who] * (0.92 + Math.random() * 0.16);
  const say = { 1: [[1.25, 0.12], [1.0, 0.2]], 2: [[1.5, 0.22]], 3: [[1, 0.1], [1.1, 0.1], [0.85, 0.16]], 4: [[0.9, 0.16], [0.75, 0.28]], 5: [[0.95, 0.14], [1.2, 0.22]], 6: [[1.1, 0.12], [0.9, 0.12], [0.8, 0.2]] }[what] || [[1, 0.2]];
  let at = t;
  for (const [p, d] of say) {
    const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(base * p * 1.08, at); o.frequency.linearRampToValueAtTime(base * p * 0.86, at + d);
    const e = ac.createGain(); e.gain.setValueAtTime(0, at); e.gain.linearRampToValueAtTime(0.5, at + 0.02); e.gain.linearRampToValueAtTime(0, at + d);
    for (const [f, q, g] of [[520 + Math.random() * 260, 7, 1], [1100 + Math.random() * 500, 9, 0.5]]) { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; const h = ac.createGain(); h.gain.value = g; o.connect(b); b.connect(h); h.connect(e); }
    e.connect(dest); o.start(at); o.stop(at + d + 0.03); at += d * 0.92;
  }
}

/** Something the server says you heard. */
export function hearWorld(ev, me, surface) {
  if (!ac) return;
  const dx = ev.x - me.x, dy = ev.y - me.y, d = Math.hypot(dx, dy);
  const pan = Math.max(-1, Math.min(1, dx / Math.max(6, d))), s = ev.strength;
  // Behind you is duller than in front, which is how a real head does it.
  const behind = Math.abs(angleDelta(me.aim, Math.atan2(dy, dx))) > 1.9 ? 0.72 : 1;
  const muffle = (500 + 15000 * s * s) * behind;
  const t = ac.currentTime;
  switch (ev.kind) {
    case NOISE.GUNSHOT: gunshot(ev.tag, place(pan, 0.12 + s * 0.75, muffle, 0.25 + (1 - s) * 0.5)); break;
    case NOISE.FOOTSTEP: footstep(surface, 0.35 + s * 0.8, place(pan, 0.2 + s * 0.8, muffle * 0.8, 0.05)); break;
    case NOISE.IMPACT: { const p = place(pan, s * 0.5, muffle); hiss(t, 0.09, { f: 3200, f2: 400, g: 0.8 }, p); if (Math.random() < 0.25) tone(t, 0.35, 2600, 900, 0.1, p, 'triangle'); break; }
    case NOISE.RELOAD: { const p = place(pan, 0.25 + s * 0.6, muffle, 0.04); click(p, 0); click(p, 0.35); click(p, 0.8); break; }
    case NOISE.HANDLING: { const p = place(pan, 0.15 + s * 0.4, muffle, 0.03); for (let i = 0; i < 3; i++) hiss(t + i * 0.16 + Math.random() * 0.05, 0.1, { type: 'bandpass', f: 1200 + Math.random() * 900, q: 0.8, g: 0.35, a: 0.02 }, p); break; }
    case NOISE.VOICE: voice(ev.tag, place(pan, 0.2 + s * 0.5, muffle * 0.8, 0.16)); break;
    case NOISE.CRACK: { const p = place(pan, 0.6, 14000, 0.1); hiss(t, 0.03, { type: 'highpass', f: 3500, g: 1 }, p); hiss(t + 0.01, 0.16, { type: 'bandpass', f: 4200, f2: 900, q: 3, g: 0.4 }, p); break; }
    default: break;
  }
}

function click(dest, at, f = 2100) { const t = ac.currentTime + at; hiss(t, 0.03, { type: 'bandpass', f, f2: f * 0.7, q: 2.5, g: 0.8 }, dest); hiss(t + 0.03, 0.045, { type: 'bandpass', f: f * 0.55, q: 2, g: 0.5 }, dest); }

/** Your own hands and your own gun, which do not wait for the server. */
export const own = {
  shot(tag) { if (ac) gunshot(tag, place(0, 0.62, 18000, 0.22)); },
  dry() { if (ac) click(place(0, 0.4, 9000, 0), 0, 2900); },
  reload(time, shells) { if (!ac) return; const p = place(0, 0.45, 9000, 0.02); if (shells) { click(p, time * 0.5, 1500); return; } click(p, 0.12, 1700); click(p, time * 0.55, 1400); click(p, time * 0.88, 2500); },
  hurt() { if (!ac) return; const p = place(0, 0.8, 5000, 0.05), t = ac.currentTime; tone(t, 0.16, 130, 44, 1, p); hiss(t, 0.1, { f: 900, f2: 200, g: 0.7 }, p); },
  hit(killed) { if (!ac) return; const p = place(0, 0.3, 12000, 0), t = ac.currentTime; tone(t, 0.05, 1500, 900, 0.5, p, 'triangle'); if (killed) tone(t + 0.07, 0.16, 880, 420, 0.5, p, 'triangle'); },
  heart() { if (!ac) return; const p = place(0, 0.55, 300, 0), t = ac.currentTime; tone(t, 0.12, 62, 38, 1, p); tone(t + 0.17, 0.12, 54, 34, 0.7, p); },
};
export function ui(kind) {
  if (!ac) return;
  const t = ac.currentTime, p = place(0, 0.22, 12000, 0);
  if (kind === 'click') click(p, 0, 2600);
  else if (kind === 'move') hiss(t, 0.07, { type: 'bandpass', f: 1500, f2: 700, q: 0.9, g: 0.8, a: 0.01 }, p);
  else if (kind === 'bad') tone(t, 0.14, 190, 130, 0.9, p, 'square');
  else if (kind === 'cash') { tone(t, 0.09, 1250, 1240, 0.5, p, 'triangle'); tone(t + 0.07, 0.18, 1680, 1660, 0.5, p, 'triangle'); }
  else if (kind === 'good') [523, 659, 784, 1046].forEach((f, i) => tone(t + i * 0.09, 0.3, f, f, 0.45, p, 'triangle'));
  else if (kind === 'tick') tone(t, 0.05, 900, 880, 0.35, p, 'triangle');
  else if (kind === 'lost') [330, 262, 196].forEach((f, i) => tone(t + i * 0.24, 0.6, f, f * 0.98, 0.5, p, 'triangle'));
}
