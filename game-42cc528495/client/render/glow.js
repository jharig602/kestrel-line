/**
 * The last thing done to every frame: bright things spill, corners darken.
 *
 * It works on the finished picture rather than rendering the scene somewhere else first, so
 * nothing about how the world is lit depends on it. Turn it off and the game is the same.
 */

import { THREE } from './surface.js';

const GLOW = { strength: 0.62, knee: 0.6, vignette: 0.32, grain: 0.018, curve: 0.2, colour: 1.12 };
const VERT = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';

export function makeGlow(gl) {
  const size = new THREE.Vector2(), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), scene = new THREE.Scene(), cam = new THREE.Camera();
  quad.frustumCulled = false; scene.add(quad);
  const target = () => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false });
  const near = [target(), target()], far = [target(), target()];
  let frame = null;
  const pass = (uniforms, fragmentShader, extra = {}) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms, vertexShader: VERT, fragmentShader: `varying vec2 v; uniform sampler2D t; ${fragmentShader}`, ...extra });
  const bright = pass({ t: { value: null }, px: { value: new THREE.Vector2() } }, `uniform vec2 px;
    vec3 k(vec2 o){ vec3 c=texture2D(t,v+o*px).rgb; float m=max(c.r,max(c.g,c.b)); float s=m-min(c.r,min(c.g,c.b)); return c*smoothstep(${GLOW.knee},1.,m)*(.35+s*1.5); }
    void main(){ gl_FragColor=vec4((k(vec2(-1.))+k(vec2(1.,-1.))+k(vec2(-1.,1.))+k(vec2(1.)))*.25,1.); }`);
  const blur = pass({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform vec2 d; void main(){ vec3 c=texture2D(t,v).rgb*.227; c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316; c+=(texture2D(t,v+d*3.231).rgb+texture2D(t,v-d*3.231).rgb)*.07; gl_FragColor=vec4(c,1.); }');
  // The grade: a gentle curve, cold shadows against warm lights, then the glow on top.
  const last = pass({ t: { value: null }, t2: { value: null }, pic: { value: null }, time: { value: 0 } }, `uniform sampler2D t2; uniform sampler2D pic; uniform float time;
    void main(){ vec2 q=v-.5; float dark=1.-smoothstep(.32,.86,length(q*vec2(1.12,1.)))*${GLOW.vignette}; float n=fract(sin(dot(gl_FragCoord.xy+time,vec2(12.9898,78.233)))*43758.5453);
      vec3 c=texture2D(pic,v).rgb; float l=dot(c,vec3(.30,.59,.11));
      c=mix(c,c*c*(3.-2.*c),${GLOW.curve}); c=mix(vec3(l),c,${GLOW.colour});
      c+=vec3(-.012,-.002,.030)*(1.-smoothstep(0.,.45,l))+vec3(.030,.010,-.022)*smoothstep(.45,.95,l);
      gl_FragColor=vec4(c*dark+(texture2D(t,v).rgb*.55+texture2D(t2,v).rgb*.75)*${GLOW.strength}+(n-.5)*${GLOW.grain},1.); }`,
  { blending: THREE.NoBlending });

  const draw = (mat, from, to) => { mat.uniforms.t.value = from; quad.material = mat; gl.setRenderTarget(to); gl.render(scene, cam); };
  const spread = (pair, from) => {
    blur.uniforms.d.value.set(1 / pair[0].width, 0); draw(blur, from, pair[1]);
    blur.uniforms.d.value.set(0, 1 / pair[0].height); draw(blur, pair[1].texture, pair[0]);
  };

  return (now) => {
    gl.getDrawingBufferSize(size);
    if (!frame || frame.image.width !== size.x || frame.image.height !== size.y) {
      frame?.dispose(); frame = new THREE.FramebufferTexture(size.x, size.y); frame.minFilter = frame.magFilter = THREE.LinearFilter;
      for (const n of near) n.setSize(Math.max(1, size.x >> 2), Math.max(1, size.y >> 2));
      for (const f of far) f.setSize(Math.max(1, size.x >> 4), Math.max(1, size.y >> 4));
    }
    gl.copyFramebufferToTexture(frame);
    const clear = gl.autoClear; gl.autoClear = false;
    bright.uniforms.px.value.set(1.2 / size.x, 1.2 / size.y);
    draw(bright, frame, near[0]); spread(near, near[0].texture); spread(far, near[0].texture); spread(far, far[0].texture);
    last.uniforms.t2.value = far[0].texture; last.uniforms.pic.value = frame; last.uniforms.time.value = now % 1000;
    draw(last, near[0].texture, null);
    gl.autoClear = clear;
  };
}
