/**
 * Look at the place without playing it: from the menu, `const s = await import('/debug/stage.js')`,
 * then `await s.look(x, y, floor, aim)` or `await s.map('resort')`. Nothing here is loaded by the game.
 */
import { loadMap } from '../shared/world/maps/index.js';

const view = window.DBG.view, me = { id: 1, x: 44, y: 32.5, z: 0, aim: 0, vx: 0, vy: 0, stance: 2, alive: true, ads: false, zoomBy: 1 };
const CAST = [
  [1, 'pmc', 'carbine-line', 'helm-signals', 'rig-scout', 'bag-day', null, 2, [], 5], [2, 'scav', null, null, null, null, null, 1, [], 11], [3, 'scav', 'shotgun-farm', null, 'rig-canvas', 'bag-sling', null, 1, [], 23],
  [4, 'contractor', 'rifle-drift', 'helm-breaker', 'rig-linesman', 'bag-line', null, 2, [], 37], [5, 'contractor', 'carbine-marker', null, 'rig-scout', null, null, 2, [], 41],
];
let others = [];
const css = document.createElement('style'); css.textContent = 'body *{visibility:hidden!important} canvas{visibility:visible!important}'; document.head.append(css);
const settle = (ms = 900) => new Promise((r) => setTimeout(r, ms));
const dress = () => CAST.forEach((l) => view.setLook(l));
dress();
view.scenic = (now, dt) => view.draw(me, others, { x: view.w / 2, y: view.h / 2 }, dt, now);

/** Somebody standing there. `id` 2 and 3 are locals, 4 and 5 are contractors. */
export const person = (id, x, y, aim, z = 0) => ({ id, x, y, z, aim, vx: 0, vy: 0, stance: 2, alive: true, perception: 2 });
export async function look(x, y, z, aim, people = [], zoom = 1) { Object.assign(me, { x, y, z, aim }); others = people; view.zoom = view.zoomTo = zoom; view.snapTo(me); await settle(); }
export async function map(id) { const m = loadMap(id); view.load(m, m.extracts); dress(); await settle(400); }
/** Milliseconds a frame, waiting for the graphics card to really finish. */
export function cost(n = 60) {
  const gl = view.gl.getContext(), px = new Uint8Array(4), t = []; 
  for (let i = 0; i < n; i++) { const a = performance.now(); view.draw(me, others, { x: 0, y: 0 }, 0.016, a); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); t.push(performance.now() - a); }
  t.sort((a, b) => a - b); return { middle: +t[n >> 1].toFixed(2), slowest: +t[n - 2].toFixed(2), calls: view.gl.info.render.calls, w: view.gl.domElement.width, h: view.gl.domElement.height };
}
