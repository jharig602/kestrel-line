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
import { angleDelta, damp } from '../../shared/core/mathx.js';

const HEAD = new THREE.IcosahedronGeometry(1, 1);
const DOME = new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.55);
const SCALE = 1.12;

const CLOTH = {
  player: ['#3e5a52', '#33463f', '#c79a7a'],
  scav: [['#6b5a45', '#4a4238'], ['#5a4a4a', '#3d3a40'], ['#4f5b48', '#46402f'], ['#7a5240', '#39404a'], ['#555c66', '#3a3630']],
  contractor: [['#4a5158', '#33383f'], ['#5b5a4c', '#3c3d36'], ['#3f4a58', '#2d333c']],
  guard: [['#2f3b34', '#262c29']],
  registrar: [['#2b2f45', '#1f2233']], concierge: [['#6d1f2b', '#22191c']], warden: [['#6a4a22', '#3a2c1c']],
};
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

/** look = [id, kind, weapon, helmet, body, bag, bossId, team, mods] as sent by the server. */
function build(look) {
  const [id, kind, gun, helm, rig, bag, boss, , mods = []] = look;
  const pool = CLOTH[boss] || CLOTH[kind] || CLOTH.scav;
  const [coat, legs] = kind === 'player' && !boss ? [CLOTH.player[0], CLOTH.player[1]] : pool[id % pool.length];
  const skin = CLOTH.player[2];

  const upper = new Builder();
  upper.box(0, 0.86, 0, 0.27, 0.5, 0.46, coat);
  upper.box(0, 0.84, 0, 0.28, 0.07, 0.47, '#2a2521', 0, 0);
  if (rig) {
    const heavy = rig !== 'rig-canvas', c = RIG[rig];
    upper.box(0, 0.97, 0, 0.35, 0.36, 0.5, c);
    for (const z of [-0.13, 0, 0.13]) upper.box(0.19, 0.96, z, 0.06, 0.13, 0.1, c, 0, 0.5);
    if (heavy) upper.box(0.185, 1.13, 0, 0.03, 0.16, 0.32, '#1f2327');
    if (rig === 'rig-revetment') for (const z of [-0.33, 0.33]) upper.box(0, 1.16, z, 0.26, 0.2, 0.17, c);
    if (rig === 'rig-quartermaster') upper.box(0, 0.8, 0, 0.33, 0.17, 0.44, c);
  } else upper.box(0.02, 1.2, 0, 0.26, 0.14, 0.3, legs);
  if (bag) { const [d, h, w, c] = BAG[bag]; upper.box(-0.16 - d / 2, 1.36 - h, 0, d, h, w, c); upper.box(-0.16 - d / 2, 1.34, 0, d + 0.02, 0.05, w + 0.02, c); }
  upper.add(HEAD, matrixAt(0.02, 1.53, 0, 0.125, 0.15, 0.12), skin, 0.2);
  if (helm) { upper.add(DOME, matrixAt(0, 1.55, 0, 0.17, 0.16, 0.16), HELM[helm], 0.3); if (helm === 'helm-breaker') upper.box(0.12, 1.45, 0, 0.08, 0.1, 0.24, '#14171a', 0, 0); }
  else if (boss === 'registrar') { upper.box(0, 1.62, 0, 0.3, 0.05, 0.3, '#20233a'); upper.box(0, 1.67, 0, 0.22, 0.08, 0.24, '#2b2f55'); upper.box(0.11, 1.68, 0, 0.02, 0.05, 0.08, '#d8b24a', 0, 0); }
  else if (boss === 'concierge') upper.box(0, 1.64, 0, 0.2, 0.1, 0.2, '#7d2432');
  else upper.add(DOME, matrixAt(-0.005, 1.565, 0, 0.145, 0.14, 0.14), kind === 'player' ? '#2c3a36' : ['#4b3a32', '#2f3640', '#5b2f2a', '#3f4632'][id % 4], 0.3);

  const arms = new Builder();
  const y = 1.2;
  const tip = gun ? gunInto(arms, gun, mods, y, 0.04) : 0;
  const sleeve = coat, near = gun === 'pistol-mk3' ? 0.36 : 0.3, far = gun === 'pistol-mk3' ? 0.38 : 0.66;
  arms.limb([0, 1.28, 0.26], [0.12, 1.06, 0.27], 0.12, sleeve); arms.limb([0.12, 1.06, 0.27], [near, y - 0.05, 0.08], 0.1, sleeve);
  arms.limb([0, 1.28, -0.26], [0.26, 1.08, -0.24], 0.12, sleeve); arms.limb([0.26, 1.08, -0.24], [far, y - 0.04, 0], 0.1, sleeve);
  arms.box(near, y - 0.1, 0.06, 0.09, 0.09, 0.08, '#23262a'); arms.box(far, y - 0.09, 0, 0.09, 0.08, 0.09, '#23262a');

  const leg = new Builder();
  leg.box(0, -0.86, 0, 0.17, 0.84, 0.17, legs, 0, 0.2); leg.box(0.04, -0.88, 0, 0.27, 0.11, 0.16, '#1d1a18', 0, 0);
  return { upper: upper.build(), arms: arms.build(), leg: leg.build(), tip };
}

const cache = new Map();
function geometry(look) {
  const key = look.slice(1).join() + (look[0] % 20);
  if (!cache.has(key)) cache.set(key, build(look));
  return cache.get(key);
}

let mats = null;
export function initPeople(lampFor) {
  // Flat and opaque: blended, the overlapping boxes of one body would add up to a flare.
  const ghost = (c) => new THREE.MeshBasicMaterial({ color: c, depthFunc: THREE.GreaterDepth, depthWrite: false });
  mats = {
    /** One per floor: they stand in that floor's light. */
    body: lampFor.map((lamp) => surface(new THREE.MeshLambertMaterial({ vertexColors: true }), { lamp, fogged: false })),
    sensed: new THREE.MeshBasicMaterial({ color: 0x8fa3b8, transparent: true, opacity: 0.3, depthTest: false, depthWrite: false }),
    ghostMe: ghost(0x3f7a60), ghostThem: ghost(0x9a5040),
  };
}

const PLAIN = [0, 'scav', null, null, null, null, null, 1, []];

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
    const g = geometry(l || PLAIN);
    p.tip = g.tip;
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
    arms.rotation.z = -(sprint * 0.55 + (extra.busy ? 0.75 : 0) + (extra.reload ? 0.45 + Math.sin(extra.reload * 9) * 0.08 : 0)) + p.kick * 0.09 - upper.rotation.z * (1 - p.prone);
    arms.position.x = -p.kick * 0.07;
    arms.rotation.y = (extra.reload ? 0.3 : 0) + sprint * 0.5;

    body.rotation.z = -p.prone * 1.42; body.position.y = p.prone * 0.16; body.position.x = -p.prone * 0.75;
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
