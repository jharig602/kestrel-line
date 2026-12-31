import {hasRoomDetails} from '../../shared/world/maps/roomPlans.js';
/**
 * What makes a room somebody's room: things hung on walls and things lying flat on floors.
 *
 * Nothing here stops anybody, so nothing here may look as if it would. Wall things are no deeper than
 * a hand and floor things no higher than a doormat. Anything you could hide behind belongs in the map.
 */

import {finishBasement,floodLine,basementFinish} from './basementFinish.js';
import { faceInset } from "../../shared/world/wallProfiles.js";
import { THREE, WALL_H, matrixAt } from './surface.js';
import { MAT, isSolid } from '../../shared/sim/materials.js';
import { venue, wallDisplay } from './venues.js';
import { surfaceAt, zoneAt } from '../../shared/world/floors.js';
import { DECK } from '../../shared/sim/deck.js';

const hash = (x, y) => { const s = Math.sin(x * 91.7 + y * 233.1) * 43758.5453; return s - Math.floor(s); };
const pick = (list, h) => list[Math.min(list.length - 1, Math.floor(h * list.length))];
const ROUND = new THREE.CylinderGeometry(0.5, 0.5, 1, 14);
const HOLDS = new Set([MAT.CONCRETE, MAT.BRICK, MAT.SHEET, MAT.PLYWOOD]);
const SIDES = [[0, -1, 0], [-1, 0, Math.PI / 2], [1, 0, -Math.PI / 2], [0, 1, Math.PI]];

// A continuous run of shallow walnut cases between the north windows.
// Only the spines need geometry, the books sit behind the face frame.
function recordsBay(p,k,x){
  const walnut='#713f27',edge='#995e36',brass='#d2a358',dark='#231611';
  const spine=['#334847','#843925','#80553b','#a18861','#484633','#3b2b28','#bdac89','#752c20','#283337'];
  const rand=i=>hash(k*100+7,i);
  p(0,.02,.045,.998,1.69,.085,dark);
  for(const s of [-1,1]){
    p(s*.468,.035,.129,.062,1.68,.252,walnut);
    p(s*.466,.067,.262,.032,1.55,.021,edge);
    p(s*.213,.051,.131,.414,.332,.176,walnut);
    p(s*.213,.091,.227,.35,.249,.027,edge);
    p(s*.213,.192,.256,.122,.038,.033,brass);
  }
  for(let i=0;i<3;i++){
    const y=.398+i*.404;
    p(0,y,.138,.922,.051,.256,edge);
    p(0,y+.005,.272,.917,.018,.013,walnut);
    const seed=i*31;
    const stacked=rand(seed)<.3;
    let x=-.427;
    if(stacked){
      for(let j=0;j<4;j++){
        const u=-.237+.023*Math.cos(j+k);
        p(u,y+.05+j*.065,.14,.339,.057,.207,j%2?walnut:'#ceb997');
        p(u,y+.102+j*.065,.14,.352,.012,.222,dark);
      }
      x=-.038;
    }
    const bindings=rand(seed+13)>.52;
    for(let j=0;j<12;j++){
      const q=rand(seed+j+1),w=.05+.067*q;
      if(x+w>.435)break;
      const h=bindings?.315:.204+.135*rand(seed+j+16);
      const color=spine[Math.floor((bindings?rand(seed+22):q)*spine.length)];
      const front=.203+.036*rand(seed+j+26);
      p(x+w/2,y+.051,front-.074,w-.007,h,.148,color);
      if(q>.12)p(x+w/2,y+.051+h*.63,front+.004,w*.78,bindings?.081:.022,.012,bindings?'#e7d1a2':brass);
      x+=w+.004;
    }
  }
  p(0,1.607,.143,.997,.078,.277,walnut);
  p(0,1.667,.152,.998,.048,.304,edge);
  p(0,1.706,.141,.998,.066,.285,walnut);
  if(x%6===3){
    p(0,1.166,.247,.149,.371,.074,brass);
    p(0,1.246,.333,.156,.217,.134,new THREE.Color().setRGB(5,2.55,.77));
    for(const y of [1.218,1.465])p(0,y,.335,.189,.033,.153,brass);
  }
}

export function dress(map, z, b, { busy }) {
  const f = map.floors[z], W = f.w, H = f.h, dark = map.light === 'dark';
  if(hasRoomDetails(map.id)&&f.basement)finishBasement(b,map,z,busy);
  const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? MAT.ROCK : f.walls.cells[y * W + x]);
  const floor = (x, y) => surfaceAt(map, x + 0.5, y + 0.5, z);
  const plain = (x, y) => x >= 0 && y >= 0 && x < W && y < H && f.deck[y * W + x] !== DECK.STAIR_UP && f.deck[y * W + x] !== DECK.STAIR_DOWN && f.deck[y * W + x] !== DECK.NONE;
  const inside = (x, y) => plain(x, y) && ['wood', 'tile', 'metal'].includes(floor(x, y));
  const open = (x, y) => inside(x, y) && !isSolid(at(x, y)) && !busy.has(y * W + x);

  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if(!f.deck[y*W+x])continue;
    if (!inside(x, y) || isSolid(at(x, y)) && at(x, y) !== MAT.LOW) continue;
    if (map.id==='checkpoint' && z===0 && x>=147 && x<=162 && y>=29 && y<=44) continue;
    const kind = floor(x, y), low = at(x, y) === MAT.LOW;
    const zone=zoneAt(map,x+.5,y+.5,z),place=venue(map,zone);
    const custom=hasRoomDetails(map.id)&&f.basement&&basementFinish(zone?.id);
    for (const [dx, dy, a] of SIDES) {
      if (!HOLDS.has(at(x + dx, y + dy))) continue;
      const s = Math.sin(a), c = Math.cos(a), h = hash(x * 2 + dx, y * 2 + dy), k = hash(y + dx * 3, x + dy * 5);
      /** x along the wall, y up, `out` how far the middle stands off it. */
      const inset=faceInset(f.walls,x+dx,y+dy,dx,dy);
      const p = (px, py, out, sx, sy, sz, col, shade = 0) => { const q = -0.5 - inset + out; b.box(x + 0.5 + px * c + q * s, py, y + 0.5 - px * s + q * c, sx, sy, sz, col, a, shade); };
      if(map.id==='resort'&&x>=67&&x<84&&z===0&&dy===-1&&y===19&&!low&&!busy.has(y*W+x)){
        recordsBay(p,k,x);
        continue;
      }
      if(custom&&!low&&!busy.has(y*W+x))floodLine(zone.id,p,h,k);
      // Skirting, and the runs of pipe that follow a whole wall because they are chosen by its line.
      p(0, 0, 0.02, 1.02, 0.1, 0.04, place?.tone || (kind === 'wood' ? '#4b3625' : '#3c434a'));
      if(place && !low && !busy.has(y*W+x) && h<.46) {
        wallDisplay(place,p,k);
        continue;
      }
      const line = hash(dx ? x + dx * 0.5 : y + dy * 0.5, dx ? 31 : 17);
      if (kind !== 'wood' && line < (dark ? 0.75 : 0.45)) { p(0, WALL_H - 0.3, 0.07, 1.02, 0.09, 0.09, '#6d5a48'); p(0, WALL_H - 0.44, 0.05, 1.02, 0.05, 0.05, '#7d8790'); if (h > 0.5) p(0.3, WALL_H - 0.47, 0.06, 0.05, 0.3, 0.12, '#30363c'); if (h > 0.9) p(-0.2, WALL_H - 0.36, 0.13, 0.2, 0.2, 0.05, '#a8402f'); }
      if (busy.has(y * W + x) || h > (dark ? 0.6 : 0.72)) continue;
      if (kind === 'wood') {
        if (k < 0.34) { const w = 0.34 + h * 0.3, t = pick(['#3f5b6e', '#6c5a3a', '#4a6049', '#7a4038', '#8a8672'], hash(y, x)); p(0, 1.02, 0.025, w + 0.1, 0.52, 0.04, '#2f2218'); p(0, 1.06, 0.05, w, 0.44, 0.01, '#d6cdb8'); p(0, 1.11, 0.057, w - 0.1, 0.34, 0.006, t); p(0.02, 1.11, 0.062, w - 0.16, 0.12, 0.004, '#cfd3cf'); } else if (k < 0.58) { p(0, 1.05, 0.09, 0.9, 0.04, 0.17, '#6c4f34'); for (let i = 0; i < 6; i++) { const q = hash(x * 6 + i, y); if (q < 0.25) continue; p(-0.36 + i * 0.14, 1.09, 0.09, 0.08, 0.12 + q * 0.14, 0.1, pick(['#8b4438', '#3d5148', '#c9c0a4', '#40607a', '#2f4d3c', '#a07f3c'], q)); } } else if (k < 0.76 && !low) { p(0, 0.12, 0.08, 0.86, 0.56, 0.05, '#c9cdca'); for (let i = 0; i < 7; i++) p(-0.36 + i * 0.12, 0.1, 0.1, 0.07, 0.6, 0.1, '#dfe2de', 0.3); p(0.46, 0.04, 0.08, 0.04, 0.2, 0.04, '#8d949a'); } else if (!low) { p(0, 1.42, 0.03, 0.8, 0.08, 0.03, '#5b432d'); for (let i = 0; i < 4; i++) { p(-0.3 + i * 0.2, 1.38, 0.07, 0.03, 0.05, 0.07, '#2b2f33'); if (hash(x + i, y * 3) > 0.55) p(-0.3 + i * 0.2, 0.8, 0.09, 0.2, 0.6, 0.1, pick(['#4b5a45', '#6d4a3a', '#39506a', '#8a7a4a'], hash(x * i, y)), 0.3); } }
      } else if (kind === 'tile') {
        if (k < 0.3) { p(0, 0.9, 0.025, 0.92, 0.66, 0.04, '#5a4630'); p(0, 0.94, 0.05, 0.84, 0.58, 0.01, '#a98a5c'); for (let i = 0; i < 6; i++) { const q = hash(x + i, y * 7), r = hash(y + i, x * 7); p(-0.3 + (i % 3) * 0.29, 1.0 + (i > 2 ? 0.26 : 0) + r * 0.04, 0.058, 0.14 + q * 0.08, 0.18, 0.004, pick(['#e6e2d4', '#d8d09c', '#c8d6dc', '#e0b9a6'], r)); } } else if (k < 0.48 && !low) { p(0, 0.12, 0.08, 0.86, 0.56, 0.05, '#c9cdca'); for (let i = 0; i < 7; i++) p(-0.36 + i * 0.12, 0.1, 0.1, 0.07, 0.6, 0.1, '#dfe2de', 0.3); } else if (k < 0.64) { const m = matrixAt(x + 0.5 + -0.42 * s, 0.72, y + 0.5 - 0.42 * c, 0.15, 0.46, 0.15); b.add(ROUND, m, '#b3322a', 0.25); p(0, 0.95, 0.08, 0.06, 0.1, 0.06, '#23272b'); p(0, 1.35, 0.015, 0.2, 0.2, 0.02, '#b3322a'); p(0, 1.41, 0.028, 0.1, 0.08, 0.006, '#f0ece2'); } else if (k < 0.82) { p(0, 1.1, 0.07, 0.62, 0.46, 0.13, '#c6ced1'); p(-0.155, 1.13, 0.14, 0.28, 0.4, 0.012, '#dbe1e2'); p(0.155, 1.13, 0.14, 0.28, 0.4, 0.012, '#dbe1e2'); p(0, 1.28, 0.15, 0.03, 0.1, 0.02, '#646c72'); } else { p(0, 0, 0.012, 1.0, 1.1, 0.02, '#8fa3a3', 0.25); p(0, 1.1, 0.02, 1.0, 0.04, 0.035, '#5d6f70'); }
      } else if (k < 0.34) { p(0, 0.8, 0.07, 0.42, 0.62, 0.13, '#7c8791', 0.2); p(0, 0.84, 0.14, 0.36, 0.54, 0.012, '#8e99a3'); p(0.1, 1.08, 0.15, 0.05, 0.1, 0.02, '#20252a'); p(-0.08, 1.2, 0.148, 0.12, 0.12, 0.006, '#d9a92f'); p(0.1, 1.42, 0.05, 0.04, WALL_H - 1.42, 0.04, '#5b646c'); p(-0.1, 0, 0.05, 0.04, 0.8, 0.04, '#5b646c'); } else if (k < 0.56) { p(0, 0.92, 0.02, 0.94, 0.6, 0.03, '#6f5a3c'); for (let i = 0; i < 5; i++) { const q = hash(x * 3 + i, y + 5); p(-0.36 + i * 0.18, 1.38 - 0.2 - q * 0.16, 0.05, 0.045, 0.2 + q * 0.16, 0.035, pick(['#aeb6bf', '#a8402f', '#8d98a3', '#c59a35'], q)); p(-0.36 + i * 0.18, 1.38, 0.05, 0.07, 0.05, 0.04, '#d2d8dc'); } } else if (k < 0.72) { b.limb([x + 0.5 - 0.48 * s - 0.0 * c, 1.2, y + 0.5 - 0.48 * c], [x + 0.5 - 0.36 * s, 1.2, y + 0.5 - 0.36 * c], 0.5, '#a8402f'); p(0, 1.1, 0.15, 0.2, 0.2, 0.03, '#2b2f33'); p(0.05, 0.7, 0.1, 0.05, 0.3, 0.05, '#2b2f33'); } else if (k < 0.86) { p(0, 1.0, 0.015, 0.5, 0.36, 0.02, '#d9a92f'); p(0, 1.04, 0.028, 0.42, 0.28, 0.006, '#26221a'); p(0, 1.12, 0.033, 0.3, 0.05, 0.004, '#d9a92f'); p(0, 1.21, 0.033, 0.3, 0.05, 0.004, '#d9a92f'); } else { p(0, 1.0, 0.1, 0.94, 0.03, 0.18, '#78828b'); for (const q of [-0.3, 0.02, 0.32]) p(q, 1.03, 0.1, 0.2, 0.16 + hash(q * 9 + x, y) * 0.12, 0.15, pick(['#5c6b46', '#8a6d3a', '#48606e', '#9aa2a8'], hash(x, q * 7 + y)), 0.2); }
    }

    if(custom)continue;
    // Rugs and mats, only where the whole of one fits.
    const room = (w, d) => { for (let j = 0; j < d; j++) for (let i = 0; i < w; i++) if (!open(x + i, y + j) || floor(x + i, y + j) !== kind) return false; return true; }, r = hash(x * 5, y * 11);
    if (!place && kind === 'wood' && x % 4 === 1 && y % 4 === 1 && r < 0.75) {
      const [w, d] = r < 0.4 ? [3, 2] : [2, 2]; if (!room(w, d)) continue;
      const [A, B, C] = pick([['#6b2f2b', '#b08a4e', '#3c2526'], ['#2f4a5a', '#b9b196', '#22323c'], ['#4c5a3a', '#c0ab72', '#2f3726'], ['#7a5a2f', '#d0bf96', '#463420']], hash(y, x * 3)), X = x + w / 2, Y = y + d / 2, W2 = w - 0.35, D2 = d - 0.35;
      b.box(X, 0.006, Y, W2, 0.008, D2, C, 0, 0); b.box(X, 0.012, Y, W2 - 0.14, 0.005, D2 - 0.14, B, 0, 0); b.box(X, 0.015, Y, W2 - 0.24, 0.005, D2 - 0.24, A, 0, 0);
      for (let i = 0; i < w * 2 - 1; i++) b.box(X + (i - (w - 1)) * 0.5, 0.019, Y, 0.24, 0.004, 0.24, i % 2 ? B : C, Math.PI / 4, 0);
      for (const q of [-1, 1]) for (let i = 0; i < d * 7; i++) b.box(X + q * (W2 / 2 + 0.03), 0.006, y + 0.22 + i * (d - 0.44) / (d * 7 - 1), 0.07, 0.006, 0.03, B, 0, 0);
    } else if (kind === 'metal' && r < 0.009 && room(1, 1)) { b.box(x + 0.5, 0.006, y + 0.5, 0.8, 0.012, 0.8, '#2b3035', 0, 0); for (let i = 0; i < 6; i++) b.box(x + 0.5, 0.013, y + 0.2 + i * 0.12, 0.7, 0.008, 0.04, '#5b646c', 0, 0); }
  }
}

/** Chest-high and in the way. Everything here fills its tile, because the tile is what stops you. */
export function crate(b, x, y, r, r2, turn) {
  const h = 0.62 + r * 0.25, c = Math.cos(turn), s = Math.sin(turn), wood = pick(['#90633a', '#895032', '#ae824f', '#65704c'], r2);
  const p = (px, py, pz, sx, sy, sz, col, shade = 0.2) => b.box(x + px * c + pz * s, py, y - px * s + pz * c, sx, sy, sz, col, turn, shade), dark = new THREE.Color(wood).multiplyScalar(0.62), pale = new THREE.Color(wood).multiplyScalar(1.22);
  p(0, 0.05, 0, 0.88, h - 0.05, 0.84, dark, 0.5);
  for (let k = 0; k < 4; k++) { const yy = 0.08 + k * (h - 0.1) / 4, t = new THREE.Color(wood).multiplyScalar(0.88 + hash(x + k, y) * 0.26); for (const q of [-1, 1]) { p(0, yy, q * 0.43, 0.92, (h - 0.1) / 4 - 0.02, 0.03, t); p(q * 0.45, yy, 0, 0.03, (h - 0.1) / 4 - 0.02, 0.86, t); } }
  for (const i of [-1, 1]) for (const j of [-1, 1]) { p(i * 0.42, 0, j * 0.445, 0.1, h, 0.04, pale); p(i * 0.465, 0, j * 0.4, 0.04, h, 0.1, pale); }
  for (let k = 0; k < 5; k++) p(0, h - 0.01, -0.36 + k * 0.18, 0.96, 0.035, 0.165, new THREE.Color(wood).multiplyScalar(1 + hash(y + k, x) * 0.28), 0);
  for (const q of [-0.36, 0.36]) p(q, h + 0.025, 0, 0.09, 0.025, 0.92, pale, 0);
  for(const k of [-1,1]){
    p(.399*k,h+.025,0,.054,.035,.93,'#394340');
    p(.398*k,h+.061,.27,.087,.022,.118,'#bd995d');
    p(.399*k,h-.18,.463,.095,.218,.023,'#485153');
  }
  if (r <= .7) {
    // Bracing clears the painted labels on the other lids.
    if(r2<=.37) b.limb([x-.32*c-.39*s,h+.066,y+.32*s-.39*c],
      [x+.32*c+.39*s,h+.066,y-.32*s+.39*c],.085,'#c09966',.044);
    for (const q of [-.29,.29]) {
      p(q,h+.026,0,.043,.013,.9,'#383b39');
      p(q,h+.04,.26,.067,.018,.084,'#968875');
    }
    if(r2>.37){
      p(-.067,h+.028,-.13,.25,.008,.176,'#bdad89');
      for(const v of [-.16,-.109])p(-.09,h+.037,v,.14,.004,.019,'#504a3f');
    }
  }
  if (r2 > 0.62) p(0.02, h * 0.42, 0.452, 0.34, 0.16, 0.012, '#d9d2b4', 0);
  if (r > 0.7) { p(0.1, h + 0.05, -0.05, 0.5, 0.34, 0.44, pick(['#8f9a5c', '#a18757', '#5c7482'], r2), 0.3); p(0.1, h + 0.39, -0.05, 0.53, 0.035, 0.47, pale, 0); p(0.1, h + 0.05, -0.05, 0.05, 0.36, 0.48, '#2d3238', 0); }
}

export function drums(b, x, y) {
  for (const [dx, dy, k] of [[-0.24, -0.2, 0], [0.25, -0.16, 1], [0.02, 0.26, 2]]) {
    const q = hash(x + k, y), col = new THREE.Color(pick(['#ba4327', '#276687', '#427262', '#848d87', '#d18d28'], q)).multiplyScalar(0.8 + hash(y, x + k) * 0.35), X = x + dx, Y = y + dy, lit = col.clone().multiplyScalar(1.25);
    b.add(ROUND, matrixAt(X, 0.42, Y, 0.44, 0.84, 0.44), col, 0.5);
    for (const h of [0.02, 0.28, 0.56, 0.83]) b.add(ROUND, matrixAt(X, h, Y, 0.475, 0.035, 0.475), lit, 0);
    b.add(ROUND, matrixAt(X, 0.842, Y, 0.41, 0.02, 0.41), col.clone().multiplyScalar(0.6)); b.add(ROUND, matrixAt(X + 0.1, 0.862, Y + 0.05, 0.07, 0.025, 0.07), '#20242a'); b.add(ROUND, matrixAt(X - 0.11, 0.86, Y - 0.06, 0.045, 0.02, 0.045), '#20242a');
    b.add(ROUND,matrixAt(X,.427,Y,.452,.124,.452),q<.6?'#cbb482':'#d2c9a8');
    b.add(ROUND,matrixAt(X,.858,Y,.355,.012,.355),lit);
    b.box(X-.046,.868,Y+.049,.181,.012,.059,q>.5?'#e2d2a3':'#342d27',.36);
    if (q > 0.6) b.box(X, 0.36, Y + 0.222, 0.16, 0.14, 0.01, '#e0c14a', 0, 0);
  }
}

/** A table, dressed for whoever left it. Neighbours join into one long top. */
export function table(b, x, y, r, r2, joined) {
  const wood = pick(['#7a5a3a', '#6c4f34', '#80603f'], r); const X = x + 0.5, Y = y + 0.5;
  for (let k = 0; k < 4; k++) b.box(X, 0.63, y + 0.125 + k * 0.25, 1, 0.06, 0.235, new THREE.Color(wood).multiplyScalar(0.85 + hash(y + k, 4) * 0.3), 0, 0);
  b.box(X, 0.55, Y, joined ? 1 : 0.86, 0.08, 0.84, '#4a3524', 0, 0);
  for (const [dx, dy] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) b.box(X + dx, 0, Y + dy, 0.08, 0.6, 0.08, '#463222');
  const kind = hash(x * 7, y * 3), top = 0.69;
  if (kind < 0.25) { b.box(X, top, Y, 0.62, 0.006, 0.44, '#c8c1a2', r - 0.5, 0); b.box(X + 0.05, top + 0.006, Y - 0.03, 0.4, 0.004, 0.03, '#8b4438', r + 0.4, 0); b.box(X - 0.05, top + 0.006, Y + 0.08, 0.3, 0.004, 0.02, '#40607a', r - 0.9, 0); b.add(ROUND, matrixAt(X + 0.34, top + 0.05, Y + 0.3, 0.08, 0.1, 0.08), '#d9dcd8', 0.2); } else if (kind < 0.45) { b.box(X - 0.05, top, Y - 0.1, 0.42, 0.24, 0.2, '#4d5a4a', 0.15); b.box(X - 0.08, top + 0.04, Y + 0.005, 0.16, 0.15, 0.01, '#2a2f2a', 0.15, 0); b.add(ROUND, matrixAt(X + 0.1, top + 0.255, Y - 0.12, 0.05, 0.03, 0.05), '#c59a35'); b.limb([X - 0.2, top + 0.2, Y - 0.12], [X - 0.32, top + 0.72, Y - 0.2], 0.014, '#aeb6bf'); } else if (kind < 0.68) { for (const [dx, dy] of [[-0.2, -0.15], [0.22, 0.12]]) { b.add(ROUND, matrixAt(X + dx, top + 0.01, Y + dy, 0.24, 0.02, 0.24), '#d9dcd8'); b.add(ROUND, matrixAt(X + dx, top + 0.022, Y + dy, 0.16, 0.012, 0.16), '#a5714a'); } b.add(ROUND, matrixAt(X + 0.02, top + 0.12, Y - 0.02, 0.08, 0.24, 0.08), '#2f5a44', 0.2); b.add(ROUND, matrixAt(X + 0.02, top + 0.28, Y - 0.02, 0.035, 0.1, 0.035), '#2f5a44'); } else if (kind < 0.86) for (let k = 0; k < 4; k++) b.box(X + 0.1, top + k * 0.045, Y - 0.1, 0.28, 0.04, 0.2, pick(['#8b4438', '#3d5148', '#c9c0a4', '#40607a'], hash(x + k, y)), r + k * 0.3, 0);
}
