import {installFieldwork} from './surfaceDetail.js';
import { finishArray } from './terrainFinish.js';
/**
 * What things are made of, close up: colour and height for every surface, worked out once at load.
 *
 * Each layer tiles, 512 pixels to the side. Floors repeat every four metres and walls every two.
 * Alpha is height, and height is what the light rakes across: a plank has a gap beside it, a
 * brick stands proud of its mortar, and snow has been blown into ripples.
 */

import * as THREE from '../../node_modules/three/build/three.module.js';

const S = 512, MASK = S - 1;
/** Floors first, in the order of SURFACES in shared/world/floors.js. Then walls. */
export const LAYER = { snow: 0, road: 1, wood: 2, tile: 3, metal: 4, rock: 5, concrete: 6, brick: 7, sheet: 8, plywood: 9, cliff: 10 };
/** How shiny each is, 0 to 1. Wet, worn and frozen things catch a lamp. */
export const ROUGH = [0.92, 0.62, 0.58, 0.36, 0.46, 0.9, 0.86, 0.9, 0.5, 0.74, 0.92];
/** How deep the light should think the height is. */
export const RELIEF = [6, 1.5, 1.3, 1.1, 1.5, 2.6, 1.6, 1.7, 4, 1.2, 4];

const rand = (x, y, s = 0) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(s + 1, 1274126177); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Soft noise that wraps, `cells` lumps across. */
function* lumps(cells, octaves, seed, fall = 0.5) {
  const out = new Float32Array(S * S); let amp = 1, sum = 0;
  for (let o = 0; o < octaves; o++, cells *= 2, amp *= fall) {
    if (cells > S / 2) break;
    sum += amp; const step = cells / S;
    for (let y = 0; y < S; y++) {
      if(!(y%64))yield 'Mixing terrain colours';
      const fy = y * step, y0 = Math.floor(fy), v = fy - y0, vv = v * v * (3 - 2 * v), y1 = (y0 + 1) % cells;
      for (let x = 0; x < S; x++) {
        const fx = x * step, x0 = Math.floor(fx), u = fx - x0, uu = u * u * (3 - 2 * u), x1 = (x0 + 1) % cells;
        const a = rand(x0, y0, seed + o), b = rand(x1, y0, seed + o), c = rand(x0, y1, seed + o), d = rand(x1, y1, seed + o);
        out[y * S + x] += amp * (a + (b - a) * uu + (c - a) * vv + (a - b - c + d) * uu * vv);
      }
    }
  }
  for (let i = 0; i < out.length; i++) out[i] /= sum;
  return out;
}

/** Pebbles and cracks: distance to the nearest point, and how much nearer it is than the next. */
function* cells(n, seed) {
  const near = new Float32Array(S * S), edge = new Float32Array(S * S), who = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    if(!x&&!(y%16))yield 'Shaping stone';
    const fx = x / S * n, fy = y / S * n, cx = Math.floor(fx), cy = Math.floor(fy); let a = 9, b = 9, id = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const gx = (cx + i + n) % n, gy = (cy + j + n) % n, d = Math.hypot(cx + i + rand(gx, gy, seed) - fx, cy + j + rand(gx, gy, seed + 7) - fy);
      if (d < a) { b = a; a = d; id = rand(gx, gy, seed + 13); } else if (d < b) b = d;
    }
    near[y * S + x] = a; edge[y * S + x] = b - a; who[y * S + x] = id;
  }
  return { near, edge, who };
}

let made = null;
// Keep the synchronous path for tools and legacy maps. Do not cache
// partially generated surfaces if a squad cancels during a first load.
export function materialArray() {
  if(made)return made;
  const steps=materialSteps();
  let step;
  do { step=steps.next(); } while(!step.done);
  return step.value;
}

export function* materialSteps() {
  if (made) return made;
  const soft = yield* lumps(4, 6, 1), fine = yield* lumps(32, 4, 20), grit = yield* lumps(128, 2, 40), big = yield* lumps(3, 3, 60), streak = yield* lumps(8, 5, 80), peb = yield* cells(34, 3), slab = yield* cells(5, 9);
  const data = new Uint8ClampedArray(S * S * 4 * 27);
  function* layer(k, fn) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if(!x&&!(y%32))yield 'Preparing surface '+(k+1)+' / 12';
      const i = y * S + x, [r, g, b, h] = fn(x, y, i), o = (k * S * S + i) * 4;
      data[o] = r; data[o + 1] = g; data[o + 2] = b; data[o + 3] = Math.max(0, Math.min(255, h * 255));
    }
  };
  const grey = (v, r = 1, g = 1, b = 1) => [v * r, v * g, v * b];
  const at = (f, x, y) => f[(y & MASK) * S + (x & MASK)];

  yield* layer(LAYER.snow, (x, y, i) => {
    // Ripples across the wind, broken up so no two run on for long.
    const w = Math.sin((y * 9 + x * 2 + (at(soft, x, y) - 0.5) * 420) / S * Math.PI * 2) * 0.5 + 0.5, crust = smooth(0.5, 0.75, soft[i]);
    const h = 0.32 * soft[i] + 0.24 * w * (1 - crust * 0.6) + 0.18 * fine[i] + 0.12 * grit[i] + 0.12 * crust, v = 206 + 34 * h - 12 * grit[i];
    return [v * 0.93, v * 0.975, Math.min(255, v * 1.03), h];
  });
  yield* layer(LAYER.road, (x, y, i) => {
    const crack = (1 - smooth(0.0, 0.035, slab.edge[i] + (fine[i] - 0.5) * 0.12)) * smooth(0.42, 0.6, big[i]), stone = 1 - smooth(0.15, 0.55, peb.near[i]);
    const v = 59 + 37 * grit[i] + 10 * (rand(x,y)-.5) + 20 * soft[i] + (stone * peb.who[i] > 0.62 ? 20 : 0) - 34 * crack;
    return [...grey(v, 0.99, 1, 1.05), 0.45 + 0.24 * stone + 0.2 * grit[i] - 0.4 * crack];
  });
  yield* layer(LAYER.wood, (x, y, i) => {
    const row = Math.floor(y / 32), along = (x + Math.floor(rand(row, 1, 5) * S)) & MASK, cut = 170 + Math.floor(rand(row, 2, 5) * 90), board = Math.floor(along / cut), yy = y % 32, xx = along % cut;
    const gap = Math.min(smooth(0, 1.8, yy) * smooth(0, 1.8, 31 - yy), smooth(0, 1.8, xx)), id = rand(row, board, 8);
    const grain = at(streak, x >> 2, y * 5 + row * 91), ring = Math.sin((yy * 0.5 + at(soft, x >> 1, y + row * 40) * 26) * 1.3) * 0.5 + 0.5, wear = smooth(0.45, 0.7, soft[i]);
    const v = (74 + 34 * id + 26 * grain + 12 * ring - 16 * wear) * (0.28 + 0.72 * gap);
    const nail = xx>3 && xx<8 && (Math.abs(yy-6)<2 || Math.abs(yy-25)<2);
    if(nail) return [67,61,54,.34];
    const knot=smooth(.78,.94,at(streak,x,y*3));
    return [v * 1.16-36*knot, v * .87-29*knot, v * .58-21*knot, 0.64 * gap + 0.21 * grain + 0.12 * ring-.1*knot];
  });
  yield* layer(LAYER.tile, (x, y, i) => {
    // Half-metre ceramic with a recessed grout line and a sliver of
    // reflected light on the upper bevel. Chips expose the darker body.
    const u=x&63,v=y&63,iTile=rand(x>>6,y>>6,3);
    const d=Math.min(u,v,63-u,63-v);
    const gap=smooth(.4,3.1,d+1.6*(fine[i]-.5));
    const chip=(1-smooth(0,7,d))*smooth(.62,.75,fine[i]);
    const fleck=rand(x>>1,y>>1,24);
    const dirt=smooth(.52,.82,soft[i]);
    const tone=(((x>>6)+(y>>6))&1)?148:119;
    const light=(tone+22*(iTile-.5)+9*grit[i]+(fleck>.95?18:fleck<.04?-25:0))
      *(.42+.58*gap)*(1-.27*dirt-.22*chip);
    return [light,light*.989,light*.955,.61*gap+.13*iTile+.05*fine[i]-.14*chip];
  });
  yield* layer(LAYER.metal, (x,y,i) => {
    // Bolted service panels, alternating raised lozenges, worn zinc.
    const u=x&127,v=y&127,ex=Math.min(u,127-u),ey=Math.min(v,127-v);
    const joint=smooth(.3,2.2,Math.min(ex,ey));
    const bolt=Math.hypot(ex-9,ey-9);
    const head=1-smooth(2.5,3.5,bolt),rim=1-smooth(3.7,5,bolt);
    const a=((x+y)&15)-8,b=((x-y)&15)-8,swap=((x>>4)+(y>>4))&1;
    const tread=Math.abs(swap?a:b)<1.8&&Math.abs(swap?b:a)<6?1:0;
    const rust=smooth(.53,.76,.7*soft[i]+.3*fine[i]);
    const l=(87+19*soft[i]+9*grit[i]+26*tread+78*head-31*rim)*(.44+.56*joint);
    return [l*(.98+rust*.35),l*(1-rust*.08),l*(1.05-rust*.39),.4*joint+.25*tread+.26*head+.07*fine[i]];
  });
  yield* layer(LAYER.rock, (x, y, i) => {
    const stone = 1 - smooth(0.12, 0.62, peb.near[i]), v = 43 + 50 * stone * (0.5 + peb.who[i] * 0.7) + 20 * soft[i] + 10 * grit[i];
    return [...grey(v, 1.03, 1, 0.97), 0.55 * stone + 0.3 * soft[i] + 0.12 * grit[i]];
  });
  yield* layer(LAYER.concrete, (x, y, i) => {
    // Poured against boards: faint courses, tie holes, and long stains from the top.
    const xx = x & 255, line = smooth(0.3, 2.4, xx) * smooth(0.3, 2, y % 170), hole = [[40, 46], [216, 46], [40, 126], [216, 126]].some(([a, b]) => Math.hypot(xx - a, (y % 170) - b) < 5) ? 1 : 0, pit = smooth(0.72, 0.8, fine[i]);
    const drip = smooth(0.52, 0.8, at(soft, x * 3, y >> 3)), v = (104 + 24 * soft[i] + 12 * grit[i] - 26 * drip) * (0.6 + 0.4 * line) - 46 * hole - 14 * pit;
    return [...grey(v, 0.99, 1, 1.02), 0.7 * line + 0.15 * soft[i] - 0.6 * hole - 0.25 * pit];
  });
  yield* layer(LAYER.brick, (x, y, i) => {
    const row = y >> 5, xx = (x + (row & 1 ? 32 : 0)) & 63, col = ((x + (row & 1 ? 32 : 0)) & MASK) >> 6, yy = y & 31, n = (fine[i] - 0.5) * 3, face = smooth(1.2, 4.2, xx + n) * smooth(1.2, 4.2, 63 - xx + n) * smooth(1.2, 4.2, yy + n) * smooth(1.2, 4.2, 31 - yy + n), id = rand(col, row, 21), soot = smooth(0.5, 0.8, soft[i]);
    const v = 78 + 44 * id + 20 * fine[i] - 26 * soot, m = 92 + 22 * grit[i];
    return [m + (v * 1.22 - m) * face, m * 0.95 + (v * 0.66 - m * 0.95) * face, m * 0.88 + (v * 0.53 - m * 0.88) * face, 0.62 * face + 0.16 * id * face + 0.2 * fine[i]];
  });
  yield* layer(LAYER.sheet, (x, y, i) => {
    const wave = Math.cos((x & 31) / 32 * Math.PI * 2) * 0.5 + 0.5, lap = smooth(0, 3, y & 255), run = at(soft, x * 4, y >> 2), rust = smooth(0.56, 0.76, run * 0.75 + fine[i] * 0.25), screw = (x & 63) < 5 && Math.abs((y & 127) - 20) < 3 ? 1 : 0;
    const v = (84 + 26 * wave + 14 * soft[i]) * (0.5 + 0.5 * lap) + 20 * screw;
    return [v * (0.9 + 0.62 * rust), v * (1 - 0.16 * rust), v * (1.12 - 0.62 * rust), 0.7 * wave + 0.16 * lap + 0.1 * fine[i] + 0.2 * screw];
  });
  yield* layer(LAYER.plywood, (x, y, i) => {
    // Old panelling, painted once, bare where hands and boots have been.
    const xx = x & 127, gap = smooth(0.5, 3, xx) * smooth(0.5, 3, 127 - xx), id = rand(x >> 7, 1, 33), grain = at(streak, x * 5 + (x >> 7) * 77, y >> 2), low = smooth(330, 512, y), bare = smooth(0.46, 0.62, soft[i] * 0.8 + low * 0.16 + grain * 0.12), rail = Math.abs(y - 200) < 9 ? 1 : 0;
    const w = 84 + 26 * id + 34 * grain, p = 112 + 12 * fine[i] + 8 * id, k = (0.32 + 0.68 * gap) * (rail ? 1.12 : 1);
    return [(p * 0.94 + (w * 1.04 - p * 0.94) * bare) * k, (p * 0.97 + (w * 0.82 - p * 0.97) * bare) * k, (p * 0.88 + (w * 0.62 - p * 0.88) * bare) * k, 0.5 * gap + 0.2 * grain + 0.2 * rail];
  });
  yield* layer(LAYER.cliff, (x, y, i) => {
    const crack = 1 - smooth(0, 0.09, slab.edge[i] + (fine[i] - 0.5) * 0.2), band = at(soft, x >> 1, y * 2), v = 54 + 52 * band + 22 * fine[i] + 26 * (slab.who[i] - 0.5) - 26 * crack;
    return [...grey(v, 0.97, 1, 1.06), 0.4 * band + 0.3 * slab.who[i] + 0.2 * fine[i] - 0.35 * crack];
  });

  // Bake micro-relief and material wear once, with the same memory footprint.
  for (let i=0;i<S*S;i++) {
    if(!(i%8192))yield 'Weathering surfaces';
    const x=i&MASK,y=i>>9;
    const chips=smooth(.61,.79,.58*fine[i]+.42*grit[i]);
    const stratum=at(streak,x,(y*5+Math.round(soft[i]*60))&MASK);
    const split=Math.abs(slab.edge[i]+(fine[i]-.5)*.17);
    const seam=1-smooth(.014,.052,split);
    const caught=smooth(.52,.83,soft[i]+.22*seam);
    const oxide=(.6*soft[i]+.4*at(streak,x*3,y>>1));
    for(let k=0;k<11;k++){
      const p=(k*S*S+i)*4;
      let v=0,warm=0,relief=0;
      switch(k){
        case 0: // fractured wind crust with grains trapped in the channels
          v=(fine[i]-.5)*21+chips*16-caught*seam*17;relief=chips*14-seam*12;break;
        case 1: // aggregate and fresh tar in an older repair
          v=(peb.who[i]-.5)*16+chips*48-seam*19;relief=chips*33-seam*22;break;
        case 2: { // polished board edges and end grain
          const edge=(y&31)===3?19:(y&31)===28?-12:0;
          v=(stratum-.5)*24+edge-13*caught;warm=8*(1-caught);relief=edge*.6;break;
        }
        case 3: {
          const bevel=Math.min(x&63,y&63),low=Math.max(x&63,y&63);
          v=(bevel>=3&&bevel<6?19:low>57?-11:0)+(stratum-.5)*12-chips*18;
          relief=-chips*13;break;
        }
        case 4: case 8: { // zinc worn away along joints
          const edge=k===4?Math.min(x&127,y&127,127-(x&127),127-(y&127)):(y&127);
          const rust=smooth(.52,.71,oxide+Math.max(0,1-edge/17)*.23);
          v=(stratum-.5)*22+chips*22-rust*23;warm=rust*29;relief=chips*11-rust*6;break;
        }
        case 5: case 10:
          v=(stratum-.5)*38+chips*21-seam*21;warm=9*caught-6;relief=chips*24-seam*23;break;
        case 6:
          v=chips*20-28*seam*caught-26*smooth(.56,.75,oxide);warm=oxide*8;relief=-seam*32*caught;break;
        case 7:
          v=chips*18-21*caught+((y&31)===5?23:0);warm=9*(slab.who[i]-.4);relief=-chips*25;break;
        case 9:
          v=16*(at(streak,x*6,y)-.5)-chips*23+((x&127)===4?23:0);warm=8*caught;relief=-chips*18;break;
      }
      data[p]+=v+warm; data[p+1]+=v; data[p+2]+=v-warm;data[p+3]+=relief;
    }
  }
  // Stable fallback when the texture sheet is offline or still decoding.
  yield* layer(11, (x,y,i) => {
    const l = 71+59*soft[i]+42*fine[i]+23*grit[i];
    return [l*.88,l,l*.72,.32+.22*soft[i]+.39*grit[i]];
  });
  // The extra detail channels are never used as terrain IDs.
  for(const [target,source] of [[12,11],[13,8],[14,5]]) {
    const size=S*S*4;
    data.copyWithin(size*target,size*source,size*(source+1));
  }
  yield 'Applying ground textures';
  if(made)return made;
  const t = new THREE.DataArrayTexture(new Uint8Array(data.buffer), S, S, 27);
  t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
  installFieldwork(data,S,()=>{t.needsUpdate=true;});
  finishArray(data,S,()=>{t.needsUpdate=true;});
  t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return (made = t);
}
