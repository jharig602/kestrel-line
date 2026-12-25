/**
 * Landmarks: one of a kind, always in the same place, and each with a light of its own colour.
 *
 * They are how somebody learns a map. You should know where you came in before you have read
 * a word, and be able to say "by the bus" to a friend. Where they stand is in the map
 * definition, which also makes them solid; this only draws them, inside the same tiles.
 */

import { THREE, matrixAt } from './surface.js';
import { Clay } from './sculpt.js';

const TUBE = new THREE.CylinderGeometry(0.5, 0.5, 1, 14), ROUND = new THREE.IcosahedronGeometry(0.5, 2), SPIKE = new THREE.ConeGeometry(0.5, 1, 5), WHEEL = new THREE.CylinderGeometry(0.5, 0.5, 1, 14).rotateX(Math.PI / 2);
const SNOW = '#cfdae6';

/** What light each gives off: colour, reach, power, and how high the glow sits. */
export const MARK_LIGHT = {
  lorry: [[1, 0.78, 0.4], 9, 0.9, 0.8], bus: [[1, 0.42, 0.12], 10, 1.2, 1.1], shrine: [[1, 0.2, 0.16], 7, 1, 0.9], watertower: [[1, 0.55, 0.19], 7, 1.02, 2.5],
  helicopter: [[1, 0.24, 0.2], 9, 0.8, 1.3], statue: [[1, 0.9, 0.72], 9, 0.8, 0.5], coach: [[1, 0.7, 0.3], 9, 0.9, 0.8], pylon: [[1, 0.24, 0.2], 9, 0.9, 2.9],
  stand: [[1, 0.62, 0.26], 8, 1, 2], bell: [[1, 0.8, 0.45], 8, 0.9, 1], fountain: [[0.45, 0.8, 1], 9, 0.9, 1], groomer: [[1, 0.55, 0.12], 8, 0.8, 1.6],
  loco: [[1, 0.82, 0.55], 10, 1.1, 0.9], borer: [[1, 0.6, 0.15], 9, 1.1, 1.2], icefall: [[0.35, 0.72, 1], 9, 1.3, 1], valve: [[0.95, 0.3, 0.85], 8, 1, 1.2], clock: [[1, 0.95, 0.8], 10, 1.1, 1.9],
};

export function landmark(b, m) {
  const cx = m.x + m.w / 2, cy = m.y + m.h / 2, W = m.w, H = m.h;
  const box = (x, y, z, sx, sy, sz, c, ry = 0, s = 0.25) => b.box(cx + x, y, cy + z, sx, sy, sz, c, ry, s);
  const tube = (x, y, z, d, h, c, d2 = d) => b.add(TUBE, matrixAt(cx + x, y + h / 2, cy + z, d, h, d2), c, 0.25);
  const ball = (x, y, z, sx, sy, sz, c) => b.add(ROUND, matrixAt(cx + x, y, cy + z, sx, sy, sz), c, 0.35);
  const wheel = (x, z, d) => { b.add(WHEEL, matrixAt(cx + x, d / 2, cy + z, d, d, 0.24), '#191b1e', 0.2); b.add(WHEEL, matrixAt(cx + x, d / 2, cy + z, d * 0.45, d * 0.45, 0.27), '#6b727a'); };
  const rod = (a, c, t, col) => b.limb([cx + a[0], a[1], cy + a[2]], [cx + c[0], c[1], cy + c[2]], t, col);

  /** Something cast or beaten into shape, in the landmark's own space. */
  const cast = (step, make) => { const c = new Clay(step), at = (q) => [cx + q[0], q[1], cy + q[2]]; make({ ball: (x, y, z, ...r) => c.ball(cx + x, y, cy + z, ...r), slab: (x, y, z, ...r) => c.slab(cx + x, y, cy + z, ...r), tube: (A, B, ...r) => c.tube(at(A), at(B), ...r), ring: (x, y, z, ...r) => c.ring(cx + x, y, cy + z, ...r) }); c.into(b); };
  switch (m.kind) {
    case 'lorry':
      for (const x of [-W / 2 + 0.6, 0.5, 1.4]) for (const z of [-0.8, 0.8]) wheel(x, z, 0.66);
      box(-W / 2 + 0.65, 0.35, 0, 1.2, 1.35, 1.8, '#d8a52c'); box(-W / 2 + 0.05, 0.95, 0, 0.08, 0.5, 1.5, '#1c2a33', 0, 0); box(-W / 2 + 0.04, 0.45, 0, 0.1, 0.14, 1.3, '#fff0c0', 0, 0);
      box(0.65, 0.45, 0, W - 1.45, 1.25, 1.88, '#b8433a'); for (let k = 0; k < 6; k++) box(-0.75 + k * 0.58, 0.45, 0, 0.07, 1.27, 1.94, '#8e322c', 0, 0);
      box(0.65, 1.7, 0, W - 1.5, 0.1, 1.8, SNOW); box(-W / 2 + 0.7, 1.7, 0, 1, 0.08, 1.6, SNOW); break;
    case 'bus':
      for (const x of [-2, 2]) for (const z of [-0.8, 0.8]) wheel(x, z, 0.6);
      box(0, 0.3, 0, W - 0.2, 0.7, 1.86, '#6e4a3a'); for (let k = 0; k < 7; k++) for (const z of [-0.88, 0.88]) box(-W / 2 + 0.25 + k * (W - 0.5) / 6, 1, z, 0.12, 0.7, 0.08, '#3d2c26', 0, 0);
      box(-0.9, 1.7, 0, W - 2.4, 0.08, 1.84, '#7d5442', 0.03); box(2.2, 1.55, 0.1, 1.2, 0.07, 1.6, '#5d4136', 0.2);
      for (let k = 0; k < 5; k++) box(-2 + k * 0.95, 0.9, k % 2 ? 0.4 : -0.4, 0.42, 0.42, 0.6, '#17120f'); 
      for (const [x, z, h] of [[1.1, 0, 0.9], [1.5, 0.3, 0.6], [0.7, -0.3, 0.7]]) { b.add(SPIKE, matrixAt(cx + x, 1 + h / 2, cy + z, 0.42, h, 0.42), '#ff8a2a'); b.add(SPIKE, matrixAt(cx + x, 1 + h / 3, cy + z, 0.24, h * 0.7, 0.24), '#ffe08a'); } break;
    case 'shrine':
      box(0, 0, 0, 0.9, 0.5, 0.8, '#8d939b'); box(0, 0.5, -0.12, 0.66, 0.9, 0.5, '#a83a32'); box(0, 0.62, 0.14, 0.42, 0.56, 0.05, '#ffcf6a', 0, 0);
      rod([-0.55, 1.35, -0.1], [0, 1.75, -0.1], 0.12, '#5c2a22'); rod([0.55, 1.35, -0.1], [0, 1.75, -0.1], 0.12, '#5c2a22'); box(0, 1.36, -0.12, 0.8, 0.1, 0.62, '#5c2a22');
      for (const x of [-0.3, -0.12, 0.1, 0.3]) { tube(x, 0.5, 0.28, 0.07, 0.12, '#f4ead0'); ball(x, 0.66, 0.28, 0.06, 0.1, 0.06, '#ffd070'); } break;
    case 'watertower':
      for (const x of [-0.75, 0.75]) for (const z of [-0.75, 0.75]) rod([x, 0, z], [x * 0.75, 1.5, z * 0.75], 0.12, '#6d7783'); rod([-0.75, 0.2, 0.75], [0.6, 1.4, 0.6], 0.06, '#6d7783'); rod([0.75, 0.2, 0.75], [-0.6, 1.4, 0.6], 0.06, '#6d7783');
      tube(0, 1.45, 0, 1.75, 1.15, '#805847');
      for (const h of [1.44, 1.66, 2.34, 2.57]) tube(0,h,0,1.81,.07,'#363e45');
      for (let i=0; i<22; i++) {
        const a = i * Math.PI / 11;
        tube(.874*Math.cos(a),1.51,.874*Math.sin(a),.026,1.04, i%3 ? '#613a2a' : '#9c7355');
      }
      ball(0,2.63,0,1.93,.48,1.93,SNOW);
      for (const x of [.44,.78]) tube(x,0,.77,.046,2.82,'#b38b45');
      for (let y=.22;y<2.8;y+=.24) box(.61,y,.77,.36,.03,.05,'#bb995b');
      box(-.55,2.43,.87,.74,.09,.23,'#292c30'); box(-.55,2.32,.87,.6,.11,.2,'#ffd487');
      break;
    case 'helicopter':
      cast(0.045, (c) => {
        const A = '#5c6d4a', D = '#46543a', K = '#1d3440';
        c.ball(-1.15, 0.8, 0, 1.12, 0.66, 0.72, A, { k: 0.12 }); c.slab(-0.7, 0.72, 0, 1.2, 1, 1.3, 0.24, A, { k: 0.2 }); c.ball(-1.72, 0.92, 0, 0.6, 0.5, 0.6, K, { k: 0.015 }); c.tube([-2.28, 0.9, 0], [-1.2, 1.42, 0], 0.05, 0.05, A, { k: 0.02 });
        c.tube([-0.4, 1, 0], [W / 2 - 0.2, 1.08, 0.1], 0.3, 0.1, A, { k: 0.2 }); c.slab(-0.85, 1.36, 0, 1.1, 0.34, 0.66, 0.13, D, { k: 0.1 }); c.slab(W / 2 - 0.3, 1.35, 0.1, 0.36, 0.95, 0.09, 0.04, '#d2542f', { k: 0.03 }); c.slab(W / 2 - 0.55, 1.08, 0.1, 0.26, 0.06, 0.9, 0.025, D, { k: 0.03 });
        c.slab(-0.72, 0.78, 0.66, 0.7, 0.72, 0.08, 0.03, D, { k: 0.01 }); c.slab(-0.72, 0.92, 0.7, 0.44, 0.3, 0.06, 0.03, K, { k: 0.01 });
      });
      for (const z of [-0.6, 0.6]) { rod([-2.2, 0.08, z], [-0.2, 0.08, z], 0.09, '#23282d'); for (const x of [-1.7, -0.6]) rod([x, 0.08, z], [x, 0.45, z * 0.75], 0.07, '#23282d'); } tube(-1.1, 1.4, 0, 0.18, 0.3, '#23282d');
      rod([-1.1, 1.68, 0], [1.5, 1.6, 0.7], 0.1, '#2a2f35'); rod([-1.1, 1.68, 0], [-2.4, 1.2, -0.8], 0.1, '#2a2f35'); rod([-1.1, 1.68, 0], [-1.6, 1.62, 0.95], 0.1, '#2a2f35'); box(-1.2, 1.36, 0, 1.2, 0.08, 0.8, SNOW); break;
    case 'statue':
      box(0, 0, 0, 1.8, 0.35, 1.8, '#8f959d'); box(0, 0.35, 0, 1.2, 0.6, 1.2, '#a3a9b0'); box(0, 0.55, 0.61, 0.7, 0.2, 0.02, '#c9a24a', 0, 0);
      cast(0.035, (c) => {                              // a bird of prey about to go, in weathered bronze
        const A = '#7f8a76', B = '#93a08a', G = '#c9a24a';
        c.ball(0, 1.42, 0, 0.27, 0.46, 0.25, A, { k: 0.08 }); c.ball(0, 1.62, 0.09, 0.23, 0.25, 0.2, B, { k: 0.1 }); c.tube([0, 1.8, 0.06], [0, 2.02, 0.14], 0.15, 0.12, B, { k: 0.08 }); c.ball(0, 2.06, 0.17, 0.14, 0.13, 0.16, B, { k: 0.06 });
        c.tube([0, 2.05, 0.29], [0, 2.02, 0.41], 0.06, 0.035, G, { k: 0.02 }); c.tube([0, 2.02, 0.41], [0, 1.93, 0.43], 0.035, 0.012, G, { k: 0.02 });
        for (const s of [-1, 1]) {
          c.tube([s * 0.18, 1.68, 0], [s * 0.6, 2.06, -0.08], 0.12, 0.09, A, { k: 0.08 }); c.tube([s * 0.6, 2.06, -0.08], [s * 0.98, 2.2, -0.12], 0.09, 0.05, A, { k: 0.05 });
          for (let i = 0; i < 9; i++) { const t = i / 8, x = 0.22 + t * 0.72, y = 1.74 + Math.min(1, t * 1.35) * 0.42, l = 0.55 - Math.abs(t - 0.45) * 0.22; c.tube([s * x, y, -0.06], [s * (x + 0.02 + t * 0.34), y - l * (1 - t * 0.45), -0.12 - t * 0.06], 0.06, 0.034, i % 2 ? A : B, { k: 0.012 }); }
          c.tube([s * 0.1, 1.12, 0.03], [s * 0.13, 0.98, 0.08], 0.08, 0.05, B, { k: 0.04 }); for (const q of [-0.07, 0, 0.07]) c.tube([s * 0.13 + q * 0.4, 0.98, 0.08], [s * 0.13 + q, 0.96, 0.24], 0.032, 0.02, G, { k: 0.015 });
        }
        for (let i = -2; i <= 2; i++) c.tube([i * 0.05, 1.15, -0.16], [i * 0.11, 0.98, -0.46], 0.055, 0.04, i % 2 ? B : A, { k: 0.015 });
      }); ball(0, 0.97, 0, 1, 0.12, 0.9, SNOW); break;
    case 'coach':                                       // on its side, wheels in the air
      box(0, 0, 0.05, W - 0.2, 1.5, 1.7, '#2f7f86'); box(0, 0.5, 0.92, W - 0.3, 0.34, 0.03, '#f0e6c8', 0, 0); for (let k = 0; k < 6; k++) box(-W / 2 + 0.7 + k * 0.92, 1.5, 0.15, 0.7, 0.03, 0.75, '#152830', 0, 0);
      box(-1.4, 1.52, -0.35, 2.4, 0.1, 0.5, SNOW); for (const x of [-1.8, 1.9]) for (const y of [0.42, 1.2]) b.add(WHEEL, matrixAt(cx + x, y, cy - 0.88, 0.6, 0.6, 0.2), '#17191c'); box(-W / 2 + 0.06, 0.3, 0.05, 0.06, 0.9, 1.3, '#ffe2a0', 0, 0); break;
    case 'pylon':
      if (m.name === 'Relay Mast') {
        tube(0,0,0,1.8,.32,'#696f78');
        for (const x of [-.56,.56]) for (const z of [-.56,.56]) {
          rod([x,.32,z],[x*.55,3.15,z*.55],.096,'#8a4034');
          rod([x,.32,z],[-x*.55,3.15,z*.55],.055,'#bcb5a6');
        }
        tube(0,2.95,0,.72,.52,'#29343c');
        // Reflector and feed on the old weather station.
        const point=(i,r)=>{const a=i*Math.PI/10;return [Math.cos(a)*r,3.25+.39*r*r-.28*r*Math.sin(a),r*Math.sin(a)];};
        for(let i=0;i<20;i++){
          rod(point(i,1),point(i+1,1),.08,'#d9dfe4');
          rod(point(i,0),point(i,1),.145,i%2?'#526275':'#8191a4');
          if(i%5===0)rod(point(i,1),[0,4.24,.26],.04,'#cc9b69');
        }
        ball(0,4.25,.26,.24,.22,.24,'#ff6233');
        break;
      }
      box(0, 0, 0, 1.5, 0.3, 1.5, '#7f868e'); tube(0, 0.3, 0, 0.36, 2.6, '#c23b32'); for (const y of [0.8, 1.6, 2.4]) tube(0, y, 0, 0.38, 0.3, '#ece8df'); box(0, 2.85, 0, 1.9, 0.16, 0.24, '#59626d');
      for (const x of [-0.85, 0.85]) b.add(WHEEL, matrixAt(cx + x, 2.8, cy, 0.4, 0.4, 0.14), '#22262b'); rod([0.85, 2.7, 0], [0.75, 1, 0.45], 0.05, '#454c54'); box(0.72, 0.75, 0.45, 0.45, 0.08, 0.8, '#e0a52c'); box(0.52, 0.8, 0.45, 0.07, 0.45, 0.8, '#e0a52c'); break;
    case 'stand':
      for (const x of [-0.7, 0.7]) for (const z of [-0.7, 0.7]) rod([x, 0, z], [x * 0.85, 1.35, z * 0.85], 0.13, '#5a4129'); for (let k = 0; k < 5; k++) box(-0.1, 0.15 + k * 0.25, 0.78, 0.5, 0.05, 0.06, '#7a5a3a', 0, 0);
      box(0, 1.3, 0, 1.6, 0.1, 1.6, '#7a5a3a'); box(0, 1.4, -0.72, 1.6, 0.7, 0.08, '#8a6a42'); for (const x of [-0.76, 0.76]) box(x, 1.4, 0, 0.08, 0.55, 1.5, '#8a6a42'); box(0, 2.25, -0.3, 1.8, 0.1, 1.1, '#4a5f3a'); box(0, 2.34, -0.3, 1.7, 0.07, 1, SNOW); break;
    case 'bell':
      for (const x of [-W / 2 + 0.15, W / 2 - 0.15]) { box(x, 0, 0, 0.2, 2, 0.24, '#6a4a2c'); box(x, 0, 0, 0.36, 0.25, 0.8, '#8d939b'); } box(0, 1.95, 0, W, 0.18, 0.3, '#6a4a2c'); box(0, 2.12, 0, W + 0.1, 0.08, 0.5, SNOW);
      tube(0, 1.75, 0, 0.14, 0.22, '#3a3f45'); ball(0, 1.45, 0, 0.75, 0.75, 0.7, '#d2a03a'); tube(0, 1.02, 0, 0.92, 0.2, '#e0b04a'); break;
    case 'fountain':
      tube(0, 0, 0, W - 0.1, 0.45, '#9aa2ab'); tube(0, 0.42, 0, W - 0.5, 0.06, '#8fd0ee'); tube(0, 0.4, 0, 0.5, 0.8, '#aab1b9'); tube(0, 1.15, 0, 1.3, 0.14, '#9aa2ab');
      for (let k = 0; k < 11; k++) { const a = k * 0.571, h = 0.45 + (k * 37 % 10) / 18; b.add(SPIKE, matrixAt(cx + Math.cos(a) * 0.6, 1.2 - h / 2, cy + Math.sin(a) * 0.6, 0.16, -h, 0.16), '#c4ecff'); } b.add(SPIKE, matrixAt(cx, 1.75, cy, 0.4, 1, 0.4), '#a8e2ff', 0.2); break;
    case 'groomer':
      for (const z of [-0.75, 0.75]) { box(0, 0, z, W - 0.3, 0.55, 0.42, '#1d2024'); for (let k = 0; k < 5; k++) box(-W / 2 + 0.5 + k * 0.5, 0.05, z, 0.1, 0.54, 0.46, '#4a5058', 0, 0); }
      box(0.1, 0.4, 0, W - 0.7, 0.55, 1.2, '#d4472f'); box(-0.3, 0.95, 0, 1, 0.7, 1.1, '#243c48'); box(-0.3, 1.62, 0, 1.1, 0.1, 1.2, '#d4472f'); box(-W / 2 + 0.1, 0.1, 0, 0.14, 0.75, 1.9, '#e0a52c', 0.06); break;
    case 'loco':
      for (const x of [-1.7, -0.7, 0.4, 1.5]) for (const z of [-0.8, 0.8]) wheel(x, z, 0.52);
      box(0, 0.35, 0, W - 0.2, 0.3, 1.8, '#23272c'); box(0.5, 0.65, 0, W - 1.5, 0.75, 1.2, '#c78a2a'); box(-W / 2 + 0.85, 0.65, 0, 1.3, 1.2, 1.7, '#c78a2a'); box(-W / 2 + 0.85, 1.2, 0, 1.34, 0.38, 1.4, '#16232b', 0, 0); box(-W / 2 + 0.85, 1.82, 0, 1.45, 0.08, 1.8, '#8a5f1d');
      for (let k = 0; k < 5; k++) box(-0.4 + k * 0.5, 0.75, 0.61, 0.3, 0.45, 0.03, '#2b2f35', 0, 0); for (const z of [-0.5, 0.5]) ball(W / 2 - 0.12, 0.75, z, 0.2, 0.3, 0.3, '#fff2cc'); for (let k = 0; k < 6; k++) box(W / 2 - 0.12, 0.36, -0.75 + k * 0.3, 0.06, 0.26, 0.15, k % 2 ? '#e8c23a' : '#1c1f23', 0, 0); break;
    case 'borer':
      box(0.6, 0.1, 0, W - 1.4, 1.1, 1.5, '#d08a24'); box(0.9, 1.2, 0, 1, 0.45, 1, '#2c333a'); for (const z of [-0.85, 0.85]) box(0.6, 0, z, W - 1.3, 0.45, 0.25, '#1c1f23');
      for (const [x, d] of [[-0.75, 1.75], [-1.05, 1.4], [-1.35, 1], [-1.65, 0.55]]) b.add(TUBE, new THREE.Matrix4().makeTranslation(cx + x, 0.9, cy).multiply(new THREE.Matrix4().makeRotationZ(Math.PI / 2)).multiply(new THREE.Matrix4().makeScale(d, 0.3, d)), '#8b949e', 0.3);
      for (let k = 0; k < 10; k++) { const a = k * 0.628; b.add(SPIKE, matrixAt(cx - 1.0 - (k % 3) * 0.25, 0.9 + Math.sin(a) * (0.75 - (k % 3) * 0.2), cy + Math.cos(a) * (0.75 - (k % 3) * 0.2), 0.16, 0.26, 0.16, a), '#d9dee3'); } break;
    case 'icefall':
      for (let k = 0; k < 13; k++) { const a = k * 2.4, d = 0.12 + (k / 13) * 0.75, h = 2.3 - d * 1.7 + (k % 3) * 0.2; b.add(SPIKE, matrixAt(cx + Math.cos(a) * d, h / 2, cy + Math.sin(a) * d, 0.55, h, 0.5, a), ['#7fd0f5', '#b9ebff', '#5cb4e4'][k % 3], 0.45); } break;
    case 'valve':
      box(0, 0, 0, W - 0.1, 0.25, H - 0.1, '#4a5058'); tube(0, 0.25, 0, 0.9, 0.9, '#7a4a86'); tube(0, 0.6, 0, 1.15, 0.14, '#5b3566'); tube(0, 1.15, 0, 0.16, 0.4, '#a9b0b8');
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, e = a + Math.PI / 6; rod([Math.cos(a) * 0.72, 1.5, Math.sin(a) * 0.72], [Math.cos(e) * 0.72, 1.5, Math.sin(e) * 0.72], 0.12, '#d8434f'); if (k % 3 === 0) rod([0, 1.5, 0], [Math.cos(a) * 0.72, 1.5, Math.sin(a) * 0.72], 0.08, '#d8434f'); }
      for (const z of [-0.7, 0.7]) rod([-0.9, 0.4, z], [0.9, 0.4, z], 0.26, '#565d66'); break;
    case 'clock':
      tube(0, 0, 0, 0.7, 0.2, '#30363d'); tube(0, 0.2, 0, 0.18, 1.35, '#30363d'); box(0, 1.5, 0, 0.8, 0.8, 0.34, '#22272d'); for (const z of [-0.18, 0.18]) { b.add(WHEEL, matrixAt(cx, 1.9, cy + z, 0.66, 0.66, 0.03), '#fff6dc'); } box(0, 1.9, 0.205, 0.04, 0.25, 0.02, '#14171a', 0, 0); box(0.08, 1.88, 0.205, 0.18, 0.04, 0.02, '#14171a', 0, 0); break;
    default: throw new Error(`no drawing for landmark ${m.kind}`);
  }
}
