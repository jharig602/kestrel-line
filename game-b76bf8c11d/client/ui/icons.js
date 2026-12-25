/** Item pictures, drawn rather than stored. One small canvas per item, made once. */

import { itemDef, RARITY } from '../../shared/items/registry.js';

import { touchLayout } from '../touch.js';
export const CELL = touchLayout ? Math.max(30, Math.min(40, Math.floor(Math.max(innerWidth, innerHeight) / 20))) : 42;
const cache = new Map();
export const RARITY_COLOUR = ['#8b98a6', '#62b583', '#5c9be6', '#bd7ff0', '#ffb23e'];
export { RARITY };

const GUNS = {
  'smg-pipit':[.62,'#a0aea9','#507461',.21,0], 'carbine-rime':[.87,'#8a949a','#dbbd84',.13,0],
  'shotgun-bell':[.9,'#c19958','#985034',0,0], 'rifle-signal':[.96,'#a1a6ac','#a4452e',.12,0],
  'carbine-switch':[.79,'#929597','#7e8555',.39,0],
  'pistol-mk3': [0.5, '#8b939c', '#4b4039', 0, 1], 'smg-rattle': [0.66, '#847c70', '#5a4a3a', 0.34, 0], 'smg-cutter': [0.68, '#8b939c', '#454c54', 0.32, 0],
  'carbine-line': [0.82, '#8b939c', '#8a5f3c', 0.2, 0], 'carbine-marker': [0.84, '#7f8891', '#56624a', 0.3, 0], 'rifle-kestrel': [0.92, '#8b939c', '#9a6b42', 0.18, 0],
  'rifle-drift': [0.86, '#7f8891', '#8a5f3c', 0.36, 0], 'rifle-registrar': [0.93, '#d0b060', '#6b3a30', 0.18, 0], 'shotgun-farm': [0.84, '#8f867a', '#96683c', 0, 0], 'shotgun-drover': [0.88, '#8b939c', '#6b5138', 0, 0],
};

function gun(g, W, H, [len, metal, wood, mag, pistol]) {
  const y = H * 0.44, x0 = W * (0.5 - len / 2), L = W * len, t = Math.max(4, Math.min(H * 0.15, 11));
  g.fillStyle = wood;
  if (pistol) { g.fillRect(x0 + L * 0.05, y, L * 0.24, H * 0.42); g.fillStyle = metal; g.fillRect(x0, y - t * 0.7, L, t * 1.5); return; }
  g.beginPath(); g.moveTo(x0, y - t * 0.3); g.lineTo(x0 + L * 0.25, y - t * 0.6); g.lineTo(x0 + L * 0.25, y + t * 0.6); g.lineTo(x0, y + t * 1.8); g.fill();
  g.fillRect(x0 + L * 0.27, y + t * 0.4, L * 0.06, t * 2.1); g.fillRect(x0 + L * 0.5, y - t * 0.1, L * 0.24, t * 0.95);
  g.fillStyle = metal; g.fillRect(x0 + L * 0.24, y - t * 0.7, L * 0.3, t * 1.4); g.fillRect(x0 + L * 0.5, y - t * 0.45, L * 0.5, t * 0.45); g.fillRect(x0 + L * 0.93, y - t * 0.95, L * 0.02, t * 0.6);
  if (mag) { g.save(); g.translate(x0 + L * 0.42, y + t * 0.6); g.rotate(-0.16); g.fillRect(0, 0, L * 0.075, H * mag); g.restore(); }
}

const box = (g, x, y, w, h, c, r = 2) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const line = (g, pts, c, w = 3) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };

/** Drawn in a unit space: 0..1 across the item, scaled to its footprint. */
const LOOT = {
  'l-fuse':g=>{box(g,7,16,28,10,'#b9ae84');box(g,12,15,18,12,'#eee9de');line(g,[[20,16],[20,26]],'#dc6325',2);},
  'l-meter':g=>{box(g,16,5,52,32,'#756b53');box(g,20,9,30,22,'#e4d4b3');line(g,[[35,28],[43,13]],'#b33421',2);disc(g,59,21,6,'#1d2022');},
  'l-crystal':g=>{box(g,13,6,16,22,'#86bfb9',6);for(const x of [17,25])box(g,x,27,2,10,'#e5bb67');},
  'l-seal':g=>{line(g,[[12,22],[10,8],[28,6],[30,18]],'#a68758',2);disc(g,21,24,12,'#858985');disc(g,21,24,8,'#444e52');box(g,17,23,8,2,'#cbba86');},
  'l-wrench':g=>{box(g,17,20,8,55,'#dc7730');disc(g,21,18,12,'#a2a6a6');box(g,16,4,10,14,'#242728');},
  'l-whistle':g=>{box(g,8,14,30,9,'#b2c2d1');disc(g,15,22,10,'#b6c7ce');disc(g,15,22,6,'#62737c');},
  'l-mittens':g=>{for(const x of [10,23]){box(g,x,7,12,27,'#b6533a',6);box(g,x,27,12,5,'#f1ce99');box(g,x-3,15,6,10,'#913929');}},
  'l-cocoa':g=>{box(g,9,4,24,34,'#7f392c');box(g,9,10,24,14,'#e8bc77');disc(g,21,17,5,'#632a21');},
  'l-flask':g=>{box(g,10,14,22,61,'#74835b',6);box(g,12,6,18,13,'#a6b3b7');box(g,10,60,22,8,'#364e3d');},
  'l-spool':g=>{box(g,21,6,42,30,'#9e6738');for(let i=0;i<10;i++)box(g,26+i*3.3,8,3,26,'#282e37');},
  'l-tape': (g, w, h) => { g.strokeStyle = '#3c6f9a'; g.lineWidth = w * 0.18; g.beginPath(); g.arc(w / 2, h / 2, w * 0.24, 0, 7); g.stroke(); },
  'l-screws': (g, w, h) => { box(g, w * 0.2, h * 0.35, w * 0.6, h * 0.42, '#a07b48'); for (let i = 0; i < 4; i++) line(g, [[w * (0.28 + i * 0.14), h * 0.35], [w * (0.3 + i * 0.13), h * 0.2]], '#c9d0d6', 2.5); },
  'l-pliers': (g, w, h) => { line(g, [[w * 0.3, h * 0.82], [w * 0.5, h * 0.45], [w * 0.62, h * 0.18]], '#c0452f', 5); line(g, [[w * 0.7, h * 0.82], [w * 0.5, h * 0.45], [w * 0.4, h * 0.18]], '#a9b3bd', 5); },
  'l-hose': (g, w, h) => { g.strokeStyle = '#5b626a'; g.lineWidth = 6; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.34, h * 0.24, 0, 0, 7); g.stroke(); disc(g, w * 0.16, h / 2, 5, '#c9a24a'); },
  'l-drill': (g, w, h) => { box(g, w * 0.2, h * 0.32, w * 0.42, h * 0.22, '#c4853a'); box(g, w * 0.26, h * 0.5, w * 0.16, h * 0.32, '#30353b'); box(g, w * 0.62, h * 0.4, w * 0.24, h * 0.06, '#c9d0d6'); },
  'l-motor': (g, w, h) => { box(g, w * 0.18, h * 0.26, w * 0.52, h * 0.5, '#4f7a6a', 8); for (let i = 0; i < 5; i++) box(g, w * (0.24 + i * 0.09), h * 0.26, 3, h * 0.5, '#33524a', 0); box(g, w * 0.7, h * 0.46, w * 0.16, h * 0.1, '#c9d0d6'); },
  'l-repairkit': (g, w, h) => { box(g, w * 0.1, h * 0.28, w * 0.8, h * 0.46, '#7a5a3a', 6); for (let i = 0; i < 5; i++) line(g, [[w * (0.2 + i * 0.14), h * 0.3], [w * (0.2 + i * 0.14), h * 0.6]], '#c9d0d6', 3); },
  'l-battery': (g, w, h) => { box(g, w * 0.26, h * 0.28, w * 0.48, h * 0.54, '#d8b24a'); box(g, w * 0.26, h * 0.28, w * 0.48, h * 0.16, '#2c3036'); box(g, w * 0.36, h * 0.18, w * 0.08, h * 0.1, '#c9d0d6'); box(g, w * 0.56, h * 0.18, w * 0.08, h * 0.1, '#c9d0d6'); },
  'l-wires': (g, w, h) => { for (const [r, c] of [[0.32, '#b5522f'], [0.24, '#c96a3f'], [0.16, '#d98a5a']]) { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.ellipse(w / 2, h / 2, w * r, h * r * 0.8, 0.4, 0, 7); g.stroke(); } },
  'l-valve': (g, w, h) => { g.fillStyle = 'rgba(255,190,110,.75)'; g.beginPath(); g.roundRect(w * 0.32, h * 0.14, w * 0.36, h * 0.52, w * 0.18); g.fill(); line(g, [[w * 0.42, h * 0.6], [w * 0.5, h * 0.3], [w * 0.58, h * 0.6]], '#7a3b1c', 2); box(g, w * 0.32, h * 0.64, w * 0.36, h * 0.16, '#30353b'); },
  'l-radio': (g, w, h) => { box(g, w * 0.14, h * 0.28, w * 0.72, h * 0.54, '#56624a', 4); disc(g, w * 0.34, h * 0.55, w * 0.14, '#2c3036'); box(g, w * 0.56, h * 0.4, w * 0.22, h * 0.1, '#ffcf7a'); disc(g, w * 0.66, h * 0.66, 5, '#c9d0d6'); line(g, [[w * 0.76, h * 0.28], [w * 0.86, h * 0.06]], '#c9d0d6', 2); },
  'l-circuit': (g, w, h) => { box(g, w * 0.16, h * 0.2, w * 0.68, h * 0.6, '#2c7a55'); box(g, w * 0.36, h * 0.36, w * 0.28, h * 0.26, '#15181b'); for (let i = 0; i < 4; i++) box(g, w * (0.22 + i * 0.15), h * 0.7, 3, h * 0.08, '#e3c46a', 0); },
  'l-crypto': (g, w, h) => { box(g, w * 0.18, h * 0.12, w * 0.64, h * 0.76, '#262b33', 4); box(g, w * 0.28, h * 0.2, w * 0.44, h * 0.16, '#5dffb0'); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) disc(g, w * (0.34 + x * 0.16), h * (0.5 + y * 0.12), 3, '#9aa7b4'); },
  'l-soap': (g, w, h) => box(g, w * 0.2, h * 0.36, w * 0.6, h * 0.34, '#d9c9e0', 8),
  'l-matches': (g, w, h) => { box(g, w * 0.24, h * 0.3, w * 0.52, h * 0.42, '#b9402f'); box(g, w * 0.24, h * 0.62, w * 0.52, h * 0.1, '#4a3a2e', 0); },
  'l-tin': (g, w, h) => { box(g, w * 0.26, h * 0.22, w * 0.48, h * 0.6, '#c9d0d6', 5); box(g, w * 0.26, h * 0.34, w * 0.48, h * 0.32, '#a5502f', 0); },
  'l-coffee': (g, w, h) => { box(g, w * 0.26, h * 0.2, w * 0.48, h * 0.64, '#5a3a24', 3); disc(g, w / 2, h * 0.52, w * 0.13, '#e8d8b8'); },
  'l-brandy': (g, w, h) => { box(g, w * 0.3, h * 0.36, w * 0.4, h * 0.54, '#a5592a', 5); box(g, w * 0.42, h * 0.12, w * 0.16, h * 0.26, '#7d421e'); box(g, w * 0.3, h * 0.52, w * 0.4, h * 0.2, '#e8d8b8', 0); },
  'l-watch': (g, w, h) => { box(g, w * 0.42, h * 0.08, w * 0.16, h * 0.84, '#5a4030'); disc(g, w / 2, h / 2, w * 0.24, '#d8b24a'); disc(g, w / 2, h / 2, w * 0.18, '#f4efe0'); line(g, [[w / 2, h / 2], [w / 2, h * 0.38]], '#222', 2); line(g, [[w / 2, h / 2], [w * 0.6, h * 0.54]], '#222', 2); },
  'l-chain': (g, w, h) => { for (let i = 0; i < 7; i++) { const a = i / 6 * Math.PI; g.strokeStyle = '#e8c04a'; g.lineWidth = 3; g.beginPath(); g.arc(w / 2 - Math.cos(a) * w * 0.28, h * 0.32 + Math.sin(a) * h * 0.36, 4.5, 0, 7); g.stroke(); } },
  'l-icon': (g, w, h) => { box(g, w * 0.18, h * 0.12, w * 0.64, h * 0.76, '#d8b24a'); box(g, w * 0.25, h * 0.18, w * 0.5, h * 0.64, '#6b2430', 0); disc(g, w / 2, h * 0.38, w * 0.15, '#f0cf70'); disc(g, w / 2, h * 0.39, w * 0.09, '#c79a7a'); g.fillStyle = '#28507a'; g.beginPath(); g.moveTo(w * 0.32, h * 0.82); g.quadraticCurveTo(w / 2, h * 0.36, w * 0.68, h * 0.82); g.fill(); },
  'l-goldbar': (g, w, h) => { g.fillStyle = '#e8c04a'; g.beginPath(); g.moveTo(w * 0.16, h * 0.7); g.lineTo(w * 0.28, h * 0.36); g.lineTo(w * 0.72, h * 0.36); g.lineTo(w * 0.84, h * 0.7); g.fill(); box(g, w * 0.36, h * 0.46, w * 0.28, h * 0.1, '#b28a28', 0); },
  'l-kestrel': (g, w, h) => { g.fillStyle = '#c98a3c'; g.beginPath(); g.moveTo(w * 0.5, h * 0.14); g.quadraticCurveTo(w * 0.62, h * 0.3, w * 0.94, h * 0.3); g.quadraticCurveTo(w * 0.7, h * 0.46, w * 0.58, h * 0.62); g.lineTo(w * 0.5, h * 0.88); g.lineTo(w * 0.42, h * 0.62); g.quadraticCurveTo(w * 0.3, h * 0.46, w * 0.06, h * 0.3); g.quadraticCurveTo(w * 0.38, h * 0.3, w * 0.5, h * 0.14); g.fill(); disc(g, w * 0.5, h * 0.24, 2.5, '#20160a'); },
  'l-saline': (g, w, h) => { box(g, w * 0.28, h * 0.14, w * 0.44, h * 0.58, 'rgba(190,225,240,.85)', 6); line(g, [[w / 2, h * 0.72], [w / 2, h * 0.9]], '#9ac8dc', 2); box(g, w * 0.36, h * 0.3, w * 0.28, h * 0.12, '#3f7fa8', 0); },
  'l-antibiotic': (g, w, h) => { box(g, w * 0.32, h * 0.3, w * 0.36, h * 0.54, '#d07a30', 4); box(g, w * 0.3, h * 0.18, w * 0.4, h * 0.14, '#f0f2f4', 2); box(g, w * 0.32, h * 0.48, w * 0.36, h * 0.2, '#f0f2f4', 0); },
  'l-micro': (g, w, h) => { line(g, [[w * 0.4, h * 0.2], [w * 0.56, h * 0.52]], '#c9d0d6', 11); line(g, [[w * 0.62, h * 0.36], [w * 0.74, h * 0.6], [w * 0.62, h * 0.78]], '#56606a', 7); box(g, w * 0.24, h * 0.78, w * 0.54, h * 0.09, '#30353b'); box(g, w * 0.38, h * 0.62, w * 0.28, h * 0.05, '#8b98a6'); },
  'l-powder': (g, w, h) => { box(g, w * 0.24, h * 0.24, w * 0.52, h * 0.58, '#4d5638', 5); box(g, w * 0.4, h * 0.14, w * 0.2, h * 0.12, '#c9a24a'); disc(g, w / 2, h * 0.54, w * 0.11, '#d8b24a'); },
  'l-plate': (g, w, h) => { g.fillStyle = '#7f8a94'; g.beginPath(); g.moveTo(w * 0.3, h * 0.12); g.lineTo(w * 0.7, h * 0.12); g.lineTo(w * 0.84, h * 0.32); g.lineTo(w * 0.84, h * 0.86); g.lineTo(w * 0.16, h * 0.86); g.lineTo(w * 0.16, h * 0.32); g.fill(); line(g, [[w * 0.3, h * 0.4], [w * 0.5, h * 0.56], [w * 0.44, h * 0.74]], '#454d55', 2); },
  'l-optics': (g, w, h) => { box(g, w * 0.24, h * 0.2, w * 0.52, h * 0.6, '#3d463c', 5); disc(g, w * 0.5, h * 0.36, w * 0.17, '#7fd0f0'); disc(g, w * 0.5, h * 0.64, w * 0.12, '#c0452f'); },
  'l-warhead': (g, w, h) => { g.fillStyle = '#6a7450'; g.beginPath(); g.moveTo(w * 0.5, h * 0.06); g.quadraticCurveTo(w * 0.76, h * 0.24, w * 0.74, h * 0.5); g.lineTo(w * 0.74, h * 0.88); g.lineTo(w * 0.26, h * 0.88); g.lineTo(w * 0.26, h * 0.5); g.quadraticCurveTo(w * 0.24, h * 0.24, w * 0.5, h * 0.06); g.fill(); box(g, w * 0.26, h * 0.5, w * 0.48, h * 0.07, '#e8c04a', 0); box(g, w * 0.34, h * 0.64, w * 0.32, h * 0.15, '#2b3028'); },
  'l-tags': (g, w, h) => { box(g, w * 0.26, h * 0.34, w * 0.34, h * 0.48, '#a9b3bd', 7); box(g, w * 0.42, h * 0.28, w * 0.34, h * 0.48, '#cdd5dc', 7); line(g, [[w * 0.58, h * 0.32], [w * 0.4, h * 0.08], [w * 0.7, h * 0.1]], '#7f8a94', 1.5); for (let i = 0; i < 3; i++) box(g, w * 0.49, h * (0.44 + i * 0.09), w * 0.2, 1.6, '#5f6a74', 0); },
};

const TYPE = {
  magazine: (g, w, h, d) => {
    const metal = GUNS[d.gunId][1];
    g.save(); g.translate(w * .43, h * .43); g.rotate(-.17);
    box(g,-w*.17,-h*.34,w*.34,h*.64,'#232932');
    box(g,-w*.14,-h*.31,w*.28,h*.57,metal);
    for (const x of [-.08,.04]) box(g,x*w,-h*.25,w*.04,h*.42,'#373e47',1);
    box(g,-w*.195,h*.22,w*.39,h*.075,'#171e27',1);
    box(g,-w*.15,-h*.35,w*.3,h*.05,'#d6ae71',1);
    g.restore();
  },
  ammo: (g, w, h, d) => {
    const shell = d.id.startsWith('12g'), hot = /ap$|steel|slug/.test(d.id), soft = /hollow|hp$/.test(d.id), tr = /tracer/.test(d.id);
    for (let i = 0; i < 3; i++) { const x = w * (0.2 + i * 0.22), y = h * 0.26; if (shell) { box(g, x, y, w * 0.16, h * 0.4, hot ? '#3c5f9a' : '#b9402f', 3); box(g, x, y + h * 0.38, w * 0.16, h * 0.12, '#d8b24a', 0); } else { const tall = d.id.startsWith('762') ? 0 : d.id.startsWith('545') ? 0.05 : 0.14; g.fillStyle = hot ? '#30353b' : soft ? '#c96a3f' : tr ? '#4fb56e' : '#c98a4a'; g.beginPath(); g.moveTo(x, h * (0.36 + tall)); g.quadraticCurveTo(x + w * 0.06, h * (0.16 + tall), x + w * 0.12, h * (0.36 + tall)); g.fill(); box(g, x, h * (0.36 + tall), w * 0.12, h * (0.4 - tall), '#d8b24a', 1); } }
  },
  med: (g, w, h, d) => {
    const c = { 'med-bandage': '#efe9da', 'med-tourniquet': '#d0702a', 'med-splint': '#a9b3bd', 'med-tin': '#d9dee0', 'med-field': '#3f7a5a', 'med-surgery': '#4a6f8f', 'med-pills': '#e3c46a', 'med-stim': '#58c8e0' }[d.id];
    if (d.id === 'med-stim') { box(g, w * 0.4, h * 0.2, w * 0.2, h * 0.5, c, 3); line(g, [[w / 2, h * 0.7], [w / 2, h * 0.9]], '#c9d0d6', 2); box(g, w * 0.32, h * 0.12, w * 0.36, h * 0.09, '#30353b'); return; }
    if (d.id === 'med-tourniquet') { g.strokeStyle = c; g.lineWidth = w * 0.13; g.beginPath(); g.arc(w / 2, h * 0.54, w * 0.24, 0, 7); g.stroke(); box(g, w * 0.24, h * 0.18, w * 0.52, h * 0.1, '#22262b'); return; }
    if (d.id === 'med-splint') { box(g, w * 0.3, h * 0.12, w * 0.14, h * 0.76, c); box(g, w * 0.56, h * 0.12, w * 0.14, h * 0.76, c); box(g, w * 0.22, h * 0.3, w * 0.56, h * 0.1, '#efe9da', 0); box(g, w * 0.22, h * 0.6, w * 0.56, h * 0.1, '#efe9da', 0); return; }
    if (d.id === 'med-pills') { box(g, w * 0.3, h * 0.28, w * 0.4, h * 0.56, c, 5); box(g, w * 0.28, h * 0.16, w * 0.44, h * 0.14, '#f0f2f4', 2); return; }
    box(g, w * 0.12, h * 0.2, w * 0.76, h * 0.64, c, 5);
    const s = Math.min(w, h); const k = d.id === 'med-field' || d.id === 'med-surgery' ? '#eef2f0' : '#2f9e6b'; box(g, w / 2 - s * 0.055, h * 0.52 - s * 0.19, s * 0.11, s * 0.38, k, 0); box(g, w / 2 - s * 0.19, h * 0.52 - s * 0.055, s * 0.38, s * 0.11, k, 0);
  },
  body: (g, w, h, d) => {
    const c = { 'rig-canvas': '#9a865a', 'rig-scout': '#667652', 'rig-linesman': '#4d6070', 'rig-quartermaster': '#434b55', 'rig-revetment': '#343a42' }[d.id];
    g.fillStyle = c; g.beginPath(); g.moveTo(w * 0.22, h * 0.1); g.lineTo(w * 0.38, h * 0.1); g.quadraticCurveTo(w * 0.5, h * 0.26, w * 0.62, h * 0.1); g.lineTo(w * 0.78, h * 0.1); g.lineTo(w * 0.8, h * 0.36); g.lineTo(w * 0.86, h * 0.46); g.lineTo(w * 0.84, h * 0.88); g.lineTo(w * 0.16, h * 0.88); g.lineTo(w * 0.14, h * 0.46); g.lineTo(w * 0.2, h * 0.36); g.fill();
    for (let i = 0; i < 3; i++) box(g, w * (0.21 + i * 0.205), h * 0.56, w * 0.17, h * 0.22, 'rgba(0,0,0,.28)', 3);
    if (d.id !== 'rig-canvas') box(g, w * 0.32, h * 0.3, w * 0.36, h * 0.2, 'rgba(255,255,255,.1)', 2);
    if (d.id === 'rig-revetment') { box(g, w * 0.04, h * 0.16, w * 0.17, h * 0.28, c, 6); box(g, w * 0.79, h * 0.16, w * 0.17, h * 0.28, c, 6); }
  },
  helmet: (g, w, h, d) => { const c = { 'helm-liner': '#877c64', 'helm-signals': '#667652', 'helm-breaker': '#434b55' }[d.id]; g.fillStyle = c; g.beginPath(); g.arc(w / 2, h * 0.56, w * 0.34, Math.PI, 0); g.lineTo(w * 0.86, h * 0.68); g.lineTo(w * 0.14, h * 0.68); g.fill(); if (d.id === 'helm-breaker') box(g, w * 0.24, h * 0.56, w * 0.52, h * 0.22, 'rgba(120,200,230,.5)', 4); else line(g, [[w * 0.22, h * 0.68], [w * 0.42, h * 0.88], [w * 0.6, h * 0.86], [w * 0.78, h * 0.68]], '#30353b', 3); },
  backpack: (g, w, h, d) => { const c = { 'bag-sling': '#8d7a59', 'bag-day': '#5d6b56', 'bag-line': '#52616f', 'bag-freight': '#7a6245' }[d.id]; box(g, w * 0.16, h * 0.16, w * 0.68, h * 0.72, c, 10); box(g, w * 0.16, h * 0.16, w * 0.68, h * 0.24, 'rgba(0,0,0,.22)', 10); box(g, w * 0.26, h * 0.54, w * 0.48, h * 0.24, 'rgba(0,0,0,.24)', 5); box(g, w * 0.46, h * 0.34, w * 0.08, h * 0.14, '#d8b24a', 1); if (d.id === 'bag-freight') { box(g, w * 0.07, h * 0.08, w * 0.05, h * 0.84, '#a9b3bd'); box(g, w * 0.88, h * 0.08, w * 0.05, h * 0.84, '#a9b3bd'); } },
  mod: (g, w, h, d) => { if (d.id === 'mod-can') { box(g, w * 0.1, h * 0.34, w * 0.72, h * 0.32, '#3a4048', 5); box(g, w * 0.82, h * 0.42, w * 0.09, h * 0.16, '#8b98a6'); } else if (d.id === 'mod-brake') { box(g, w * 0.2, h * 0.36, w * 0.6, h * 0.28, '#6a737d', 4); for (let i = 0; i < 3; i++) box(g, w * (0.3 + i * 0.16), h * 0.36, 4, h * 0.28, '#1c2025', 0); } else if (d.id === 'mod-reflex') { box(g, w * 0.24, h * 0.62, w * 0.52, h * 0.16, '#3a4048'); g.strokeStyle = '#59626c'; g.lineWidth = 5; g.strokeRect(w * 0.32, h * 0.24, w * 0.36, h * 0.38); disc(g, w / 2, h * 0.43, 3, '#ff5040'); } else { box(g, w * 0.12, h * 0.36, w * 0.76, h * 0.22, '#2c3238', 4); box(g, w * 0.08, h * 0.28, w * 0.2, h * 0.38, '#3a4048', 4); box(g, w * 0.76, h * 0.3, w * 0.16, h * 0.34, '#3a4048', 4); box(g, w * 0.45, h * 0.24, w * 0.1, h * 0.14, '#59626c'); box(g, w * 0.36, h * 0.58, w * 0.28, h * 0.12, '#59626c'); } },
  key: (g, w, h) => { g.strokeStyle = '#e3c46a'; g.lineWidth = 4; g.beginPath(); g.arc(w * 0.34, h * 0.34, w * 0.14, 0, 7); g.stroke(); line(g, [[w * 0.44, h * 0.44], [w * 0.78, h * 0.78]], '#e3c46a', 4); line(g, [[w * 0.66, h * 0.66], [w * 0.74, h * 0.56]], '#e3c46a', 3); line(g, [[w * 0.76, h * 0.76], [w * 0.84, h * 0.66]], '#e3c46a', 3); },
  doc: (g, w, h) => { g.save(); g.translate(w / 2, h / 2); g.rotate(-0.1); box(g, -w * 0.27, -h * 0.35, w * 0.54, h * 0.7, '#e2d9bf', 1); for (let i = 0; i < 6; i++) box(g, -w * 0.2, -h * 0.25 + i * h * 0.09, w * (i % 3 === 2 ? 0.22 : 0.4), 1.8, '#6d6656', 0); disc(g, w * 0.13, h * 0.22, 5, 'rgba(170,40,40,.8)'); g.restore(); },
};

export function icon(id) {
  if (cache.has(id)) return cache.get(id);
  const d = itemDef(id), k = 2, W = d.w * CELL, H = d.h * CELL, c = document.createElement('canvas');
  c.width = W * k; c.height = H * k;
  const g = c.getContext('2d'); g.scale(k, k);
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 5; g.shadowOffsetY = 2;
  if (d.type === 'weapon') gun(g, W, H, GUNS[id] || GUNS['carbine-line']); else (LOOT[id] || TYPE[d.type] || ((q, w, h) => box(q, w * 0.2, h * 0.2, w * 0.6, h * 0.6, '#777')))(g, W, H, d);
  finishIcon(g, W, H, d.type);
  const url = c.toDataURL();
  cache.set(id, url);
  return url;
}
// Model wear, seams and bevels at inventory scale without fetching a texture per item.
function finishIcon(g, w, h, type) {
  if (!['weapon','backpack','body','helmet'].includes(type)) return;
  g.save();
  g.shadowColor='transparent';
  g.globalCompositeOperation='source-atop';
  const shade = g.createLinearGradient(0, h*.15, 0, h*.87);
  for (const [f,c] of [[0,'#fff6cc55'],[.34,'#fffde321'],[.5,'#18191a40'],[.62,'#10121470'],[1,'#04060999']]) shade.addColorStop(f,c);
  g.fillStyle=shade; g.fillRect(0,0,w,h);
  if (type==='helmet') {
    const shine = g.createRadialGradient(w*.34,h*.31,1,w*.42,h*.4,w*.42);
    shine.addColorStop(0,'#ffe5ab5e');shine.addColorStop(1,'#06080caa');
    g.fillStyle=shine;g.fillRect(0,0,w,h);
    box(g,0,h*.59,w,3,'#27231d',0);box(g,w*.55,h*.58,10,4,'#c47732',0);
  } else if (type==='weapon') {
    for (let j=0;j<6;j++) box(g,w*(.53+j*.022),h*.435,1.1,h*.08,'#1a1c1fbb',0);
    box(g,0,h*.39,w,1,'#f5eecc94',0);box(g,w*.31,h*.43,w*.12,2.4,'#212327',1);
    for(let j=0;j<3;j++) box(g,w*.26,h*(.43+j*.04),w*.03,.8,'#362618a8',0);
    box(g,w*.47,h*.48,2,2,'#e2d1b2',1);
  } else {
    for (const x of [.29,.71]) {
      box(g,w*x-4,0,8,h,'#272414a0',0);box(g,w*x-2,0,4,h,'#c4af8061',0);
      box(g,w*x-5,h*.47,10,8,'#302c22',2);box(g,w*x-3,h*.47+1,6,3,'#a49672',1);
    }
    for(let j=0;j<12;j++) box(g,w*(.20+j*.05),h*.75,w*.025,1,'#e9ca975a',0);
  }
  for(let j=0;j<w*h*.25;j++){
    g.fillStyle=j%2?'#fff6c929':'#04091533';
    g.fillRect((j*71.61)%w,(j*j*13.18)%h,1,.7);
  }
  g.restore();
}

// A broadside view for the workbench. Keep the inventory palette and show
// the actual fitted parts, including an empty magazine well.
export function previewGun(item) {
  const c = document.createElement('canvas'); c.width = 680; c.height = 270;
  const g = c.getContext('2d'), [len, metal, wood, mag, pistol] = GUNS[item.id];
  const L = pistol ? 300 : 585 * len, x = (650 - L) / 2, y = 116;
  const dark = '#18202a', steel = '#4a5965';
  g.translate(x,y); g.scale(L/480, pistol ? 1.3 : 1);
  if (!pistol) {
    box(g, 8,-15,135,42,wood,5); box(g,0,-17,14,68,dark);
    box(g,15,15,46,28,wood); box(g,42,-22,83,10,wood);
    box(g,115,-13,48,28,steel); box(g,267,-15,205,13,steel);
    box(g,255,-19,122,37,wood,5);
    for(let i=0;i<7;i++) box(g,270+i*14,-13,7,18,dark);
    box(g,405,-30,9,22,steel); box(g,455,-19,25,20,metal);
  }
  const left = pistol ? 28 : 137, right = pistol ? 474 : 264;
  box(g,left,-26,right-left,49,steel,4); box(g,left,-26,right-left,27,metal,4);
  box(g,left+5,-24,right-left-10,3,'#bbc3c4');
  box(g,right-65,-17,48,12,dark);
  box(g,left+39,20,48,28,dark,9); box(g,left+45,21,35,19,'#404a4c',8);
  g.save();g.translate(left+18,15);g.rotate(.25);
  box(g,-5,0,pistol?66:30,68,wood,6);
  for(let i=0;i<5;i++)box(g,0,14+9*i,pistol?50:21,3,dark);
  g.restore();
  if (mag && item.magazine !== null) {
    g.save(); g.translate(230,22); g.rotate(-.15);
    const height = 26 + mag * 158;
    box(g,-15,0,34,height,steel); box(g,-18,height-4,40,7,metal);
    for (let i=0;i<3;i++) box(g,-10+i*9,5,4,height-15,dark);
    g.restore();
  }
  if (item.mods?.optic) {
    const scope = item.mods.optic.id === 'mod-scope';
    box(g,167,-36,68,12,dark);
    box(g,scope?130:182,-64,scope?145:42,30,steel,5);
    if (scope) { box(g,128,-70,25,40,dark); box(g,253,-71,28,42,dark); }
    else box(g,189,-58,28,18,'#a45345');
  }
  if(item.mods?.muzzle) {
    const can = item.mods.muzzle.id === 'mod-can';
    box(g,472,-24,can?82:34,30,can?'#44505a':metal,4);
    for(let j=0;j<3;j++) box(g,478+j*9,-21,4,24,dark);
  }
  return c;
}
