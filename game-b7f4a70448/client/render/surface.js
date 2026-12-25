/**
 * What every surface in the world has in common.
 *
 * One small addition to three's own lighting, shared by every material: lantern light baked
 * per floor (with walls in the way), muzzle flashes, your own lamp, and the fog of war.
 * Doing all four as texture lookups means a hundred lanterns cost the same as none.
 *
 * THE FOG HERE IS A PICTURE. Who you can see was decided by the server. See shared/sim/vision.js.
 */

import * as THREE from '../../node_modules/three/build/three.module.js';

export { THREE };

/** Height between storeys, metres. Walls are cut lower than this so you can see into rooms. */
export const FLOOR_H = 2.25;
export const WALL_H = 1.9;
export const FLASHES = 4;

export const U = {
  uVis: { value: null },
  uSize: { value: new THREE.Vector2(1, 1) },
  /** x, y, lamp strength, lamp reach */
  uMe: { value: new THREE.Vector4(0, 0, 0, 1) },
  uFlash: { value: Array.from({ length: FLASHES }, () => new THREE.Vector4(0, 0, 0, 0)) },
  uTime: { value: 0 },
  uDetail: { value: null },
};

const HEAD = /* glsl */`
uniform sampler2D uVis; uniform sampler2D uLamp; uniform sampler2D uDetail;
uniform vec2 uSize; uniform vec4 uMe; uniform vec4 uFlash[${FLASHES}]; uniform float uDim;
varying vec3 vW;
`;
const LIGHT = /* glsl */`
{
  vec2 muv = vW.xz / uSize;
  vec3 extra = texture2D(uLamp, muv).rgb * 2.4;
  float mine = texture2D(uVis, muv).r;
  vec2 md = vW.xz - uMe.xy;
  extra += vec3(1.0, .93, .8) * uMe.z * mine * mine * exp(-dot(md, md) / uMe.w);
  for (int i = 0; i < ${FLASHES}; i++) {
    vec2 fd = vW.xz - uFlash[i].xy;
    extra += vec3(1.0, .74, .42) * uFlash[i].z * exp(-dot(fd, fd) / 16.0);
  }
  #ifdef DETAIL
  diffuseColor.rgb *= .78 + .44 * texture2D(uDetail, vW.xz * .37).r;
  #endif
  outgoingLight += diffuseColor.rgb * extra;
}
`;
const FOG = /* glsl */`
#ifdef FOGGED
{
  float v = texture2D(uVis, vW.xz / uSize).r * uDim;
  vec3 c = gl_FragColor.rgb;
  float g = dot(c, vec3(.30, .59, .11));
  gl_FragColor.rgb = mix(mix(vec3(g), c, .35) * vec3(.42, .47, .57) + vec3(.010, .014, .022), c, v);
}
#endif
`;

/**
 * Hook a standard three material up to all of the above.
 *   lamp    this floor's baked lantern light
 *   fogged  dims where you are not looking. Off for people: anyone the server sent is drawn
 *   veil    thins out in front of you, for tree canopies
 */
export function surface(mat, { lamp, fogged = true, detail = false, veil = false, dim = { value: 1 } }) {
  mat.defines = { ...(mat.defines || {}), ...(fogged ? { FOGGED: 1 } : {}), ...(detail ? { DETAIL: 1 } : {}), ...(veil ? { VEIL: 1 } : {}) };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uLamp: lamp, uDim: dim });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 w4 = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
          w4 = instanceMatrix * w4;
          #endif
          vW = (modelMatrix * w4).xyz; }`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>\n${HEAD}`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
        #ifdef VEIL
        { float near = distance(vW.xz, uMe.xy + vec2(0.0, 1.3));
          float keep = mix(.12, 1.0, smoothstep(1.2, 3.6, near));
          vec2 cell = floor(mod(gl_FragCoord.xy, 4.0));
          float th = fract(dot(cell, vec2(.25, .5)) + cell.x * cell.y * .0625 * 3.0);
          if (vW.y > .9 && th > keep) discard; }
        #endif`)
      .replace('#include <opaque_fragment>', `${LIGHT}\n#include <opaque_fragment>`)
      .replace('#include <dithering_fragment>', `#include <dithering_fragment>\n${FOG}`);
  };
  mat.customProgramCacheKey = () => `k${fogged}${detail}${veil}`;
  return mat;
}

// ---------------------------------------------------------------------------
// Building geometry out of coloured boxes
// ---------------------------------------------------------------------------

const tmpC = new THREE.Color();
const tmpV = new THREE.Vector3(), tmpN = new THREE.Vector3(), nm = new THREE.Matrix3();
const UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);

/** Collects many small shapes into one mesh, so a furnished building is one draw call. */
export class Builder {
  constructor() { this.p = []; this.n = []; this.c = []; this.uv = []; this.i = []; }

  /** `shade` darkens the lowest vertices: cheap contact shadow. */
  add(geo, matrix, colour, shade = 0) {
    const base = this.p.length / 3;
    const P = geo.attributes.position, N = geo.attributes.normal, T = geo.attributes.uv;
    nm.getNormalMatrix(matrix);
    tmpC.set(colour);
    geo.computeBoundingBox();
    const y0 = geo.boundingBox.min.y, dy = Math.max(1e-6, geo.boundingBox.max.y - y0);
    for (let k = 0; k < P.count; k++) {
      const s = 1 - shade * (1 - (P.getY(k) - y0) / dy);
      tmpV.fromBufferAttribute(P, k).applyMatrix4(matrix);
      tmpN.fromBufferAttribute(N, k).applyMatrix3(nm).normalize();
      this.p.push(tmpV.x, tmpV.y, tmpV.z); this.n.push(tmpN.x, tmpN.y, tmpN.z);
      this.c.push(tmpC.r * s, tmpC.g * s, tmpC.b * s);
      this.uv.push(T ? T.getX(k) : 0, T ? T.getY(k) : 0);
    }
    if (geo.index) for (let k = 0; k < geo.index.count; k++) this.i.push(base + geo.index.getX(k));
    else for (let k = 0; k < P.count; k++) this.i.push(base + k);
    return this;
  }

  /** A box by its centre-bottom, turned about y. */
  box(x, y, z, sx, sy, sz, colour, ry = 0, shade = 0.35) {
    const m = new THREE.Matrix4().makeRotationY(ry);
    m.setPosition(x, y + sy / 2, z);
    m.multiply(new THREE.Matrix4().makeScale(sx, sy, sz));
    return this.add(UNIT_BOX, m, colour, shade);
  }

  /** A box stretched between two points: limbs, barrels, rails. */
  limb(a, b, t, colour, t2 = t) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return this.add(UNIT_BOX, new THREE.Matrix4().compose(A.add(B).multiplyScalar(0.5), q, new THREE.Vector3(t, len, t2)), colour);
  }

  /** One quad: four corners anticlockwise from outside, with uvs in metres. */
  quad(a, b, c, d, normal, uvs, colA, colB = colA) {
    const base = this.p.length / 3;
    [a, b, c, d].forEach((q, k) => {
      this.p.push(...q); this.n.push(...normal); this.uv.push(...uvs[k]);
      const v = k < 2 ? colA : colB; this.c.push(v[0], v[1], v[2]);
    });
    this.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
    return this;
  }

  get empty() { return !this.i.length; }

  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.i);
    return g;
  }
}

export const matrixAt = (x, y, z, sx = 1, sy = sx, sz = sx, ry = 0) => new THREE.Matrix4().compose(
  new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), ry), new THREE.Vector3(sx, sy, sz),
);
