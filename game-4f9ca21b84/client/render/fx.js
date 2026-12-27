/**
 * Everything brief: tracers, sparks, blood, smoke, brass, snow. All of it is drawn from what
 * the server reported, except your own muzzle flash, which cannot wait for the round trip.
 */

import { THREE, U, FLASHES, FLOOR_H } from './surface.js';
import { blobTexture, splatTexture, printTexture } from './paint.js';
import { MAT } from '../../shared/sim/materials.js';
import { EVENT } from '../../shared/net/protocol.js';

const MAX_P = 1400, MAX_T = 90, MAX_D = 420;
const GUN_Y = 1.32;
const r = (a = 1, b = 0) => b + Math.random() * (a - b);

const DUST = {
  [MAT.SNOWBANK]: [[0.9, 0.95, 1], 1], [MAT.PLYWOOD]: [[0.72, 0.55, 0.34], 0.3], [MAT.LOW]: [[0.6, 0.46, 0.28], 0.3], [MAT.BRICK]: [[0.62, 0.38, 0.3], 0.3],
  [MAT.GLASS]: [[0.75, 0.92, 1], 0.7], [MAT.TREE]: [[0.45, 0.36, 0.26], 0.2],
};

export function makeFx(scene) {
  // --- particles --------------------------------------------------------------------
  const pos = new Float32Array(MAX_P * 3), col = new Float32Array(MAX_P * 4), siz = new Float32Array(MAX_P);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('tint', new THREE.BufferAttribute(col, 4)); geo.setAttribute('size', new THREE.BufferAttribute(siz, 1));
  const uScale = U.uScale;
  const cloud = new THREE.Points(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uScale },
    vertexShader: 'attribute vec4 tint; attribute float size; uniform float uScale; varying vec4 vT; void main(){ vT=tint; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=size*uScale/-p.z; }',
    fragmentShader: 'varying vec4 vT; void main(){ float d=length(gl_PointCoord-.5)*2.; float hard=step(1.5,vT.a); float a=hard>.5? step(d,.9) : (1.-smoothstep(.1,1.,d))*vT.a; if(a<.01) discard; gl_FragColor=vec4(pow(vT.rgb,vec3(2.2)),a); }',
  }));
  cloud.frustumCulled = false; cloud.renderOrder = 5; scene.add(cloud);
  const parts = [];
  /** alpha of 2 means a hard little chip; anything under 1 is smoke. */
  const spark = (x, y, z, vx, vy, vz, life, size, c, alpha, { g = 9, drag = 0.4, grow = 0, floor = 0 } = {}) => {
    if (parts.length >= MAX_P) parts.shift();
    parts.push({ x, y, z, vx, vy, vz, life, max: life, size, c, alpha, g, drag, grow, floor });
  };

  // --- tracers ----------------------------------------------------------------------
  const line = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), MAX_T * 2);
  line.frustumCulled = false; line.renderOrder = 6; line.count = 0; scene.add(line);
  const tracers = [];

  // --- marks ------------------------------------------------------------------------
  const flat = new THREE.PlaneGeometry(1, 1); flat.rotateX(-Math.PI / 2);
  const marks = (map, colour) => {
    const m = new THREE.InstancedMesh(flat, new THREE.MeshBasicMaterial({ map, color: colour, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), MAX_D);
    m.count = 0; m.frustumCulled = false; m.renderOrder = 0; m.userData.next = 0; scene.add(m); return m;
  };
  const splat = splatTexture(), blob = blobTexture();
  // Footprints darken whatever light is on the snow, so they are right by day, by lamp and in the fog.
  const prints = marks(printTexture(), 0xffffff); Object.assign(prints.material, { blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor });
  const contact = marks(blob, 0x040911);
  contact.material.opacity = .74;
  contact.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  const blood = marks(splat, 0x5a0d0b), scorch = marks(blob, 0x0c0d10);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
  const stamp = (m, x, y, z, s) => {
    M.compose(V.set(x, y + 0.015 + Math.random() * 0.01, z), Q.setFromAxisAngle(UP, r(6.28)), S.set(s, 1, s * r(1.1, 0.7)));
    m.setMatrixAt(m.userData.next, M); m.userData.next = (m.userData.next + 1) % MAX_D; m.count = Math.min(MAX_D, Math.max(m.count, m.userData.next || MAX_D)); m.instanceMatrix.needsUpdate = true;
  };

  // --- flashes ----------------------------------------------------------------------
  const flashes = Array.from({ length: FLASHES }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: blob, color: 0xffc873, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
    s.renderOrder = 7; scene.add(s); return { s, t: 0 };
  });
  let fires=[], flameTime=0;
  let nextFlash = 0, vents = [], smoke = 0; const hashOf = (x, y) => { const s = Math.sin(x * 12.9 + y * 78.2) * 43758.5; return s - Math.floor(s); };

  // --- snow -------------------------------------------------------------------------
  const N = 2600, box = new THREE.Vector3(56, 13, 44), sp = new Float32Array(N * 3), sd = new Float32Array(N);
  for (let i = 0; i < N; i++) { sp[i * 3] = r(box.x); sp[i * 3 + 1] = r(box.y); sp[i * 3 + 2] = r(box.z); sd[i] = Math.random(); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('seed', new THREE.BufferAttribute(sd, 1));
  const uC = { value: new THREE.Vector3() }, uLamp = { value: null };
  const snow = new THREE.Points(sg, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uTime: U.uTime, uC, uLamp, uSize: U.uSize, uScale },
    vertexShader: `attribute float seed; uniform float uTime,uScale; uniform vec3 uC; uniform vec2 uSize; uniform sampler2D uLamp; varying float vA;
      void main(){ vec3 b=vec3(${box.x}.,${box.y}.,${box.z}.); vec3 p=position; p.y-=uTime*(1.1+seed); p.x+=uTime*(1.5+seed*.8)+sin(uTime*.31)*1.4+sin(uTime*.9+seed*40.)*.5; p.z+=sin(uTime*.7+seed*21.)*.5;
      p=mod(p-uC,b)-b*.5+uC; p.y=mod(p.y,b.y); vec4 l=texture2D(uLamp,p.xz/uSize); vA=(1.-step(.5,l.a))*(.22+seed*.4); vec4 q=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; gl_PointSize=(.72*.035+seed*seed*.085)*uScale/-q.z; }`,
    fragmentShader: 'varying float vA; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=(1.-smoothstep(.3,1.,d))*vA; if(a<.02) discard; gl_FragColor=vec4(.50,.55,.62,a); }',
  }));
  snow.frustumCulled = false; snow.renderOrder = 8; scene.add(snow);

  // --- mist -------------------------------------------------------------------------
  const mist = Array.from({ length: 12 }, (_, i) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: blob, color: 0x9fb4d0, transparent: true, depthWrite: false, opacity: 0 }));
    s.renderOrder = 4; s.scale.set(r(22, 13), r(9, 5), 1); s.userData = { x: r(56), z: r(44), v: r(0.9, 0.35), p: i }; scene.add(s); return s;
  });

  const fx = {
    shake: 0, hurt: 0, hurtDirs: [], hitMark: 0, marker: null, freshMark: false,
    confirm(marker) { fx.marker = marker; fx.hitMark = 1; fx.freshMark = true; },

    beginShadows() { contact.count = 0; },
    shadow(a, pose) {
      if (contact.count >= MAX_D) return;
      M.compose(V.set(a.x,a.z*FLOOR_H+.024,a.y),Q.setFromAxisAngle(UP,-a.aim),
        S.set(1.38+pose.prone*1.26,1,1.06+pose.crouch*.18));
      contact.setMatrixAt(contact.count++,M);
      contact.instanceMatrix.needsUpdate = true;
    },
    weather(level) {
      snow.visible = !level.bare && level.mood.snow > 0;
      for (const s of mist) s.visible = level.mood.snow > 0;
      uLamp.value = level.floors[0].lamp.value;
      fires=level.map.marks.filter(m=>m.kind==='bus' && !m.z && level.mood.snow>0)
        .map(m=>[m.x+m.w*.5+.96,m.y+m.h*.5]);
      vents = level.mood.snow > 0 ? level.vents : [];
    },
    setMap(level) { fx.weather(level); contact.count = blood.count = scorch.count = prints.count = 0; blood.userData.next = scorch.userData.next = prints.userData.next = 0; parts.length = tracers.length = 0; fx.hurt = fx.shake = fx.hitMark = 0; fx.hurtDirs = [];
      flashes.forEach((f, i) => { f.t = f.s.material.opacity = U.uFlash.value[i].z = 0; f.fresh = false; });
    },

    flash(p, power = 1, dir = null) {
      const f = flashes[nextFlash]; nextFlash = (nextFlash + 1) % FLASHES;
      f.fresh = true; f.t = 0.055; f.power = power; f.s.position.copy(p); f.s.scale.setScalar(r(0.95, 0.6) * power); f.s.material.rotation = r(6.28);
      if (dir !== null) for (let i = 0; i < 3; i++) spark(p.x, p.y, p.z, Math.cos(dir) * r(2.2, 0.5), r(0.7, 0.1), Math.sin(dir) * r(2.2, 0.5), r(0.9, 0.45), 0.2, [0.6, 0.6, 0.62], 0.18, { g: -0.4, drag: 3, grow: 0.8 });
      if (dir !== null) for (let i = 0; i < 4 * power; i++) { const a = dir + r(0.35, -0.35), s = r(11, 5); spark(p.x, p.y, p.z, Math.cos(a) * s, r(1.4, -0.6), Math.sin(a) * s, r(0.12, 0.05), 0.035, [1, 0.8, 0.42], 2, { g: 4 }); }
    },
    brass(p, dir, shell) { const a = dir + Math.PI / 2 + r(0.4, -0.4), s = r(2.6, 1.5); spark(p.x, p.y, p.z, Math.cos(a) * s, r(2.6, 1.6), Math.sin(a) * s, 1.6, shell ? 0.075 : 0.05, shell ? [0.75, 0.2, 0.14] : [0.9, 0.7, 0.3], 2, { g: 11, floor: fx.base }); },
    base: 0,

    event(e, now, me) {
      const y0 = e.z * FLOOR_H, y = y0 + GUN_Y;
      if (e.kind === EVENT.SHOT) {
        if (tracers.length >= MAX_T) tracers.shift();
        const d = Math.hypot(e.x2 - e.x, e.y2 - e.y);
        if (d > 0.4) tracers.push({ x: e.x, z: e.y, x2: e.x2, z2: e.y2, y, fresh: true, t: 0, life: e.tracer ? 0.16 : 0.085, bright: e.tracer ? 1.5 : e.mine ? 0.75 : 1, d });
        if (e.first && !e.mine) { const a = Math.atan2(e.y2 - e.y, e.x2 - e.x); fx.flash(V.set(e.x, y, e.y), 1, a); }
      } else if (e.kind === EVENT.IMPACT) {
        const [c, soft] = DUST[e.mat] || [[0.62, 0.64, 0.68], 0.25];
        const metal = e.mat === MAT.SHEET || e.mat === MAT.FENCE;
        const glass = e.mat === MAT.GLASS, powder = e.mat === MAT.SNOWBANK;
        for (let i = 0; i < (powder ? 3 : 7); i++) {
          const a = e.dir + r(1.1, -1.1), speed = metal ? r(9, 3) : r(4.5, 1);
          const chip = metal ? (i % 2 ? [1, .62, .22] : [1, .94, .63]) : glass && i % 2 ? [1, 1, 1] : c;
          spark(e.x, y, e.y, Math.cos(a) * speed, r(2.8, -.5), Math.sin(a) * speed,
            metal ? r(.29, .12) : r(.5, .2), glass ? r(.09, .04) : r(.06, .03), chip, 2, { floor: y0 });
        }
        for (let i = 0; i < (powder ? 5 : glass || metal ? 1 : 2); i++) {
          const a = e.dir + r(.6, -.6);
          spark(e.x, y, e.y, Math.cos(a) * r(1.7, .2), r(.6), Math.sin(a) * r(1.7, .2),
            r(.9, .4), powder ? .42 : .25, c, .22 + soft * .2, { g: .2, drag: 3, grow: powder ? 1.35 : .8 });
        }
        if (!powder && !glass) stamp(scorch, e.x + Math.cos(e.dir) * .2, y0, e.y + Math.sin(e.dir) * .2, r(.34, .16));
      } else if (e.kind === EVENT.HIT) {
        if (e.practice) return;
        if (e.onMe) { fx.shake = Math.min(1, fx.shake + 0.25 + e.damage * 0.012); fx.hurt = Math.min(1, fx.hurt + 0.3 + e.damage * 0.012); fx.hurtDirs.push({ a: e.dir, at: now }); }
        if (e.blocked || e.deflected) { for (let i = 0; i < 6; i++) { const a = e.dir + r(1, -1), s = r(4, 1); spark(e.x, y, e.y, Math.cos(a) * s, r(2.5), Math.sin(a) * s, r(0.35, 0.15), 0.04, [1, 0.86, 0.5], 2, { floor: y0 }); } return; }
        const n = Math.min(16, 5 + e.damage * 0.3), away = (e.onMe ? e.dir + Math.PI : e.dir);
        for (let i = 0; i < n; i++) { const a = away + r(0.8, -0.8), s = r(3.8, 0.6); spark(e.x, y, e.y, Math.cos(a) * s, r(2.2, -0.2), Math.sin(a) * s, r(0.55, 0.25), r(0.075, 0.03), [0.5, 0.04, 0.03], 2, { floor: y0 }); }
        for (let i = 0; i < 2 + e.damage / 18; i++) { const d = r(1.3); stamp(blood, e.x + Math.cos(away) * d + r(0.3, -0.3), y0, e.y + Math.sin(away) * d + r(0.3, -0.3), r(0.6, 0.18)); }
      } else if (e.kind === EVENT.DEATH) {
        for (let i = 0; i < 4; i++) stamp(blood, e.x + r(0.5, -0.5), y0, e.y + r(0.5, -0.5), r(1.3, 0.6));
      }
      void me;
    },

    /** A drip from somebody who is bleeding, so a wounded person leaves a trail. */
    drip(x, y, z, big) { stamp(blood, x + r(0.2, -0.2), z * FLOOR_H, y + r(0.2, -0.2), big ? r(0.42, 0.2) : r(0.2, 0.1)); },
    breath(p, dir) { spark(p.x, p.y, p.z, Math.cos(dir) * 0.5, 0.15, Math.sin(dir) * 0.5, 1.1, 0.1, [0.85, 0.9, 1], 0.14, { g: -0.15, drag: 1.5, grow: 0.35 }); },
    /** One boot, pressed in. */
    print(x, y, z, a, side, big = 1) {
      M.compose(V.set(x - Math.sin(a) * side, z * FLOOR_H + 0.022, y + Math.cos(a) * side), Q.setFromAxisAngle(UP, -a), S.set(0.36 * big, 1, 0.18 * big));
      const u = prints.userData; prints.setMatrixAt(u.next, M); u.next = (u.next + 1) % MAX_D; prints.count = Math.min(MAX_D, Math.max(prints.count, u.next || MAX_D)); prints.instanceMatrix.needsUpdate = true;
    },
    puff(x, y, z) { for (let i = 0; i < 2; i++) spark(x + r(0.15, -0.15), z * FLOOR_H + 0.06, y + r(0.15, -0.15), r(0.4, -0.4), r(0.5, 0.2), r(0.4, -0.4), 0.45, 0.13, [0.9, 0.94, 1], 0.28, { g: 1, drag: 2, grow: 0.3 }); },

    update(dt, focus, viewH) {
      uScale.value = viewH * 1.62; uC.value.copy(focus);
      fx.shake = Math.max(0, fx.shake - dt * 2.6); fx.hurt = Math.max(0, fx.hurt - dt * 0.8);
      if (!fx.freshMark) fx.hitMark = Math.max(0, fx.hitMark - dt / (fx.marker === 'kill' ? .46 : .28));
      fx.freshMark = false;

      if(fires.length && fx.base===0 && (flameTime-=dt)<=0){
        flameTime=.038;
        for(const [x,z] of fires)if(Math.hypot(x-focus.x,z-focus.z)<26){
          for(let i=0;i<3;i++)
            spark(x+r(.44,-.44),1.38,z+r(.56,-.56),.36,r(2.1,1.02),r(.18,-.18),
              r(.69,.36),r(.63,.31),[2.67,r(1.53,.59),.12],.79,{g:-.7,drag:.36,grow:-.32});
          if(Math.random()<.43)spark(x,1.59,z,.78,r(2,1),r(.28,-.28),1.93,.81,[.165,.134,.123],.29,{g:-.17,drag:.41,grow:.76});
          if(Math.random()<.39)spark(x,1.79,z,r(1.4,.17),r(2.3,.85),r(.5,-.5),.81,.048,[2.4,1.26,.38],2,{g:.8});
        }
      }
      // Somebody has a stove going. It drifts off down the wind, over the roofs.
      if (vents.length && (smoke -= dt) < 0) { smoke = 0.09; const [x, y, z, lid] = vents[Math.floor(Math.random() * vents.length)]; if (lid.value > 0.5 && hashOf(x, z) > 0.45 && Math.hypot(x - focus.x, z - focus.z) < 34) spark(x, y, z, 0.35, r(0.75, 0.5), r(0.1, -0.1), r(4.5, 3), 0.2, [0.62, 0.64, 0.68], 0.16, { g: -0.12, drag: 0.35, grow: 0.42 }); }

      // Low, slow, and wrapped around wherever you are. Thin enough never to hide anybody.
      for (const s of mist) {
        const d = s.userData, t = U.uTime.value, wrap = (v, c, w) => ((v - c + w / 2) % w + w) % w - w / 2 + c;
        const x = wrap(d.x + t * d.v, focus.x, 64), z = wrap(d.z + Math.sin(t * 0.05 + d.p) * 3, focus.z, 48);
        s.position.set(x, focus.y + 0.7, z);
        s.material.opacity = 0.05 * Math.max(0, 1 - Math.abs(x - focus.x) / 32) * (0.7 + 0.3 * Math.sin(t * 0.21 + d.p * 2));
      }

      let n = 0;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if ((p.life -= dt) <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
        const k = Math.exp(-p.drag * dt); p.vx *= k; p.vz *= k; p.vy = p.vy * k - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.size += p.grow * dt;
        if (p.alpha > 1.5 && p.y < p.floor + 0.03) { p.y = p.floor + 0.03; p.vy *= -0.3; p.vx *= 0.5; p.vz *= 0.5; }
      }
      for (const p of parts) { pos[n * 3] = p.x; pos[n * 3 + 1] = p.y; pos[n * 3 + 2] = p.z; col[n * 4] = p.c[0]; col[n * 4 + 1] = p.c[1]; col[n * 4 + 2] = p.c[2]; col[n * 4 + 3] = p.alpha > 1.5 ? 2 : p.alpha * p.life / p.max; siz[n] = p.size; n++; }
      geo.setDrawRange(0, n); for (const k of ['position', 'tint', 'size']) geo.attributes[k].needsUpdate = true;

      let c = 0;
      for (let i = tracers.length - 1; i >= 0; i--) {
        const t = tracers[i];
        if (!t.fresh) t.t += dt;
        t.fresh = false;
        if (t.t >= t.life) { tracers.splice(i,1); continue; }
        const f = t.t/t.life, dx=t.x2-t.x, dz=t.z2-t.z, b=(1-f)*t.bright;
        Q.setFromAxisAngle(UP,-Math.atan2(dz,dx));
        // Both pieces stay inside the visible segment reported by the server.
        for (let head=0;head<2;head++) {
          const length = (1-.8*f)*(head ? .23 : .77), at = (head ? 1 : 1-.23*(1-.8*f))-length/2;
          const width = head ? .053 : .029;
          M.compose(V.set(t.x+dx*at,t.y,t.z+dz*at),Q,S.set(t.d*length,width,width));
          line.setMatrixAt(c,M);
          line.setColorAt(c++,head ? C.setRGB(b,b*.86,b*.53) : C.setRGB(b*.74,b*.39,b*.14));
        }
      }
      line.count = c; line.instanceMatrix.needsUpdate = true; if (line.instanceColor) line.instanceColor.needsUpdate = true;

      flashes.forEach((f, i) => {
        // Even a frame longer than the flash must display the initial burst.
        if (!f.fresh) f.t = Math.max(0, f.t - dt);
        f.fresh = false;
        const k = f.t / .055;
        f.s.material.opacity = k * Math.min(1, f.power || 0);
        U.uFlash.value[i].set(f.s.position.x, f.s.position.z, Math.max(U.uFlash.value[i].z * Math.exp(-dt * 27), k * .95 * (f.power || 0)), 0);
        if (!k && U.uFlash.value[i].z < 0.01) U.uFlash.value[i].z = 0;
      });
    },
  };
  return fx;
}
