import {lanternRoof} from './lantern.js';
import {trimFor} from './districtArt.js';
/**
 * What a building looks like from outside.
 *
 * Each building has a roof that weathers with its district. It is not there while you are inside, and from outside it
 * is open wherever you can really see in, through a door or a window. The shader works that out from
 * the same picture of your sight as the fog does, so a roof never hides anything you can see, and
 * where it is shut there is a building to look at and not a hole in the world.
 */

import { THREE, WALL_H, Builder, matrixAt } from './surface.js';
import { MAT } from '../../shared/sim/materials.js';
import { SURFACES } from '../../shared/world/floors.js';
import { thawed } from '../../shared/world/day.js';
import { makeRng } from '../../shared/core/rng.js';

const OPEN = new Set(['snow', 'road', 'rock']);
const TRIM = { [MAT.CONCRETE]: '#7d858f', [MAT.BRICK]: '#6d4a40', [MAT.SHEET]: '#566675', [MAT.PLYWOOD]: '#6a543a' };
const PIPE = new THREE.CylinderGeometry(0.5, 0.5, 1, 12), COWL = new THREE.ConeGeometry(0.5, 1, 6), HEAP = new THREE.SphereGeometry(0.5, 8, 5);
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

/** Every building on the ground floor: its tiles, and `which[tile]`, 1 up, 0 for out of doors. */
export function buildings(map) {
  const f = map.floors[0], W = f.w, H = f.h, which = new Uint8Array(W * H), list = [];
  const indoors = (i) => !f.openAir?.[i] && !OPEN.has(SURFACES[f.surface[i]]);
  for (let s = 0; s < W * H; s++) {
    if (which[s] || !indoors(s)) continue;
    const id = list.length + 1, tiles = [], todo = [s]; which[s] = id;
    while (todo.length) {
      const i = todo.pop(), x = i % W, y = (i - x) / W; tiles.push(i);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a = x + dx, b = y + dy, j = b * W + a; if (a >= 0 && b >= 0 && a < W && b < H && !which[j] && indoors(j)) { which[j] = id; todo.push(j); } }
    }
    list.push({ id, tiles });
  }
  // The outside walls stand on whatever the ground outside is. They belong to the building too.
  const walls = new Set([MAT.CONCRETE, MAT.BRICK, MAT.SHEET, MAT.PLYWOOD, MAT.GLASS]), added = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x; if (which[i] || !walls.has(f.walls.cells[i])) continue;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const j = (y + b) * W + x + a; if (x + a >= 0 && x + a < W && y + b >= 0 && y + b < H && which[j] && !added[i]) added[i] = which[j]; }
  }
  added.forEach((id, i) => { which[i] = id; list[id - 1].tiles.push(i); });
  return { list: list.filter((q) => q.tiles.length > 12), which };
}

/** One building's roof: [the covering, the things standing on it]. */
export function roof(map, b, which) {
  const f = map.floors[0], W = f.w, mine = (x, y) => x >= 0 && y >= 0 && x < W && y < f.h && which[y * W + x] === b.id, rng = makeRng(b.tiles[0] * 31 + b.tiles.length);
  const count = {}; for (const i of b.tiles) { const m = f.walls.cells[i]; if (TRIM[m]) count[m] = (count[m] || 0) + 1; }
  const wall = +Object.keys(count).sort((p, q) => count[q] - count[p])[0] || MAT.CONCRETE, steel = wall === MAT.SHEET, trim = TRIM[wall];
  let x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0; for (const i of b.tiles) { const x = i % W, y = (i - x) / W; x0 = Math.min(x0, x); x1 = Math.max(x1, x + 1); y0 = Math.min(y0, y); y1 = Math.max(y1, y + 1); }
  // How far each corner is from the open air, which is what makes a pitched roof of any plan.
  const across = Math.min(x1 - x0, y1 - y0), long = x1 - x0 >= y1 - y0, pitched = steel || wall === MAT.PLYWOOD || across < 11, R = 4;
  // Normals and neighbouring tiles all sample the same half-tile lattice.
  const distances = new Map();
  const edge = (x, y) => {
    const key = (2 * W + 8) * (2 * y) + 2 * x;
    if (distances.has(key)) return distances.get(key);
    let d = R; for (let j = Math.floor(y) - R; j <= y + R; j++) for (let i = Math.floor(x) - R; i <= x + R; i++) if (!mine(i, j)) d = Math.min(d, Math.hypot(Math.max(i - x, 0, x - i - 1), Math.max(j - y, 0, y - j - 1)));
    distances.set(key,d); return d;
  };
  const high = (x, y) => WALL_H + 0.05 + (pitched ? Math.min(edge(x, y), R) * 0.27 : 0.03);
  const skin = new Builder(), bits = new Builder(), winter = !thawed(map);
  // Store detachable snow separately until the architecture pass finishes.
  const patches=[];
  function ice(...args){
    const start=bits.i.length;
    bits.add(...args);
    const [,matrix]=args, e=matrix.elements;
    // Snow settles on exposed machinery before deep icicles form.
    const rank=hash(e[12]+.35*e[13],e[14]);
    patches.push({threshold:args[0]===HEAP?.06+.47*rank:.28+.65*rank,indices:bits.i.splice(start)});
  }
  const block=map.land?.blocks.find(q=>mine(q.x,q.y));
  if(block){
    const {x,y,rx,ry,wall:material}=block,accent=trimFor(map.id,material);
    for(const s of [-1,1])for(const turn of [false,true]){
      const overhang=(u,h,d,w,a,b,c)=>{
        const v=s*((turn?rx:ry)+d);
        bits.box(x+.5+(turn?v:u),WALL_H+h,y+.5+(turn?u:v),turn?b:w,a,turn?w:b,c);
      };
      overhang(0,.11,1.07,3.88,.14,1.58,accent);
      overhang(0,.03,1.83,3.96,.12,.14,trim);
      for(const u of [-1,1]){
        overhang(u*1.63,-.15,1.06,.11,.19,1.43,trim);
        overhang(u*1.63,-.33,.64,.13,.27,.16,trim);
        overhang(u*1.66,.17,1.79,.36,.09,.16,'#d2c4a5');
      }
      if(material==='s'){
        // Reflective bay chevrons are part of the roof cutaway.
        for(let j=-2;j<=2;j++)overhang(j*.42,.257,1.57,.2,.026,.32,j%2?'#293435':'#ecc575');
      }
      else overhang(0,.255,1.52,2.79,.029,.12,'#dcb586');
      for(const u of [-1.49,-.5,.5,1.49])overhang(u,.25,1.07,.065,.035,1.53,trim);
    }
  }
  const tone = hash(x0+wall,y0);
  const colours = steel ? [[1.75,.92,.62],[.79,1.21,1.19],[1.18,1.22,1.24]]
    : wall === MAT.BRICK ? [[2.38,.96,.67],[1.72,.89,.75],[.84,1.28,1.26]]
    : [[1.42,1.32,1.16],[.69,1.28,1.12],[1.04,1.09,1.26]];
  const tint=colours[Math.floor(tone*3)];
  for (const i of b.tiles) {
    const x = i % W, y = (i - x) / W, N = pitched ? 2 : 1;
    for (let v = 0; v < N; v++) for (let u = 0; u < N; u++) {
      const at = [[x + u / N, y + (v + 1) / N], [x + (u + 1) / N, y + (v + 1) / N], [x + (u + 1) / N, y + v / N], [x + u / N, y + v / N]], base = skin.p.length / 3;
      for (const [a, c] of at) { const e = 0.5, nx = pitched ? high(a - e, c) - high(a + e, c) : 0, nz = pitched ? high(a, c - e) - high(a, c + e) : 0, l = Math.hypot(nx, 2 * e, nz); skin.p.push(a, high(a, c), c); skin.n.push(nx / l, 2 * e / l, nz / l); skin.c.push(...tint); skin.uv.push(edge(a, c), long ? 0 : 1); }
      skin.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    // Along every eave: a gutter on a pitched roof, a parapet on a flat one, and icicles to the south.
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      if (mine(x + dx, y + dy)) continue;
      const cx = x + 0.5 + dx * (pitched ? 0.56 : 0.42), cy = y + 0.5 + dy * (pitched ? 0.56 : 0.42), t = pitched ? 0.16 : 0.2, h = pitched ? 0.12 : 0.24;
      bits.box(cx, WALL_H - (pitched ? 0.06 : 0.02), cy, dx ? t : 1 + t, h, dx ? 1 + t : t, trim, 0, 0.25);
      bits.box(cx, WALL_H + h - (pitched ? 0.06 : 0.02), cy, dx ? t * 0.9 : 1 + t, .036, dx ? 1 + t : t * 0.9, steel ? '#819699' : '#b09775', 0, 0);
      if (winter && dy > 0) for (let k = 0; k < 6; k++) { const q = hash(x * 6 + k, y + 13); if (q < 0.35) continue; const len = 0.07 + (q - 0.35) * 0.5; ice(COWL, matrixAt(x + (k + 0.5) / 6, WALL_H - 0.05 - len / 2, cy + t / 2, 0.045, -len, 0.045), '#cfe6f6'); }
    }
  }
  // Things that live on roofs. None of them stand where they would lean out over the street.
  const spots = b.tiles.filter((i) => { const x = i % W, y = (i - x) / W; return [-1, 0, 1].every((q) => [-1, 0, 1].every((w) => mine(x + q, y + w))); }), used = [];
  const spot = (gap = 2.4) => { for (let k = 0; k < 24 && spots.length; k++) { const i = spots[rng.int(0, spots.length - 1)], x = i % W + 0.5, y = Math.floor(i / W) + 0.5; if (used.every(([a, c]) => Math.hypot(a - x, c - y) > gap)) { used.push([x, y]); return [x, y, high(x, y) - 0.04]; } } return null; };
  const cap = (x, y, h, w, d) => winter && ice(HEAP, matrixAt(x, h, y, w * 1.05, 0.16, d * 1.05), '#e2eaf2', 0.1);
  const n = Math.min(14, Math.round(b.tiles.length / 22)); const vents = [];
  for (let k = 0; k < n; k++) {
    const at = spot(); if (!at) break; const [x, y, h] = at, kind = rng.next();
    if (k === 0 && b.tiles.length >= 42 || k === 3 && !pitched) {
      // A raised curb keeps panes above the steepest slope. The whole assembly
      // belongs to the roof and therefore shares the sight mask and cutaway.
      const deck=h+(pitched?.39:.17);
      bits.box(x,h-.29,y,2.33,deck-h+.29,1.42,'#424849');
      bits.box(x,deck,y,2.42,.059,1.52,'#918977');
      bits.box(x,deck+.059,y,2.32,.04,1.43,'#1b232a');
      for(let col=0;col<4;col++) for(const row of [-1,1]){
        const px=x+(col-1.5)*.565, py=y+row*.348;
        const lit=tone>.76 && col===1;
        bits.box(px,deck+.099,py,.522,.027,.639,lit?'#cc9458':row>0?'#254153':'#406378');
        bits.box(px,deck+.126,py-.217,.52,.008,.076,lit?'#f3d69a':'#769199');
      }
      bits.box(x,deck+.128,y,2.4,.058,.062,'#a69c84');
      // Brass hinge blocks and a perimeter rain channel.
      for(const side of [-1,1]){
        bits.box(x+1.19*side,deck+.09,y,.062,.09,1.51,'#9c896c');
        bits.box(x,deck+.092,y+.737*side,2.33,.073,.047,'#a7997f');
        for(const t of [-1,1]) bits.box(x+.79*t,deck+.15,y+.73*side,.21,.064,.109,'#4a5758');
      }
      cap(x+.76,y-.6,deck+.13,.79,.22);
    } else if (kind < 0.3) { bits.add(PIPE, matrixAt(x, h + 0.22, y, 0.26, 0.44, 0.26), '#77818b', 0.4); bits.add(COWL, matrixAt(x, h + 0.55, y, 0.46, 0.18, 0.46), '#8d97a1', 0.2); bits.add(PIPE, matrixAt(x, h + 0.02, y, 0.42, 0.06, 0.42), '#4c545c'); vents.push([x, h + 0.6, y]); } else if (kind < 0.55) {
      bits.box(x, h, y, 1.15, 0.12, 0.85, '#3c434b'); bits.box(x, h + 0.12, y, 1.05, 0.42, 0.75, '#98a2ab'); for (let q = 0; q < 6; q++) bits.box(x - 0.4 + q * 0.16, h + 0.18, y + 0.378, 0.09, 0.3, 0.02, '#363d45', 0, 0); bits.add(PIPE, matrixAt(x + 0.2, h + 0.55, y, 0.52, 0.04, 0.52), '#4b535b'); for (let blade=0;blade<3;blade++) bits.box(x+.2,h+.575,y,.434,.014,.073,'#929797',blade*Math.PI/3);
      bits.add(PIPE,matrixAt(x+.2,h+.593,y,.135,.036,.135),'#31383d');
      for(let row=-2;row<=2;row++) bits.box(x+.2,h+.642,y+.086*row,.545,.019,.025,'#677171');
      bits.box(x-.281,h+.545,y,.254,.022,.46,'#5c6361');
      bits.box(x-.28,h+.576,y-.15,.15,.015,.076,'#e5ae4a');
      cap(x - 0.25, y, h + 0.54, 0.5, 0.6);
    } else if (kind < 0.72) { bits.box(x, h, y, 1.2, 0.2, 0.9, '#59626c'); bits.box(x, h + 0.2, y, 1.06, 0.03, 0.76, '#1d2b38', 0, 0); bits.box(x, h + 0.2, y, 0.05, 0.05, 0.8, '#6f7983', 0, 0); cap(x + 0.3, y - 0.2, h + 0.2, 0.55, 0.4); } else if (kind < 0.84) {
      bits.box(x, h, y, 0.8, 0.34, 0.8, '#6d7680'); bits.box(x, h + 0.34, y, 0.88, 0.05, 0.88, '#4e565f'); bits.box(x, h + 0.2, y + 0.42, 0.24, 0.05, 0.05, '#c59a35', 0, 0); cap(x, y, h + 0.38, 0.8, 0.8);
    } else if (kind < 0.93) { bits.limb([x, h, y], [x, h + 0.95, y], 0.04, '#4b535b'); for (const [q, w] of [[0.5, 0.6], [0.7, 0.45], [0.88, 0.3]]) bits.limb([x - w / 2, h + q, y], [x + w / 2, h + q, y], 0.025, '#6d7680'); bits.box(x, h, y, 0.3, 0.06, 0.3, '#3c434b'); } else {
      const len = 2; for (let q = 0; q < len; q++) if (mine(Math.floor(x + q), Math.floor(y))) { bits.box(x + q, h + 0.14, y, 1, 0.3, 0.42, '#8f99a3', 0, 0.3); bits.box(x + q + 0.48, h + 0.12, y, 0.05, 0.34, 0.46, '#6a737d', 0, 0); bits.box(x + q, h, y, 0.08, 0.16, 0.3, '#444b53'); }
    }
  }
  // Roof conduits follow the footprint so no hardware hangs over an alley.
  if (!pitched) for (const [x,y] of used) {
    const h=high(x,y);
    for (let n=0;n<4 && mine(Math.floor(x)+n,Math.floor(y));n++) {
      for (const dy of [-.09,.09]) bits.box(x+n,h+.04,y+dy,1,.065,.069,'#555d65');
      bits.box(x+n+.23,h+.025,y,.08,.12,.34,'#373a3e');
    }
  }
  if (!steel) { const at = spot(1.8); if (at) { const [x, y, h] = at; bits.box(x, h - 0.1, y, 0.62, 0.8, 0.52, '#7a4a3c', 0, 0.2); bits.box(x, h + 0.7, y, 0.74, 0.09, 0.64, '#8b8f94', 0, 0); bits.add(PIPE, matrixAt(x, h + 0.86, y, 0.24, 0.2, 0.24), '#6b3f33'); cap(x - 0.16, y, h + 0.78, 0.3, 0.5); vents.push([x, h + 1, y]); } }
  // Individual rain caps and tie rods follow each exhaust position.
  for(const [x,h,z] of vents){
    const at=bits.uv.length;
    for(const s of [-1,1])bits.box(x+s*.104,h-.082,z,.026,.20,.031,'#40352b');
    bits.add(PIPE,matrixAt(x,h+.108,z,.355,.042,.355),'#627174');
    bits.add(PIPE,matrixAt(x,h+.143,z,.21,.044,.21),'#454e4f');
    bits.finish(at,5);
  }
  if(patches.length){
    bits.frozen=[];
    bits.iceRanges=patches.sort((a,b)=>a.threshold-b.threshold).map(p=>{
      bits.frozen.push(...p.indices);
      return {threshold:p.threshold,end:bits.frozen.length};
    });
  }
  if(map.id==='mall'&&mine(110,76))lanternRoof(bits,high(110,76)+.04);
  return { skin, bits, vents, steel };
}

// Reveal only complete groups. Drawing a partial triangle list could
// leave a hole in a snow cap or cast a detached fragment of shadow.
export function roofSnowIndices(ranges,cover){
  let lo=0,hi=ranges.length;
  while(lo<hi){
    const mid=(lo+hi)>>1;
    if(ranges[mid].threshold<=cover)lo=mid+1;
    else hi=mid;
  }
  return lo?ranges[lo-1].end:0;
}
