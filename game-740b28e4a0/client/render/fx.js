import { brassBatch } from './brass.js';
import {quick} from './temporalInputs.js';
import {particleVertex,stain,tracerMaterial} from './impactLight.js';
import { makePowder } from './powder.js';
import {coldAir} from './coldAir.js';
import {bootSteps} from './bootSteps.js';
import {actorFlames} from './actorFlames.js';
import {heightAt} from '../../shared/world/maps/grades.js';
import { precipitation } from './precipitation.js';
/**
 * Everything brief: tracers, sparks, blood, smoke, brass, snow. All of it is drawn from what
 * the server reported, except your own muzzle flash, which cannot wait for the round trip.
 */

import { THREE, U, FLASHES, FLOOR_H } from './surface.js';
import { blobTexture, splatTexture, printTexture } from './paint.js';
import { GRENADES } from '../../shared/sim/throws.js';
import { MAT } from '../../shared/sim/materials.js';
import { EVENT } from '../../shared/net/protocol.js';

const MAX_P = 1400, MAX_T = 90, MAX_D = 420;
const GUN_Y = 1.32;
const r = (a = 1, b = 0) => b + Math.random() * (a - b);

const DUST = {
  [MAT.SNOWBANK]: [[0.9, 0.95, 1], 1], [MAT.PLYWOOD]: [[0.72, 0.55, 0.34], 0.3], [MAT.LOW]: [[0.6, 0.46, 0.28], 0.3], [MAT.BRICK]: [[0.62, 0.38, 0.3], 0.3],
  [MAT.GLASS]: [[0.75, 0.92, 1], 0.7], [MAT.TREE]: [[0.45, 0.36, 0.26], 0.2],
};

export function makeFx(scene,mobile=false) {
  let terrain,levelFloors;
  const brass=brassBatch(scene,mobile);
  const clock={value:0},uLamp={value:null};
  // --- particles --------------------------------------------------------------------
  const pos = new Float32Array(MAX_P * 3), col = new Float32Array(MAX_P * 4), siz = new Float32Array(MAX_P);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('tint', new THREE.BufferAttribute(col, 4)); geo.setAttribute('size', new THREE.BufferAttribute(siz, 1));
  const cold=new Uint8Array(MAX_P);
  geo.setAttribute('cold',new THREE.BufferAttribute(cold,1));
  const {uScale,uNight,uVis,uWindow,uSize,uSky,uStorm,uFlash,uTorch,uBeam,uHaze}=U;
  const cloud = new THREE.Points(geo, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uScale,uNight,uVis,uWindow,uSize,uSky,uStorm,uFlash,uTorch,uBeam,uHaze,uLamp },
    vertexShader:particleVertex,
    fragmentShader: `varying vec4 vT; varying vec3 vLight;
      void main(){
        vec2 q=2.*gl_PointCoord-1.;
        float d=dot(q,q);
        if(d>1.)discard;
        vec3 rgb=pow(vT.rgb,vec3(2.2));
        float alpha;
        if(vT.a<0.){
          float a=vT.g+vT.b*1.9;
          vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*q;
          p+=.13*sin(p.yx*7.+a)+.052*sin(p.yx*16.-a);
          float eddy=.81+.19*sin(p.y*12.+2.*sin(p.x*7.+a));
          alpha=-vT.a*(1.-d)*eddy*(1.-smoothstep(.08,1.25,dot(p,p)));
          rgb=pow(vec3(.925,.965,1.)*vT.r,vec3(2.2))*(1.-.16*q.y);
        }else if(vT.a>1.5){
          // Bevelled chips and casing highlights, still in the particle batch.
          vec2 p=mat2(.8,.6,-.6,.8)*q;
          alpha=1.-smoothstep(.64,1.,max(abs(p.x),abs(p.y)*1.55));
          rgb*=.65+.84*(1.-smoothstep(.08,.52,abs(p.y+.21)));
        }else{
          // Soft overlapping lobes with a denser core.
          vec2 eddy=q+vec2(.13,-.16)*sin(q.yx*6.+q.xy*2.);
          float puff=1.-smoothstep(.03,1.,dot(eddy,eddy));
          alpha=vT.a*(1.-d)*(.41+.69*puff);
          rgb*=1.-.23*q.y;
        }
        if(alpha<.01)discard;
        gl_FragColor=vec4(rgb*vLight,alpha);
      }`,
  }));
  cloud.frustumCulled = false; cloud.renderOrder = 5; scene.add(quick(cloud));
  const parts = [];
  const powder=makePowder(pos,col,siz,mobile);
  const burning=actorFlames(pos,col,siz,mobile,scene);
  /** alpha of 2 means a hard little chip; anything under 1 is smoke. */
  const spark = (x, y, z, vx, vy, vz, life, size, c, alpha, { g = 9, drag = 0.4, grow = 0, floor = 0, hot = false } = {}) => {
    if (parts.length >= MAX_P) parts.shift();
    parts.push({ x, y, z, vx, vy, vz, life, max: life, size, c, alpha, g, drag, grow, floor, hot });
  };

  // --- tracers ----------------------------------------------------------------------
  const line = new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),tracerMaterial(),MAX_T);
  line.frustumCulled = false; line.renderOrder = 6; line.count = 0; scene.add(quick(line));
  const tracers = [], axis=new THREE.Vector3(1,0,0);

  // --- marks ------------------------------------------------------------------------
  const flat = new THREE.PlaneGeometry(1, 1); flat.rotateX(-Math.PI / 2);
  const marks = (geometry,material) => {
    const m = new THREE.InstancedMesh(geometry,material, MAX_D);
    m.count = 0; m.frustumCulled = false; m.renderOrder = 0; m.userData.next = 0; scene.add(m); return m;
  };
  const splat = splatTexture(), blob = blobTexture();
  const air=coldAir(mobile);
  const steps=bootSteps(scene,mobile,printTexture());
  const born=new THREE.InstancedBufferAttribute(new Float32Array(MAX_D),1);
  const blood=marks(flat.clone().setAttribute('born',born),stain(splat,clock));
  const scorch=marks(flat,stain(blob));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), V = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color();
  const stamp = (m, x, y, z, s) => {
    M.compose(V.set(x, y + 0.015 + Math.random() * 0.01, z), Q.setFromAxisAngle(UP, r(6.28)), S.set(s, 1, s * r(1.1, 0.7)));
    if(m===blood){born.setX(m.userData.next,clock.value);born.needsUpdate=true;}
    m.setMatrixAt(m.userData.next, M); m.userData.next = (m.userData.next + 1) % MAX_D; m.count = Math.min(MAX_D, Math.max(m.count, m.userData.next || MAX_D)); m.instanceMatrix.needsUpdate = true;
  };

  // --- flashes ----------------------------------------------------------------------
  const flashes = Array.from({ length: FLASHES }, () => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: blob, color: 0xffc873, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0 }));
    s.renderOrder = 7; scene.add(s); return { s, t: 0 };
  });
  let fires=[], flameTime=0;
  let nextFlash = 0, vents = [], smoke = 0; const hashOf = (x, y) => { const s = Math.sin(x * 12.9 + y * 78.2) * 43758.5; return s - Math.floor(s); };

  const shower=precipitation(scene,mobile);

  const fx = {
    shake: 0, hurt: 0, hurtDirs: [], hitMark: 0, marker: null, freshMark: false,
    confirm(marker) { fx.marker = marker; fx.hitMark = 1; fx.freshMark = true; },

    poseFlame:burning.pose,
    resolveFlames(now,inSight){burning.resolve(now,fx.storey,inSight);},
    clearWeather(){shower.clear();steps.reset(null);air.reset(null);},
    weather(level) {
      terrain=level.map;levelFloors=level.floors;
      shower.reset(level);steps.reset(terrain);air.reset(level.bare?null:terrain);
      fires=level.map.marks.filter(m=>m.kind==='bus' && !m.z && level.mood.snow>0)
        .map(m=>[m.x+m.w*.5+.96,m.y+m.h*.5]);
      vents = level.mood.snow > 0 ? level.vents : [];
    },
    setMap(level) { brass.reset();clock.value=line.count=0;geo.setDrawRange(0,0);powder.reset(level); burning.clear();fx.weather(level); blood.count = scorch.count = 0; blood.userData.next = scorch.userData.next = 0; parts.length = tracers.length = 0; fx.hurt = fx.shake = fx.hitMark = 0; fx.hurtDirs = [];
      flashes.forEach((f, i) => { f.t = f.s.material.opacity = U.uFlash.value[i].z = 0; f.fresh = false; });
    },

    flash(p, power = 1, dir = null, def, quiet=false, z=fx.storey, remote=false) {
      if(def?.hush){
        if(dir!==null)powder.emit(p,dir,z,def,true,remote);
        return;
      }
      const f = flashes[nextFlash]; nextFlash = (nextFlash + 1) % FLASHES;
      f.fresh = true; f.t = 0.055; f.power = power; f.s.position.copy(p); f.s.scale.setScalar(r(0.95, 0.6) * power); f.s.material.rotation = r(6.28);
      if (dir !== null) powder.emit(p,dir,z,def,quiet,remote);
      if (dir !== null) for (let i = 0; i < 4 * power; i++) { const a = dir + r(0.35, -0.35), s = r(11, 5); spark(p.x, p.y, p.z, Math.cos(a) * s, r(1.4, -0.6), Math.sin(a) * s, r(0.12, 0.05), 0.035, [1, 0.8, 0.42], 2, { g: 4, hot:true }); }
    },
    brass:brass.observe, remoteBrass:brass.teammate,
    base: 0, storey: 0,

    event(e, now, me, shotDef) {
      const y0 = e.z * FLOOR_H + heightAt(terrain,e.x,e.y), y = y0 + GUN_Y;
      if (e.kind === EVENT.SHOT) {
        if (tracers.length >= MAX_T) tracers.shift();
        const d = Math.hypot(e.x2 - e.x, e.y2 - e.y);
        if (d > 0.4) tracers.push({ x: e.x, z: e.y, x2: e.x2, z2: e.y2, y, rise:heightAt(terrain,e.x2,e.y2)-heightAt(terrain,e.x,e.y), fresh: true, t: 0, life: e.tracer ? 0.16 : 0.085, bright: e.tracer ? 1.5 : e.mine ? 0.75 : 1, d });
        if (e.first && !e.mine) { const a = Math.atan2(e.y2 - e.y, e.x2 - e.x); fx.flash(V.set(e.x, y, e.y), 1, a, shotDef, false, e.z, true); }
      } else if (e.kind === EVENT.IMPACT) {
        const [c, soft] = DUST[e.mat] || [[0.62, 0.64, 0.68], 0.25];
        const metal = e.mat === MAT.SHEET || e.mat === MAT.FENCE;
        const glass = e.mat === MAT.GLASS, powder = e.mat === MAT.SNOWBANK;
        for (let i = 0; i < (powder ? 3 : 7); i++) {
          const a = e.dir + r(1.1, -1.1), speed = metal ? r(9, 3) : r(4.5, 1);
          const chip = metal ? (i % 2 ? [1, .62, .22] : [1, .94, .63]) : glass && i % 2 ? [1, 1, 1] : c;
          spark(e.x, y, e.y, Math.cos(a) * speed, r(2.8, -.5), Math.sin(a) * speed,
            metal ? r(.29, .12) : r(.5, .2), glass ? r(.09, .04) : r(.06, .03), chip, 2, { floor: y0, hot:metal });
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
        if (e.blocked || e.deflected) { for (let i = 0; i < 6; i++) { const a = e.dir + r(1, -1), s = r(4, 1); spark(e.x, y, e.y, Math.cos(a) * s, r(2.5), Math.sin(a) * s, r(0.35, 0.15), 0.04, [1, 0.86, 0.5], 2, { floor: y0, hot:true }); } return; }
        const n = Math.min(16, 5 + e.damage * 0.3), away = (e.onMe ? e.dir + Math.PI : e.dir);
        for (let i = 0; i < n; i++) { const a = away + r(0.8, -0.8), s = r(3.8, 0.6); spark(e.x, y, e.y, Math.cos(a) * s, r(2.2, -0.2), Math.sin(a) * s, r(0.55, 0.25), r(0.075, 0.03), [0.5, 0.04, 0.03], 2, { floor: y0 }); }
        for (let i = 0; i < 2 + e.damage / 18; i++) { const d = r(1.3); stamp(blood, e.x + Math.cos(away) * d + r(0.3, -0.3), y0, e.y + Math.sin(away) * d + r(0.3, -0.3), r(0.6, 0.18)); }
      } else if (e.kind === EVENT.BURN) {
        burning.pulse(e,now);
      } else if (e.kind === EVENT.DEATH) {
        for (let i = 0; i < 4; i++) stamp(blood, e.x + r(0.5, -0.5), y0, e.y + r(0.5, -0.5), r(1.3, 0.6));
      }
      void me;
    },

    /** A drip from somebody who is bleeding, so a wounded person leaves a trail. */
    drip(x,y,z,big,vx=0,vy=0){
      const drop=(u,v,size)=>stamp(blood,u,z*FLOOR_H+heightAt(terrain,u,v),v,size);
      const u=x+r(.13,-.13),v=y+r(.13,-.13);
      drop(u,v,big?r(.42,.2):r(.2,.1));
      // A secondary bead sits behind the main stain on a moving heavy bleed.
      const speed=Math.hypot(vx,vy);
      if(big&&speed>.8){
        const back=Math.min(.34,speed*.09)/speed;
        drop(u-vx*back,v-vy*back,r(.135,.065));
      }
    },
    tread(p,a,local,climb,dt){
      steps.contact(p,a,local,climb,dt);
      air.contact(p,a,local,dt);
    },
    puff(x, y, z) { for (let i = 0; i < 2; i++) spark(x + r(0.15, -0.15), z * FLOOR_H + 0.06, y + r(0.15, -0.15), r(0.4, -0.4), r(0.5, 0.2), r(0.4, -0.4), 0.45, 0.13, [0.9, 0.94, 1], 0.28, { g: 1, drag: 2, grow: 0.3 }); },

    update(dt, focus, viewH, below=false,visible) {
      clock.value+=dt;
      brass.update(dt,terrain,fx.storey,visible);
      uLamp.value=levelFloors?.[fx.storey]?.lamp?.value??null;
      uScale.value = viewH * 1.62; shower.update(dt,focus,below,fx.band);
      fx.shake = Math.max(0, fx.shake - dt * 2.6); fx.hurt = Math.max(0, fx.hurt - dt * 0.8);
      if (!fx.freshMark) fx.hitMark = Math.max(0, fx.hitMark - dt / (fx.marker === 'kill' ? .46 : .28));
      fx.freshMark = false;

      if(fires.length && fx.storey===0 && (flameTime-=dt)<=0){
        flameTime=.038;
        for(const [x,z] of fires)if(Math.hypot(x-focus.x,z-focus.z)<26){
          const deck=heightAt(terrain,x,z);
          for(let i=0;i<3;i++)
            spark(x+r(.44,-.44),deck+1.38,z+r(.56,-.56),.36,r(2.1,1.02),r(.18,-.18),
              r(.69,.36),r(.63,.31),[2.67,r(1.53,.59),.12],.79,{g:-.7,drag:.36,grow:-.32,hot:true});
          if(Math.random()<.43)spark(x,deck+1.59,z,.78,r(2,1),r(.28,-.28),1.93,.81,[.165,.134,.123],.29,{g:-.17,drag:.41,grow:.76});
          if(Math.random()<.39)spark(x,deck+1.79,z,r(1.4,.17),r(2.3,.85),r(.5,-.5),.81,.048,[2.4,1.26,.38],2,{g:.8,hot:true});
        }
      }
      // Somebody has a stove going. It drifts off down the wind, over the roofs.
      if (vents.length && (smoke -= dt) < 0) { smoke = 0.09; const [x, y, z, lid] = vents[Math.floor(Math.random() * vents.length)]; if (lid.value > 0.5 && hashOf(x, z) > 0.45 && Math.hypot(x - focus.x, z - focus.z) < 34) spark(x, y, z, 0.35, r(0.75, 0.5), r(0.1, -0.1), r(4.5, 3), 0.2, [0.62, 0.64, 0.68], 0.16, { g: -0.12, drag: 0.35, grow: 0.42 }); }

      let n = 0;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if ((p.life -= dt) <= 0) { parts[i] = parts[parts.length - 1]; parts.pop(); continue; }
        const k = Math.exp(-p.drag * dt); p.vx *= k; p.vz *= k; p.vy = p.vy * k - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.size += p.grow * dt;
        if (p.alpha > 1.5 && p.y < p.floor + 0.03) { p.y = p.floor + 0.03; p.vy *= -0.3; p.vx *= 0.5; p.vz *= 0.5; }
      }
      for (const p of parts) { pos[n * 3] = p.x; pos[n * 3 + 1] = p.y; pos[n * 3 + 2] = p.z; col[n * 4] = p.c[0]; col[n * 4 + 1] = p.c[1]; col[n * 4 + 2] = p.c[2]; col[n * 4 + 3] = p.alpha > 1.5 ? 2 : p.alpha * p.life / p.max; siz[n] = p.size; cold[n]=p.hot?0:1; n++; }
      const endParts=n;
      n=burning.write(n,fx.storey);
      n=powder.write(n,dt,fx.storey,U.uStorm.value.y,U.uFront.value.x,U.uNight.value,visible);
      cold.fill(0,endParts,n);
      const stepStart=n;
      n=steps.write(n,dt,fx.storey,visible,pos,col,siz);
      n=air.write(n,dt,fx.storey,visible,pos,col,siz);
      cold.fill(1,stepStart,n);
      geo.setDrawRange(0, n); for (const k of ['position', 'tint', 'size', 'cold']) geo.attributes[k].needsUpdate = true;

      let c = 0;
      for (let i = tracers.length - 1; i >= 0; i--) {
        const t = tracers[i];
        if (!t.fresh) t.t += dt;
        t.fresh = false;
        if (t.t >= t.life) { tracers.splice(i,1); continue; }
        const f = t.t/t.life, dx=t.x2-t.x, dz=t.z2-t.z, b=(1-f)*t.bright;
        Q.setFromUnitVectors(axis,V.set(dx,t.rise,dz).normalize());
        const length=1-.8*f, at=1-length/2;
        M.compose(V.set(t.x+dx*at,t.y+t.rise*at,t.z+dz*at),Q,S.set(Math.hypot(t.d,t.rise)*length,1,1));
        line.setMatrixAt(c,M);
        line.setColorAt(c++,C.setRGB(b,b,b));
      }
      line.count = c; line.instanceMatrix.needsUpdate = true; if (line.instanceColor) line.instanceColor.needsUpdate = true;

      for(const light of U.uFlash.value)if(light.w===1)light.z=0;
      flashes.forEach((f, i) => {
        // Even a frame longer than the flash must display the initial burst.
        if (!f.fresh) f.t = Math.max(0, f.t - dt);
        f.fresh = false;
        const k = f.t / .055;
        f.s.material.opacity = k * Math.min(1, f.power || 0);
        U.uFlash.value[i].set(f.s.position.x, f.s.position.z, Math.max(U.uFlash.value[i].z * Math.exp(-dt * 27), k * .95 * (f.power || 0)), 0);
        if (!k && U.uFlash.value[i].z < 0.01) U.uFlash.value[i].z = 0;
      });
      for(const p of fx.burnSites||[]) {
        if(p.z!==fx.storey||p.kind!=='bottle'||p.age<GRENADES.bottle.fuse)continue;
        const light=U.uFlash.value.find(q=>q.z===0);
        if(light)light.set(p.x,p.y,.54+.055*Math.sin(p.age*12)+.03*Math.sin(p.age*23),1);
      }
    },
  };
  return fx;
}
