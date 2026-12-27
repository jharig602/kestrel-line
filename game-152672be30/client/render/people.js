import { heldArt } from './weaponArt.js';
/**
 * Bodies.
 *
 * What somebody looks like is what they are wearing: the rig, helmet, bag and gun drawn here
 * are the ones in their inventory, so a glance tells you what a fight will cost and what it
 * might pay. Bodies and cloth are clay (sculpt.js), guns and buckles are boxes, and the lot is one
 * skin with independent arms, legs, weapon and magazine.
 *
 * Every body also has a ghost: a flat silhouette drawn only where something is in front of it. A
 * wall between the CAMERA and a person must never hide somebody the server says you can see.
 */

import { THREE, FLOOR_H, Builder, surface, matte, matrixAt } from './surface.js';
import { materials } from './cloth.js';
import { armLayout, makeHands, bend } from './hands.js';
import { Clay } from './sculpt.js';
import { STANCE } from '../../shared/sim/actor.js';
import { shownKind } from '../kinds.js';
import { makeRng } from '../../shared/core/rng.js';
import { angleDelta, damp } from '../../shared/core/mathx.js';

const SCALE = 1.12;

const ME = ['#3e5a52', '#33463f'];
/**
 * Locals wear whatever was on the hook: loud civilian coats, no two alike. Contractors are in
 * uniform, and vary the way soldiers do. Which it is has to read from above, at night, at a
 * glance, so the two lists share no colours: no drab on a local, nothing bright on a soldier.
 */
const COATS = ['#e0702a', '#cf3b33', '#e8b52c', '#2fa39a', '#bb4f92', '#7d55b8', '#e98a9a', '#9cc23a', '#d9552a', '#c7473f', '#f0cf6a', '#4fb6b0', '#b0398a', '#ef9a3d'];
const TRIM = ['#f2ead6', '#2b2f3a', '#e8b52c', '#cf3b33', '#4fb6b0', '#f0a7b2'];
const TROUSERS = ['#3f4658', '#4a4238', '#54463a', '#3d3a40', '#5a4632', '#39506b', '#6a5a48', '#2f3138'];
const HATS = ['#d9482f', '#f0c33c', '#e8e4da', '#e07a2c', '#3aa39b', '#a63c8c', '#7a3b2c', '#efb0ba'];
const SKIN = ['#e3b594', '#c79a7a', '#a87552', '#8a5a3c', '#6b4530', '#d8a57e'];
const HAIR = ['#2a211c', '#4b3528', '#7a5530', '#b98a4a', '#8d8a86', '#5b2f22'];
/** coat, legs, two blotches */
const UNIFORM = [['#5f6b46', '#4c5639', '#3b4430', '#7a7d55'], ['#8a7d5c', '#6f6449', '#5b5038', '#a09570'], ['#a9b0ad', '#8b9391', '#6a7270', '#c6cccb'], ['#46543f', '#38442f', '#2a3326', '#66704e'], ['#6a6f70', '#4e5355', '#3a3f41', '#868c8c'], ['#74694c', '#514a36', '#3b3626', '#4f5a3a']];
const GUARD = ['#84292c', '#2a2022', '#541a1d', '#2a2022'];
const BOSS = {
  switcher:['#b75b27','#3c3525'], reed:['#32726d','#233247'], flint:['#9e3e2e','#233247'],
  forester:['#536837','#31251b'], assay:['#c38a32','#543226'], echo:['#476579','#1d2d34'], registrar: ['#2b2f45', '#1f2233'], concierge: ['#6d1f2b', '#22191c'], warden: ['#6a4a22', '#3a2c1c'] };
const RIG = { 'rig-quay':'#587370', 'rig-canvas': '#8a7750', 'rig-scout': '#5c6a4a', 'rig-linesman': '#3c4a55', 'rig-quartermaster': '#2e343b', 'rig-revetment': '#22272d' };
const HELM = { 'helm-patrol':'#846449', 'helm-liner': '#6e6655', 'helm-signals': '#56624a', 'helm-breaker': '#2f353c' };
const BAG = { 'bag-courier':[.2,.49,.31,'#76504a'], 'bag-sling': [0.14, 0.26, 0.28, '#75654a'], 'bag-day': [0.18, 0.38, 0.31, '#4d5a49'], 'bag-line': [0.23, 0.48, 0.35, '#44505c'], 'bag-freight': [0.29, 0.62, 0.39, '#5d4c36'] };
/** Hips, chest, head, gun, both legs, both arms, then the magazine. */
const HIPS = 0, CHEST = 1, HEAD = 2, GUNS = 3, LEG = [4, 7];
const HIP_Y = 0.865, THIGH = 0.41, SHIN = 0.4, HIP_Z = 0.095;
const BIND = [[0, HIP_Y, 0], [0, 1, 0], [0.01, 1.45, 0], [0, 1.2, 0], ...[HIP_Z, -HIP_Z].flatMap((z) => [[0, HIP_Y, z], [0.012, HIP_Y - THIGH, z], [0, HIP_Y - THIGH - SHIN, z]]),
  ...Array(4).fill([0,1,0]), [0,1.2,0]];
export const BONE_COUNT = BIND.length;

/** Hard parts, and what every point of the body hangs from. */
class Body extends Builder {
  constructor() { super(); this.si = []; this.sw = []; this.bone = GUNS; this.kind = 1; }
  hang([a, b = a, k = 0]) { this.si.push(a, b, 0, 0); this.sw.push(1 - k, k, 0, 0); }
  add(...a) {
    const from = this.p.length / 3, u = this.uv.length; super.add(...a);
    for (let k = from; k < this.p.length / 3; k++) this.hang([this.bone]);
    for (let k = u; k < this.uv.length; k += 2) { this.uv[k] = this.kind; this.uv[k + 1] = 0; }
    return this;
  }
  /** A round bar between two points, for barrels, tubes and aerials. */
  bar(a, b, t, colour) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return this.add(ROUND, new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new THREE.Vector3(t, len, t)), colour);
  }
  /** As plain numbers, which is all that can cross from one thread to another. */
  arrays() { return { position: new Float32Array(this.p), normal: new Float32Array(this.n), color: new Float32Array(this.c), uv: new Float32Array(this.uv), skinWeight: new Float32Array(this.sw), skinIndex: new Uint16Array(this.si), index: this.p.length / 3 < 65535 ? new Uint16Array(this.i) : new Uint32Array(this.i) }; }
}
const WIDTH = { position: 3, normal: 3, color: 3, uv: 2, skinWeight: 4, skinIndex: 4 };
function solid(arrays) {
  const g = new THREE.BufferGeometry();
  for (const [k, n] of Object.entries(WIDTH)) g.setAttribute(k, new THREE.BufferAttribute(arrays[k], n));
  return g.setIndex(new THREE.BufferAttribute(arrays.index, 1));
}
const ROUND = new THREE.CylinderGeometry(0.5, 0.5, 1, 10);
const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** total length, metal, furniture, magazine [drop, lean, colour], and what sort of gun it is */
const GUN = {
  'carbine-rook': {len:0.711,wood:'#2d566b',metal:'#78868b',sort:'modern',mag:[0.098,.12,'#2d566b']},
  'carbine-basin': {len:0.943,wood:'#b9623e',metal:'#46434b',sort:'rifle',mag:[0.138,.12,'#b9623e']},
  'smg-spur': {len:0.641,wood:'#a08253',metal:'#413f47',sort:'wire',mag:[0.132,.12,'#a08253']},
  'smg-kite': {len:0.590,wood:'#467769',metal:'#bac4c0',sort:'short',mag:[0.146,.12,'#467769']},
  'shotgun-boar': {len:1.049,wood:'#973733',metal:'#72727b',sort:'pump'},
  'rifle-rampart': {len:0.970,wood:'#52634a',metal:'#9da494',sort:'modern',mag:[0.116,.12,'#52634a']},
  'rifle-ash': {len:1.147,wood:'#dcc599',metal:'#3e4948',sort:'rifle',mag:[0.046,.12,'#dcc599']},
  'rifle-hail': {len:0.906,wood:'#528a9d',metal:'#474d54',sort:'modern',mag:[0.160,.12,'#528a9d']},
  'revolver-torch': {len:0.233,wood:'#c7531e',metal:'#474d57',sort:'pistol',profile:'wheel'},
  'revolver-bison': {len:0.355,wood:'#393331',metal:'#a6a8a0',sort:'pistol',profile:'wheel'},
  'rifle-sleet': {len:0.929,wood:'#557484',metal:'#42474b',sort:'modern', mag: [0.142,.12,'#557484']},
  'rifle-anvil': {len:1.051,wood:'#65694c',metal:'#5a6269',sort:'modern', mag: [0.166,.12,'#65694c']},
  'rifle-spire': {len:1.020,wood:'#909770',metal:'#585b5e',sort:'modern', mag: [0.086,.12,'#909770']},
  'rifle-cirque': {len:1.112,wood:'#536971',metal:'#7fb3c4',sort:'rifle', mag: [0.064,.12,'#536971']},
  'shotgun-weir': {len:1.012,wood:'#80764a',metal:'#384044',sort:'pump'},
  'shotgun-alder': {len:0.922,wood:'#bb723c',metal:'#757d84',sort:'pump'},
  'smg-swift': {len:0.684,wood:'#3a7996',metal:'#a5b4b7',sort:'short', mag: [0.166,.12,'#3a7996']},
  'smg-shrew': {len:0.565,wood:'#ab6250',metal:'#45464a',sort:'wire', mag: [0.114,.12,'#ab6250']},
  'carbine-summit': {len:0.959,wood:'#62715a',metal:'#93a1a9',sort:'modern', mag: [0.148,.12,'#62715a']},
  'carbine-talus': {len:0.769,wood:'#bd824c',metal:'#4e555b',sort:'modern', mag: [0.124,.12,'#bd824c']},
  'smg-dart':{len:0.51,metal:'#576274',wood:'#c45e36',mag:[0.12,.1,'#282c33'],sort:'wire'},
  'smg-tug':{len:0.59,metal:'#9f9d91',wood:'#477369',mag:[0.21,.1,'#282c33'],sort:'short'},
  'carbine-slate':{len:0.77,metal:'#99aaba',wood:'#375776',mag:[0.15,.1,'#282c33'],sort:'modern'},
  'carbine-larch':{len:0.93,metal:'#545e61',wood:'#da9950',mag:[0.11,.1,'#282c33'],sort:'rifle'},
  'rifle-pike':{len:1.09,metal:'#a3b1bd',wood:'#637264',mag:[0.07,.1,'#282c33'],sort:'rifle'},
  'rifle-breakwater':{len:0.96,metal:'#bd8c4e',wood:'#4c636a',mag:[0.18,.1,'#282c33'],sort:'modern'},
  'shotgun-heath':{len:0.79,metal:'#b5b6b6',wood:'#9f4339',sort:'double'},
  'shotgun-patrol':{len:0.98,metal:'#333e4e',wood:'#586989',sort:'pump'},
  'smg-wasp':{len:.48,metal:'#42505b',wood:'#b48937',mag:[.195,.055,'#23272b'],sort:'wire'},
  'shotgun-cairn':{len:.81,metal:'#8b939a',wood:'#536349',sort:'pump'},
  'carbine-spruce':{len:.84,metal:'#70797a',wood:'#477356',mag:[.135,.08,'#29342f'],sort:'rifle'},
  'rifle-heron':{len:.9,metal:'#587593',wood:'#51463c',mag:[.17,.06,'#20272c'],sort:'rifle'},
  'smg-pipit': {len:.45,metal:'#757c76',wood:'#3d5148',mag:[.16,.07,'#252c28'],sort:'short'},
  'carbine-rime': {len:.86,metal:'#43484c',wood:'#bdac86',mag:[.115,.12,'#534936'],sort:'rifle'},
  'shotgun-bell': {len:1.01,metal:'#947241',wood:'#613626',sort:'pump'},
  'rifle-signal': {len:1.09,metal:'#373d46',wood:'#8e4333',mag:[.095,0,'#222426'],sort:'rifle'},
  'carbine-switch': {len:.82,metal:'#31353a',wood:'#6c714c',mag:[.235,.46,'#343437'],sort:'modern'},
  'revolver-wren':{len:0.206,wood:'#803954',metal:'#84868a',sort:'pistol',profile:'wheel'},
  'revolver-marshal':{len:0.315,wood:'#a76230',metal:'#b9cbd4',sort:'pistol',profile:'wheel'},
  'pistol-union':{len:0.264,wood:'#a8562b',metal:'#636d77',sort:'pistol',profile:'pistol'},
  'pistol-fjord':{len:0.284,wood:'#d46b31',metal:'#3e5460',sort:'pistol',profile:'pistol'},
  'pistol-gilt':{len:0.342,wood:'#332b2c',metal:'#d8ab58',sort:'pistol',profile:'pistol'},
  'shotgun-stub':{len:0.339,wood:'#845337',metal:'#585e63',sort:'pistol',profile:'stub'},
  'shotgun-twin':{len:0.39,wood:'#b24532',metal:'#a49884',sort:'pistol',profile:'twin'},
  'pistol-zarya':{len:0.241,wood:'#9d3030',metal:'#586986',sort:'pistol',profile:'pistol'},
  'pistol-volna':{len:0.213,wood:'#c57d36',metal:'#3c454f',sort:'pistol',profile:'pistol'},
  'pistol-jade':{len:0.267,wood:'#268676',metal:'#99a7a6',sort:'pistol',profile:'pistol'},
  'pistol-crane':{len:0.258,wood:'#bc9c6b',metal:'#485155',sort:'pistol',profile:'pistol'},
  'pistol-brno':{len:0.278,wood:'#293947',metal:'#a1b3c6',sort:'pistol',profile:'pistol'},
  'pistol-adler':{len:0.272,wood:'#707c48',metal:'#35434a',sort:'pistol',profile:'pistol'},
  'pistol-mk3': { len: 0.24, metal: '#2f3338', wood: '#3a3230', sort: 'pistol' },
  'smg-rattle': { len: 0.52, metal: '#57524a', wood: '#38342e', mag: [0.25, 0, '#3f3b35'], sort: 'wire' }, 'smg-cutter': { len: 0.5, metal: '#2a2e33', wood: '#3b4148', mag: [0.21, 0.1, '#1d2024'], sort: 'short' },
  'carbine-line': { len: 0.8, metal: '#373b40', wood: '#8a5f3a', mag: [0.17, 0.35, '#7a4a2e'], sort: 'rifle' }, 'carbine-marker': { len: 0.82, metal: '#2b2f34', wood: '#4d5746', mag: [0.19, 0.2, '#22262a'], sort: 'modern' },
  'rifle-kestrel': { len: 1.0, metal: '#33363b', wood: '#94643e', mag: [0.13, 0, '#2a2d31'], sort: 'rifle' }, 'rifle-drift': { len: 0.88, metal: '#34373b', wood: '#86583a', mag: [0.22, 0.5, '#3a3e43'], sort: 'rifle' }, 'rifle-registrar': { len: 1.06, metal: '#a08c50', wood: '#5a2f26', mag: [0.13, 0, '#8a7a4a'], sort: 'rifle' },
  'shotgun-farm': { len: 0.86, metal: '#44403a', wood: '#94643c', sort: 'double' }, 'shotgun-drover': { len: 0.92, metal: '#33363a', wood: '#6d5138', sort: 'pump' },
};

function gunInto(b, id, mods, y, z) {
  // Reuse the matching attachment silhouettes at raid camera distance.
  const shapes={'mod-mantle':'mod-midnight','mod-finch':'mod-wedge','mod-talon':'mod-fins','mod-willow':'mod-brake','mod-watch':'mod-scope',
    'mod-skate':'mod-wedge','mod-trestle':'mod-brace','mod-port':'mod-reflex','mod-alpine':'mod-scope','mod-fold':'mod-wire','mod-ash':'mod-cheek',
    'mod-rose':'mod-laser','mod-lime':'mod-fern','mod-fan':'mod-flood','mod-tower':'mod-spot',
    'mod-hollow':'mod-midnight','mod-ember':'mod-fins','mod-hook':'mod-wedge','mod-ridge':'mod-brace'};
  const mounted=mods;
  mods=mods.map(id=>shapes[id]||id);
  const g = GUN[id];
  if (!g) return 0;
  const { len, metal, wood, sort } = g, x0 = 0.3, end = x0 + len, dark = '#17191c';
  if (sort === 'pistol') {
    b.box(x0 + len/2, y - 0.012, z, len, 0.036, 0.03, metal, 0, 0);
    if(g.profile==='wheel') b.bar([x0+.06,y,z],[x0+.145,y,z],.076,metal);
    if(g.profile==='stub'||g.profile==='twin') {
      for(const dz of g.profile==='twin'?[-.021,.021]:[0]) b.bar([x0+.12,y,z+dz],[end,y,z+dz],.042,metal);
      b.box(x0+.205,y-.027,z,.134,.028,.06,wood);
    }
    b.box(x0 + 0.12, y - 0.032, z, 0.17, 0.02, 0.027, dark, 0, 0); b.limb([x0 + 0.045, y - 0.02, z], [x0 + 0.02, y - 0.13, z], 0.045, wood, 0.03);
  } else {
    const back = sort === 'short' || sort === 'wire' ? 0.14 : 0.07;
    b.box(x0 + 0.13, y - 0.045, z, 0.27, 0.075, 0.045, metal, 0, 0.2); b.box(x0 + 0.12, y + 0.028, z, 0.2, 0.014, 0.03, dark, 0, 0);
    if (mods.includes('mod-wire') || (sort === 'wire' && !mods.includes('mod-stock'))) { for (const k of [-0.014, 0.014]) b.bar([x0, y - 0.005, z + k], [back - 0.04, y - 0.02, z + k], 0.012, metal); b.limb([back - 0.04, y + 0.015, z], [back - 0.04, y - 0.1, z], 0.016, metal, 0.05); }
    else if (mods.includes('mod-stock') || sort === 'modern' || sort === 'short') { b.bar([x0, y - 0.005, z], [back, y - 0.01, z], 0.034, dark); b.limb([back + 0.02, y + 0.012, z], [back, y - 0.11, z], 0.05, wood, 0.04); }
    else { b.limb([x0 + 0.02, y - 0.02, z], [back, y - 0.05, z], 0.055, wood, 0.042); b.limb([back + 0.05, y - 0.02, z], [back - 0.005, y - 0.055, z], 0.115, wood, 0.044); }
    if (sort !== 'rifle' && sort !== 'double' && sort !== 'pump') b.limb([x0 + 0.06, y - 0.04, z], [x0 + 0.03, y - 0.14, z], 0.04, dark, 0.032);
    const hand = Math.min(0.32, len * 0.36), h0 = x0 + 0.26;
    if (sort === 'double') { for (const k of [-0.013, 0.013]) b.bar([h0, y + 0.008, z + k], [end, y + 0.008, z + k], 0.027, metal); b.box(h0 + 0.12, y - 0.035, z, 0.26, 0.036, 0.046, wood, 0, 0); }
    else if (sort === 'pump') { b.bar([h0, y + 0.012, z], [end, y + 0.012, z], 0.03, metal); b.bar([h0, y - 0.022, z], [end - 0.08, y - 0.022, z], 0.028, metal); b.bar([h0 + 0.12, y - 0.022, z], [h0 + 0.3, y - 0.022, z], 0.052, wood); }
    else {
      b.box(h0 + hand / 2, y - 0.034, z, hand, 0.06, 0.05, wood, 0, 0.2); b.bar([h0 + hand - 0.02, y, z], [end, y, z], 0.022, metal);
      if (sort === 'rifle') { b.bar([h0, y + 0.032, z], [h0 + hand + 0.03, y + 0.032, z], 0.02, metal); b.box(end - 0.06, y, z, 0.02, 0.05, 0.012, metal, 0, 0); }
      if (sort === 'modern') b.box(h0 + hand / 2, y + 0.026, z, hand, 0.012, 0.022, dark, 0, 0);
    }
    if (id==='rifle-anvil'||id==='rifle-sleet'||id==='rifle-hail') {
      b.bone=14;b.box(x0+.23,y-.105,z,.17,.16,.115,wood,0,0);b.bone=GUNS;
      b.box(x0+.24,y+.065,z,.17,.035,.035,dark,0,0);
    } else if (g.mag) { b.bone=14; const [drop, lean, c] = g.mag, mx = x0 + 0.2; b.limb([mx, y - 0.03, z], [mx + lean * 0.05, y - 0.03 - drop * 0.55, z], 0.062, c, 0.03); b.limb([mx + lean * 0.05, y - 0.02 - drop * 0.5, z], [mx + lean * 0.2, y - 0.03 - drop, z], 0.06, c, 0.029); b.bone=GUNS; }
  }
  // Ribbed slide serrations and ventilated barrel jackets.
  if(sort==='pistol'){
    for(let i=0;i<4;i++)b.box(x0+.027+i*.012,y+.021,z,.005,.006,.034,'#778182');
  }else if(len>.47){
    for(const s of [-1,1]){
      b.box(x0+.168,y+.053,z+s*.029,.162,.008,.012,'#393b36');
      b.box(x0+.137,y+.062,z+s*.03,.073,.006,.009,'#be9856');
    }
    for(let i=0;i<4;i++)b.bar([end-.084+i*.012,y,z],[end-.079+i*.012,y,z],.031,'#545856');
  }
  // Blade sights and a worn slide, visible from above even with a sidearm.
  if (sort === 'pistol') {
    b.box(x0+len/2,y+.009,z,len-.04,.009,.033,metal);
    b.box(x0+.061,y+.019,z,.032,.018,.042,dark);
    b.box(end-.023,y+.018,z,.019,.017,.015,'#ccb882');
  }
  // High-contrast details on the surfaces visible from the raid camera.
  if (sort !== 'pistol') {
    const rim=id==='rifle-registrar'||id==='shotgun-bell'?'#d4ac62':'#88979d';
    b.box(x0+.138,y+.042,z,.086,.007,.033,rim);
    b.box(x0+.133,y+.049,z,.057,.004,.024,dark);
    b.box(x0+.174,y+.017,z+.04,.036,.018,.046,rim);
    for(let j=0;j<4;j++) b.box(x0+.29+j*.044,y+.025,z,.017,.014,.059,dark);
    b.bar([end-.042,y,z],[end,y,z],.036,rim);
    if(!mods.some(m=>['mod-prism','mod-reflex','mod-scope','mod-halo'].includes(m)))
      b.box(x0+.042,y+.041,z,.026,.022,.035,metal);
  }
  // The parts are read mostly from above. Keep their outer profiles clear.
  const steel = '#829097', rail = '#414d55';
  if (mods.includes('mod-wire')) {
    b.bar([.09,y-.07,z],[.3,y,z],.018,steel);
    b.box(.095,y,z,.058,.03,.05,rail);
  } else if (mods.includes('mod-stock')) {
    b.box(.141,y-.012,z,.15,.077,.071,'#657053');
    b.box(.116,y+.032,z,.105,.018,.064,'#869073');
    b.box(.064,y-.055,z,.022,.144,.073,dark);
  }
  if (mods.includes('mod-cheek')) {
    b.box(.158,y-.01,z,.184,.06,.066,'#483c35');
    b.box(.144,y+.036,z,.128,.038,.078,'#b48852');
  }
  if (mods.includes('mod-bark')) b.limb([.63,y-.04,z],[.595,y-.163,z],.066,'#9a693e',.039);
  if (mods.includes('mod-brace')) b.limb([.635,y-.05,z],[.663,y-.198,z],.063,'#5c6c50',.047);
  if (mods.includes('mod-wedge')) b.limb([.68,y-.121,z],[.618,y-.059,z],.067,'#ac7543',.044);
  if (mods.includes('mod-grip')) {
    b.bar([.65,y-.06,z],[.64,y-.181,z],.049,dark);
    b.box(.64,y-.174,z,.06,.018,.061,rail);
  } else if (mods.includes('mod-handstop')) b.limb([.622,y-.108,z],[.69,y-.052,z],.038,rail,.042);
  const light=mods.find(m=>m==='mod-dawn'||m==='mod-spot'||m==='mod-flood');
  if (light) {
    const at=sort==='pistol' ? .422 : .61, length=light==='mod-spot' ? .14 : .095;
    b.bar([at,y,z-.057],[at+length,y,z-.057],.053,rail);
    b.bar([at+length-.04,y,z-.057],[at+length,y,z-.057],.072,dark);
    b.bar([at+length-.02,y,z-.057],[at+length+.005,y,z-.057],.074,light==='mod-spot'?'#a3cae3':'#ecbd75');
  }
  const laser=mods.find(m=>['mod-cinder','mod-laser','mod-glacier','mod-fern'].includes(m));
  if (laser) {
    const lx=sort==='pistol' ? .452:.621;
    b.box(lx,y-.013,z+.04,.102,.045,.043,rail);
    b.box(lx+.046,y-.011,z+.04,.022,.046,.045,laser==='mod-cinder'?'#ffa948':laser==='mod-glacier'?'#6ecfff':laser==='mod-fern'?'#80d466':'#dd452b');
  }
  const sight = mods.find(m=>['mod-prism','mod-scope','mod-reflex','mod-halo'].includes(m));
  if(sight) {
    b.box(.447,y+.044,z,.095,.045,.047,dark);
    if(sight==='mod-halo') {
      b.bar([.403,y+.086,z],[.492,y+.086,z],.084,rail);
      b.bar([.475,y+.086,z],[.497,y+.086,z],.087,'#cb924e');
    } else if(sight==='mod-reflex'){
      b.box(.472,y+.082,z,.023,.062,.064,rail);
      b.box(.477,y+.087,z,.026,.039,.05,'#dd6741');
    } else {
      const prism=sight==='mod-prism', u=prism ? .36:.291, v=prism ? .539:.608;
      b.bar([u,y+.088,z],[v,y+.088,z],prism ? .065:.043,rail);
      for(const x of [u,v-.048]) b.bar([x,y+.088,z],[x+.05,y+.088,z],.074,dark);
      b.box(.437,y+.122,z,.035,.026,.047,steel);
      b.bar([v-.024,y+.088,z],[v-.011,y+.088,z],.078,prism?'#62b6ca':'#bf9d58');
      b.bar([v,y+.088,z],[v+.006,y+.088,z],.062,'#33858b');
    }
  }
  let tip = end + .01;
  const muzzle=mods.find(m=>['mod-hush','mod-can','mod-brake'].includes(m));
  if(muzzle){
    const brake=muzzle==='mod-brake', hush=muzzle==='mod-hush';
    tip=end+(brake ? .06:hush ? .12:.19);
    b.bar([end-.025,y,z],[tip-.01,y,z],brake ? .047:.061,brake?steel:hush?'#566672':dark);
    for(const x of [end,tip-.042]) b.bar([x,y,z],[x+.012,y,z],brake ? .049:.064,brake?dark:steel);
  }
  if(mods.includes('mod-baffle')) {
    tip=end+.105;
    b.bar([end-.018,y,z],[tip,y,z],.06,'#405466');
    b.bar([tip-.018,y,z],[tip,y,z],.065,'#cca456');
  }
  if (mods.includes('mod-veil')||mods.includes('mod-fins')) {
    b.bar([end-.015,y,z],[end+.077,y,z],.048,rail);
    const c=mods.includes('mod-fins')?'#c09156':'#232b34';
    for(let i=0;i<3;i++)b.bar([end+i*.025,y,z],[end+.012+i*.025,y,z],.058,c);
    tip=end+.081;
  }
  if(mods.includes('mod-midnight')||mods.includes('mod-reed')) {
    const long=mods.includes('mod-midnight');
    tip=end+(long ? .218:.14);
    b.bar([end-.026,y,z],[tip,y,z],long ? .066:.05,long?'#353f52':'#737653');
    b.bar([end+.016,y,z],[end+.036,y,z],.069,long?'#7999ba':'#ba9054');
  }
  heldArt(b,id,g,mounted,y,z,GUNS,14);
  return tip;
}

const tone = new THREE.Color();
const shade = (hex, k) => `#${tone.set(hex).multiplyScalar(k).getHexString()}`;
const mix = (a, b, k) => `#${tone.set(a).lerp(new THREE.Color(b), k).getHexString()}`;
/** Bright when it was bought. Two winters ago. */
const worn = (hex, r) => mix(shade(hex, r.range(0.6, 0.82)), '#5f5a55', r.range(0.2, 0.38));
/** What webbing comes in. */
const WEBBING = ['#5a6038', '#8a7650', '#3c4042', '#6b5a3c', '#77807e', '#2f3a2c'];

const SOFT = { k: 0.07 }, SEWN = { k: 0.012 }, SKINNED = { k: 0.02, kind: 2 }, STUFF = { k: 0.02 }, HARD = { k: 0.01, kind: 1 };

/**
 * look = [id, kind, weapon, helmet, body, bag, bossId, team, mods, face, wear] as sent by the server.
 * Everything that is not gear is rolled from `face`, so everybody sees the same stranger.
 */
export function shape(look, me) {
  const kind = me ? 'me' : shownKind(look);
  const [, , gun, helm, rig, bag, boss, , mods = [], face = 0, wear = null] = look;
  const r = makeRng(face), local = kind === 'scav', soldier = kind === 'contractor' || kind === 'guard' || me;
  const [dyed, dyedLegs, coatId, legId, bootId] = wear || [];
  const shell = wear && materials(coatId), pockets = wear && materials(legId), sole = wear && materials(bootId);
  const jacket = shell?.cut ? 'coat-'+shell.cut : coatId;
  const trousers = pockets?.cut ? 'legs-'+pockets.cut : legId;
  const boots = sole?.cut ? 'feet-'+sole.cut : bootId;
  const uniform = wear ? [dyed, dyedLegs, shade(dyed, 0.68), shade(dyed, 1.24)] : kind === 'guard' ? GUARD : me ? ['#4a665d', '#3a4d46', '#2d3d38', '#5d7a6e'] : r.pick(UNIFORM);
  const coat = me || wear ? uniform[0] : boss ? BOSS[boss][0] : local ? worn(r.pick(COATS), r) : worn(uniform[0], r);
  const legs = me || wear ? uniform[1] : boss ? BOSS[boss][1] : local ? r.pick(TROUSERS) : uniform[1];
  const trim = wear ? shell.tab : r.pick(TRIM.filter((c) => c !== coat)), hat = worn(r.pick(HATS), r), skin = me ? SKIN[1] : r.pick(SKIN), hair = r.pick(HAIR);
  const cut = boss ? 'long' : local ? r.pick(['parka', 'puffer', 'anorak', 'jumper', 'overalls', 'long']) : jacket === 'coat-parka' ? 'parka' : 'plain';
  const tall = me || boss ? 1 : r.range(0.94, 1.06), wide = me || boss ? 1.02 : r.range(0.95, 1.1) + (cut === 'puffer' ? 0.03 : 0);
  const b = new Body(), t = new Clay();

  // --- the trunk, and what is worn on it ---
  const deep = shade(coat, 0.72);
  t.ball(0, 0.9, 0, 0.13, 0.14, 0.172, legs, SOFT); t.ball(0, 1.04, 0, 0.122, 0.17, 0.158, coat, SOFT);
  t.ball(0.005, 1.2, 0, 0.138, 0.19, 0.192, coat, SOFT); t.tube([-0.01, 1.335, -0.135], [-0.01, 1.335, 0.135], 0.076, 0.076, coat, { k: 0.09 });
  if (cut === 'parka') { t.slab(0, 0.86, 0, 0.3, 0.34, 0.41, 0.11, coat, { k: 0.05 }); t.ring(-0.03, 1.41, 0, 0.095, 0.105, 0.045, trim, STUFF); t.ring(0, 0.71, 0, 0.115, 0.17, 0.028, deep, SEWN); }
  if (cut === 'long') { t.slab(0, 0.78, 0, 0.29, 0.56, 0.39, 0.1, coat, { k: 0.05 }); t.slab(0.142, 0.95, 0, 0.02, 0.74, 0.025, 0.008, deep, SEWN); b.bone = CHEST; if (!rig) for (const z of [-0.055, 0.055]) for (const y of [0.96, 1.08, 1.2]) b.bar([0.13, y, z], [0.16, y, z], 0.03, trim); t.ring(0, 1.4, 0, 0.082, 0.09, 0.03, boss ? '#1b1a1e' : deep, STUFF); }
  if (cut === 'puffer') { for (const y of [0.87, 0.965, 1.06, 1.155, 1.25]) t.ring(0, y, 0, 0.1, 0.152, 0.062, y === 1.155 ? trim : coat, { k: 0.012, tall: 0.86 }); t.ring(0, 1.4, 0, 0.07, 0.08, 0.042, coat, SEWN); }
  if (cut === 'anorak') { t.slab(0.002, 1.24, 0, 0.29, 0.17, 0.405, 0.07, trim, SEWN); t.slab(0.13, 1.02, 0, 0.06, 0.13, 0.24, 0.025, deep, SEWN); t.ring(-0.03, 1.4, 0, 0.09, 0.1, 0.035, coat, STUFF); t.ring(0, 0.85, 0, 0.122, 0.165, 0.02, deep, SEWN); }
  if (cut === 'jumper') { for (const y of [1.0, 1.1, 1.2]) t.ring(0, y, 0, 0.128 + (y - 1) * 0.1, 0.168 + (y - 1) * 0.16, 0.024, trim, SEWN); t.ring(0, 1.4, 0, 0.062, 0.068, 0.03, coat, STUFF); t.ring(0, 0.88, 0, 0.12, 0.163, 0.024, deep, SEWN); }
  if (cut === 'overalls') { t.slab(0.02, 1.02, 0, 0.27, 0.36, 0.33, 0.08, legs, SEWN); for (const z of [-0.09, 0.09]) t.tube([0.125, 1.18, z], [-0.02, 1.415, z * 1.1], 0.019, 0.019, legs, SEWN); t.slab(0.155, 1.09, 0, 0.03, 0.11, 0.15, 0.012, shade(legs, 0.8), SEWN); }
  if (cut === 'plain') { t.slab(0, 0.91, 0, 0.268, 0.16, 0.355, 0.07, coat, STUFF); t.ring(0, 1.4, 0, 0.065, 0.075, 0.028, deep, STUFF); if (!wear) for (let k = 0; k < 11; k++) { const a = r.range(0, 6.28); t.ball(Math.cos(a) * 0.12, r.range(0.9, 1.33), Math.sin(a) * 0.165, r.range(0.03, 0.06), r.range(0.025, 0.05), r.range(0.035, 0.07), uniform[2 + (k & 1)], { k: 0.004 }); } }
  // Raised seams and a rolled collar stay visible behind the weapon.

  if (wear && !rig) {
    t.slab(.137,1.158,0,.022,.35,.025,.008,shell.panel,SEWN);
    for (const z of [-.088,.088]) t.slab(.118,1.21,z,.042,.103,.115,.016,coat,SEWN);
  }
  if (jacket === 'coat-parka') {
    t.ball(-.105,1.36,0,.092,.088,.165,coat,STUFF);
    t.ring(-.056,1.426,0,.116,.156,.039,shell.tab,SEWN);
  }
  // The tailor's own. A pale panel with a cross on a medic, shoulder yokes and a tool belt on a rigger.
  if (jacket === 'coat-smock') { t.slab(0, 0.83, 0, 0.29, 0.26, 0.385, 0.09, coat, { k: 0.04 }); if (!rig) { t.slab(0.15, 1.2, -0.08, 0.02, 0.09, 0.03, 0.006, '#e6e0d0', SEWN); t.slab(0.15, 1.2, -0.08, 0.02, 0.03, 0.09, 0.006, '#e6e0d0', SEWN); } }
  if (jacket==='coat-ranger') {
    t.ring(0,1.405,0,.156,.184,.042,'#2b493b',SEWN);
    t.slab(-.125,1.31,0,.112,.18,.327,.046,deep,SEWN);
    t.slab(.14,1.24,0,.035,.045,.33,.011,'#ca964e',SEWN);
  }
  if (jacket === 'coat-rigger') { t.slab(0, 1.31, 0, 0.25, 0.09, 0.4, 0.04, deep, SEWN); for (const z of [-0.15, 0.15]) t.slab(0.05, 0.9, z, 0.13, 0.11, 0.06, 0.018, '#6b5a3c', SEWN); }
  if (cut !== 'parka' && cut !== 'long' && cut !== 'puffer') { t.ring(0, 0.945, 0, 0.124, 0.165, 0.02, '#2a2521', SEWN); t.slab(0.143, 0.945, 0, 0.02, 0.04, 0.05, 0.006, '#8d8a7c', HARD); }

  if (rig) {
    const c = me ? RIG[rig] : mix(shade(RIG[rig], r.range(0.85, 1.25)), r.pick(WEBBING), soldier ? 0.6 : 0.35), pouch = shade(c, 1.18), heavy = rig !== 'rig-canvas', thick = rig === 'rig-revetment' ? 0.085 : heavy ? 0.065 : 0.045;
    for (const s of [1, -1]) { t.slab(s * 0.135, 1.2, 0, thick, 0.3, 0.27, 0.025, c, SEWN); for (const z of [-0.095, 0.095]) t.tube([s * 0.12, 1.33, z], [0, 1.42, z * 0.95], 0.024, 0.024, c, SEWN); }
    t.slab(0, 1.09, 0, 0.3, 0.13, 0.37, 0.05, shade(c, 0.88), SEWN);
    const n = me ? 3 : r.int(2, 4); for (let k = 0; k < n; k++) { const z = (k - (n - 1) / 2) * 0.29 / n, h = me ? 0.14 : r.range(0.11, 0.17), x = 0.15 + thick / 2; t.slab(x, 1.05 + h / 2 - 0.05, z, 0.055, h, 0.24 / n, 0.014, pouch, { k: 0.004 }); t.slab(x + 0.004, 1.03 + h - 0.03, z, 0.06, 0.03, 0.245 / n, 0.008, shade(c, 0.7), { k: 0.004 }); }
    for (const z of [-0.185, 0.185]) if (me || r.chance(0.7)) t.slab(0.03, 1.02, z, 0.13, 0.13, 0.055, 0.018, pouch, { k: 0.005 });
    if (heavy) { t.slab(0.14 + thick / 2, 1.26, 0.03, 0.02, 0.07, 0.13, 0.008, shade(c, 0.7), { k: 0.004 }); t.slab(0.145 + thick / 2, 1.24, -0.095, 0.04, 0.1, 0.045, 0.01, '#1f2327', { k: 0.004, kind: 1 }); }
    if (rig === 'rig-revetment') { for (const z of [-0.23, 0.23]) t.ball(0, 1.33, z, 0.1, 0.075, 0.075, c, SEWN); t.ring(0, 1.42, 0, 0.09, 0.1, 0.03, c, SEWN); t.slab(0.13, 0.86, 0, 0.05, 0.18, 0.17, 0.02, c, SEWN); }
    if (rig === 'rig-quartermaster') for (const z of [-0.12, 0, 0.12]) t.slab(0.1, 0.9, z, 0.08, 0.13, 0.095, 0.02, pouch, SEWN);
  }
  b.bone = CHEST;
  if (rig) {
    const base=RIG[rig], web=shade(base,1.6);
    for(const side of [-1,1]){
      const z=.118*side;
      b.bar([-.094,1.365,z],[.01,1.435,z],.038,web);
      b.bar([.01,1.435,z],[.133,1.345,z],.038,web);
      b.box(.058,1.407,z,.047,.025,.052,'#252a29');
      b.box(.064,1.418,z,.018,.014,.042,'#a29982');
    }
    // Shoulder radio, cable and webbing stay on the chest bone in every stance.
    if(rig!=='rig-canvas'){
      b.box(-.022,1.425,-.144,.098,.056,.064,'#232d30');
      b.box(-.018,1.455,-.143,.062,.008,.043,'#53605b');
      b.bar([-.053,1.447,-.148],[-.12,1.541,-.171],.014,'#222629');
      b.bar([.014,1.45,-.17],[.126,1.31,-.16],.015,'#222b29');
    }
    for(const s of [-1,1]){
      b.box(.018,1.442,.118*s,.04,.013,.043,me?'#c79959':'#82765c');
      b.box(-.045,1.406,.119*s,.017,.015,.045,'#353833');
    }
    const chest=rig==='rig-revetment' ? .188:.176;
    for(const z of [-.094,0,.094]) {
      b.box(chest+.02,1.114,z,.061,.087,.072,shade(base,.68));
      b.box(chest+.02,1.163,z,.065,.022,.071,web);
      b.box(chest+.053,1.117,z,.01,.058,.026,web);
    }
    // Woven loops and buckles on the upper carrier.
    for(const y of [1.218,1.259]){
      b.box(chest+.008,y,.034,.016,.019,.191,web);
      for(const z of [-.034,.022,.078])b.box(chest+.018,y,z,.008,.021,.012,shade(base,.72));
    }
    b.box(chest+.014,1.28,-.085,.056,.099,.059,'#1c2329');
    b.bar([chest+.018,1.32,-.096],[.126,1.49,-.129],.012,'#303536');
    b.box(chest+.045,1.292,-.085,.008,.026,.04,'#95a88e');
  } else if (local) {
    b.bar([-.028,1.421,-.142],[.153,1.278,-.081],.04,'#72563c');
    b.bar([.153,1.278,-.081],[.132,.944,.148],.04,'#72563c');
  }
  if (local && r.chance(0.55)) { const s = r.pick(HATS); t.ring(0.005, 1.405, 0, 0.075, 0.082, 0.036, s, { k: 0.01 }); if (r.chance(0.6)) { const z = r.range(-0.06, 0.06); t.tube([0.12, 1.37, z], [0.17, 1.12, z + 0.03], 0.03, 0.026, s, SEWN); } }
  if (soldier && !me && r.chance(0.35)) t.ring(0.005, 1.4, 0, 0.078, 0.085, 0.034, r.pick(['#8c8160', '#4a4f3c', '#77705a']), { k: 0.012 });

  if (bag) {
    const [d, h, w, c0] = BAG[bag], c = me ? c0 : mix(shade(c0, r.range(0.85, 1.3)), local ? r.pick(TROUSERS) : r.pick(WEBBING), 0.45), x = -0.15 - d / 2 - (rig ? 0.02 : 0), top = 1.4, mid = top - h / 2, dark = shade(c, 0.66);
    t.slab(x, mid, 0, d, h, w, Math.min(d, 0.2) * 0.34, c, SEWN); t.slab(x - 0.005, top - 0.03, 0, d * 1.06, 0.1, w * 1.03, 0.04, shade(c, 0.86), { k: 0.004 });
    t.slab(x - d / 2, mid - h * 0.16, 0, 0.07, h * 0.45, w * 0.66, 0.025, shade(c, 1.1), { k: 0.004 });
    for (const z of [-w * 0.27, w * 0.27]) { t.slab(x - d * 0.2, mid, z, d * 0.72, h * 1.02, 0.022, 0.008, dark, { k: 0.004 }); t.tube([-0.13, 1.33, z * 0.95], [0.02, 1.418, z * 0.95], 0.02, 0.02, dark, SEWN); t.tube([0.02, 1.418, z * 0.95], [0.13, 1.24, z * 1.1], 0.02, 0.016, dark, SEWN); }
    if (h > 0.4) for (const z of [-w / 2, w / 2]) t.slab(x, mid - h * 0.2, z, d * 0.6, h * 0.38, 0.07, 0.025, c, { k: 0.006 });
    if (!me && r.chance(0.45)) { const roll = local ? r.pick(COATS) : r.pick(['#5b5a43', '#7c7354', '#474c44']); t.tube([x, top + 0.055, -w / 2 - 0.03], [x, top + 0.055, w / 2 + 0.03], 0.062, 0.062, roll, { k: 0.004 }); for (const z of [-0.09, 0.09]) t.tube([x - 0.001, top + 0.055, z], [x + 0.001, top + 0.055, z + 0.02], 0.067, 0.067, dark, { k: 0.004 }); }
    b.bone = CHEST;
    // A grab loop and a folded field dressing silhouetted against the flap.
    b.box(x-d*.44,top-.051,0,.044,.09,w*.36,'#423e32');
    b.box(x-d*.45,top-.035,0,.049,.027,w*.39,'#b89b69');
    for(const s of [-1,1]) b.bar([x+d*.35,top+.02,s*.059],[x+d*.35,top+.061,s*.04],.016,dark);
    b.bar([x+d*.35,top+.061,-.04],[x+d*.35,top+.061,.04],.016,dark);
    if (me) for (const sign of [-1,1]) {
      const u=w*.235*sign;
      b.box(x-d*.5-.037,mid,u,.014,h*.77,.023,dark);
      b.box(x-d*.5-.048,mid+.015,u,.012,.036,.035,'#aea18a');
      b.box(x-d*.5-.055,mid+.015,u,.006,.017,.019,'#383a35');
    }
    // Compression straps cross the lid. A pull tab and a rolled cover
    // distinguish the larger bags when only the top of the pack is visible.
    for (const side of [-1,1]) {
      const u=w*.27*side;
      b.box(x,top+.018,u,d*.94,.012,.036,dark);
      b.box(x-.02,top+.03,u,.044,.011,.043,'#b9ae8a');
      b.box(x-.02,top+.041,u,.024,.006,.024,'#303236');
    }
    if (me && h>.4) {
      b.bar([x-.045,top+.078,-w*.56],[x-.045,top+.078,w*.56],.111,'#808065');
      for(const side of [-1,1]) b.bar([x-.045,top+.078,side*w*.23],[x-.045,top+.078,side*w*.31],.119,dark);
    }
    // Carry handle, storm flap, and crossed retention cord on the pack.
    const back=x-d*.53;
    b.bar([back,top-.115,-w*.34],[back,mid-.065,w*.34],.017,shade(c,1.66));
    b.bar([back,top-.115,w*.34],[back,mid-.065,-w*.34],.017,shade(c,1.66));
    b.box(x+.035,top+.049,0,.033,.022,w*.39,dark);
    for(const sign of [-1,1]) {
      b.box(x+.035,top+.024,w*.17*sign,.033,.054,.023,dark);
      b.box(back,mid-.048,w*.29*sign,.027,.045,.049,'#988970');
    }
    if (bag==='bag-freight') {
      b.bar([x,mid,w*.59],[x,top+.06,w*.59],.076,'#515747');
      b.bar([x,top+.05,w*.59],[x,top+.094,w*.59],.08,'#ba773f');
    }
    // A distinct woven patch on the outside pocket, plus webbing loops.
    const badge=me?'#dc9036':local?'#916341':'#859477';
    b.box(back-.037,mid+.042,0,.026,.091,.147,'#212b28');
    for(const s of [-1,1]){
      b.bar([back-.054,mid+.073,s*.057],[back-.054,mid+.019,0],.021,badge);
      b.box(x,mid+.116,w*.49*s,d*.75,.042,.033,dark);
      b.box(x,mid+.116,w*.53*s,.054,.052,.031,'#958462');
    }
    // Flask seated in the left side pouch, clear of the radio on the right.
    if (h > .4) {
      const z = -w / 2 - .016;
      b.box(x, mid + .05, z, .09, .15, .07, '#636c65');
      b.box(x, mid + .048, z, .096, .036, .076, dark);
      b.box(x, mid + .123, z, .08, .018, .066, '#a6a28b');
      b.box(x, mid + .146, z, .05, .034, .048, '#282c2d');
    }
    b.box(x-d*.53,top-.03,0,.035,.052,.079,me?'#dfa44e':'#a29981');
    if (soldier && r.chance(0.4)) { b.bar([x - 0.04, 1.2, w / 2 - 0.02], [x - 0.12, 1.86, w / 2 + 0.05], 0.012, '#191b1e'); b.box(x, 1.24, w / 2 + 0.01, 0.07, 0.17, 0.045, '#23272a', 0, 0); }
    if (local && r.chance(0.4)) b.bar([x - d / 2 - 0.05, 1.06 - h / 4, 0.05], [x - d / 2 - 0.05, 1.17 - h / 4, 0.05], 0.09, '#c4bfae');
  }

  headInto(t, b, { r, me, local, soldier, boss, helm, hat, skin, hair, coat, trim, uniform, hooded: !wear && cut === 'parka' && !helm && r.chance(0.5) });
  t.into(b, (x, y) => (y > 1.43 ? [CHEST, HEAD, ease(1.43, 1.49, y)] : [HIPS, CHEST, ease(0.9, 1.1, y)]));

  // --- arms, holding whatever they hold ---
  const y = 1.2, gz = 0.05;
  b.bone = GUNS;
  const tip = gun ? gunInto(b, gun, mods, y, gz) : 0;
  b.bone=14;
  if (look[11] === 'drum') {
    b.bar([.5,1.054,-.022],[.5,1.054,.122],.18,'#232a34');
    b.bar([.5,1.054,-.027],[.5,1.054,.127],.128,'#576776');
  } else if (look[11] === 'reserve') {
    b.box(GUN[gun]?.sort==='pistol' ? .332:.507,1.043,gz,.055,.136,.042,'#3d4448');
  }
  const sleeve = cut === 'overalls' ? trim : coat, bare = !wear && soldier && !me && r.chance(0.22), fat = cut === 'puffer' ? 0.02 : cut === 'parka' ? 0.01 : 0, glove = me || soldier ? '#2a2d30' : r.chance(0.5) ? r.pick(HATS) : skin, held = glove === skin ? SKINNED : STUFF;
  for (const [S,E,H,s] of armLayout(gun,GUN[gun]?.len)) {
    const a = new Clay();
    const mid = [E[0] + (H[0] - E[0]) * 0.72, E[1] + (H[1] - E[1]) * 0.72, E[2] + (H[2] - E[2]) * 0.72];
    a.tube(S, E, 0.071 + fat, 0.054 + fat, sleeve, SOFT); a.tube(E, mid, 0.053 + fat, 0.041 + fat, bare ? skin : sleeve, bare ? SKINNED : { k: 0.03 });
    if (cut === 'puffer') for (const q of [0.25, 0.55, 0.85]) a.ball(S[0] + (E[0] - S[0]) * q, S[1] + (E[1] - S[1]) * q, S[2] + (E[2] - S[2]) * q, 0.092, 0.075, 0.092, sleeve, { k: 0.008 });
    a.ball(mid[0], mid[1], mid[2], 0.05 + fat, 0.05 + fat, 0.05 + fat, bare ? glove : shade(sleeve, 0.74), SEWN); a.tube(mid, H, 0.034, 0.036, glove, held);
    a.slab(H[0] + 0.02, H[1] + 0.005, H[2], 0.09, 0.068, 0.062, 0.028, glove, held); a.tube([H[0], H[1] + 0.01, H[2]], [H[0] + 0.05, H[1] + 0.045, H[2] - s * 0.03], 0.015, 0.013, glove, SEWN);
    // Reinforced gauntlets with a narrow cuff. The support wrist carries a
    // field watch, attached to the same bones that raise the gun.
    if (soldier && !bare) {
      a.ball(...mid,.056+fat,.055+fat,.056+fat,'#232b2e',SEWN);
      if (s<0) {
        a.slab(mid[0],mid[1]+.052+fat,mid[2],.082,.028,.08,.011,'#6c756e',HARD);
        a.slab(mid[0],mid[1]+.069+fat,mid[2],.058,.012,.055,.005,me?'#79b7aa':'#283539',HARD);
      }
    }
    // Shoulder signals are on the arms, outside even a heavy plate carrier.
    if (wear) {
      const z = S[2] + s*.044, x = S[0];
      a.ball(x,1.338,z,.093,.079,.076,shell.panel,SEWN);
      if (shell.pattern) {
        a.slab(x,1.413,z,.12+shell.pattern*.009,.042,.119,.012,shell.panel,SEWN);
        for(let n=0;n<1+shell.pattern%3;n++) a.slab(x-.034+n*.03,1.438,z,.015,.01,.093,.004,shell.tab,SEWN);
      }
      if (jacket === 'coat-issue' || jacket === 'coat-parka') {
        const top=jacket==='coat-parka'?1.436:1.414;
        a.slab(x,top,z,.126,.022,.069,.009,shade(coat,.58),SEWN);
        a.slab(x-.028,top+.012,z,.039,.015,.066,.006,shell.tab,SEWN);
      }
      if(jacket==='coat-ferry') {
        a.slab(x,1.4,z,.188,.062,.174,.025,shell.panel,SEWN);
        a.slab(x,1.433,z,.15,.012,.044,.005,shell.tab,SEWN);
        a.ball(...mid,.074,.07,.071,shell.panel,SEWN);
      } else if(jacket==='coat-mill') {
        a.slab(x,1.402,z,.089,.052,.17,.014,shell.panel,SEWN);
        a.slab(x,1.432,z,.066,.015,.071,.006,shell.tab,SEWN);
        a.slab(x,1.442,z,.036,.007,.041,.002,shell.panel,SEWN);
      }
      if (jacket === 'coat-smock') {
        a.slab(x,1.398,z,.157,.042,.137,.018,shell.panel,SEWN);
        a.slab(x,1.421,z,.124,.022,.043,.008,shell.tab,SEWN);
        a.slab(x,1.421,z,.043,.022,.117,.008,shell.tab,SEWN);
        const band=mid.map((v,i)=>(v+E[i])/2);
        a.ball(...band,.063,.061,.062,shell.tab,SEWN);
        a.ball(...E,.077,.084,.071,coat,SEWN);
      } else if (jacket === 'coat-rigger') {
        for (const dx of [-.044,.035]) a.slab(x+dx,1.396,z,.045,.045,.147,.012,shell.tab,SEWN);
        a.ball(...E,.08,.086,.079,shell.panel,SEWN);
      } else if (jacket === 'coat-parka') {
        a.ball(x,1.347,z,.11,.091,.098,coat,STUFF);
        a.ball(...mid,.068,.061,.061,shell.tab,SEWN);
      }
    } else if (soldier) { a.ball(S[0], S[1] + 0.012, S[2] + s * 0.018, 0.088, 0.075, 0.072, uniform[2], { k: 0.008 }); if (!bare) a.ball(E[0] - 0.01, E[1] - 0.01, E[2] + s * 0.012, 0.062, 0.062, 0.05, shade(uniform[2], 0.75), SEWN); }
    // Blend only around the shoulder seam and elbow, keeping hard cuffs rigid.
    const base=s===1 ? 10 : 12;
    if (me || soldier && !bare) {
      const band=(bone,start,end,q,width,diameter,col)=>{
        const at=t=>start.map((v,i)=>v+(end[i]-v)*t);
        b.bone=bone;
        b.bar(at(q),at(q+width),diameter,col);
      };
      band(base,S,E,.47,.105,.146+fat*2,shade(sleeve,.54));
      band(base,S,E,.49,.042,.15+fat*2,me?'#af9663':shade(sleeve,1.45));
      band(base+1,E,H,.62,.12,.112+fat*2,'#292e2d');
      if(me) {
        b.box(mid[0],mid[1]+.051+fat,mid[2],.033,.012,.061,'#867d61');
        for(let k=0;k<3;k++)b.box(H[0]+.006+.019*k,H[1]+.036,H[2]+s*.012,.014,.011,.036,'#56554a');
      }
    }
    const line=new THREE.Vector3(...H).sub(new THREE.Vector3(...S)).normalize();
    a.into(b,(x,y,z)=>{
      const shoulder=Math.hypot(x-S[0],y-S[1],z-S[2]);
      if (shoulder<.128) return [CHEST,base,ease(.017,.128,shoulder)];
      const across=(x-E[0])*line.x+(y-E[1])*line.y+(z-E[2])*line.z;
      return [base,base+1,ease(-.049,.049,across)];
    });
  }

  // --- a leg, twice ---
  const roomy = { 'legs-ferry':1.7, 'legs-mill':2.5, 'legs-carpenter': 1, 'legs-logger':1.5, 'legs-cargo': 2, 'legs-freight': 3 }[trousers] || 0;
  const boot = wear ? sole.panel : me ? '#2a2522' : r.pick(['#26221f', '#4a3526', '#34373b', local ? '#94602f' : '#302c25']), high = local ? r.chance(0.4) : boots === 'feet-mountain' || boots === 'feet-felt', baggy = local ? r.range(0, 0.012) : 0.008 + roomy * 0.004, pads = soldier, patch = uniform[2];
  for (const [side, z0] of [[0, HIP_Z], [1, -HIP_Z]]) {
    const l = new Clay(), s = side ? -1 : 1, kn = HIP_Y - THIGH;
    l.tube([0, HIP_Y - 0.01, z0], [0.012, kn, z0], 0.09 + baggy, 0.064 + baggy, legs, SOFT); l.ball(-0.02, HIP_Y - 0.03, z0, 0.105, 0.1, 0.09, legs, SOFT); l.tube([0.012, kn, z0], [-0.008, 0.16, z0], 0.063 + baggy, 0.05 + baggy, legs, { k: 0.04 }); l.ball(-0.022, kn - 0.13, z0, 0.058, 0.11, 0.055, legs, SOFT);
    l.ball(0, 0.2, z0, 0.066 + baggy, 0.04, 0.064 + baggy, legs, STUFF);                                                                               // cloth bunched over the boot
    l.tube([-0.008, high ? 0.3 : 0.17, z0], [0, 0.07, z0], high ? 0.066 : 0.053, 0.05, boot, SEWN); l.slab(0.045, 0.06, z0 + s * 0.006, 0.25, 0.1, 0.092, 0.04, boot, STUFF); l.slab(0.045, 0.015, z0 + s * 0.006, 0.262, 0.034, 0.1, 0.014, '#15130f', { k: 0.004 });
    // Fit each detail to the same limb as the underlying cloth. No extra meshes or draw calls.
    if (wear) {
      const outer = z0 + s*.103;
      if (trousers==='legs-issue') {
        // Quilted knee, side pocket with taped flap, and gaiter.
        l.slab(.075,kn,z0,.06,.155,.124,.027,pockets.panel,SEWN);
        l.slab(.101,kn+.022,z0,.018,.028,.091,.007,shade(legs,1.4),SEWN);
        l.slab(0,.645,outer,.145,.158,.058,.018,pockets.panel,SEWN);
        l.slab(0,.695,outer+s*.019,.15,.054,.044,.012,legs,SEWN);
        l.ring(0,.266,z0,.065,.068,.016,pockets.panel,SEWN);
      }
      if(pockets.pattern) {
        l.slab(.062,.48,z0,.065,.105+pockets.pattern*.009,.151,.018,pockets.panel,SEWN);
        l.slab(.095,.51,z0,.012,.019,.045+pockets.pattern*.011,.005,pockets.tab,SEWN);
      }
      if(sole.pattern) {
        l.ring(.002,.175+sole.pattern*.009,z0,.074,.074,.024,sole.tab,SEWN);
        l.slab(.109,.113,z0,.104,.028,.116,.012,sole.panel,SEWN);
      }
      if (roomy === 1) {
        // A flat tool roll on one leg and a webbing loop on the other.
        if (side) {
          l.slab(0,.65,outer,.105,.195,.052,.017,pockets.panel,SEWN);
          l.slab(0,.72,outer+s*.027,.066,.055,.024,.009,pockets.tab,SEWN);
        } else {
          l.tube([-.06,.73,outer],[.055,.61,outer],.027,.026,pockets.panel,SEWN);
          l.slab(0,.676,outer+s*.022,.058,.079,.022,.009,pockets.tab,SEWN);
        }
        l.slab(.071,kn,z0,.047,.175,.135,.021,pockets.panel,SEWN);
      }
      if (roomy >= 2) {
        const freight = roomy === 3, depth = freight ? .106 : .076;
        l.slab(0,.65,outer,.169,.178,depth,.024,legs,SEWN);
        l.slab(0,.714,outer+s*.012,.184,.058,depth,.014,pockets.panel,SEWN);
        if (!freight) {
          l.slab(.082,kn,z0,.061,.151,.121,.025,'#232929',HARD);
          l.slab(0,.65,outer+s*.04,.114,.032,.016,.006,pockets.tab,SEWN);
        } else {
          l.slab(.006,.735,outer+s*.02,.052,.042,.104,.01,pockets.tab,SEWN);
          l.slab(.006,.396,z0+s*.079,.12,.135,.085,.021,pockets.panel,SEWN);
          l.slab(.079,.46,z0,.054,.145,.115,.024,pockets.panel,SEWN);
          l.ring(0,.356,z0,.077,.08,.017,pockets.tab,SEWN);
        }
      }
      if(trousers==='legs-logger')l.slab(.083,kn+.125,z0,.048,.26,.128,.016,'#705032',SEWN);
      if(trousers==='legs-ferry'){
        l.slab(0,.35,z0,.154,.32,.14,.031,pockets.panel,SEWN);
        l.ring(0,.475,z0,.082,.081,.02,pockets.tab,SEWN);
      } else if(trousers==='legs-mill'){
        l.slab(.078,kn,z0,.062,.173,.142,.027,pockets.panel,SEWN);
        for(const dy of [-.05,0,.05])l.slab(.11,kn+dy,z0,.012,.019,.111,.005,pockets.tab,SEWN);
      }
      if(boots==='feet-ferry'){
        l.slab(.047,.03,z0,.269,.036,.136,.014,sole.tab,SEWN);
        l.slab(.067,.123,z0,.026,.024,.134,.008,sole.tab,SEWN);
      }else if(boots==='feet-mill'){
        l.slab(.143,.081,z0,.09,.088,.139,.027,sole.tab,HARD);
        l.ring(0,.18,z0,.078,.071,.028,boot,SEWN);
      }
      if(boots==='feet-issue') {
        l.slab(.035,.036,z0,.269,.049,.128,.015,'#201e1c',HARD);
        l.slab(.054,.115,z0,.06,.03,.086,.014,sole.tab,SEWN);
      }
      if(boots==='feet-marsh') {
        l.slab(0,.19,z0,.16,.27,.15,.032,boot,SEWN);
        l.ring(0,.31,z0,.073,.078,.015,sole.tab,SEWN);
      } else if (boots === 'feet-felt') {
        l.ball(.032,.095,z0,.128,.088,.078,boot,STUFF);
        l.ring(0,.25,z0,.063,.067,.027,sole.tab,SEWN);
        l.slab(.089,.15,z0,.055,.041,.147,.014,'#36383b',SEWN);
      } else if (boots === 'feet-mountain') {
        l.slab(.145,.078,z0,.074,.08,.121,.023,'#202323',SEWN);
        l.slab(.069,.137,z0,.097,.03,.069,.011,sole.tab,SEWN);
        l.slab(-.067,.154,z0,.045,.157,.074,.015,sole.tab,SEWN);
        l.slab(.042,.026,z0,.277,.043,.132,.011,'#1e2023',HARD);
      }
    } else if (pads) { l.slab(0.066, kn + 0.0, z0, 0.045, 0.13, 0.1, 0.02, '#2b2f28', HARD); l.slab(0, HIP_Y - 0.21, z0 + s * 0.078, 0.13, 0.15, 0.04, 0.014, patch, SEWN); if (!side && (me || r.chance(0.5))) { l.slab(0.0, HIP_Y - 0.14, z0 + s * 0.1, 0.09, 0.17, 0.045, 0.014, '#23262a', HARD); } if (!me) for (let k = 0; k < 4; k++) l.ball(r.range(-0.05, 0.07), r.range(0.3, 0.8), z0 + r.range(-0.06, 0.06), 0.045, 0.05, 0.045, uniform[2 + (k & 1)], { k: 0.004 }); }
    else if (local && r.chance(0.3)) l.slab(0.06, kn + 0.02, z0, 0.03, 0.11, 0.09, 0.012, shade(legs, 1.5), { k: 0.004 });                                // a patched knee
    const B = LEG[side];
    if (me || pads) {
      b.bone=B+1;
      b.bar([.008,.335,z0],[.009,.364,z0],.156+baggy*2,shade(legs,.5));
      b.box(.078,.397,z0,.041,.117,.097,shade(legs,.57));
      for(const dy of [.424,.461])b.box(.101,dy,z0,.008,.012,.075,shade(legs,1.26));
      b.bone=B+2;
      b.box(.048,.014,z0,.251,.026,.119,'#222424');
      for (const dx of [.029,.055,.081])b.box(dx,.111,z0,.012,.013,.065,shade(boot,1.75));
    }
    l.into(b, (x, Y) => (Y > 0.3 ? [B, B + 1, 1 - ease(kn - 0.06, kn + 0.06, Y)] : [B + 1, B + 2, 1 - ease(0.07, 0.14, Y)]));
  }
  return { arrays: b.arrays(), tip, tall, wide };
}

/** What is on somebody's neck, and what is on that. */
function headInto(t, b, { r, me, local, soldier, boss, helm, hat, skin, hair, coat, trim, uniform, hooded }) {
  const masked = me || (soldier && r.chance(0.45)), cloth = me ? '#2c3a36' : '#33372f', Y = 1.56, SKN = { k: 0.03, kind: 2 };
  const dome = (c, o = {}, g = 0.012) => t.ball(0.006, Y + 0.012, 0, 0.102 + g, 0.115 + g, 0.09 + g, c, { k: 0.006, over: Y + 0.012, ...o });
  t.tube([-0.005, 1.38, 0], [0.012, 1.48, 0], 0.052, 0.05, masked ? cloth : skin, SKN);
  t.ball(0.008, Y, 0, 0.1, 0.116, 0.086, masked ? cloth : skin, { k: 0.03, kind: masked ? 0 : 2 }); t.ball(0.042, 1.497, 0, 0.062, 0.055, 0.058, masked ? cloth : skin, { k: 0.04, kind: masked ? 0 : 2 });
  t.ball(0.112, 1.545, 0, 0.02, 0.026, 0.014, masked ? cloth : skin, SKN);
  if (masked) t.slab(0.088, 1.572, 0, 0.04, 0.036, 0.12, 0.012, skin, { k: 0.003, kind: 2 });
  for (const z of [-0.035, 0.035]) t.ball(0.103, 1.573, z, 0.012, 0.012, 0.016, '#1a1512', { k: 0.003 });
  if (!masked) { for (const z of [-0.09, 0.09]) t.ball(0.0, 1.548, z, 0.022, 0.03, 0.013, skin, SKN); if (!boss && r.chance(local ? 0.45 : 0.3)) t.ball(0.062, 1.478, 0, 0.058, r.range(0.05, 0.085), 0.062, hair, { k: 0.008 }); }

  b.bone = HEAD;
  if (me || ((soldier || boss) && helm!=='helm-liner')) {
    // Curved goggles with a rubber seal, temple hinges and a bright
    // upper bevel. The breaker has its own full-width face shield.
    if (helm!=='helm-breaker') {
      const oldKind=b.kind;
      for(const side of [-1,1]){
        const z=.039*side;
        b.box(.11,Y+.007,z,.044,.061,.086,'#161b20',side*.25);
        b.box(.082,Y+.014,side*.082,.059,.044,.028,'#232828',side*.59);
        b.box(.054,Y+.014,side*.092,.019,.038,.014,'#88795e');
        b.kind=3;
        b.box(.132,Y+.014,z,.012,.041,.074,me?'#ba681f':'#345165',side*.25);
        b.box(.112,Y+.02,side*.077,.013,.03,.032,me?'#744526':'#293d4a',side*.77);
        b.kind=oldKind;
        b.box(.139,Y+.043,z,.005,.006,.045,me?'#ffe4a4':'#90b2c0',side*.25);
      }
      b.box(.134,Y+.009,0,.012,.035,.012,'#151c20');
    }
    if(me || helm && helm!=='helm-liner') {
      for(const side of [-1,1]){
        b.bar([-.014,Y+.058,side*.103],[-.028,Y+.005,side*.119],.015,'#212a2e');
        b.bar([-.019,Y-.004,side*.088],[-.019,Y-.004,side*.13],.087,'#212629');
        b.bar([-.019,Y-.004,side*.13],[-.019,Y-.004,side*.138],.056,'#565b50');
      }
      b.bar([.003,Y-.014,.132],[.092,Y-.062,.084],.009,'#292b2b');
      b.bar([.092,Y-.062,.084],[.123,Y-.062,.044],.009,'#292b2b');
      b.box(.121,Y-.073,.035,.024,.024,.044,'#15191c');
    }
    if(!helm && masked) {
      t.ring(0,Y+.029,0,.103,.095,.022,'#1c2429',SEWN);
      for(const side of [-1,1]) t.ball(-.005,Y-.005,.094*side,.045,.056,.026,'#30383a',HARD);
    }
  }
  if(me) {
    t.ring(.008,1.417,0,.092,.094,.023,shade(coat,.66),SEWN);
    t.ring(.023,1.435,0,.088,.087,.018,trim,SEWN);
  }
  if (me && helm==='helm-liner') {
    t.ring(.005,Y+.057,0,.109,.099,.015,'#b6956a',SEWN);
    for (const s of [-1,1]) {
      b.box(.016,Y-.053,s*.11,.062,.037,.015,'#453b32');
      b.box(.02,Y-.05,s*.119,.03,.013,.006,'#be9e66');
    }
  }
  if (helm) {
    const c = helm === 'helm-liner' ? (local ? hat : '#6e6655') : me ? shade(HELM[helm], 1.15) : shade(HELM[helm], r.range(0.9, 1.4));
    if(helm!=='helm-liner') {
      b.box(-.015,Y+.142,0,.104,.013,.073,'#2b3336');
      b.box(-.02,Y+.155,0,.076,.005,.04,me?'#d49c50':'#65665a');
      b.box(.096,Y+.091,0,.047,.043,.076,'#272f34');
      b.box(.122,Y+.091,0,.011,.02,.053,'#778887');
      for(const s of [-1,1]) {
        b.box(-.044,Y+.123,s*.063,.081,.013,.027,shade(c,1.5));
        b.box(-.055,Y+.131,s*.064,.012,.009,.026,'#333633');
      }
      // High rails follow the crown, above the ear cups and face shield.
      for (const side of [-1, 1]) {
        const z = side * .096;
        b.box(-.01, Y + .083, z, .133, .029, .029, '#252d30');
        for (const x of [-.05, .03]) {
          b.box(x, Y + .099, z, .032, .012, .027, '#939484');
        }
      }
      if (helm==='helm-breaker') {
        b.box(.133,Y+.022,0,.032,.105,.218,'#252e38');
        b.kind=3; b.box(.15,Y+.024,0,.014,.064,.203,'#445b6c'); b.kind=1;
        b.box(.159,Y+.046,0,.006,.013,.175,'#92b4c8');
        b.box(.132,Y+.079,0,.052,.022,.223,'#565f60');
      }
      const stripe=me?'#e4923d':shade(c,1.42);
      for(const sign of [-1,1]){
        b.box(.011,Y+.131,sign*.057,.095,.011,.023,stripe);
        b.box(.021,Y+.143,sign*.057,.016,.009,.024,'#252b2d');
      }
      if(helm==='helm-signals') {
        b.bar([-.061,Y+.025,.108],[-.102,Y+.205,.13],.011,'#343638');
        b.box(-.01,Y+.004,.118,.087,.065,.044,'#282f2c');
      }
    }
    if (helm === 'helm-liner') { dome(c, {}, 0.02); t.ring(0.006, Y + 0.02, 0, 0.108, 0.097, 0.018, shade(c, 0.8), SEWN); for (const z of [-0.096, 0.096]) t.slab(-0.005, Y - 0.05, z, 0.09, 0.13, 0.026, 0.012, c, SEWN); return; }
    t.ball(0, Y + 0.02, 0, 0.136, 0.13, 0.118, c, { k: 0.004, over: Y + 0.018, kind: 1 }); t.ball(-0.02, Y + 0.01, 0, 0.122, 0.12, 0.122, c, { k: 0.01, over: Y - 0.045, under: Y + 0.05, kind: 1 }); t.ring(0, Y + 0.02, 0, 0.133, 0.116, 0.008, shade(c, 0.7), { k: 0.004, kind: 1 });
    if (helm === 'helm-breaker') { t.slab(0.1, Y - 0.045, 0, 0.07, 0.1, 0.17, 0.03, '#181b1f', HARD); for (const z of [-0.12, 0.12]) t.slab(0, Y + 0.03, z, 0.15, 0.03, 0.016, 0.006, '#15171a', HARD); }
    for (const z of [-0.082, 0.082]) t.tube([0.02, Y, z], [0.05, 1.465, z * 0.5], 0.009, 0.009, '#22241f', { k: 0.004 });
    const extra = me ? 0 : r.int(0, 4);
    if (extra === 0) { t.ring(0, Y + 0.055, 0, 0.133, 0.118, 0.012, '#17191c', { k: 0.004 }); t.slab(0.128, Y + 0.06, 0, 0.045, 0.058, 0.155, 0.02, '#17191c', { k: 0.004, kind: 1 }); t.slab(0.143, Y + 0.06, 0, 0.03, 0.04, 0.135, 0.014, me ? '#c2702a' : r.pick(['#c2702a', '#5a8fb0', '#4a5056']), { k: 0.002, kind: 3 }); }   // goggles, pushed up
    if (extra === 1) { for (const z of [-0.118, 0.118]) t.ball(0.005, Y - 0.02, z, 0.042, 0.052, 0.024, '#1c1f22', HARD); t.tube([0.03, Y - 0.05, 0.12], [0.11, 1.49, 0.05], 0.007, 0.007, '#1c1f22', { k: 0.004 }); }   // a headset
    if (extra === 2) for (let k = 0; k < 9; k++) { const a = r.range(0, 6.28), d = r.range(0, 0.11); t.ball(Math.cos(a) * d, Y + 0.02 + Math.sqrt(1 - (d / 0.14) ** 2) * 0.13, Math.sin(a) * d * 0.88, 0.035, 0.02, 0.035, uniform[2 + (k & 1)], { k: 0.006 }); }   // a scrim cover
    if (extra === 3) t.slab(0.132, Y + 0.075, 0, 0.05, 0.05, 0.045, 0.01, '#111315', HARD);
    return;
  }
  const brim = (c, w = 0.055) => t.ring(0.006, Y + 0.02, 0, 0.115, 0.105, w, c, { k: 0.006, tall: 0.2 });
  if (boss === 'registrar') { dome('#2b2f55', {}, 0.014); t.ball(0, Y + 0.115, 0, 0.145, 0.032, 0.138, '#2b2f55', { k: 0.02 }); t.ring(0.006, Y + 0.035, 0, 0.112, 0.1, 0.018, '#d8b24a', SEWN); t.slab(0.13, Y + 0.018, 0, 0.09, 0.014, 0.15, 0.006, '#14151c', HARD); return; }
  if (boss) { t.ball(0, Y + 0.07, 0, 0.125, 0.05, 0.12, '#7d2432', { k: 0.01 }); return; }
  if (me) { dome('#2c3a36'); return; }
  if (hooded) { t.ball(-0.022, Y + 0.004, 0, 0.128, 0.142, 0.118, coat, { k: 0.02 }); t.ball(0.075, Y - 0.01, 0, 0.068, 0.092, 0.07, skin, { k: 0.004, kind: 2 }); for (let q = 0; q < 12; q++) { const w = q / 12 * 6.283; t.ball(0.082 - Math.abs(Math.cos(w)) * 0.012, Y - 0.002 + Math.cos(w) * 0.105, Math.sin(w) * 0.088, 0.03, 0.03, 0.03, trim, { k: 0.02 }); } return; }

  switch (local ? r.pick(['beanie', 'bobble', 'flaps', 'cap', 'hair', 'long', 'kerchief', 'wide']) : r.pick(['cap', 'boonie', 'beret', 'headset', 'watch', 'hair'])) {
    case 'beanie': dome(hat, {}, 0.018); t.ring(0.006, Y + 0.022, 0, 0.106, 0.095, 0.02, shade(hat, 0.75), SEWN); break;
    case 'bobble': dome(hat, {}, 0.02); t.ring(0.006, Y + 0.022, 0, 0.106, 0.095, 0.021, trim, SEWN); t.ring(0.006, Y + 0.08, 0, 0.088, 0.078, 0.014, trim, SEWN); t.ball(0, Y + 0.165, 0, 0.042, 0.04, 0.042, trim, SEWN); break;
    case 'flaps': dome(shade(hat, 0.75), {}, 0.024); t.slab(0.1, Y + 0.055, 0, 0.045, 0.08, 0.17, 0.02, trim, STUFF); for (const z of [-0.1, 0.1]) t.slab(-0.005, Y - 0.05, z, 0.1, 0.16, 0.04, 0.018, trim, STUFF); break;
    case 'cap': { const c = local ? hat : uniform[0]; dome(c, {}, 0.013); t.slab(0.14, Y + 0.026, 0, 0.13, 0.014, 0.15, 0.006, shade(c, 0.8), { k: 0.012, tip: -0.12 }); break; }
    case 'boonie': dome(uniform[0], {}, 0.013); brim(uniform[1]); t.ring(0.006, Y + 0.035, 0, 0.108, 0.097, 0.013, uniform[2], SEWN); break;
    case 'beret': t.ball(-0.012, Y + 0.068, 0.022, 0.125, 0.05, 0.12, r.pick(['#5b2a34', '#2f4239', '#333845']), { k: 0.01 }); t.ring(0.006, Y + 0.04, 0, 0.1, 0.088, 0.013, '#17191c', SEWN); break;
    case 'headset': dome(hair, {}, 0.008); for (const z of [-0.1, 0.1]) t.ball(0.0, Y - 0.01, z, 0.042, 0.05, 0.026, '#1c1f22', HARD); for (let q = 0; q <= 8; q++) { const w = (q / 8 - 0.5) * 2.7; t.ball(0, Y + 0.0 + Math.cos(w) * 0.138, Math.sin(w) * 0.115, 0.017, 0.012, 0.018, '#1c1f22', SEWN); } break;
    case 'watch': dome('#2b3034', {}, 0.016); t.ring(0.006, Y + 0.022, 0, 0.105, 0.094, 0.017, '#1f2326', SEWN); break;
    case 'long': dome(hair, {}, 0.013); t.ball(-0.062, Y - 0.05, 0, 0.055, 0.15, 0.09, hair, STUFF); break;
    case 'kerchief': dome(hat, {}, 0.013); t.ball(-0.075, Y - 0.03, 0, 0.05, 0.08, 0.06, hat, STUFF); t.ring(0.006, Y + 0.02, 0, 0.103, 0.092, 0.013, shade(hat, 0.8), SEWN); break;
    case 'wide': dome(shade(hat, 0.85), {}, 0.014); brim(shade(hat, 0.68), 0.07); t.ring(0.006, Y + 0.036, 0, 0.108, 0.097, 0.013, trim, SEWN); break;
    default: if (r.chance(0.75)) { dome(hair, {}, 0.01); t.ball(-0.035, Y - 0.0, 0, 0.075, 0.085, 0.088, hair, STUFF); }
  }
}

const cache = new Map();
const ready = (s) => ({ body: solid(s.arrays), tip: s.tip, tall: s.tall, wide: s.wide });

/**
 * Bodies are made by sculptor.js, on another thread: making one here stopped the picture for 50 ms on a fast
 * computer, every time somebody came into view. Without a second thread they are made here after all.
 */
let sculptor;
function hire() {
  if (sculptor !== undefined) return;
  sculptor = null;
  if (typeof Worker !== 'function') return;
  try { sculptor = new Worker(new URL('./sculptor.js', import.meta.url), { type: 'module' }); } catch { return; }
  // Whoever it belongs to may be gone, or it may be a new raid. Then there is nobody waiting for it.
  sculptor.onmessage = ({ data }) => { const w = cache.get(data.key); if (w && !w.body) Object.assign(w, ready(data)); };
  // No second thread after all. Nobody may be left waiting for a body that is not coming.
  sculptor.onerror = () => { sculptor.terminate(); sculptor = null; for (const [k, w] of cache) if (!w.body) cache.delete(k); };
}

/** Somebody's body, or null while it is being made. `now` waits for it. */
function geometry(look, me, now = false) {
  const key = `${me}${look.slice(1).join()}`, made = cache.get(key);
  if (made?.body) return made;
  if (now || !sculptor) { const g = made || {}; Object.assign(g, ready(shape(look, me))); cache.set(key, g); return g; }
  if (!made) { cache.set(key, {}); sculptor.postMessage({ key, look, me }); }
  return null;
}

/**
 * Somebody the server says you can see is drawn at once, always. Until their own body is made they
 * borrow one of these, which are the right KIND of person: that much has to be true from the first moment.
 */
const STAND_IN = {
  scav: [0, 'scav', 'shotgun-farm', null, null, null, null, 1, [], 11], contractor: [0, 'contractor', 'carbine-line', 'helm-liner', 'rig-scout', null, null, 1, [], 12],
  guard: [0, 'guard', 'carbine-line', 'helm-liner', 'rig-linesman', null, null, 1, [], 13],
};
const standIn = (look) => geometry(STAND_IN[shownKind(look)] || STAND_IN.guard, false, true);
/** Between raids. Nobody from the last one is ever drawn again. */
export function forgetPeople() {
  for (const g of cache.values()) g.body?.dispose();
  cache.clear();
}

let mats = null;
/** Before a raid, behind the loading screen. */
export function initPeople(lampFor) {
  hire();
  for (const look of Object.values(STAND_IN)) geometry(look, false);
  // Flat and opaque: blended, the overlapping boxes of one body would add up to a flare.
  const ghost = (c) => new THREE.MeshBasicMaterial({ color: c, depthFunc: THREE.GreaterDepth, depthWrite: false });
  mats = {
    /** One per floor: they stand in that floor's light. */
    body: lampFor.map((lamp) => surface(matte(), { lamp, fogged: false, rim: true })),
    sensed: new THREE.MeshBasicMaterial({ color: 0x8fa3b8, transparent: true, opacity: 0.3, depthTest: false, depthWrite: false }),
    ghostMe: ghost(0x24463a),
    /** One colour for everybody: through a wall you know somebody is there, not who. */
    ghostThem: ghost(0x3a322f),
  };
}

const PLAIN = [0, 'scav', null, null, null, null, null, 1, [], 0];

export function makePerson(scene, look, { me = false, studio = null } = {}) {
  const root = new THREE.Group(), body = new THREE.Group(), bones = BIND.map(() => new THREE.Bone());
  const [hips, chest, head, gun] = bones, legs = LEG.map((k) => bones.slice(k, k + 3));
  root.add(body); body.add(hips, chest); chest.add(head, gun, ...bones.slice(10,14)); gun.add(bones[14]);
  head.position.set(0.01, 0.45, 0); gun.position.set(0, 0.2, 0);
  legs.forEach(([thigh, shin, foot], k) => { thigh.position.z = k ? -HIP_Z : HIP_Z; hips.add(thigh); thigh.add(shin); shin.add(foot); shin.position.set(0, -THIGH, 0); foot.position.set(0, -SHIN, 0); });
  const skeleton = new THREE.Skeleton(bones, BIND.map(([x, y, z]) => new THREE.Matrix4().makeTranslation(-x, -y, -z)));
  scene.add(root);

  const p = {
    root, tools: [], look: null, tip: 0.8, walk: (look ? look[0] : 0) * 1.7, crouch: 0, prone: 0, fall: 0, kick: 0, legYaw: 0, lean: 0, z: -1, sensed: false, mesh: null, ghost: null, age: (look ? look[0] : 0) * 2.3,
    fallDir: (look && look[0] % 2 ? 1 : -1),
  };

  p.dress = (l) => {
    if (p.look === l && !p.waiting) return;
    p.look = l;
    // Your own first body is made on the spot, before there is a picture. A change of clothes shows when it is ready.
    let g = studio ? ready(shape(l, me)) : geometry(l || PLAIN, me, me && !p.mesh);
    p.waiting = !g;
    if (!g) { if (p.mesh) return; g = standIn(l || PLAIN); }
    if (p.mesh) root.remove(p.mesh, p.ghost);
    const id=(p.waiting ? STAND_IN[shownKind(l || PLAIN)] || STAND_IN.guard : l)?.[2];
    p.animate=makeHands(bones,armLayout(id,GUN[id]?.len));
    p.tip = g.tip;
    root.scale.set(SCALE * g.wide, SCALE * g.tall, SCALE * g.wide);
    const put = (mat, order) => { const m = new THREE.SkinnedMesh(g.body, mat); m.frustumCulled = false; m.renderOrder = order; m.bind(skeleton, new THREE.Matrix4()); root.add(m); return m; };
    p.mesh = put(studio || mats.body[0], 2); p.mesh.castShadow = p.mesh.receiveShadow = true;
    if (studio) return;
    p.ghost = put(me ? mats.ghostMe : mats.ghostThem, 1);
    p.z = -1;
  };
  p.look = undefined; p.dress(look || null);

  /** Bend a leg so that its ankle is `x` ahead of the hip and `y` below it, and its foot tips by `toe`. */
  const step = ([thigh, shin, foot], x, y, toe) => {
    const d = Math.min(THIGH + SHIN - 0.004, Math.max(0.2, Math.hypot(x, y))), knee = Math.acos((THIGH * THIGH + SHIN * SHIN - d * d) / (2 * THIGH * SHIN)), up = Math.acos((THIGH * THIGH + d * d - SHIN * SHIN) / (2 * THIGH * d));
    thigh.rotation.z = Math.atan2(x, y) + up; shin.rotation.z = knee - Math.PI; foot.rotation.z = -thigh.rotation.z - shin.rotation.z + toe;
  };

  /** Pose for this frame. a = { x, y, z, aim, vx, vy, stance, alive, perception } */
  p.update = (a, dt, extra = {}) => {
    if (p.waiting) p.dress(p.look);
    root.position.set(a.x, a.z * FLOOR_H, a.y);
    root.rotation.y = -a.aim;
    p.age += dt;
    const sensed = a.perception === 1 && a.alive !== false;
    if (!studio && (p.z !== a.z || p.sensed !== sensed)) {
      p.z = a.z; p.sensed = sensed;
      p.mesh.material = sensed ? mats.sensed : mats.body[a.z] || mats.body[0]; p.mesh.castShadow = !sensed;
      p.ghost.visible = !sensed;
    }

    const speed = Math.hypot(a.vx || 0, a.vy || 0), go = Math.min(1, speed / 1.6);
    p.crouch = damp(p.crouch, a.stance === STANCE.STAND ? 0 : 1, 12, dt);
    p.prone = damp(p.prone, a.stance === STANCE.PRONE ? 1 : 0, 9, dt);
    p.kick = damp(p.kick, 0, 18, dt);

    // Legs go where you are going; the body goes where you are looking.
    let yaw = 0, back = 1;
    if (speed > 0.2) { yaw = angleDelta(a.aim, Math.atan2(a.vy, a.vx)); if (Math.abs(yaw) > 1.8) { yaw += yaw > 0 ? -Math.PI : Math.PI; back = -1; } }
    p.legYaw = damp(p.legYaw, yaw * (go > 0 ? 1 : 0), 10, dt);
    const action=sensed || a.alive===false ? null : a.gesture;
    const stoop=bend(action)*(1-go)*(1-p.prone);
    const low = Math.max(p.crouch * (1 - p.prone),stoop*.86), run = Math.min(1, Math.max(0, (speed - 2.6) / 2.4)), reach = 0.21 + run * 0.13 - low * 0.04;
    // One stride covers the ground it appears to cover, so feet do not skate.
    p.walk += speed * dt / (reach * SCALE * 1.32) * back;
    const bob = Math.cos(p.walk * 2) * 0.018 * go * (1 + run), hipY = HIP_Y - 0.012 - low * 0.33 - go * 0.018 - run * 0.03 + bob;
    // Transfer weight onto the planted leg. The pelvis leads the shoulders
    // slightly and settles over the feet as the stride shortens.
    const shift = Math.sin(p.walk) * go * (1 - p.prone);
    hips.position.set(0, hipY, shift * .021);
    hips.rotation.set(-shift * .038, -p.legYaw - Math.cos(p.walk) * go * .045 * back, 0);
    legs.forEach((leg, k) => {
      // Planted for half the cycle, then lifted and swung through. Standing still, one foot leads.
      const w = p.walk + k * Math.PI, sweep = Math.cos(w), lift = Math.max(0, -Math.sin(w)), still = 1 - go;
      const x = (sweep * reach) * go + (k ? 0.1 : -0.09) * still * (1 + low * 1.3), y = hipY - 0.055 - lift * (0.085 + run * 0.13) * go * (back > 0 ? 1 : 0.7) - (k === 0 && low > 0.5 ? 0.05 * still : 0);
      const tend=action?.part?.startsWith(k ? 'left' : 'right') ? stoop : 0;
      const liftBoot=action?.part?.endsWith('Foot') ? .23 : .08;
      step(leg, x+(.38-x)*tend, y-liftBoot*tend, (lift * -0.55 + Math.max(0, sweep) * 0.22 * (1 - lift)) * go);
      leg[0].rotation.x = (k ? -1 : 1) * (0.05 * still + low * 0.16); leg[0].rotation.y = (k ? 0.22 : -0.22) * still;
    });

    const breath = Math.sin(p.age * 1.7) * (1 - go) * 0.5 + 0.5;
    p.lean = damp(p.lean, low * 0.3 + (speed > 0.2 ? Math.min(0.26, 0.05 + run * 0.2) * back : 0.045), 9, dt);
    chest.position.set(-low * 0.05, 1 - HIP_Y + hipY + breath * 0.009, shift * .014);
    chest.rotation.set(Math.sin(p.walk) * 0.03 * go, Math.sin(p.walk) * 0.07 * go * back, -p.lean);
    chest.rotation.z-=stoop*.41;
    // Roll the upper body around the waist. The rifle and arms inherit it.
    const peek=(a.peek || 0)*(1-p.prone);
    chest.position.z+=peek*.31;
    chest.rotation.x+=peek*1.12;
    head.rotation.set(0, -chest.rotation.y * 0.8, p.lean * 0.85 - 0.06); head.position.x = 0.01;
    head.rotation.x -= shift * .023;
    head.position.y = .45 - bob * .42;

    // Settle the shoulder before aiming. Ease the transition out of sprint
    // and roll the action toward the player for reloads.
    p.carry = damp(p.carry || 0, a.sprinting ? 1 : 0, 13, dt);
    p.shoulder = damp(p.shoulder || 0, extra.ads && !action && !extra.reload && !a.sprinting ? 1 : 0, 16, dt);

    const sprint=p.carry, sway=Math.sin(p.walk*2)*.018*go*(1-p.shoulder*.8);
    head.position.x+=p.shoulder*.047;
    head.rotation.x-=p.shoulder*.14;
    head.rotation.z-=p.shoulder*.075;
    chest.rotation.x+=sprint*Math.sin(p.walk)*.053;

    gun.rotation.set(0, sprint * (0.55 + Math.sin(p.walk) * 0.1) - chest.rotation.y, -(sprint * 0.5) + p.kick * 0.09 + p.lean + sway);
    gun.position.set(-p.kick*.073 - p.shoulder*.04, .2 + sway*.5 + p.shoulder*.11, -.025*p.shoulder);

    // Let the stock settle with the shoulder between steps. Never
    // turn the barrel away from the aim heading or offset the camera.
    gun.rotation.x += shift * (.042 + run * .044) * (1 - p.shoulder);
    if (studio && p.look[2]) {
      gun.rotation.set(.07, .32, -.58);
      gun.position.set(-.04, .23, .024);
    }

    body.rotation.set(0, 0, -p.prone * 1.42); body.position.set(-p.prone * 0.75, p.prone * 0.2, 0);
    if (p.prone > 0.02) {
      gun.rotation.z += p.prone * 1.36; gun.position.y += p.prone * 0.12; head.rotation.z += p.prone * 0.9;
      legs.forEach(([thigh, shin, foot], k) => { const s = Math.sin(p.walk + k * Math.PI) * go * 0.5; for (const [bone, v] of [[thigh, 0.1 + Math.max(0, s)], [shin, -0.16 - Math.max(0, s) * 1.6], [foot, -0.9]]) bone.rotation.z += (v - bone.rotation.z) * p.prone; thigh.rotation.x += (k ? 1 : -1) * 0.2 * p.prone; });
    }

    if (p.prone && action?.part && /Calf|Foot/.test(action.part)) {
      const leg=legs[action.part.startsWith('left') ? 1 : 0];
      leg[1].rotation.z-=2.12*bend(action)*p.prone;
    }

    if (a.alive === false) p.fall = Math.min(1, p.fall + dt * 2.6); else p.fall = 0;
    if (p.fall > 0) {
      // Knees first, then over. Nobody lies the same way twice.
      const t = 1 - (1 - p.fall) ** 2, q = Math.min(1, p.fall * 2.2), d = p.fallDir, n = (k) => Math.sin((p.look?.[9] || 3) * 1.7 + k * 2.4);
      body.rotation.x = d * t * 1.5; body.position.set(-t * 0.1, t * 0.17 - (1 - t) * q * 0.2, 0);
      chest.rotation.set(0, d * 0.35 * t * n(1), 0.12 * t * n(2) - 0.25 * q * (1 - t)); head.rotation.set(d * 0.3 * t, 0.7 * t * n(3), -0.3 * t);
      gun.rotation.set(d * 0.35 * t, 0.5 * t * n(4), -0.95 * t);
      legs.forEach(([thigh, shin, foot], k) => { thigh.rotation.set(-d * (k ? 0.05 : 0.18) * t, 0, (0.35 + 0.45 * n(5 + k)) * t); shin.rotation.z = -(0.55 + 0.45 * n(7 + k)) * t - 0.5 * q * (1 - t); foot.rotation.z = -0.5 * t; });
    }
    p.animate(p,action,p.mesh.material);
  };

  p.muzzle = () => { gun.updateWorldMatrix(true, false); return gun.localToWorld(new THREE.Vector3(p.tip, 0.02, 0.05)); };
  p.remove = () => { scene.remove(root); skeleton.dispose(); };
  return p;
}
