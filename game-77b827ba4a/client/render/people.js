/**
 * Bodies.
 *
 * What somebody looks like is what they are wearing: the rig, helmet, bag and gun drawn here
 * are the ones in their inventory, so a glance tells you what a fight will cost and what it
 * might pay. Everything is boxes, posed by a few joints.
 *
 * Every body also has a ghost: a flat silhouette drawn only where something is in front of it. A
 * wall between the CAMERA and a person must never hide somebody the server says you can see.
 */

import { THREE, FLOOR_H, Builder, surface, matrixAt } from './surface.js';
import { STANCE } from '../../shared/sim/actor.js';
import { shownKind } from '../kinds.js';
import { makeRng } from '../../shared/core/rng.js';
import { angleDelta, damp } from '../../shared/core/mathx.js';

const HEAD = new THREE.SphereGeometry(1, 14, 10);
const DOME = new THREE.SphereGeometry(1, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.55);
const TUBE = new THREE.CylinderGeometry(0.5, 0.5, 1, 10, 1, true), JOINT = new THREE.SphereGeometry(0.5, 10, 7);
/** Hips, waist, ribs, shoulders, neck, turned once round. */
const TRUNK = new THREE.LatheGeometry([[0, 0], [0.4, 0.01], [0.47, 0.08], [0.44, 0.3], [0.47, 0.55], [0.5, 0.76], [0.43, 0.9], [0.24, 0.98], [0.13, 1.04]].map(([x, y]) => new THREE.Vector2(x, y)), 18);
/** A box with every edge rubbed off. Cloth, packs and pouches have no corners. */
const PILLOW = (() => {
  const g = new THREE.BoxGeometry(1, 1, 1, 4, 4, 4), p = g.attributes.position, n = g.attributes.normal, v = new THREE.Vector3(), c = new THREE.Vector3(), r = 0.3;
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); c.copy(v).clampScalar(r - 0.5, 0.5 - r); v.sub(c).normalize();
    n.setXYZ(i, v.x, v.y, v.z); p.setXYZ(i, c.x + v.x * r, c.y + v.y * r, c.z + v.z * r);
  }
  return g;
})();

/** Bodies are soft. Weapons are not: `hard` draws true boxes. */
class Body extends Builder {
  box(x, y, z, sx, sy, sz, colour, ry = 0, shade = 0.3) {
    if (this.hard) return super.box(x, y, z, sx, sy, sz, colour, ry, shade);
    return this.add(PILLOW, matrixAt(x, y + sy / 2, z, sx, sy, sz, ry), colour, shade);
  }
  /** An arm or a leg: round, thinner at the far end, with a joint at each. */
  limb(a, b, t, colour, t2 = t) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length(), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    const at = (p, s) => this.add(JOINT, matrixAt(p.x, p.y, p.z, s), colour);
    at(A, t); at(B, t2);
    return this.add(TUBE, new THREE.Matrix4().compose(A.clone().add(B).multiplyScalar(0.5), q, new THREE.Vector3((t + t2) / 2, len, (t + t2) / 2)), colour);
  }
}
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
const BOSS = { registrar: ['#2b2f45', '#1f2233'], concierge: ['#6d1f2b', '#22191c'], warden: ['#6a4a22', '#3a2c1c'] };
const RIG = { 'rig-canvas': '#8a7750', 'rig-scout': '#5c6a4a', 'rig-linesman': '#3c4a55', 'rig-quartermaster': '#2e343b', 'rig-revetment': '#22272d' };
const HELM = { 'helm-liner': '#6e6655', 'helm-signals': '#56624a', 'helm-breaker': '#2f353c' };
const BAG = { 'bag-sling': [0.16, 0.26, 0.3, '#75654a'], 'bag-day': [0.2, 0.36, 0.34, '#4d5a49'], 'bag-line': [0.26, 0.46, 0.38, '#44505c'], 'bag-freight': [0.32, 0.6, 0.42, '#5d4c36'] };
/** length, body colour, furniture colour, extra: [magazine length, stock, barrel] */
const GUN = {
  'pistol-mk3': [0.26, '#2a2d31', '#3a3230', 0], 'smg-rattle': [0.5, '#4a4640', '#2e2a26', 0.24], 'smg-cutter': [0.52, '#24272b', '#33383e', 0.22],
  'carbine-line': [0.78, '#2e3134', '#6a4a30', 0.16], 'carbine-marker': [0.8, '#25292d', '#3b4338', 0.22],
  'rifle-kestrel': [1.0, '#2b2d30', '#7a5636', 0.14], 'rifle-drift': [0.86, '#2a2c2f', '#6e4d31', 0.26], 'rifle-registrar': [1.06, '#8a7a4a', '#4a2a22', 0.14],
  'shotgun-farm': [0.82, '#33302c', '#7a5230', 0], 'shotgun-drover': [0.9, '#2c2e31', '#54402e', 0],
};

function gunInto(b, id, mods, y, z) {
  const g = GUN[id];
  if (!g) return 0;
  const [len, metal, wood, mag] = g, x0 = 0.3;
  if (id !== 'pistol-mk3') { b.box(x0 - 0.1, y - 0.07, z, 0.26, 0.12, 0.05, wood); b.box(x0 + 0.16, y - 0.05, z, 0.3, 0.11, 0.06, metal); b.box(x0 + 0.42, y - 0.04, z, 0.24, 0.08, 0.06, wood); }
  b.box(x0 + len / 2 + 0.08, y, z, len - 0.1, 0.035, 0.035, metal);
  if (mag) b.box(x0 + 0.2, y - 0.05 - mag, z, 0.08, mag, 0.045, metal);
  let tip = x0 + len + 0.03;
  if (mods.includes('mod-can')) { b.box(tip + 0.08, y - 0.02, z, 0.22, 0.075, 0.075, '#17191c'); tip += 0.18; }
  if (mods.includes('mod-brake')) b.box(tip, y - 0.01, z, 0.08, 0.055, 0.055, '#5a5f66');
  if (mods.includes('mod-reflex')) b.box(x0 + 0.16, y + 0.06, z, 0.09, 0.07, 0.06, '#c0392b');
  if (mods.includes('mod-scope')) b.box(x0 + 0.16, y + 0.06, z, 0.26, 0.065, 0.065, '#15171a');
  return tip;
}

const tone = new THREE.Color();
const shade = (hex, k) => `#${tone.set(hex).multiplyScalar(k).getHexString()}`;
const mix = (a, b, k) => `#${tone.set(a).lerp(new THREE.Color(b), k).getHexString()}`;
/** Bright when it was bought. Two winters ago. */
const worn = (hex, r) => mix(shade(hex, r.range(0.66, 0.92)), '#6b6259', r.range(0.08, 0.24));
/** What webbing comes in. */
const WEBBING = ['#5a6038', '#8a7650', '#3c4042', '#6b5a3c', '#77807e', '#2f3a2c'];

/**
 * look = [id, kind, weapon, helmet, body, bag, bossId, team, mods, face] as sent by the server.
 * Everything that is not gear is rolled from `face`, so everybody sees the same stranger.
 */
function build(look, me) {
  const kind = me ? 'me' : shownKind(look);
  const [, , gun, helm, rig, bag, boss, , mods = [], face = 0] = look;
  const r = makeRng(face), local = kind === 'scav', soldier = kind === 'contractor' || kind === 'guard';
  const uniform = kind === 'guard' ? GUARD : r.pick(UNIFORM);
  const coat = me ? ME[0] : boss ? BOSS[boss][0] : local ? worn(r.pick(COATS), r) : worn(uniform[0], r);
  const legs = me ? ME[1] : boss ? BOSS[boss][1] : local ? r.pick(TROUSERS) : uniform[1];
  const trim = r.pick(TRIM.filter((c) => c !== coat)), hat = worn(r.pick(HATS), r), skin = me ? SKIN[1] : r.pick(SKIN), hair = r.pick(HAIR);
  const cut = local ? r.pick(['parka', 'puffer', 'anorak', 'jumper', 'overalls', 'long']) : 'plain';
  const tall = me || boss ? 1 : r.range(0.93, 1.07), wide = me || boss ? 1 : r.range(0.93, 1.12) + (cut === 'puffer' ? 0.04 : 0);

  const upper = new Body();
  upper.add(TRUNK, matrixAt(0, 0.84, 0, 0.31, 0.53, 0.49), coat, 0.25);
  upper.add(TUBE, matrixAt(0.01, 1.4, 0, 0.13, 0.12, 0.13), skin);
  if (cut === 'parka') { upper.box(0, 0.7, 0, 0.3, 0.2, 0.48, coat); upper.box(-0.05, 1.32, 0, 0.26, 0.1, 0.34, trim); }
  if (cut === 'long') { upper.box(-0.01, 0.52, 0, 0.29, 0.38, 0.46, shade(coat, 0.9)); for (const y of [0.95, 1.08, 1.21]) upper.box(0.14, y, 0, 0.02, 0.035, 0.05, trim, 0, 0); }
  if (cut === 'puffer') for (const y of [0.87, 1.0, 1.13, 1.25]) upper.box(0, y, 0, 0.33, 0.1, 0.52, y === 1.13 ? trim : coat, 0, 0.45);
  if (cut === 'anorak') { upper.box(0, 1.12, 0, 0.285, 0.2, 0.475, trim); upper.box(0.14, 0.92, 0, 0.03, 0.14, 0.26, shade(coat, 0.8), 0, 0); }
  if (cut === 'jumper') for (const y of [0.93, 1.05, 1.17]) upper.box(0, y, 0, 0.28, 0.045, 0.47, trim, 0, 0);
  if (cut === 'overalls') { upper.box(0.02, 0.84, 0, 0.27, 0.34, 0.38, legs); for (const z of [-0.12, 0.12]) upper.box(0, 1.15, z, 0.285, 0.22, 0.06, legs, 0, 0); }
  if (cut !== 'parka' && cut !== 'long') upper.box(0, 0.84, 0, 0.285, 0.07, 0.475, '#2a2521', 0, 0);
  if (soldier) for (let k = 0; k < 7; k++) upper.box(r.range(-0.03, 0.03), r.range(0.88, 1.24), r.range(-0.17, 0.17), 0.275, r.range(0.05, 0.11), r.range(0.08, 0.17), uniform[2 + (k & 1)], 0, 0);

  if (rig) {
    const c = me ? RIG[rig] : mix(shade(RIG[rig], r.range(0.82, 1.22)), r.pick(WEBBING), soldier ? 0.65 : 0.35), heavy = rig !== 'rig-canvas';
    // A local's vest is worn over a coat you can still see. A soldier's is the outfit.
    upper.box(0, local ? 0.98 : 0.97, 0, 0.36, local ? 0.27 : 0.36, local ? 0.42 : 0.5, c);
    const n = me ? 3 : r.int(2, 4);
    for (let k = 0; k < n; k++) upper.box(0.2, 0.95, (k - (n - 1) / 2) * 0.4 / n, 0.06, me ? 0.13 : r.range(0.1, 0.16), 0.32 / n, shade(c, 0.86), 0, 0.5);
    if (heavy) upper.box(0.19, 1.13, 0, 0.03, 0.16, 0.32, '#1f2327');
    if (rig === 'rig-revetment') for (const z of [-0.33, 0.33]) upper.box(0, 1.16, z, 0.26, 0.2, 0.17, c);
    if (rig === 'rig-quartermaster') upper.box(0, 0.8, 0, 0.33, 0.17, 0.44, c);
  } else if (!me && !local) upper.box(0.02, 1.2, 0, 0.26, 0.14, 0.3, legs);
  if (local && r.chance(0.55)) { const s = r.pick(HATS); upper.box(0.01, 1.32, 0, 0.27, 0.1, 0.29, s); if (r.chance(0.6)) upper.box(0.15, 1.06, r.range(-0.08, 0.08), 0.04, 0.3, 0.09, s); }
  if (soldier && r.chance(0.35)) upper.box(0.01, 1.32, 0, 0.27, 0.1, 0.29, r.pick(['#8c8160', '#4a4f3c', '#77705a']));

  if (bag) {
    const [d, h, w, c0] = BAG[bag], c = me ? c0 : mix(shade(c0, r.range(0.8, 1.3)), local ? r.pick(TROUSERS) : r.pick(WEBBING), 0.5), x = -0.17 - d / 2;
    upper.box(x, 1.36 - h, 0, d, h, w, c); upper.box(x, 1.34, 0, d + 0.02, 0.05, w + 0.02, shade(c, 0.8));
    if (!me && r.chance(0.45)) upper.box(x, 1.39, 0, 0.13, 0.12, w + 0.16, local ? r.pick(COATS) : r.pick(['#5b5a43', '#7c7354', '#474c44']));     // a bedroll
    if (soldier && r.chance(0.4)) upper.limb([x - 0.04, 1.3, w / 2], [x - 0.1, 1.95, w / 2 + 0.06], 0.02, '#191b1e');                                // a radio
    if (local && r.chance(0.4)) upper.box(x - d / 2 - 0.03, 1.1 - h / 3, r.range(-0.1, 0.1), 0.07, 0.13, 0.11, '#b9a98a');                            // a tin mug
  }

  headInto(upper, { r, me, local, soldier, boss, helm, hat, skin, hair, coat, trim, uniform, hooded: cut === 'parka' && !helm && r.chance(0.5) });

  const arms = new Body();
  const y = 1.2;
  arms.hard = true;
  const tip = gun ? gunInto(arms, gun, mods, y, 0.04) : 0;
  arms.hard = false;
  const sleeve = cut === 'overalls' ? trim : coat, bare = soldier && r.chance(0.22), near = gun === 'pistol-mk3' ? 0.36 : 0.3, far = gun === 'pistol-mk3' ? 0.38 : 0.66;
  const thick = cut === 'puffer' ? 0.19 : 0.155;
  arms.limb([0, 1.27, 0.24], [0.1, 1.05, 0.28], thick, sleeve, thick * 0.82); arms.limb([0.1, 1.05, 0.28], [near, y - 0.05, 0.08], thick * 0.78, bare ? skin : sleeve, 0.085);
  arms.limb([0, 1.27, -0.24], [0.26, 1.07, -0.25], thick, sleeve, thick * 0.82); arms.limb([0.26, 1.07, -0.25], [far, y - 0.04, 0], thick * 0.78, bare ? skin : sleeve, 0.085);
  // The camera looks down, so shoulders are most of what you see: a soldier's are padded and square.
  if (soldier) for (const z of [-0.28, 0.28]) arms.box(0, 1.24, z, 0.2, 0.13, 0.15, uniform[2], 0, 0.3);
  const glove = me || soldier ? '#23262a' : r.chance(0.5) ? r.pick(HATS) : skin;
  arms.box(near, y - 0.1, 0.06, 0.09, 0.09, 0.08, glove); arms.box(far, y - 0.09, 0, 0.09, 0.08, 0.09, glove);

  const leg = new Body();
  leg.limb([-0.01, -0.03, 0], [0.025, -0.42, 0], 0.2, legs, 0.155); leg.limb([0.025, -0.42, 0], [0, -0.8, 0], 0.155, legs, 0.115);
  if (soldier) { leg.box(0.03, -0.5, 0, 0.17, 0.14, 0.19, '#22261f', 0, 0); leg.box(0, -0.3, 0, 0.18, 0.1, 0.18, uniform[2], 0, 0); }
  const boot = me ? '#1d1a18' : r.pick(['#1d1a18', '#3a2a1e', '#2b2d31', local ? '#8a5a2e' : '#26231c']);
  if (local && r.chance(0.4)) leg.box(0, -0.8, 0, 0.19, 0.2, 0.18, boot, 0, 0); leg.box(0.04, -0.88, 0, 0.27, 0.11, 0.16, boot, 0, 0);
  return { upper: upper.build(), arms: arms.build(), leg: leg.build(), tip, tall, wide };
}

/** What is on somebody's neck, and what is on that. */
function headInto(b, { r, me, local, soldier, boss, helm, hat, skin, hair, coat, trim, uniform, hooded }) {
  const dome = (c, sx = 0.145, sy = 0.14, y = 1.565, x = -0.005) => b.add(DOME, matrixAt(x, y, 0, sx, sy, sx * 0.97), c, 0.3);
  const masked = soldier && r.chance(0.45);
  b.add(HEAD, matrixAt(0.02, 1.53, 0, 0.125, 0.15, 0.12), masked ? '#2c302a' : skin, 0.2);
  if (masked) b.box(0.125, 1.535, 0, 0.03, 0.045, 0.15, skin, 0, 0);
  else if (!me && !boss && r.chance(local ? 0.45 : 0.3)) b.box(0.08, 1.38, 0, 0.12, r.range(0.09, 0.15), 0.17, hair, 0, 0);

  if (helm) {
    const c = helm === 'helm-liner' ? (local ? hat : '#6e6655') : shade(HELM[helm], me ? 1 : r.range(0.8, 1.35));
    b.add(DOME, matrixAt(0, 1.55, 0, 0.17, 0.16, 0.16), c, 0.3);
    if (helm === 'helm-liner' && !me) for (const z of [-0.14, 0.14]) b.box(0, 1.42, z, 0.12, 0.16, 0.04, c, 0, 0);
    if (helm === 'helm-breaker') b.box(0.12, 1.45, 0, 0.08, 0.1, 0.24, '#14171a', 0, 0);
    if (me || helm === 'helm-liner') return;
    const extra = r.int(0, 4);
    if (extra === 0) { b.box(0.13, 1.58, 0, 0.06, 0.08, 0.22, '#17191c', 0, 0); b.box(0.155, 1.59, 0, 0.02, 0.05, 0.19, r.pick(['#c2702a', '#5a8fb0', '#3a3f44']), 0, 0); }   // goggles, pushed up
    if (extra === 1) for (const z of [-0.17, 0.17]) b.box(0, 1.47, z, 0.1, 0.13, 0.06, '#1c1f22', 0, 0);                                                                     // a headset
    if (extra === 2) for (let k = 0; k < 4; k++) b.box(r.range(-0.08, 0.08), 1.63, r.range(-0.08, 0.08), 0.1, 0.07, 0.08, uniform[2 + (k & 1)], k, 0);                       // a scrim cover
    if (extra === 3) b.box(0.15, 1.63, 0, 0.08, 0.06, 0.07, '#111315', 0, 0);
    return;
  }
  if (boss === 'registrar') { b.box(0, 1.62, 0, 0.3, 0.05, 0.3, '#20233a'); b.box(0, 1.67, 0, 0.22, 0.08, 0.24, '#2b2f55'); b.box(0.11, 1.68, 0, 0.02, 0.05, 0.08, '#d8b24a', 0, 0); return; }
  if (boss) { b.box(0, 1.64, 0, 0.2, 0.1, 0.2, '#7d2432'); return; }
  if (me) { dome('#2c3a36'); return; }
  if (hooded) { dome(coat, 0.18, 0.18, 1.52, -0.03); b.box(0.1, 1.44, 0, 0.05, 0.24, 0.27, trim, 0, 0); return; }

  const brim = (c, x, w, d) => b.box(x, 1.585, 0, d, 0.025, w, c, 0, 0);
  switch (local ? r.pick(['beanie', 'bobble', 'flaps', 'cap', 'hair', 'long', 'kerchief', 'wide']) : r.pick(['cap', 'boonie', 'beret', 'headset', 'watch', 'hair'])) {
    case 'beanie': dome(hat); b.box(0, 1.555, 0, 0.29, 0.05, 0.28, shade(hat, 0.75), 0, 0); break;
    case 'bobble': dome(hat, 0.145, 0.17); b.box(0, 1.6, 0, 0.27, 0.035, 0.265, trim, 0, 0); b.add(HEAD, matrixAt(-0.01, 1.76, 0, 0.06), trim); break;
    case 'flaps': b.box(-0.01, 1.57, 0, 0.27, 0.13, 0.28, shade(hat, 0.7)); b.box(0.13, 1.58, 0, 0.04, 0.12, 0.24, trim, 0, 0); for (const z of [-0.14, 0.14]) b.box(-0.01, 1.4, z, 0.13, 0.2, 0.05, trim, 0, 0); break;
    case 'cap': { const c = local ? hat : uniform[0]; dome(c); brim(shade(c, 0.8), 0.17, 0.2, 0.14); break; }
    case 'boonie': dome(uniform[0], 0.14, 0.13); b.box(0, 1.57, 0, 0.42, 0.025, 0.42, uniform[1], 0.4, 0); b.box(0, 1.595, 0, 0.29, 0.03, 0.29, uniform[2], 0, 0); break;
    case 'beret': b.add(DOME, matrixAt(-0.02, 1.585, 0.03, 0.17, 0.09, 0.17), r.pick(['#4b2730', '#2a3a33', '#2b2f38']), 0.2); break;
    case 'headset': dome(hair, 0.135, 0.13); for (const z of [-0.135, 0.135]) b.box(0, 1.47, z, 0.1, 0.13, 0.06, '#1c1f22', 0, 0); b.box(0, 1.69, 0, 0.05, 0.03, 0.28, '#1c1f22', 0, 0); break;
    case 'watch': dome('#23272a'); break;
    case 'long': dome(hair, 0.145, 0.14); b.box(-0.1, 1.3, 0, 0.09, 0.3, 0.22, hair); break;
    case 'kerchief': dome(hat, 0.15, 0.14); b.box(-0.13, 1.46, 0, 0.08, 0.14, 0.14, hat); break;
    case 'wide': dome(shade(hat, 0.8), 0.13, 0.14); b.box(0, 1.57, 0, 0.4, 0.025, 0.4, shade(hat, 0.65), 0.78, 0); break;
    default: if (r.chance(0.75)) dome(hair, 0.135, 0.12, 1.57, -0.02);
  }
}

const cache = new Map();
function geometry(look, me) {
  const key = `${me}${look.slice(1).join()}`;
  if (!cache.has(key)) cache.set(key, build(look, me));
  return cache.get(key);
}
/** Between raids. Nobody from the last one is ever drawn again. */
export function forgetPeople() {
  for (const g of cache.values()) { g.upper.dispose(); g.arms.dispose(); g.leg.dispose(); }
  cache.clear();
}

let mats = null;
export function initPeople(lampFor) {
  // Flat and opaque: blended, the overlapping boxes of one body would add up to a flare.
  const ghost = (c) => new THREE.MeshBasicMaterial({ color: c, depthFunc: THREE.GreaterDepth, depthWrite: false });
  mats = {
    /** One per floor: they stand in that floor's light. */
    body: lampFor.map((lamp) => surface(new THREE.MeshLambertMaterial({ vertexColors: true }), { lamp, fogged: false })),
    sensed: new THREE.MeshBasicMaterial({ color: 0x8fa3b8, transparent: true, opacity: 0.3, depthTest: false, depthWrite: false }),
    ghostMe: ghost(0x3f7a60),
    /** One colour for everybody: through a wall you know somebody is there, not who. */
    ghostThem: ghost(0x5f534e),
  };
}

const PLAIN = [0, 'scav', null, null, null, null, null, 1, [], 0];

export function makePerson(scene, look, { me = false } = {}) {
  const root = new THREE.Group(), body = new THREE.Group(), upper = new THREE.Group(), arms = new THREE.Group(), hips = new THREE.Group();
  root.scale.setScalar(SCALE);
  arms.position.y = 1.2; hips.position.y = 0.88;
  upper.add(arms); body.add(upper, hips); root.add(body);
  const legs = [new THREE.Group(), new THREE.Group()];
  legs[0].position.z = 0.12; legs[1].position.z = -0.12;
  hips.add(...legs);
  scene.add(root);

  const p = {
    root, look: null, tip: 0.8, walk: 0, stance: 1, prone: 0, fall: 0, kick: 0, legYaw: 0, dead: false, z: -1, sensed: false, meshes: [], ghosts: [], moved: 0,
    fallDir: (look && look[0] % 2 ? 1 : -1),
  };

  p.dress = (l) => {
    if (p.look === l) return;
    p.look = l;
    for (const m of [...p.meshes, ...p.ghosts]) m.parent.remove(m);
    p.meshes = []; p.ghosts = [];
    const g = geometry(l || PLAIN, me);
    p.tip = g.tip;
    root.scale.set(SCALE * g.wide, SCALE * g.tall, SCALE * g.wide);
    const put = (geo, into, ghosted, dy = 0) => {
      const m = new THREE.Mesh(geo, mats.body[0]); m.castShadow = true; m.renderOrder = 2; m.position.y = dy; into.add(m); p.meshes.push(m);
      if (ghosted) { const q = new THREE.Mesh(geo, me ? mats.ghostMe : mats.ghostThem); q.renderOrder = 1; q.position.y = dy; into.add(q); p.ghosts.push(q); }
    };
    put(g.upper, upper, true); put(g.arms, arms, true, -1.2); put(g.leg, legs[0], true); put(g.leg, legs[1], true);
    p.z = -1;
  };
  p.dress(look || null);

  /** Pose for this frame. a = { x, y, z, aim, vx, vy, stance, alive, perception } */
  p.update = (a, dt, extra = {}) => {
    root.position.set(a.x, a.z * FLOOR_H, a.y);
    root.rotation.y = -a.aim;
    const sensed = a.perception === 1 && a.alive !== false;
    if (p.z !== a.z || p.sensed !== sensed) {
      p.z = a.z; p.sensed = sensed;
      for (const m of p.meshes) { m.material = sensed ? mats.sensed : mats.body[a.z] || mats.body[0]; m.castShadow = !sensed; }
      for (const m of p.ghosts) m.visible = !sensed;
    }

    const speed = Math.hypot(a.vx || 0, a.vy || 0);
    const stand = a.stance === STANCE.STAND ? 1 : a.stance === STANCE.CROUCH ? 0.62 : 0.62;
    p.stance = damp(p.stance, stand, 14, dt);
    p.prone = damp(p.prone, a.stance === STANCE.PRONE ? 1 : 0, 9, dt);
    p.kick = damp(p.kick, 0, 18, dt);

    // Legs go where you are going; the body goes where you are looking.
    let yaw = 0, back = 1;
    if (speed > 0.2) { yaw = angleDelta(a.aim, Math.atan2(a.vy, a.vx)); if (Math.abs(yaw) > 1.8) { yaw += yaw > 0 ? -Math.PI : Math.PI; back = -1; } }
    p.legYaw = damp(p.legYaw, yaw, 12, dt);
    hips.rotation.y = -p.legYaw;
    p.walk += speed * dt * 3.5 * back;
    const swing = Math.min(1, speed / 2.4) * (0.55 + Math.min(0.35, speed * 0.05));
    legs[0].rotation.z = Math.sin(p.walk) * swing; legs[1].rotation.z = -Math.sin(p.walk) * swing;
    const squat = 1 - p.stance;
    hips.position.y = 0.88 * p.stance; legs[0].scale.y = legs[1].scale.y = p.stance;
    upper.position.y = -0.88 * squat + Math.abs(Math.cos(p.walk)) * 0.035 * Math.min(1, speed / 2);
    upper.rotation.z = -(squat * 0.5 + Math.min(0.24, speed * 0.045) * back);

    const sprint = a.sprinting ? 1 : 0;
    arms.rotation.z = -(sprint * 0.55 + (extra.busy ? 0.75 : 0) + (extra.reload ? 0.45 + Math.sin(extra.reload * 9) * 0.08 : 0)) + p.kick * 0.09 - upper.rotation.z;
    arms.position.x = -p.kick * 0.07;
    arms.rotation.y = (extra.reload ? 0.3 : 0) + sprint * 0.5;

    body.rotation.z = -p.prone * 1.42; body.position.y = p.prone * 0.24; body.position.x = -p.prone * 0.75;
    if (p.prone > 0.02) arms.rotation.z += p.prone * 1.42;

    if (a.alive === false) p.fall = Math.min(1, p.fall + dt * 3.4); else p.fall = 0;
    if (p.fall > 0) {
      const t = 1 - (1 - p.fall) ** 2;
      body.rotation.x = p.fallDir * t * 1.5; body.position.y = t * 0.2;
      arms.rotation.z = -t * 0.9; legs[0].rotation.z = t * 0.35; legs[1].rotation.z = -t * 0.2;
    } else body.rotation.x = 0;
  };

  p.muzzle = () => { arms.updateWorldMatrix(true, false); return arms.localToWorld(new THREE.Vector3(p.tip, 0.02, 0.04)); };
  p.remove = () => scene.remove(root);
  return p;
}
