import {grenadeArt} from './grenadeArt.js';
import { stockArt } from '../render/stockArt.js';
import { studioLight } from '../render/itemFinish.js';
function studioURL(c,type) {
  studioLight(c,type);
  return c.toDataURL();
}
import { gearTiles } from './gearIcons.js';
import { artwork, artPending, whenPainted, painted, gearReady, paintGear } from './lootArt.js';
import { keepsakes } from './keepsakes.js';
import { gearArt } from './gearArt.js';
/** Item pictures, drawn rather than stored. One small canvas per item, made once. */

import { itemDef, RARITY } from '../../shared/items/registry.js';

import { hasEquipment } from '../render/equipment.js';
import { drawThumbnail } from './thumbnail.js';
import { modelKey } from './armory.js';
import { finishes } from './fieldModels.js';
import { touchLayout } from '../touch.js';
/** How big a square is. On a touch screen the ten columns of the stash have to fit across it, however it is held. */
export const cellFor = (w, hh, touch) => (touch ? Math.max(28, Math.min(40, Math.floor(Math.max(w, hh) / 20), Math.floor((w - 38) / 10))) : 42);
export let CELL = cellFor(globalThis.innerWidth, globalThis.innerHeight, touchLayout);
const cache = new Map();
const room = () => document.documentElement.style?.setProperty?.('--stash', `${CELL * 10 + 20}px`);
/** Turned, folded or unfolded: everything is measured again, and `redraw` puts it on the page. Not while somebody types, as that closes the keyboard. */
export function watchCell(redraw) {
  window.addEventListener('resize', () => {
    const n = cellFor(innerWidth, innerHeight, touchLayout); if (n === CELL || document.activeElement?.tagName === 'INPUT') return;
    CELL = n; cache.clear(); room(); redraw();
  });
}
room();
export const RARITY_COLOUR = ['#8b98a6', '#62b583', '#5c9be6', '#bd7ff0', '#ffb23e'];
export { RARITY };

const box = (g, x, y, w, h, c, r = 2) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const line = (g, pts, c, w = 3) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };

/** Drawn in a unit space: 0..1 across the item, scaled to its footprint. */
/** A small stack of somebody's notes, and a coin with a letter on it. */
function bill(g, w, h, edge, paper, sign) {
  for (const [y, t] of [[0.12, -0.12], [0.08, 0.1], [0, 0]]) { g.save(); g.translate(w / 2, h * (0.5 + y)); g.rotate(t); box(g, -w * 0.42, -h * 0.24, w * 0.84, h * 0.48, edge, 2); box(g, -w * 0.37, -h * 0.19, w * 0.74, h * 0.38, paper, 1); g.restore(); }
  disc(g, w / 2, h / 2, h * 0.15, edge); letter(g, w, h, sign, paper, 0.26);
}
function coin(g, w, h, rim, face, sign, ink = '#5d430f') { disc(g, w / 2, h / 2, w * 0.42, rim); disc(g, w / 2, h / 2, w * 0.36, face); letter(g, w, h, sign, ink, 0.5); }
function letter(g, w, h, sign, ink, size) { g.fillStyle = ink; g.font = `800 ${h * size}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(sign, w / 2, h * 0.52); }

const LOOT = {
  ...keepsakes({ box, disc, line }),
  'l-fuse':g=>{box(g,7,16,28,10,'#b9ae84');box(g,12,15,18,12,'#eee9de');line(g,[[20,16],[20,26]],'#dc6325',2);},
  'l-meter':g=>{box(g,16,5,52,32,'#756b53');box(g,20,9,30,22,'#e4d4b3');line(g,[[35,28],[43,13]],'#b33421',2);disc(g,59,21,6,'#1d2022');},
  'l-crystal':g=>{box(g,13,6,16,22,'#86bfb9',6);for(const x of [17,25])box(g,x,27,2,10,'#e5bb67');},
  'l-seal':g=>{line(g,[[12,22],[10,8],[28,6],[30,18]],'#a68758',2);disc(g,21,24,12,'#858985');disc(g,21,24,8,'#444e52');box(g,17,23,8,2,'#cbba86');},
  'l-wrench':g=>{box(g,17,20,8,55,'#dc7730');disc(g,21,18,12,'#a2a6a6');box(g,16,4,10,14,'#242728');},
  'l-whistle':g=>{box(g,8,14,30,9,'#b2c2d1');disc(g,15,22,10,'#b6c7ce');disc(g,15,22,6,'#62737c');},
  'l-mittens':g=>{for(const x of [10,23]){box(g,x,7,12,27,'#b6533a',6);box(g,x,27,12,5,'#f1ce99');box(g,x-3,15,6,10,'#913929');}},
  'l-cocoa':g=>{box(g,9,4,24,34,'#7f392c');box(g,9,10,24,14,'#e8bc77');disc(g,21,17,5,'#632a21');},
  'l-water':g=>{disc(g,20,23,14,'#6d7a52');disc(g,20,23,10,'#808e61');box(g,16,3,8,8,'#2c3136');line(g,[[7,15],[4,6],[15,5]],'#4a3b2a',2);},
  'l-rusks':g=>{for(const [x,y] of [[7,8],[12,14],[8,21]]){box(g,x,y,22,11,'#8a5a2e',5);box(g,x+2,y+1,18,6,'#c08c4e',3);}},
  'l-peaches':g=>{box(g,10,7,20,28,'#c3cad0',4);box(g,10,13,20,16,'#e79a3f',0);disc(g,20,21,5,'#f7c873');},
  'l-flask':g=>{box(g,10,14,22,61,'#74835b',6);box(g,12,6,18,13,'#a6b3b7');box(g,10,60,22,8,'#364e3d');},
  'l-spool':g=>{box(g,21,6,42,30,'#9e6738');for(let i=0;i<10;i++)box(g,26+i*3.3,8,3,26,'#282e37');},
  'l-tape': g => {
    for (const [y,colour,size] of [[24,'#193956',10],[19,'#5ca7d7',10],[19,'#f2d5a9',3]]) {
      g.beginPath();g.ellipse(20,y,size===3?9:13, size===3?6:9,-.33,0,7);
      g.strokeStyle=colour;g.lineWidth=size;g.stroke();
    }
    line(g,[[31,25],[38,31]],'#4489c3',5);
  },
  'l-screws': g => {
    box(g,6,13,29,22,'#84512c'); box(g,6,9,29,15,'#c49755');
    box(g,8,11,25,10,'#543a24');
    for(let i=0;i<5;i++) {
      const x=9+5*i, y=8+i%3*3;
      line(g,[[x,y],[x+3,20]],'#adbdc4',2.5);
      line(g,[[x-2,y],[x+2,y-1]],'#ebebd9',2);
    }
    box(g,6,19,29,5,'#ddae74');box(g,12,24,16,8,'#f1dfaa',1);
    line(g,[[15,28],[25,28]],'#5e4635',1.8);
  },
  'l-pliers': (g, w, h) => { line(g, [[w * 0.3, h * 0.82], [w * 0.5, h * 0.45], [w * 0.62, h * 0.18]], '#c0452f', 5); line(g, [[w * 0.7, h * 0.82], [w * 0.5, h * 0.45], [w * 0.4, h * 0.18]], '#a9b3bd', 5); },
  'l-hose': (g, w, h) => { g.strokeStyle = '#5b626a'; g.lineWidth = 6; g.beginPath(); g.ellipse(w / 2, h / 2, w * 0.34, h * 0.24, 0, 0, 7); g.stroke(); disc(g, w * 0.16, h / 2, 5, '#c9a24a'); },
  'l-drill': g => {
    box(g,17,35,16,33,'#434851',5); box(g,12,14,42,30,'#303743',7);
    box(g,11,18,38,22,'#eda237',6);box(g,19,43,9,21,'#ce751f');
    box(g,11,62,31,12,'#393d43',3);box(g,13,64,27,3,'#ffb534');
    for(let i=0;i<4;i++)box(g,15,21+i*4,12,2,'#553620');
    box(g,50,19,12,20,'#81888a');box(g,60,23,7,12,'#34383a');
    box(g,66,27,13,4,'#dfe4e4');disc(g,39,29,6,'#3d454a');disc(g,39,29,2,'#b5c3c4');
  },
  'l-motor': g => {
    box(g,13,25,47,38,'#558b80',10); box(g,18,60,42,6,'#29464a');
    box(g,26,16,21,11,'#407978');box(g,26,16,21,3,'#96c0af');
    for(let i=0;i<6;i++) box(g,20+i*6,25,3,37,'#2d5157',1);
    box(g,53,28,11,32,'#a0b6af',5);box(g,63,37,6,14,'#39434a');
    box(g,68,41,11,6,'#e2e7df');box(g,10,32,6,23,'#c26c35',3);
  },
  'l-repairkit': (g, w, h) => { box(g, w * 0.1, h * 0.28, w * 0.8, h * 0.46, '#7a5a3a', 6); for (let i = 0; i < 5; i++) line(g, [[w * (0.2 + i * 0.14), h * 0.3], [w * (0.2 + i * 0.14), h * 0.6]], '#c9d0d6', 3); },
  'l-battery': (g, w, h) => { box(g, w * 0.26, h * 0.28, w * 0.48, h * 0.54, '#d8b24a'); box(g, w * 0.26, h * 0.28, w * 0.48, h * 0.16, '#2c3036'); box(g, w * 0.36, h * 0.18, w * 0.08, h * 0.1, '#c9d0d6'); box(g, w * 0.56, h * 0.18, w * 0.08, h * 0.1, '#c9d0d6'); },
  'l-wires': g => {
    for(const [y,c] of [[24,'#9e4729'],[21,'#ffad66'],[18,'#ce602c']]) {
      g.beginPath();g.ellipse(20,y,15,10,.37,0,7);g.strokeStyle=c;g.lineWidth=4;g.stroke();
    }
    line(g,[[12,6],[8,17]],'#333e4b',6);line(g,[[27,27],[23,36]],'#f0d7a7',6);
    line(g,[[31,18],[37,6]],'#ec9f60',2);
  },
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
  usd: (g, w, h) => bill(g, w, h, '#6f9468', '#dfe8d2', '$'),
  eur: (g, w, h) => bill(g, w, h, '#5f83b4', '#dfe6f0', '\u20ac'),
  'l-doge': (g, w, h) => coin(g, w, h, '#a8852f', '#e2c15c', '\u00d0'),
  'l-btc': (g, w, h) => { coin(g, w, h, '#b86410', '#f7931a', '', '#fff6e6'); g.save(); g.translate(w / 2, h / 2); g.rotate(0.24);
    // Drawn, as not every machine has the letter.
    g.fillStyle = '#fff6e6'; g.font = `800 ${h * 0.5}px system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('B', 0, h * 0.03);
    for (const x of [-0.08, 0.03]) for (const y of [-0.27, 0.19]) g.fillRect(w * x, h * y, w * 0.05, h * 0.1); g.restore(); },
  'l-eth': (g, w, h) => {
    disc(g, w / 2, h / 2, w * 0.42, '#8d97a8'); disc(g, w / 2, h / 2, w * 0.36, '#dfe5ee');
    const f = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](w * x, h * y)); g.fill(); };
    f('#6f7fd0', [0.5, 0.18], [0.5, 0.58], [0.31, 0.5]); f('#46539c', [0.5, 0.18], [0.69, 0.5], [0.5, 0.58]); f('#6f7fd0', [0.5, 0.63], [0.5, 0.82], [0.31, 0.55]); f('#46539c', [0.5, 0.63], [0.69, 0.55], [0.5, 0.82]);
  },
  'l-bonds': (g, w, h) => {
    for (const [x, y] of [[0.1, 0.12], [0.13, 0.18], [0.16, 0.24]]) { box(g, w * x, h * y, w * 0.72, h * 0.58, '#cdbf94', 1); box(g, w * x + 2, h * y + 2, w * 0.72 - 4, h * 0.58 - 4, '#f1e8cd', 0); }
    for (let i = 0; i < 4; i++) box(g, w * 0.24, h * (0.36 + i * 0.09), w * (i % 2 ? 0.4 : 0.32), 1.8, '#7b6c4d', 0);
    disc(g, w * 0.76, h * 0.64, h * 0.12, '#a8322b'); disc(g, w * 0.76, h * 0.64, h * 0.07, '#cf5a4c');
  },
  'l-crest': (g, w, h) => {
    box(g, w * 0.41, h * 0.12, w * 0.18, h * 0.36, '#5b3621', 4); disc(g, w / 2, h * 0.17, w * 0.13, '#7a4a2d');
    box(g, w * 0.3, h * 0.46, w * 0.4, h * 0.14, '#e8c04a', 2); box(g, w * 0.2, h * 0.58, w * 0.6, h * 0.2, '#c99a2f', 3); box(g, w * 0.2, h * 0.58, w * 0.6, h * 0.06, '#f3d877', 2); box(g, w * 0.24, h * 0.78, w * 0.52, h * 0.08, '#a8322b', 2);
  },
  'l-egg': (g, w, h) => {
    const e = (c, s) => { g.fillStyle = c; g.beginPath(); g.ellipse(w / 2, h * 0.44, w * s, h * s * 0.72, 0, 0, 7); g.fill(); };
    box(g, w * 0.3, h * 0.78, w * 0.4, h * 0.08, '#e8c04a', 2); box(g, w * 0.22, h * 0.85, w * 0.56, h * 0.06, '#b98a2c', 2);
    e('#8fb6cf', 0.44); e('#cfe6f2', 0.38); box(g, w * 0.22, h * 0.52, w * 0.56, h * 0.09, '#fff', 5);
    for (const [x, y] of [[0.3, 0.44], [0.46, 0.4], [0.6, 0.45]]) { box(g, w * x, h * y, w * 0.12, h * 0.1, '#54697c', 0); box(g, w * x + 1.5, h * y + 3, 2.5, 3, '#ffd27a', 0); }
    line(g, [[w * 0.1, h * 0.62], [w * 0.5, h * 0.67], [w * 0.9, h * 0.62]], '#e8c04a', 3); disc(g, w * 0.36, h * 0.27, w * 0.06, '#ffffffcc');
  },
  'l-violin': (g, w, h) => {
    box(g, w * 0.03, h * 0.14, w * 0.94, h * 0.72, '#33231d', 12); box(g, w * 0.05, h * 0.18, w * 0.9, h * 0.64, '#6d2230', 10);
    const e = (x, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(w * x, h / 2, w * r, h * r * 1.75, 0, 0, 7); g.fill(); };
    for (const [d, c] of [[0.012, '#5d2b12'], [0, '#a85a24']]) { e(0.24, 0.12 + d, c); e(0.4, 0.095 + d, c); box(g, w * 0.24, h * (0.38 - d), w * 0.16, h * (0.24 + 2 * d), c, 0); }
    box(g, w * 0.44, h * 0.46, w * 0.38, h * 0.08, '#1d1714', 1); box(g, w * 0.82, h * 0.43, w * 0.07, h * 0.14, '#7a431f', 3); box(g, w * 0.2, h * 0.44, w * 0.02, h * 0.12, '#e8d7ae', 0);
    line(g, [[w * 0.16, h / 2], [w * 0.84, h / 2]], '#e9dfc8', 1.2); line(g, [[w * 0.1, h * 0.24], [w * 0.88, h * 0.24]], '#c9a86b', 2);
  },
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
  grenade: (g,w,h,d) => {
    const frag=d.id==='g-frag', smoke=d.id==='g-smoke', band=frag?'#ff9d48':smoke?'#76e1d0':'#ffdb59';
    g.save(); g.translate(w*.5,h*.52); g.rotate(-.28); g.scale(w/40,h/40);
    const metal=g.createLinearGradient(-10,0,10,0);
    [frag?'#35412f':'#303a42',frag?'#95a578':'#b4c4cc','#46524d','#1b2428'].forEach((c,i)=>metal.addColorStop(i/3,c));
    box(g,-5,-15,10,8,'#404849',2);
    box(g,-10,-10,20,25,metal,frag?9:3);
    box(g,-9,-6,18,3,band,1);
    for(let y=0;y<12;y+=5) box(g,-8,y,16,1.6,'#1822259c',1);
    if(frag) for(let x=-4;x<8;x+=5) box(g,x,-2,1,14,'#202c25a8',.5);
    line(g,[[-5,-15],[6,-15],[12,-7],[12,5]],'#ced4cd',2);
    g.strokeStyle='#ebcb83'; g.lineWidth=1.4; g.beginPath(); g.arc(-8,-13,4,0,Math.PI*2); g.stroke(); g.restore();
  },
  magazine: (g,w,h,d) => {
    const xl=d.extended, y=xl?30:25, width=d.gunId.startsWith('pistol')?12:17;
    const band='#'+finishes[d.gunId][1].toString(16).padStart(6,'0');
    g.save();g.translate(17,4);g.rotate(-.23);
    const x=-width/2;
    box(g,x+1,0,width-2,4,'#d4a55e');box(g,x,3,width,y-2,'#222c35');
    box(g,x+1,4,width-2,y-5,'#828c92');box(g,x+2,5,width-5,y-6,'#45535d');
    for(let i=0;i<2;i++) box(g,x+3+i*(width-7),7,2,y-10,'#1a222d',1);
    box(g,x,5,width,4,band,0);
    box(g,x,5,width,1,'#ffffff7a',0);
    if(xl) box(g,x,11,width,4,'#ffac3c',0);
    box(g,x-1,y-3,width+2,4,xl?'#f29021':'#1c242a',1);g.restore();
  },
  ammo: (g,w,h,d) => {
    const shell=/^(12g|20g)-/.test(d.id), short=d.id.startsWith('9mm'), heavy=d.id.startsWith('762');
    const tip=/ap$|steel/.test(d.id)?'#283644':/tracer/.test(d.id)?'#71ee86':/hollow/.test(d.id)?'#eb5638':'#cf7845';
    const size=shell?10:short||heavy?8:6, top=short?18:shell?9:heavy?5:8;
    g.save();g.translate(21,20);g.rotate(-.17);
    for(const x of [-size-1,0,size+1]) {
      const y=top-20+(x===0?-1:1), l=x-size/2;
      const brass=g.createLinearGradient(l,0,l+size,0);
      ['#88502b','#ffdf88','#d59443','#865029'].forEach((c,i)=>brass.addColorStop(i/3,c));
      if(shell) {
        box(g,l,y,size,18,/slug/.test(d.id)?'#5a93d2':'#cf4833',2);
        box(g,l+2,y+1,1,16,'#fff6db8c',0);box(g,l,7,size,5,brass,0);
      } else {
        box(g,l+1,y-1,size-2,10,tip,short?2:4);
        box(g,l+1,y+5,size-2,6,brass,1);
        box(g,l,y+(short?4:8),size,12-y-(short?4:8),brass,1);
      }
      box(g,l,10,size,1,'#653719',0);box(g,l-.4,12,size+.8,1.3,'#f2c473',0);
    }
    g.restore();
  },
  med: (g, w, h, d) => {
    const c = { 'med-bandage': '#efe9da', 'med-tourniquet': '#d0702a', 'med-splint': '#a9b3bd', 'med-tin': '#d9dee0', 'med-field': '#3f7a5a', 'med-surgery': '#4a6f8f', 'med-pills': '#e3c46a', 'med-dressings': '#e6dcc4', 'med-pouch': '#a8854f', 'med-case': '#c4cfca', 'med-satchel': '#8a5438', 'med-mend': '#74805a', 'med-survival': '#46525f', 'med-stim': '#58c8e0' }[d.id];
    if (d.id === 'med-bandage') {
      box(g,6,12,29,20,'#d5cbb6',5);
      for(let x=10;x<34;x+=4) box(g,x,14,1,16,'#938d827a');
      box(g,14,12,11,20,'#469c88');disc(g,33,22,8,'#faf0d9');disc(g,33,22,4,'#958267');
      box(g,16,21,7,2,'#fff');box(g,18.5,18.5,2,7,'#fff');return;
    }
    if (d.id === 'med-stim') { box(g, w * 0.4, h * 0.2, w * 0.2, h * 0.5, c, 3); line(g, [[w / 2, h * 0.7], [w / 2, h * 0.9]], '#c9d0d6', 2); box(g, w * 0.32, h * 0.12, w * 0.36, h * 0.09, '#30353b'); return; }
    if (d.id === 'med-tourniquet') { g.strokeStyle = c; g.lineWidth = w * 0.13; g.beginPath(); g.arc(w / 2, h * 0.54, w * 0.24, 0, 7); g.stroke(); box(g, w * 0.24, h * 0.18, w * 0.52, h * 0.1, '#22262b'); return; }
    if (d.id === 'med-kick') {                              // a fat syringe with an orange cap
      g.save(); g.translate(w / 2, h / 2); g.rotate(Math.PI / 4); const s = w;
      box(g, -s * 0.09, -s * 0.24, s * 0.18, s * 0.42, '#e9eef0', 2); box(g, -s * 0.09, -s * 0.04, s * 0.18, s * 0.22, '#d8463a', 1); box(g, -s * 0.13, -s * 0.28, s * 0.26, s * 0.05, '#4b555e', 1);
      box(g, -s * 0.025, -s * 0.4, s * 0.05, s * 0.13, '#8d989f', 0); box(g, -s * 0.09, -s * 0.43, s * 0.18, s * 0.05, '#4b555e', 1); box(g, -s * 0.05, s * 0.18, s * 0.1, s * 0.14, '#ff9a3d', 1); g.restore(); return;
    }
    if (d.id === 'med-defib') {                             // a yellow case, its screen, and two paddles
      box(g, w * 0.12, h * 0.26, w * 0.76, h * 0.6, '#d9a92f', 6); box(g, w * 0.12, h * 0.72, w * 0.76, h * 0.14, '#00000030', 5); box(g, w * 0.34, h * 0.14, w * 0.32, h * 0.13, '#30363c', 4); box(g, w * 0.4, h * 0.19, w * 0.2, h * 0.08, '#0c1117', 2);
      box(g, w * 0.19, h * 0.34, w * 0.36, h * 0.24, '#10241f', 2); const y = h * 0.46; line(g, [[w * 0.21, y], [w * 0.29, y], [w * 0.33, y - h * 0.08], [w * 0.38, y + h * 0.07], [w * 0.42, y], [w * 0.53, y]], '#63f0a4', 1.8);
      for (const x of [0.62, 0.75]) { box(g, w * x, h * 0.35, w * 0.09, h * 0.24, '#c4483b', 2); box(g, w * x + 1.5, h * 0.31, w * 0.09 - 3, h * 0.06, '#30363c', 1); }
      disc(g, w * 0.25, h * 0.66, w * 0.032, '#c4483b'); disc(g, w * 0.35, h * 0.66, w * 0.032, '#3fae6c'); return;
    }
    if (d.id === 'med-splint') { box(g, w * 0.3, h * 0.12, w * 0.14, h * 0.76, c); box(g, w * 0.56, h * 0.12, w * 0.14, h * 0.76, c); box(g, w * 0.22, h * 0.3, w * 0.56, h * 0.1, '#efe9da', 0); box(g, w * 0.22, h * 0.6, w * 0.56, h * 0.1, '#efe9da', 0); return; }
    if (d.id === 'med-pills') { box(g, w * 0.3, h * 0.28, w * 0.4, h * 0.56, c, 5); box(g, w * 0.28, h * 0.16, w * 0.44, h * 0.14, '#f0f2f4', 2); return; }
    box(g, w * 0.12, h * 0.2, w * 0.76, h * 0.64, c, 5);
    box(g,w*.14,h*.23,w*.72,h*.04,'#ffffff66');
    box(g,w*.12,h*.71,w*.76,h*.07,'#060d1655');
    for(const x of [.18,.72]) {
      box(g,w*x,h*.19,w*.1,h*.65,'#151e2888');
      box(g,w*x-1,h*.52,w*.1+2,5,'#a3a399');
    }
    const s = Math.min(w, h), k = ['med-field', 'med-surgery', 'med-satchel', 'med-survival', 'med-mend'].includes(d.id) ? '#eef2f0' : '#2f9e6b';
    if (d.fixes?.includes('blacked')) {                     // a limb, bound up: it mends what a cross cannot
      line(g, [[w / 2 - s * 0.17, h * 0.52 + s * 0.17], [w / 2 + s * 0.17, h * 0.52 - s * 0.17]], k, s * 0.12);
      for (const [x, y] of [[-0.2, 0.12], [-0.12, 0.2], [0.2, -0.12], [0.12, -0.2]]) disc(g, w / 2 + s * x, h * 0.52 + s * y, s * 0.075, k);
      line(g, [[w / 2 - s * 0.07, h * 0.52 - s * 0.07], [w / 2 + s * 0.07, h * 0.52 + s * 0.07]], '#cf4f3a', s * 0.09);
    } else { box(g, w / 2 - s * 0.055, h * 0.52 - s * 0.19, s * 0.11, s * 0.38, k, 0); box(g, w / 2 - s * 0.19, h * 0.52 - s * 0.055, s * 0.38, s * 0.11, k, 0); }
    // Better ones say so: a stud for each level.
    for (let i = 0; i < (d.level || 0); i++) box(g, w * 0.5 + (i - (d.level - 1) / 2) * 6 - 2, h * 0.77, 4, 3, '#ffc56b', 1);
  },
  body:gearArt, helmet:gearArt, backpack:gearArt,
  mod: (g, w, h, d) => {
    if (d.id==='mod-prism') {
      box(g,9,24,23,6,'#353c47');box(g,6,13,30,13,'#657787');
      box(g,4,11,8,17,'#8996a2');box(g,32,12,5,15,'#68e1ed');
      box(g,14,9,9,6,'#454c55');
    } else if (d.id==='mod-hush') {
      box(g,9,14,24,14,'#6f8070');box(g,32,16,5,10,'#b6bcb1');
      for(let i=0;i<3;i++) box(g,12+i*4,14,2,14,'#2a3836',0);
    } else if (d.slot==='laser') { box(g,w*.11,h*.36,w*.71,h*.29,'#545d63'); box(g,w*.78,h*.4,w*.12,h*.18,'#ff6347'); }
    else if (d.slot==='grip') { box(g,w*.2,h*.17,w*.6,h*.18,'#87939a'); box(g,w*.34,h*.3,w*.32,h*(d.id==='mod-grip' ? .55 : .3),'#695343'); }
    else if (d.slot==='stock') { box(g,w*.09,h*.25,w*.16,h*.55,'#839099'); box(g,w*.2,h*.3,w*.72,h*.24,d.id==='mod-wire'?'#78818b':'#6d7853'); }
    else if (d.id === 'mod-can' || d.id==='mod-hush') { box(g, w * 0.1, h * 0.34, w * 0.72, h * 0.32, '#3a4048', 5); box(g, w * 0.82, h * 0.42, w * 0.09, h * 0.16, '#8b98a6'); } else if (d.id === 'mod-brake') { box(g, w * 0.2, h * 0.36, w * 0.6, h * 0.28, '#6a737d', 4); for (let i = 0; i < 3; i++) box(g, w * (0.3 + i * 0.16), h * 0.36, 4, h * 0.28, '#1c2025', 0); } else if (d.id === 'mod-reflex') { box(g, w * 0.24, h * 0.62, w * 0.52, h * 0.16, '#3a4048'); g.strokeStyle = '#59626c'; g.lineWidth = 5; g.strokeRect(w * 0.32, h * 0.24, w * 0.36, h * 0.38); disc(g, w / 2, h * 0.43, 3, '#ff5040'); } else { box(g, w * 0.12, h * 0.36, w * 0.76, h * 0.22, '#2c3238', 4); box(g, w * 0.08, h * 0.28, w * 0.2, h * 0.38, '#3a4048', 4); box(g, w * 0.76, h * 0.3, w * 0.16, h * 0.34, '#3a4048', 4); box(g, w * 0.45, h * 0.24, w * 0.1, h * 0.14, '#59626c'); box(g, w * 0.36, h * 0.58, w * 0.28, h * 0.12, '#59626c'); } },
  cash: (g) => {
    for (const [x, y, c] of [[5, 9, '#7d9a78'], [8, 13, '#8fae88'], [4, 17, '#a3c199']]) { box(g, x, y, 32, 16, c, 1); box(g, x + 2, y + 2, 28, 12, '#dfe6cf', 0); disc(g, x + 16, y + 8, 4.5, c); }
    box(g, 17, 16, 6, 18, '#c9a35a', 0);
  },
  case: (g, w, h, d) => {
    const [body, lid, mark] = { 'case-rounds': ['#5c6640', '#737f52', '#e0c46a'], 'case-med': ['#b9c0bd', '#d5dad6', '#c2463d'], 'case-value': ['#4a525c', '#626c78', '#d9b36a'], 'case-junk': ['#6a5a45', '#83715a', '#b9c2c8'], 'case-guest': ['#5b3f63', '#76557f', '#f0cf73'], 'case-guns': ['#4d5844', '#626f56', '#c9c3a6'], 'case-tags': ['#2f3b45', '#465764', '#cdd5dc'], 'case-trunk': ['#6b4b30', '#83603f', '#c9a35a'] }[d.id] || ['#59616a', '#707a85', '#ccd2d6'];
    box(g, w * .06, h * .2, w * .88, h * .68, body, 4); box(g, w * .06, h * .2, w * .88, h * .22, lid, 4);
    for (const x of [.24, .7]) box(g, w * x, h * .36, w * .06, h * .15, '#c8cfd4', 1);
    line(g, [[w * .4, h * .2], [w * .42, h * .12], [w * .58, h * .12], [w * .6, h * .2]], '#2c3238', 3);
    if (d.id === 'case-med') { box(g, w * .46, h * .52, w * .08, h * .28, mark, 0); box(g, w * .36, h * .62, w * .28, h * .08, mark, 0); }
    else if (d.id === 'case-value') { disc(g, w * .5, h * .66, h * .11, mark); disc(g, w * .5, h * .66, h * .05, body); }
    else if (d.id === 'case-guest') { const c = w * .5, m = h * .66, R = h * .15; g.fillStyle = mark; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * .45 : R; g.lineTo(c + Math.cos(a) * r, m + Math.sin(a) * r); } g.closePath(); g.fill(); }
    else if (d.id === 'case-junk') { disc(g, w * .5, h * .67, h * .13, mark); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; disc(g, w * .5 + Math.cos(a) * h * .14, h * .67 + Math.sin(a) * h * .14, h * .035, mark); } disc(g, w * .5, h * .67, h * .055, body); }
    else if (d.id === 'case-tags') for (const x of [.25, .52]) { box(g, w * x, h * .5, w * .22, h * .32, mark, 4); disc(g, w * (x + .11), h * .57, h * .03, body); }
    else if (d.id === 'case-rounds') for (const x of [.38, .47, .56]) { box(g, w * x, h * .58, w * .055, h * .2, mark, 2); }
    else box(g, w * .3, h * .6, w * .4, h * .12, mark, 1);
  },
  wallet: (g) => {
    box(g, 9, 7, 25, 10, '#dfe6cf', 0); box(g, 11, 9, 21, 8, '#8fae88', 0);
    box(g, 4, 12, 34, 23, '#6b452c', 3); box(g, 6, 14, 30, 19, '#875a3a', 2); line(g, [[6, 23], [36, 23]], '#5a3a25', 1.5);
    box(g, 26, 19, 12, 8, '#6b452c', 2); disc(g, 31, 23, 2.2, '#d9b36a');
  },
  keyring: (g) => {
    g.strokeStyle = '#c8cfd4'; g.lineWidth = 3; g.beginPath(); g.arc(21, 14, 9, 0, 7); g.stroke();
    for (const [x, y, c] of [[10, 36, '#dcaf58'], [21, 39, '#b9c2c8'], [32, 35, '#c98b4a']]) { const a = [21 + (x - 21) * 0.5, 23]; line(g, [a, [x, y]], c, 3.5); disc(g, ...a, 3.5, c); line(g, [[x, y - 2], [x + 4, y - 3]], c, 2.5); }
  },
  key: (g,w,h,d) => {
    const [colour,letter]={
      'key-registry':['#376880','R'], 'key-pump':['#b3472e','P'], 'key-suite':['#835481','9'],
      'key-bond':['#b17b33','B'], 'key-relay':['#3d795f','L'],
    }[d.id] || ['#596573','?'];
    line(g,[[14,14],[34,34]],'#dcaf58',5);
    for(const x of [27,33]) line(g,[[x,x],[x+4,x-4]],'#eed784',3);
    disc(g,14,14,11,'#dbbb6c');disc(g,14,14,9,colour);
    g.fillStyle='#fff';g.font='bold 13px monospace';g.fillText(letter,10,19);
  },
  doc: (g,w,h,d) => {
    if(d.id==='doc-tape') {
      box(g,3,10,36,24,'#54585b');box(g,5,13,32,12,'#e7d4ae');
      box(g,5,13,32,3,'#c9532b');box(g,11,28,20,6,'#292d36');
      for(const x of [12,30]) disc(g,x,21,3,'#262d31');
      return;
    }
    g.translate(21,21);g.rotate(-.14);
    if(d.id==='doc-photo') {
      box(g,-16,-13,32,27,'#f5ead4',0);box(g,-14,-11,28,18,'#577484',0);
      for(const x of [-8,0,8]) {disc(g,x,-3,3,'#282934');box(g,x-4,0,8,7,'#272831');}
      return;
    }
    const tint={'doc-order':'#a7c4d5','doc-ledger':'#b0c6a3','doc-roll':'#d6ae82'}[d.id] || '#e2d9bf';
    box(g,-14,-15,26,32,'#745538',1);box(g,-10,-16,24,30,tint,1);
    for(let i=0;i<6;i++)box(g,-7,-12+4*i,i%3===2?10:18,1.6,'#665b4c',0);
    if(d.id==='doc-ledger') line(g,[[1,-14],[1,12]],'#b3472e',1);
    disc(g,8,9,5,'#aa2f28dd');
  },
};

// A deployment owns one short-lived worker. Only cold, model-based
// thumbnails go there. Synchronous inventory icons use the same artwork.
export function loadingIcons(){
  let worker,settle,closed=false,unsupported=typeof Worker!=='function'||typeof OffscreenCanvas!=='function';
  function stop(){
    worker?.terminate();worker=null;
    settle?.(null);settle=null;
  }
  async function next(id,item){
    if(closed)return;
    const d=itemDef(id);
    if(gearTiles.has(id)||unsupported||!(d.lineSupply||hasEquipment(id)||d.modeled||d.type==='weapon'||d.type==='mod'))return icon(id,item);
    const key=painted(id)?'art:'+id:item&&d.type==='weapon'?modelKey(item):id;
    if(cache.has(key))return cache.get(key);
    try{
      if(!worker){
        worker=new Worker(new URL('./thumbnailWorker.js',import.meta.url),{type:'module'});
        worker.onmessage=e=>{settle?.(e.data);settle=null;};
        worker.onerror=worker.onmessageerror=()=>{unsupported=true;stop();};
      }
      const cell=CELL,k=d.type==='weapon'||d.w*d.h<=2?3:2;
      const data=await new Promise(resolve=>{
        settle=resolve;
        worker.postMessage({id,item:item&&d.type==='weapon'?item:undefined,
          width:d.w*cell*k,height:d.h*cell*k,
          def:{w:d.w,h:d.h,type:d.type,lineSupply:!!d.lineSupply,modeled:!!d.modeled}});
      });
      if(closed)return;
      if(!data||cell!==CELL)return icon(id,item);
      const c=document.createElement('canvas');
      c.width=data.width;c.height=data.height;
      c.getContext('2d',{willReadFrequently:true}).putImageData(data,0,0);
      const url=c.toDataURL();
      if(cache.size>220)cache.delete(cache.keys().next().value);
      cache.set(key,url);
      return url;
    }catch{
      unsupported=true;stop();
      if(!closed)return icon(id,item);
    }
  }
  return {next,dispose(){closed=true;stop();}};
}

// Keep the slot dimensions and label while the real picture is in flight.
// Only an offline or failed sheet should expose the procedural substitute.
const waiting = id => 'data:image/svg+xml,%3Csvg%20xmlns=%22http://www.w3.org/2000/svg%22/%3E#pending-art-'+id;
export function icon(id, item) {
  const portrait=gearTiles.has(id), tile=painted(id);
  const key=portrait && gearReady(id) ? 'gear:'+id : tile ? 'art:'+id : item && itemDef(id).type==='weapon' ? modelKey(item) : id;
  if (cache.has(key)) return cache.get(key);
  if (portrait && !gearReady(id) && artPending(id)) return waiting(id);
  const d = itemDef(id), k = d.type==='weapon' || d.w*d.h<=2 ? 3 : 2, W = d.w * CELL, H = d.h * CELL, c = document.createElement('canvas');
  c.width = W * k; c.height = H * k;
  if(d.type==='grenade'){
    const ctx=c.getContext('2d',{willReadFrequently:true});
    ctx.save();ctx.translate(c.width/2,c.height/2);
    const drawn=grenadeArt(ctx,id.slice(2),Math.min(c.width,c.height));
    ctx.restore();
    if(drawn){const url=studioURL(c,d.type);cache.set(key,url);return url;}
  }
  if(portrait && paintGear(c.getContext('2d',{willReadFrequently:true}),id,c.width,c.height)){
    const url=studioURL(c,d.type);
    cache.set(key,url);
    return url;
  }
  if(drawThumbnail(c,id,item,d)){
    const url=studioURL(c,d.type)+(portrait?'#pending-art-'+id:'');
    if(d.type==='weapon'&&cache.size>220)cache.delete(cache.keys().next().value);
    cache.set(key,url);
    return url;
  }
  const g = c.getContext('2d',{willReadFrequently:true}); g.scale(k, k);
  if(stockArt(g,d,tile,W,H)){
    const url=studioURL(c,d.type)+(portrait?'#pending-art-'+id:''); cache.set(key,url); return url;
  }
  if (artPending(id)) return waiting(id);
  g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 5; g.shadowOffsetY = 2;
  // Keep every brush stroke inside the same 42-unit grid on small screens.
  const w=d.w*42, h=d.h*42;
  g.save(); g.scale(W/w,H/h);
  (LOOT[id] || TYPE[d.type] || ((q, w, h) => box(q, w * 0.2, h * 0.2, w * 0.6, h * 0.6, '#777')))(g, w, h, d);
  g.restore();
  finishIcon(g, W, H, d.type);
  const url = studioURL(c,d.type) + (portrait || artwork.has(id) ? '#pending-art-'+id : '');
  cache.set(id, url);
  return url;
}
// Model wear, seams and bevels at inventory scale without fetching a texture per item.
function finishIcon(g, w, h, type) {
  const gear = ['weapon','backpack','body','helmet'].includes(type);
  g.save();
  g.shadowColor='transparent';
  g.globalCompositeOperation='source-atop';
  const shade = g.createLinearGradient(0, h*.15, 0, h*.87);
  if (!gear) {
    shade.addColorStop(0,'#ffebc04a'); shade.addColorStop(.4,'#fff6d600');
    shade.addColorStop(.76,'#0b0f1d29'); shade.addColorStop(1,'#080f2266');
  } else for (const [f,c] of [[0,'#fff6cc55'],[.34,'#fffde321'],[.5,'#18191a40'],[.62,'#10121470'],[1,'#04060999']]) shade.addColorStop(f,c);
  g.fillStyle=shade; g.fillRect(0,0,w,h);
  // Fine woven grain on cloth and narrow edge reflections on loose kit.
  if (gear) {
    g.fillStyle='#fff2c210';
    for(let y=0;y<h;y+=2) g.fillRect(0,y,w,.6);
  } else {
    const edge=g.createLinearGradient(0,0,w,h);
    for(const [v,c] of [[0,'#fff6cf50'],[.37,'#ffffff06'],[.57,'#18212b26'],[.66,'#fff4df12'],[1,'#07132464']])edge.addColorStop(v,c);
    g.fillStyle=edge;g.fillRect(0,0,w,h);
  }
  for(let j=0;j<w*h*(gear ? .25 : .08);j++){
    g.fillStyle=j%2?'#fff6c929':'#04091533';
    g.fillRect((j*71.61)%w,(j*j*13.18)%h,1,.7);
  }
  g.restore();
}

// Replace only the temporary images. Keep open containers, drag state,
// input focus and scroll positions intact while each sheet arrives.
whenPainted(file=>{
  for(const el of document.querySelectorAll('img[src*="#pending-art-"],[style*="#pending-art-"]')) {
    const img=el.tagName==='IMG';
    const id=/#pending-art-([A-Za-z0-9_-]+)/.exec(img?el.src:el.style.backgroundImage)?.[1];
    if(!id || (gearTiles.get(id) || artwork.get(id))?.file!==file) continue;
    cache.delete(id);
    if(img) el.src=icon(id);
    else el.style.backgroundImage='url('+icon(id)+')';
  }
});
