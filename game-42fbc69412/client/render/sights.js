/**
 * Lasers, and the glass of a lamp that is on. Both start at the thing on the gun, wherever the hands have it.
 *
 * A laser shows for everybody you can see holding one up: yours tells you where the gun points, and theirs tells you that somebody is there.
 * It stops at the first thing it meets, by the same shapes a round goes by, so what it touches is what you would hit.
 */
import { quick } from './temporalInputs.js';
import { THREE } from './surface.js';
import { castRay } from '../../shared/sim/grid.js';
import { laserEnd, gunUp, REACH, SHOULDER } from '../../shared/sim/beams.js';
import { isOpaque } from '../../shared/sim/materials.js';

const RAYS = 15, RINGS = 6;
const MOST = 96;
/** The one laser without a colour of its own. */
const RED = '#ff5040';

export { laserEnd, gunUp };

export function makeSights(scene) {
  const bar = new THREE.BoxGeometry(1, 1, 1).translate(0.5, 0, 0);
  const glow = (geo, more) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, ...more }), MOST); m.frustumCulled = false; m.count = 0; m.renderOrder = 6; scene.add(quick(m)); return m; };
  const beams = glow(bar, {}), dots = glow(new THREE.SphereGeometry(1, 8, 6), {});
  // The light in the air in front of a lamp: a fan at the height of the glass, each ray as long as what is in front of it lets it be.
  const shaft = new THREE.BufferGeometry(), spots = new Float32Array(RAYS * RINGS * 3), tints = new Float32Array(RAYS * RINGS * 3), faces = [];
  for (let i = 1; i < RAYS; i++) for (let k = 1; k < RINGS; k++) { const a = i * RINGS + k, b = a - RINGS; faces.push(a, b, a - 1, b, b - 1, a - 1); }
  shaft.setAttribute('position', new THREE.BufferAttribute(spots, 3)); shaft.setAttribute('color', new THREE.BufferAttribute(tints, 3)); shaft.setIndex(faces);
  const air = new THREE.Mesh(shaft, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  air.frustumCulled = false; air.renderOrder = 5; air.visible = false; scene.add(air);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
  const dot = (p, r, colour, k) => { if (dots.count >= MOST) return; dots.setMatrixAt(dots.count, M.compose(p, Q.identity(), S.setScalar(r))); dots.setColorAt(dots.count++, C.set(colour).multiplyScalar(k)); };

  return {
    begin() { beams.count = dots.count = 0; air.visible = false; },
    end() { for (const m of [beams, dots]) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } },

    /** `from` is the lens in the world. `eye` is you, for somebody else's: of theirs you see only the stretches you could see the air of. */
    laser(from, aim, colour, { grid, bodies, night = 0, eye = null }) {
      const reach = laserEnd(grid, from.x, from.z, aim, SHOULDER, bodies), dx = Math.cos(aim), dy = Math.sin(aim);
      const open = (d) => { if (!eye) return true; const u = from.x + dx * d - eye.x, v = from.z + dy * d - eye.y, n = Math.hypot(u, v) || 1; return !castRay(grid, eye.x, eye.y, u / n, v / n, Math.max(0, n - 0.05), isOpaque).hit; };
      const strong = 0.42 + 0.5 * night, n = Math.max(1, Math.min(14, Math.ceil(reach / 3)));
      for (let i = 0; i < n && beams.count < MOST; i++) {
        const a = reach * i / n, b = reach * (i + 1) / n; if (!open((a + b) / 2)) continue;
        Q.setFromAxisAngle(UP, -aim);
        // Brightest where it leaves the glass. Out there it is a thread, and the dot is what you see.
        const k = strong * (1 - 0.55 * i / n);
        for (const [w, part] of [[0.016, 1], [0.05, 0.2]]) if (beams.count < MOST) { beams.setMatrixAt(beams.count, M.compose(P.set(from.x + dx * a, from.y, from.z + dy * a), Q, S.set(b - a, w, w))); beams.setColorAt(beams.count++, C.set(colour || RED).multiplyScalar(k * part)); }
      }
      dot(from, 0.022, colour || RED, 0.9);
      if (reach < REACH && open(Math.max(0, reach - 0.1))) { P.set(from.x + dx * reach, from.y, from.z + dy * reach); dot(P, 0.045, colour || RED, 1); dot(P, 0.11, colour || RED, 0.28); }
    },

    /** `beam` is [cosine of half the angle, reach], the same two numbers the lit ground goes by. */
    lamp(from, aim, beam, { grid, night = 0 }) {
      const half = Math.acos(beam[0]), long = Math.min(9, beam[1] * 0.75), cold = beam[0] >= 0.9, tone = cold ? [0.8, 0.92, 1] : [1, 0.88, 0.66], strong = 0.05 + 0.27 * night;
      for (let i = 0; i < RAYS; i++) {
        const side = i / (RAYS - 1) * 2 - 1, a = aim + side * half, end = laserEnd(grid, from.x, from.z, a, SHOULDER, [], long), edge = (1 - side * side) ** 1.5;
        for (let k = 0; k < RINGS; k++) {
          const n = (i * RINGS + k) * 3, d = end * k / (RINGS - 1), left = Math.max(0, 1 - d / long) ** 1.6 * edge * strong;
          spots[n] = from.x + Math.cos(a) * d; spots[n + 1] = from.y; spots[n + 2] = from.z + Math.sin(a) * d;
          for (let c = 0; c < 3; c++) tints[n + c] = tone[c] * left;
        }
      }
      shaft.attributes.position.needsUpdate = shaft.attributes.color.needsUpdate = true; air.visible = true;
      dot(from, 0.035, cold ? '#e8f4ff' : '#fff0cf', 1); dot(from, 0.1, cold ? '#bfdcff' : '#ffdf9e', 0.35);
    },
  };
}
