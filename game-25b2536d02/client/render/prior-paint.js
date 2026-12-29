import {mineBays} from './prior-crossings.js';
import {yards} from './approaches.js';
import {roadPaint,roadLines} from "./prior-roadwork.js";
import { interiors,textile } from './prior-interiors.js';
import { traces } from './traces.js';
import { inlays } from './prior-venues.js';
import { carpet } from './prior-aurora.js';
import { lanePaint } from './checkpoint.js';
import { waymarks } from './waymarks.js';
import { finishFloor } from './finish.js';
import { routeWear } from './prior-perimeter.js';
import { yardLines, yardEnd } from '../../shared/world/maps/landscape.js';
import { thawed } from '../../shared/world/day.js';
/**
 * Ground marks and shared surface details, painted once per level.
 */

import { THREE } from './surface.js';
import { MAT, isSolid } from '../../shared/sim/materials.js';
import { DECK } from '../../shared/sim/deck.js';
import { SURFACES } from '../../shared/world/floors.js';
import { makeRng } from '../../shared/core/rng.js';

const rng = makeRng(77);
const rnd = (a = 1, b = 0) => b + rng.next() * (a - b);

function canvas(w, h = w, options) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d',options)]; }

function speckle(g, w, h, n, cols, s0 = 1, s1 = 3) {
  for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; const s = rnd(s1, s0); g.fillRect(rnd(w), rnd(h), s, s); }
}

function texture(c, { repeat = true, srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Soft grey noise laid over the ground close up, so it never looks like a flat picture. */
export function detailTexture() {
  const [c, g] = canvas(256);
  g.fillStyle = '#808080'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 5200; i++) {
    const v = Math.round(rnd(200, 60)), r = rnd(5, 0.6);
    g.fillStyle = `rgba(${v},${v},${v},${rnd(0.3, 0.05)})`;
    const x = rnd(256), y = rnd(256);
    for (const ox of [0, 256, -256]) for (const oy of [0, 256, -256]) { g.beginPath(); g.arc(x + ox, y + oy, r, 0, 7); g.fill(); }
  }
  return texture(c, { srgb: false });
}

/** Big soft shapes that wrap round: fog banks, and the shadows of clouds. */
export function cloudTexture() {
  const S = 128, [c, g] = canvas(S), img = g.createImageData(S, S), TAU = Math.PI * 2, waves = [];
  for (let k = 0; k < 26; k++) { const o = 1 + Math.floor(k / 5); waves.push([Math.round(rnd(o + 1.5, -o - 0.5)), Math.round(rnd(o + 1.5, -o - 0.5)), rnd(TAU), 1 / o]); }
  const v = new Float32Array(S * S); let lo = 1e9, hi = -1e9;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let s = 0; for (const [a, b, p, w] of waves) s += Math.sin((a * x + b * y) / S * TAU + p) * w; v[y * S + x] = s; lo = Math.min(lo, s); hi = Math.max(hi, s); }
  v.forEach((s, i) => { img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = (s - lo) / (hi - lo) * 255; img.data[i * 4 + 3] = 255; });
  g.putImageData(img, 0, 0);
  return texture(c, { srgb: false });
}

export function fenceTexture() {
  const [c, g] = canvas(128);
  g.strokeStyle = '#9aa6b2'; g.lineWidth = 3;
  for (let i = -128; i < 256; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 128, 128); g.moveTo(i + 128, 0); g.lineTo(i, 128); g.stroke(); }
  return texture(c);
}

/** Round soft blob: glows, smoke, blood, footprints. */
export function blobTexture() {
  const [c, g] = canvas(64);
  const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.35, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 64, 64);
  return texture(c, { repeat: false });
}
/** The sole of a boot, toe to the right, on white: it is multiplied into the snow. */
export function printTexture() {
  const [c, g] = canvas(128, 64);
  g.fillStyle = '#fff'; g.fillRect(0, 0, 128, 64); g.filter = 'blur(2.5px)';
  g.fillStyle = 'rgb(118,132,158)'; g.beginPath(); g.ellipse(78, 32, 30, 15, 0, 0, 7); g.ellipse(34, 32, 16, 12, 0, 0, 7); g.fill();
  g.filter = 'blur(1px)'; g.fillStyle = 'rgba(70,84,112,.5)'; for (let k = 0; k < 6; k++) g.fillRect(56 + k * 8, 22, 3.5, 20); g.fillRect(26, 24, 4, 16); g.fillRect(36, 24, 4, 16);
  return texture(c, { repeat: false });
}
export function splatTexture() {
  const [c, g] = canvas(128);
  g.fillStyle = '#fff';
  g.beginPath(); g.arc(64, 64, 24, 0, 7); g.fill();
  for (let i = 0; i < 34; i++) { const a = rnd(6.28), d = rnd(56, 18), s = rnd(9, 1.5) * (1 - d / 80); g.beginPath(); g.ellipse(64 + Math.cos(a) * d, 64 + Math.sin(a) * d, s * 1.8, s, a, 0, 7); g.fill(); }
  return texture(c, { repeat: false });
}

// ---------------------------------------------------------------------------
// The ground
// ---------------------------------------------------------------------------

export const GROUND_PX = 32;

/** What people have left on one floor: lines, tracks, dirt, litter. What it is made of is in materials.js. */
export function paintFloor(map, z, exits) {
  // The same rug in the same room every time: people learn a place by its stains.
  rng.restore(map.w * 7919 + map.h * 131 + z);
  const bare = thawed(map);
  const f = map.floors[z], P = GROUND_PX;
  // Cap the total texture budget as the maps grow. Sparse upper and basement
  // storeys share the same footprint but only need half-resolution decoration.
  const limit = z ? 1536 : 4096;
  const size = Math.min(P, Math.floor(limit / Math.max(f.w,f.h)));
  const [c,g] = canvas(f.w*size,f.h*size,{willReadFrequently:true});
  g.scale(size/P,size/P);
  const at = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? 'rock' : SURFACES[f.surface[y * f.w + x]]);
  const wall = (x, y) => (x < 0 || y < 0 || x >= f.w || y >= f.h ? MAT.ROCK : f.walls.cells[y * f.w + x]);

  if(!z && map.trails?.length) {
    g.save();g.scale(P,P);g.lineCap='round';g.lineJoin='round';
    for(const [i,line] of map.trails.entries()) {
      for(const [width,colour] of [[5,'#22190833'],[3.9,'#8a704aa8'],[2.8,'#ab916570'],[1.3,'#51442d60']]){
        g.lineWidth=width*(i?.61:1);g.strokeStyle=colour;g.beginPath();
        for(const [x,y] of line)g.lineTo(x+.5,y+.5);
        g.stroke();
      }
    }
    for(let j=0;j<Math.max(6400,f.w*f.h*.15);j++){
      const x=rnd(f.w),y=rnd(f.h);
      if(at(Math.floor(x),Math.floor(y))!=='snow')continue;
      g.fillStyle=j%2?'#c69c453d':'#4330214d';
      g.fillRect(x,y,.12+rnd(.3),.11);
    }
    g.restore();
  }
  // Both scales use every floor pass. Lay the roads first so grit, cracks,
  // foot traffic and the local markings stay visible over the pavement.
  if(!z && map.land){
    yards(g,map,P);
    roadPaint(g,map,P);
  }
  if (z === 0 && map.light !== 'dark') {
    // Compressed, gritty snow by the guard post. Baked into the existing ground atlas.
    if (map.id === 'checkpoint') {
      g.save(); g.scale(P,P);
      for (let i=0;i<800;i++) {
        const x=63.4 + 3 * Math.sin(i * 47.13) ** 2, y=26+i*.019;
        if (at(Math.floor(x),Math.floor(y)) !== 'snow') continue;
        g.fillStyle = i % 3 ? 'rgba(65,53,44,.085)' : 'rgba(20,28,45,.14)';
        g.beginPath();g.ellipse(x,y,.18+.16*Math.cos(i),.48+.2*Math.sin(i),.19,0,Math.PI*2);g.fill();
      }
      g.restore();
    }
    // Old tracks through the snow, and older ones on the road.
    for (let i = 0; i < Math.max(34,f.w*f.h/740); i++) {
      let x = rnd(f.w), y = rnd(f.h), a = rnd(6.28);
      for (let k = 0; k < 40; k++) { a += rnd(0.25, -0.25); x += Math.cos(a) * 0.7; y += Math.sin(a) * 0.7; if (at(Math.floor(x), Math.floor(y)) !== 'snow') break; const s = k % 2 ? 0.14 : -0.14; g.fillStyle = 'rgba(92,108,128,.42)'; g.beginPath(); g.ellipse((x - Math.sin(a) * s) * P, (y + Math.cos(a) * s) * P, 4, 2.2, a, 0, 7); g.fill(); }
    }
  }
  for (const q of map.zones) {
    if (['switches','interchange','quay','ring','compound'].includes(q.id)) continue;
    if ((q.z || 0) !== z || q.surface !== 'road' || z !== 0) continue;
    const w = q.x1 - q.x0 + 1, h = q.y1 - q.y0 + 1;
    if (Math.max(w, h) < 14 || map.light === 'dark') continue;
    const tall = h > w;
    g.save();
    g.strokeStyle = 'rgba(208,200,160,.5)'; g.lineWidth = 4; g.setLineDash([34, 30]);
    g.beginPath();
    if (tall) { const x = (q.x0 + w / 2) * P; g.moveTo(x, q.y0 * P); g.lineTo(x, (q.y1 + 1) * P); } else { const y = (q.y0 + h / 2) * P; g.moveTo(q.x0 * P, y); g.lineTo((q.x1 + 1) * P, y); }
    g.stroke(); g.setLineDash([]);
    g.strokeStyle = 'rgba(18,20,24,.3)'; g.lineWidth = 7;
    for (let k = 0; k < 6; k++) { const o = rnd(0.85, 0.15); g.beginPath(); if (tall) { const x = (q.x0 + w * o) * P; g.moveTo(x, q.y0 * P); g.bezierCurveTo(x + rnd(40, -40), (q.y0 + h * 0.3) * P, x + rnd(40, -40), (q.y0 + h * 0.6) * P, x + rnd(20, -20), (q.y1 + 1) * P); } else { const y = (q.y0 + h * o) * P; g.moveTo(q.x0 * P, y); g.bezierCurveTo((q.x0 + w * 0.3) * P, y + rnd(40, -40), (q.x0 + w * 0.6) * P, y + rnd(40, -40), (q.x1 + 1) * P, y); } g.stroke(); }
    g.restore();
  }


  // Cracks and black ice on the roads, wear in the doorways, a carpet where somebody lived.
  const free = (x, y) => wall(Math.floor(x), Math.floor(y)) === MAT.OPEN;
  for (let i = f.w * f.h * 0.022; i > 0; i--) {
    const x = rnd(f.w), y = rnd(f.h), s = at(Math.floor(x), Math.floor(y));
    if (s !== 'road' && s !== 'rock' || !free(x, y)) continue;
    if (rng.chance(0.55)) {
      g.strokeStyle = 'rgba(14,16,20,.55)'; g.lineWidth = rnd(1.8, 0.8); g.beginPath(); let a = rnd(6.28), px = x * P, py = y * P; g.moveTo(px, py);
      for (let k = 0; k < 9; k++) { a += rnd(0.8, -0.8); px += Math.cos(a) * rnd(13, 5); py += Math.sin(a) * rnd(13, 5); g.lineTo(px, py); if (rng.chance(0.25)) { g.lineTo(px + rnd(14, -14), py + rnd(14, -14)); g.moveTo(px, py); } } g.stroke();
    } else if (map.light !== 'dark') {
      const w = rnd(1.5, 0.5) * P, l = g.createRadialGradient(x * P, y * P, 0, x * P, y * P, w); l.addColorStop(0, 'rgba(150,178,206,.42)'); l.addColorStop(0.75, 'rgba(120,148,178,.26)'); l.addColorStop(1, 'rgba(120,148,178,0)');
      g.save(); g.translate(x * P, y * P); g.rotate(rnd(3)); g.scale(1, rnd(0.7, 0.35)); g.translate(-x * P, -y * P); g.fillStyle = l; g.fillRect(x * P - w, y * P - w, w * 2, w * 2);
      g.strokeStyle = 'rgba(225,238,250,.4)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x * P - w * 0.4, y * P - w * 0.2); g.lineTo(x * P + w * 0.3, y * P - w * 0.32); g.stroke(); g.restore();
    }
  }
  for (const q of map.zones) {
    if ((q.z || 0) !== z || q.surface !== 'wood' || q.name || textile(map,z,q.x0,q.y0)) continue;
    const w = Math.min(5, q.x1 - q.x0 - 1), h = Math.min(3.4, q.y1 - q.y0 - 1);
    if (w < 2 || h < 1.6) continue;
    const [base, line] = [['#7a2f2c', '#d8b878'], ['#2f4f63', '#d9d2b8'], ['#5b3f63', '#d3a86a'], ['#3d5a43', '#e0cfa0']][Math.floor(rnd(4))];
    const x = rnd(q.x1 - w, q.x0 + 1), y = rnd(q.y1 - h, q.y0 + 1);
    let clear = true; for (let a = x; a < x + w; a++) for (let b = y; b < y + h; b++) if ([MAT.CONCRETE, MAT.BRICK, MAT.SHEET, MAT.PLYWOOD].includes(wall(Math.floor(a), Math.floor(b)))) clear = false;
    if (!clear) continue;
    g.save(); g.translate(x * P, y * P); g.globalAlpha = 0.86; g.fillStyle = base; g.fillRect(0, 0, w * P, h * P);
    g.strokeStyle = line; g.lineWidth = 3; g.strokeRect(6, 6, w * P - 12, h * P - 12); g.lineWidth = 1.5; g.strokeRect(13, 13, w * P - 26, h * P - 26);
    for (let k = 26; k < w * P - 20; k += 20) { g.save(); g.translate(k, h * P / 2); g.rotate(0.785); g.strokeRect(-6, -6, 12, 12); g.restore(); }
    g.globalAlpha = 1; for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(20,14,12,.12)'; g.fillRect(rnd(w * P), rnd(h * P), rnd(26, 4), rnd(8, 2)); } g.restore();
  }
  // Yellow lines where machinery is, worn through by years of boots.
  if (z === 0) for (const q of map.zones) {
    if ((q.z || 0) !== z || q.surface !== 'metal' || !q.name || !q.openAir) continue;
    g.save(); g.strokeStyle = 'rgba(214,172,52,.5)'; g.lineWidth = 5; g.setLineDash([rnd(60, 30), 5, 18, 7]); g.strokeRect((q.x0 + 1.4) * P, (q.y0 + 1.4) * P, (q.x1 - q.x0 - 1.8) * P, (q.y1 - q.y0 - 1.8) * P); g.restore();
  }

  // Litter: paper indoors, oil outdoors, old blood here and there.
  for (let i = f.w * f.h * 0.09; i > 0; i--) {
    const x = rnd(f.w), y = rnd(f.h), s = at(Math.floor(x), Math.floor(y));
    if (wall(Math.floor(x), Math.floor(y)) !== MAT.OPEN) continue;
    g.save(); g.translate(x * P, y * P); g.rotate(rnd(6.28));
    if (s === 'wood' || s === 'tile') { if (rng.chance(0.6)) { g.fillStyle = `rgba(222,214,192,${rnd(0.75, 0.35)})`; g.fillRect(-4, -5.5, 8, 11); g.fillStyle = 'rgba(60,60,70,.4)'; for (let k = -4; k < 4; k += 2) g.fillRect(-3, k, 6, 0.8); } else if (rng.chance(0.12)) { g.fillStyle = 'rgba(70,16,14,.5)'; g.beginPath(); g.ellipse(0, 0, rnd(20, 7), rnd(12, 5), 0, 0, 7); g.fill(); } }
    else if (s !== 'snow' && rng.chance(0.5)) { g.fillStyle = `rgba(16,18,20,${rnd(0.35, 0.1)})`; g.beginPath(); g.ellipse(0, 0, rnd(26, 5), rnd(15, 4), 0, 0, 7); g.fill(); }
    g.restore();
  }

  // Small contact shadows, settled powder and scuffed approaches. Bake
  // these into the existing floor marks once, not into the frame loop.
  const wear=makeRng(3381+map.w*3+map.h*7+z);
  g.save(); g.scale(P,P);
  for (const c of map.containers) {
    if(c.z!==z) continue;
    const spot=g.createRadialGradient(c.x,c.y,.22,c.x,c.y,1.12);
    spot.addColorStop(0,'#091224b0');spot.addColorStop(.5,'#131e2e58');spot.addColorStop(1,'#10182700');
    g.fillStyle=spot;g.fillRect(c.x-1.15,c.y-1.15,2.3,2.3);
    for(let k=0;k<24;k++) {
      const a=wear.next()*Math.PI*2,r=.5+wear.next()*.88;
      const x=c.x+Math.cos(a)*r,y=c.y+Math.sin(a)*r;
      if(wall(Math.floor(x),Math.floor(y))!==MAT.OPEN) continue;
      g.fillStyle=k%3?'#392e2342':'#d7c59b7a';
      g.fillRect(x,y,.03+wear.next()*.09,.04);
    }
  }
  for(let y=1;y<f.h-1;y++)for(let x=1;x<f.w-1;x++) {
    if(wall(x,y)!==MAT.OPEN) continue;
    const snow=at(x,y)==='snow', road=at(x,y)==='road';
    if(!snow && !road) continue;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      if(!isSolid(wall(x+dx,y+dy))) continue;
      g.save();g.translate(x+.5+dx*.46,y+.5+dy*.46);g.rotate(Math.atan2(dy,dx));
      for(let i=0;i<6;i++) {
        g.fillStyle=snow&&!bare?(i%2?'#bfcee954':'#6a80a448'):'#241e1c49';
        g.beginPath();g.ellipse(-wear.next()*.21,wear.next()-.5,.03+wear.next()*.12,.08+wear.next()*.21,0,0,Math.PI*2);g.fill();
      }
      g.restore();break;
    }
  }
  for(const q of map.zones) {
    if (['switches','interchange','quay','ring','compound'].includes(q.id)) continue;
    if((q.z||0)!==z || q.surface!=='road' || map.light==='dark')continue;
    const vertical=q.y1-q.y0>q.x1-q.x0, length=vertical?q.y1-q.y0:q.x1-q.x0;
    if(length<12)continue;
    g.save();g.translate(vertical?(q.x0+q.x1+1)/2:q.x0,vertical?q.y0:(q.y0+q.y1+1)/2);
    if(vertical)g.rotate(Math.PI/2);
    for(let i=0;i<length;i+=.24)for(const offset of [-.88,.88]) {
      const v=offset+.28*Math.sin(i*.31);
      g.fillStyle='#161e2538';g.fillRect(i,v-.14,.25,.28);
      g.fillStyle='#1a212d4f';g.fillRect(i,v-.13,.085,.26);
    }
    g.restore();
  }
  g.restore();

  finishFloor(g,map,z,P,wall,at,MAT.OPEN,makeRng(map.w*11+z+5941).next);

  patina(g,map,z,P,wall,at);
  winterWear(g,map,z,P,wall,at);
  if (!z) districtPaint(g,map,P);
  if (!z) routeWear(g,map,P);
  traces(g,map,z,P,wall,at);
  if(!z) {
    // Tyre scrub and fluid under the parked vehicles, baked below the route paint.
    const r=makeRng(map.w*93+27).next;
    g.save();g.scale(P,P);
    for (const m of map.marks) {
      if(m.z || !['bus','coach','lorry','ambulance','groomer','dumper','skidder'].includes(m.kind))continue;
      g.save();g.translate(m.x+m.w*.5,m.y+m.h*.5);
      const radius=m.w*.77;
      const oil=g.createRadialGradient(0,0,.38,0,0,radius);
      oil.addColorStop(0,'#090e12e0');oil.addColorStop(.6,'#090e1286');oil.addColorStop(1,'#16131600');
      g.save();g.scale(1,.56);g.fillStyle=oil;g.fillRect(-radius,-radius,radius*2,radius*2);g.restore();
      for(const s of [-1,1]) for(let i=0;i<22;i++){
        const y=s*(m.h*.5-.17)+.34*(1-i/22)**2;
        g.fillStyle=i%2?'#15131574':'#201c1960';
        g.fillRect(-radius+i*.14,y,.095,.21);
      }
      for(let i=0;i<42;i++){
        g.fillStyle=i%4?'#1a1e23a8':'#91775ba0';
        g.fillRect((r()-.5)*m.w*1.19,(r()-.5)*(m.h+1.74),.05+r()*.13,.07);
      }
      g.restore();
    }
    g.restore();
  }
  // Exits are marked on the ground, the way somebody would actually mark them.
  for (const e of exits) {
    if (e.z !== z) continue;
    g.save(); g.translate(e.x * P, e.y * P);
    if(e.kind==='pad'){
      g.fillStyle='#232c32cf';g.beginPath();g.arc(0,0,e.radius*P,0,7);g.fill();
      g.fillStyle='#ffcc71';for(const x of [-27,16])g.fillRect(x,-35,11,70);
      g.fillRect(-16,-6,32,12);
    }
    g.strokeStyle = e.require?.fee ? '#86cffa' : e.require ? 'rgba(226,170,80,.75)' : 'rgba(110,214,150,.75)'; g.lineWidth = 5; g.setLineDash([16, 10]);
    g.beginPath(); g.arc(0, 0, e.radius * P, 0, 7); g.stroke();
    g.setLineDash([]);g.lineWidth=3;
    for(let j=0;j<4;j++){
      g.rotate(Math.PI/2);
      const r=e.radius*P-6;
      g.beginPath();g.moveTo(-9,r);g.lineTo(0,r-7);g.lineTo(9,r);g.stroke();
    }
    g.restore();
  }

  // Blur the silhouette once instead of allocating a blur for every tile.
  // Join adjacent wall tiles into runs before submitting the path.
  g.save();g.shadowColor='rgba(6,8,12,.75)';g.shadowBlur=15*size/P;
  g.fillStyle='rgba(12,14,18,.9)';g.beginPath();
  const casts=m=>isSolid(m)&&m!==MAT.VOID&&m!==MAT.FENCE&&m!==MAT.TREE;
  for(let y=0;y<f.h;y++)for(let x=0;x<f.w;x++){
    if(!casts(wall(x,y)))continue;
    const start=x;
    while(x+1<f.w&&casts(wall(x+1,y)))x++;
    g.rect(start*P+1,y*P+1,(x-start+1)*P-2,P-2);
  }
  g.fill();g.restore();
  for (let y = 0; y < f.h; y++) for (let x = 0; x < f.w; x++) {
    const d = f.deck[y * f.w + x];
    if (d === DECK.STAIR_UP || d === DECK.STAIR_DOWN) { g.fillStyle = d === DECK.STAIR_UP ? 'rgba(12,14,18,.55)' : 'rgba(8,10,13,.95)'; g.fillRect(x * P, y * P, P, P); }
  }
  // The survey replays the same fine strokes at its own scale.
  c.drawLines = (ctx,bounds) => linework(ctx,map,z,wall,at,bounds);
  return texture(c, { repeat: false });
}

// Keep fine lettering independent of district size. One texture is shared
// across storeys. Repaint only after moving 8 m or changing floors. Snap to
// whole metres so the same stroke always has the same sub-pixel position.
export function detailWindow(floors, mobile) {
  const span=64, density=mobile?18:24, size=span*density;
  const [c,g]=canvas(size,size,{willReadFrequently:true});
  const tex=texture(c,{repeat:false});
  tex.generateMipmaps=false;
  tex.minFilter=THREE.LinearFilter;
  tex.anisotropy=1;
  const region=new THREE.Vector4(0,0,span,-1);
  function centre(x,y,z) {
    if(region.w===z && Math.abs(x-region.x-span/2)<8 && Math.abs(y-region.y-span/2)<8)return;
    const l=Math.round(x)-span/2,t=Math.round(y)-span/2;
    region.set(l,t,span,z);
    g.clearRect(0,0,size,size);
    g.save();
    g.scale(density,density);g.translate(-l,-t);
    floors[z].chartPaint.drawLines(g,[l,t,l+span,t+span]);
    g.restore();
    tex.needsUpdate=true;
  }
  return {tex,region,centre};
}

function linework(g,map,z,wall,at,bounds) {
  const P=1;
  if(!z&&map.land)roadLines(g,map,bounds);
  inlays(g,map,z,P,at,bounds);
  interiors(g,map,z,P);
  if (map.id === 'freight' && z === 0) {
    // Rails are part of the ground texture. The gaps between cars stay walkable.
    g.save(); g.scale(P,P);
    for(const y of yardLines) {
      if(bounds&&(y<bounds[1]-2||y>bounds[3]+2))continue;
      const end=yardEnd(y);
      g.fillStyle='rgba(25,29,34,.40)';g.fillRect(1,y-1.22,end-1,2.44);
      const start=bounds?Math.max(0,Math.floor((bounds[0]-2)/.72)):0;
      for(let k=start;1+k*.72<end;k++) {
        const x=1+k*.72;
        if(bounds&&x>bounds[2]+1)break;
        g.fillStyle='#171817a6';g.fillRect(x+.045,y-1.01,.28,2.17);
        g.fillStyle=k%3?'#513a2dd1':'#443b33d1';g.fillRect(x,y-1.05,.24,2.1);
        g.fillStyle='#ae906878';g.fillRect(x+.02,y-1.04,.04,2.08);
        g.fillStyle='#292d35';for(const dy of [-.79,.58])g.fillRect(x,y+dy,.23,.21);
      }
      for(const dy of [-.67,.67]) {
        g.fillStyle='#2b3036';g.fillRect(1,y+dy-.06,end-1,.16);
        g.fillStyle='#a46a42';g.fillRect(1,y+dy-.04,end-1,.09);
        g.fillStyle='#d2d6ce';g.fillRect(1,y+dy-.06,end-1,.055);
      }
    }
    g.restore();
  }
  if(!z && map.id==='checkpoint') {g.save();g.scale(P,P);carpet(g);g.restore()}
  if(!z && map.id==='checkpoint')lanePaint(g,P);
  if (!z) waymarks(g,map,P,wall,at,MAT.OPEN);
  if(!z&&map.land&&map.id==='tunnels')mineBays(g,map,P);


}

// Painted once at load, in metres. Different markings identify the routes in the dark.
function districtPaint(g,map,P) {
  const line=(x,y,u,v,colour,width=.14)=>{
    g.strokeStyle=colour;g.lineWidth=width;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
  };
  const circle=(x,y,r,colour,width=.15)=>{
    g.strokeStyle=colour;g.lineWidth=width;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.stroke();
  };
  g.save();g.scale(P,P);
  const amber='#f4b856b0', bone='#eee4c39c', black='#111a23bc';
  for(const q of map.zones) switch(q.id){
    case 'tramway':
      for(let x=1;x<134;x+=.84)line(x,95.35,x,97.65,'#45312c9a',.35);
      for(const y of [95.75,97.25]){line(1,y,134,y,black,.26);line(1,y,134,y,'#84898e',.1);}
      for(const x of [13,88,127])for(let i=0;i<7;i++)line(x,93.6+i*.96,x+3,93.6+i*.96,bone,.43);
      break;
    case 'bazaar':
      for(const x of [42,57,72])for(const y of [80,101]){
        g.fillStyle=x===57?'#214650ad':'#752d27b0';g.fillRect(x+1,y+1,10,5);
        g.strokeStyle=bone;g.lineWidth=.09;g.strokeRect(x+1.3,y+1.3,9.4,4.4);
      }break;
    case 'dock':
      g.save();g.translate(q.x0-153,0);
      for(const x of [153,189]){
        line(x,11,x,123,amber,.29);
        for(let y=12;y<122;y+=2)line(x-.48,y,x+.48,y+.9,amber,.39);
      }
      for(const y of [33,60,87])for(const x of [152,184]){
        g.fillStyle='#516470be';g.fillRect(x,y,7,4);
        for(let i=0;i<7;i++)line(x+i,y,x+i,y+4,black,.1);
        line(x,y+.16,x+7,y+.16,bone);line(x,y+3.84,x+7,y+3.84,bone);
      }
      for(const x of [160,183])line(x,25,x,113,bone,.2);
      for(let y=43;y<93;y+=6){line(172,y,172,y+3,amber,.26);line(171,y+1,172,y,amber,.26);line(173,y+1,172,y,amber,.26);}
      g.restore();break;
    case 'ice': {
      const red='#ac3848ca', blue='#315b96cf';
      g.fillStyle='#b6dbe9f0';g.fillRect(130,28,49,29);
      g.strokeStyle=red;g.lineWidth=.23;g.beginPath();g.roundRect(131,29,47,27,5);g.stroke();
      for(const x of [135,147,154.5,162,174])line(x,29.6,x,55.4,x===147||x===162?blue:red,.23);
      circle(154.5,42.5,4.6,blue,.23);
      for(const x of [140,169])for(const y of [36,49]){circle(x,y,3.32,red);circle(x,y,.4,red,.42);}
      for(let j=0;j<300;j++){
        const x=131+46*(.5+.5*Math.sin(j*13.22)), y=29+26*(.5+.5*Math.cos(j*5.97));
        line(x,y,x+Math.cos(j)*1.5,y+Math.sin(j),'#ffffff65',.065);
      }break;
    }
    case 'summit':
    case 'turbines': {
      const telescope=q.id==='summit', x=telescope?169.5:158.5, y=telescope?36.5:42.5;
      const tint=telescope?'#9acfe7c9':amber;
      for(const r of telescope?[4,10,19]:[4,9,15,20,24])circle(x,y,r,tint,.2);
      for(let i=0;i<64;i++){
        const a=i*Math.PI/32,u=Math.cos(a),v=Math.sin(a),r=telescope?19:20;
        line(x+r*u,y+r*v,x+(r-(i%4?.6:2.3))*u,y+(r-(i%4?.6:2.3))*v,tint,.16);
      }
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4,u=Math.cos(a),v=Math.sin(a);
        line(x+u*4,y+v*4,x+u*9,y+v*9,bone,.14);
      }break;
    }
    case 'pass':
      for(const [y,x] of [[136,5],[149,20],[162,5],[175,20]]){
        for(let i=0;i<3;i++){
          const d=x===5?1:-1, a=(d===1?105:28)+d*i*1.1;
          line(a,y+2,a+d*.8,y+3,amber,.32);line(a+d*.8,y+3,a,y+4,amber,.32);
        }
      }break;
  }
  g.restore();
}

// World-space wear. Bake these into the existing floor atlas, using a private
// seed so the layout, lighting and other procedural decoration stay stable.
function winterWear(g, map, z, P, wall, at) {
  const f=map.floors[z], rng=makeRng(3814+f.w+137*z), rand=rng.next;
  const structural=m=>m===MAT.CONCRETE || m===MAT.BRICK || m===MAT.PLYWOOD || m===MAT.SHEET;
  g.save();g.scale(P,P);
  // Powder piled beside ploughed asphalt, with a dirty melt line and scattered chips.
  for(let y=1;y<f.h-1;y++) for(let x=1;x<f.w-1;x++) {
    if(wall(x,y)!==MAT.OPEN) continue;
    const s=at(x,y);
    if(s==='road' && !z && map.light!=='dark') {
      for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        if(at(x+dx,y+dy)!=='snow') continue;
        g.save();g.translate(x+.5+dx*.5,y+.5+dy*.5);g.rotate(Math.atan2(dy,dx));
        const lip=.09+.21*rand();
        g.fillStyle='#23273195';g.fillRect(-lip-.12,-.5,lip+.15,1);
        for(let i=0;i<7;i++){
          g.fillStyle=thawed(map) ? (i%2?'#84735297':'#54442d90') : i%2?'#b2c3d597':'#8496af90';
          g.beginPath();g.ellipse(.01,i/7-.5,lip*(.55+rand()*.65),.14,.22,0,7);g.fill();
          g.fillStyle='#c1d2e097';g.fillRect(-lip-.35*rand(),rand()-.5,.06,.055);
        }
        g.restore();
      }
    }
    if(s==='snow' || s==='rock') continue;
    // Detect actual breaks in walls. Mark only a one- or two-metre doorway.
    for(const [dx,dy] of [[1,0],[0,1]]) {
      if(!structural(wall(x-dx,y-dy))) continue;
      let wide=1;
      while(wide<3&&wall(x+wide*dx,y+wide*dy)===MAT.OPEN)wide++;
      if(!structural(wall(x+wide*dx,y+wide*dy))) continue;
      if(wall(x-dy,y+dx)!==MAT.OPEN || wall(x+dy,y-dx)!==MAT.OPEN) continue;
      const plus=at(x-dy,y+dx), minus=at(x+dy,y-dx);
      const outside=plus==='snow'||plus==='road'?1:minus==='snow'||minus==='road'?-1:0;
      if(!outside && s!=='metal') continue;
      g.save();g.translate(x+.5+(wide-1)*dx*.5,y+.5+(wide-1)*dy*.5);
      g.rotate((dy?Math.PI/2:0)+(outside<0?Math.PI:0));
      g.fillStyle='#141e26c9';g.fillRect(-wide/2,-.26,wide,.52);
      g.fillStyle='#99a5aaab';g.fillRect(-wide/2,-.26,wide,.055);
      g.fillStyle=s==='metal'?'#e5a445d9':'#c7be9ca8';
      for(let u=-wide/2+.1;u<wide/2-.08;u+=.28) {
        g.beginPath();g.moveTo(u,.19);g.lineTo(u+.13,.19);g.lineTo(u+.23,-.1);g.lineTo(u+.1,-.1);g.fill();
      }
      if(outside) {
        for(let i=0;i<13;i++){
          const v=-1.55+i*.35, u=Math.sin(i*.5)*.14+.13*(i%2?1:-1);
          g.fillStyle=v<0?'#b8c5ce50':'#352e2c66';
          g.fillRect(u-.066,v,.132,.19);g.fillRect(u-.06,v+.235,.12,.07);
        }
      }
      g.restore();
    }
  }
  // Machine floors use painted work bays. Hotel and town floors have inlaid borders.
  for(const q of map.zones) {
    if((q.z||0)!==z || !q.name || q.openAir || textile(map,z,q.x0,q.y0) || q.id==='customs') continue;
    const w=q.x1-q.x0-2,h=q.y1-q.y0-2;
    if(w<4||h<4)continue;
    g.save();g.translate(q.x0+1.5,q.y0+1.5);
    if(q.surface==='tile'||q.surface==='wood'){
      g.strokeStyle=q.surface==='tile'?'#2540519c':'#301f1999';
      g.lineWidth=.32;g.strokeRect(0,0,w,h);
      g.strokeStyle='#edc99299';g.lineWidth=.065;g.strokeRect(.06,.06,w-.12,h-.12);
      for(const x of [0,w])for(const y of [0,h]){
        g.save();g.translate(x,y);g.rotate(.7854);g.fillStyle='#ae7b44';g.fillRect(-.22,-.22,.44,.44);g.fillStyle='#263744';g.fillRect(-.13,-.13,.26,.26);g.restore();
      }
    } else if(q.surface==='metal' && q.openAir){
      for(const y of [1,h-1]){
        g.fillStyle='#131d26bb';g.fillRect(.4,y-.18,w-.8,.36);
        g.fillStyle='#6d7f897d';for(let i=.5;i<w-.5;i+=.22)g.fillRect(i,y-.14,.09,.28);
      }
    }
    g.restore();
  }
  g.restore();
}

// Local marks in the existing atlas. No extra geometry, collision or per-frame work.
function patina(g,map,z,P,wall,at) {
  const f=map.floors[z], r=makeRng(9103+f.h*11+z).next;
  const yard=map.id==='quarry'||map.id==='freight', dry=thawed(map);
  // Reuse tiny groups of pebbles and blades, keeping the full scatter,
  // independent rotations and soil washes even on the largest district.
  const stamps=new Map();
  function grit(grass){
    if(stamps.has(grass))return stamps.get(grass);
    const [sheet,g]=canvas(40*48,32,{willReadFrequently:true});
    const r=makeRng(grass?814:217).next;
    for(let n=0;n<48;n++){
      g.setTransform(32,0,0,32,40*n+2,10);
      const tone=grass?['#c59b4fac','#b3ad6d90','#444a1ae0']:yard?['#cc794390','#997555a0','#392e28c8']:['#8ca0b772','#35485c80','#595858aa'];
      for(let j=0;j<6;j++){
        const dx=r()*.7,dy=r()*.36,sz=.045+r()*.115;
        g.fillStyle='#10151970';g.fillRect(dx+.03,dy+.02,sz,sz*.54);
        g.fillStyle=tone[j%3];g.fillRect(dx,dy,sz,sz*.45);
        if(grass){g.beginPath();g.moveTo(dx,dy);g.lineTo(dx+.05,dy);g.lineTo(dx+sz*.8,dy-sz*1.3);g.fill();}
      }
    }
    stamps.set(grass,sheet);
    return sheet;
  }
  const wash=(radius,ink)=>{
    const shade=g.createRadialGradient(0,0,0,0,0,radius);
    shade.addColorStop(0,ink);shade.addColorStop(1,'#11191c00');
    g.fillStyle=shade;g.fillRect(-radius,-radius,radius*2,radius*2);
  };
  g.save();g.scale(P,P);
  for(let i=0;i<f.w*f.h*.23;i++){
    const x=r()*f.w,y=r()*f.h,u=x|0,v=y|0;
    if(wall(u,v)!==MAT.OPEN)continue;
    const s=at(u,v);
    g.save();g.translate(x,y);g.rotate(r()*6.28);
    if(s==='snow' || s==='rock') {
      const grass=s==='snow' && dry && !yard;
      if(r()<.18){g.scale(1.4,.84);wash(.6+r()*1.2,grass?'#1e2913a0':'#34261f69');}
      const sheet=grit(grass);
      g.drawImage(sheet,(r()*48|0)*40,0,40,32,-.0625,-.3125,1.25,1);
    } else if(s==='road'){
      if(r()<.29){
        g.scale(1,.5);wash(.62+r(),r()<.5?'#020b15a5':'#72533287');
        g.strokeStyle='#0a141c80';g.lineWidth=.044;g.beginPath();g.moveTo(0,0);
        for(let j=1;j<=8;j++)g.lineTo(j*.16,r()*.37);g.stroke();
      }
    } else if(s==='tile' || s==='metal' || s==='wood'){
      g.scale(1,.42);wash(.32+r()*.93,s==='metal'?'#89391fc0':'#261b126f');
      g.fillStyle='#ecdfb954';
      for(let j=0;j<3;j++)g.fillRect(.09*r(),j*.06,r()*.43,.026);
    }
    g.restore();
  }
  // Weathered skirting on interior walls and a slotted drain inside industrial bays.
  for(const q of map.zones){
    if((q.z||0)!==z || textile(map,z,q.x0,q.y0)||q.id==='customs'|| !['metal','tile','wood'].includes(q.surface))continue;
    const x=q.x0+1,y=q.y0+1,w=q.x1-q.x0-1,h=q.y1-q.y0-1;
    if(w<4||h<4)continue;
    g.strokeStyle=q.surface==='wood'?'#dcb98075':q.surface==='metal'?'#f1bd5f95':'#386577af';
    g.lineWidth=.09;g.strokeRect(x+.4,y+.4,w-.8,h-.8);
    if(q.surface==='wood'||!q.openAir)continue;
    g.fillStyle='#252e33cf';g.fillRect(x+.72,y+.74,1.15,.46);
    for(let j=0;j<9;j++){g.fillStyle='#9ea9aaab';g.fillRect(x+.76+j*.125,y+.79,.044,.36);}
  }
  g.restore();
}
