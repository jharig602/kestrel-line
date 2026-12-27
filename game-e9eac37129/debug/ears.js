/**
 * Meters for the sound the game really puts out, for whoever cannot listen to it.
 * Load it BEFORE the first click: `const ears = await import('/debug/ears.js')`. Then `await ears.fire(...)`.
 */
import { loadMap } from '../shared/world/maps/index.js';
import { gunTag } from '../shared/items/weapons.js';
import * as sound from '../client/audio.js';

let tap = null, ac = null;
const connect = AudioNode.prototype.connect;
AudioNode.prototype.connect = function (to, ...rest) {
  if (to instanceof AudioDestinationNode && !tap) {
    ac = to.context; tap = ac.createScriptProcessor(1024, 2, 1); tap.onaudioprocess = (e) => { if (tap.log) tap.log.push([e.inputBuffer.getChannelData(0).slice(), e.inputBuffer.getChannelData(1).slice()]); };
    connect.call(this, tap); connect.call(tap, to);
  }
  return connect.call(this, to, ...rest);
};
const db = (e) => +(10 * Math.log10(e + 1e-9)).toFixed(0);
/** Fire a gun at (x, y, z) on a map and hear it from (lx, ly, lz). Loudness in dB at each time after it lands. */
export async function fire(id, mapId, [x, y, z = 0], from = null, strength = 1, quiet = false) {
  const map = loadMap(mapId), tag = gunTag(id, quiet);
  tap.log = []; await new Promise((r) => setTimeout(r, 120));
  if (from) sound.hearWorld({ kind: 1, x, y, z, strength, tag }, { x: from[0], y: from[1], z: from[2] || 0, aim: 0 }, map); else sound.own.shot(tag, map, { x, y, z });
  await new Promise((r) => setTimeout(r, 2600));
  const log = tap.log; tap.log = null;
  const l = log.flatMap((q) => [...q[0]]), r = log.flatMap((q) => [...q[1]]); let pk = 0; for (const v of l) pk = Math.max(pk, Math.abs(v));
  const at = l.findIndex((v) => Math.abs(v) > pk * 0.3), R = ac.sampleRate, e = (a, b) => { let s = 0; for (let i = Math.round(at + a * R); i < at + b * R; i++) s += (l[i] || 0) ** 2 + (r[i] || 0) ** 2; return db(s / (b - a) / R / 2); };
  return { peak: +pk.toFixed(2), now: e(0, 0.03), '.1s': e(0.09, 0.13), '.3s': e(0.27, 0.35), '.7s': e(0.65, 0.8), '1.5s': e(1.4, 1.7) };
}
export { sound };
