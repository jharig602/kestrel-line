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
  uCloud: { value: null },
  /** The middle of the picture, and the colour and thickness of the air. */
  uFocus: { value: new THREE.Vector2() },
  uHaze: { value: new THREE.Vector4(0, 0, 0, 0) },
  /** Pixels per metre at one metre away, for anything drawn as points. */
  uScale: { value: 800 },
};

const HEAD = /* glsl */`
uniform sampler2D uVis; uniform sampler2D uLamp; uniform sampler2D uDetail; uniform sampler2D uCloud;
uniform vec2 uSize; uniform vec4 uMe; uniform vec4 uFlash[${FLASHES}]; uniform float uDim; uniform float uTime;
uniform vec2 uFocus; uniform vec4 uHaze;
varying vec3 vW;
// Slow shapes in the air, blowing east. Mean about a half.
float drift(vec2 p, float s) { return texture2D(uCloud, p * s - uTime * s * vec2(.9, .2)).r * .62 + texture2D(uCloud, p * s * 2.7 - uTime * s * vec2(3.4, .5)).r * .38; }
`;
const LIGHT = /* glsl */`
{
  vec2 muv = vW.xz / uSize;
  // Flames, not bulbs. Each few metres of light breathes on its own.
  vec4 lamp = texture2D(uLamp, muv);
  float open = (1. - lamp.a) * step(.001, uHaze.w);          // 1 under the sky, 0 under a roof
  // Cloud going over.
  outgoingLight *= 1. - open * .42 * smoothstep(.44, .62, drift(vW.xz, .009));
  // Snow under a lamp is bright, not a hole in the picture.
  lamp.rgb /= 1. + .55 * max(lamp.r, max(lamp.g, lamp.b));
  vec3 extra = lamp.rgb * (2.45 + .16 * sin(uTime * 7.3 + floor(vW.x * .14) * 2.1) * sin(uTime * 4.1 + floor(vW.z * .14) * 1.7));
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
  #ifdef GLINT
  { // Loose snow, running along the ground in the wind.
    vec2 w = vec2(dot(vW.xz, vec2(.96, .28)), dot(vW.xz, vec2(-.28, .96)));
    float run = texture2D(uDetail, vec2(w.x * .035 - uTime * .11, w.y * .24)).r * texture2D(uDetail, vec2(w.x * .02 - uTime * .07, w.y * .09 + .3)).r;
    outgoingLight += open * smoothstep(.27, .42, run) * (1. - smoothstep(.0, .5, vW.y)) * (vec3(.10, .12, .15) + extra * .10);
  }
  #endif
  #ifdef GLINT
  { // Snow glitters where light falls on it. Which grains depends on where you stand.
    vec2 cell = floor(vW.xz * 22.0), at = fract(vW.xz * 22.0) - .5;
    float h = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
    float white = smoothstep(.30, .55, min(diffuseColor.r, diffuseColor.b));
    float turn = pow(max(0.0, sin(h * 60.0 + (cameraPosition.x + cameraPosition.z) * .55)), 10.0);
    outgoingLight += step(.955, h) * white * turn * step(dot(at, at), .07) * (vec3(.42, .48, .58) + extra) * 1.5;
  }
  #endif
}
`;
const FOG = /* glsl */`
#ifdef FOGGED
{
  float v = texture2D(uVis, vW.xz / uSize).r * uDim;
  vec3 c = gl_FragColor.rgb;
  float g = dot(c, vec3(.30, .59, .11));
  c = mix(mix(vec3(g), c, .35) * vec3(.48, .53, .63) + vec3(.012, .016, .024), c, v);
  // Ground fog: lies low, thickens with distance, and glows where a lamp is in it.
  // People are never fogged. This is weather, and the server has already decided who you see.
  vec4 lamp = texture2D(uLamp, vW.xz / uSize);
  float far = smoothstep(5.0, 30.0, distance(vW.xz, uFocus)), low = exp(-max(vW.y, 0.) * .62);
  float thick = uHaze.w * (1. - lamp.a * .85) * (.16 + .60 * far) * (.30 + .70 * low) * (.25 + 1.5 * smoothstep(.38, .68, drift(vW.xz, .016)));
  gl_FragColor.rgb = mix(c, uHaze.rgb * (.55 + .45 * v) + lamp.rgb * .30 * v, clamp(thick, 0., .8));
}
#endif
`;

/**
 * Hook a standard three material up to all of the above.
 *   lamp    this floor's baked lantern light
 *   fogged  dims where you are not looking. Off for people: anyone the server sent is drawn
 *   veil    thins out in front of you, for tree canopies
 *   sway    moves in the wind, more the higher up it is
 */
export function surface(mat, { lamp, fogged = true, detail = false, veil = false, glint = false, sway = false, dim = { value: 1 } }) {
  mat.defines = { ...(mat.defines || {}), ...(fogged ? { FOGGED: 1 } : {}), ...(detail ? { DETAIL: 1 } : {}), ...(veil ? { VEIL: 1 } : {}), ...(glint ? { GLINT: 1 } : {}), ...(sway ? { SWAY: 1 } : {}) };
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U, { uLamp: lamp, uDim: dim });
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;\n#ifdef SWAY\nuniform float uTime;\n#endif')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #if defined(SWAY) && defined(USE_INSTANCING)
        { vec2 o = instanceMatrix[3].xz; float up = max(position.y, 0.0), gust = .55 + .45 * sin(uTime * .37 + o.x * .06);
          float s = (sin(uTime * 1.25 + o.x * .35 + o.y * .2) * .6 + .5) * up * up * .0065 * gust + sin(uTime * 3.4 + position.x * 5.0 + position.z * 4.0 + o.x) * .012 * min(up, 1.5) * gust;
          transformed += transpose(mat3(instanceMatrix)) * vec3(s, 0.0, s * .3); }
        #endif`)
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
  mat.customProgramCacheKey = () => `k${fogged}${detail}${veil}${glint}${sway}`;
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
