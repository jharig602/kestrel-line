import { bodyLabel } from '../kinds.js';
import {airborne} from "./airborne.js";
import {driftFrame} from './weatherFinish.js';
import {fallPool} from './fallPool.js';
import {tollPost} from './tollPost.js';
import { faults } from '../faults.js';
import {cloudVolume} from './cloudVolume.js';
import {fogDiffusion} from './impactLight.js';
import {groundReturn} from './wallLight.js';
import {surfaceClimate} from '../accumulation.js';
import {mirrorField} from './puddles.js';
import {stormPulse} from '../storm.js';
import {roofSnowIndices} from './roofs.js';
import {updateShoots} from './wild.js';
import {updateCrowns} from './linden.js';
import {heightAt} from '../../shared/world/maps/grades.js';
import { shoulderOf } from '../../shared/sim/actor.js';
import { dropSpan, droppedItem, releaseDrops } from './drops.js';
/**
 * The picture: one camera, one projection, and everything drawn through it.
 *
 * The camera is tilted but NEVER TURNED. Right on the mouse is always east and up is always
 * north, so aiming by angle still means what your hand thinks it means.
 *
 * `project` and `unproject` are the only two ways between the world and the screen. The
 * cursor lands on a plane at chest height, not on the ground: you point at the body, not at
 * its feet.
 */

import { stairPose } from '../../shared/world/flights.js';
import {trail} from './trail.js';
import { THREE, U, FLOOR_H, WALL_H, surface, matte, Builder } from './surface.js';
import { lightsAt } from './spotlights.js';
import { clearSky } from '../weather.js';
import {climate,calendarAt} from '../../shared/world/year.js';
import { minuteAt } from '../../shared/world/day.js';
import {buildLevel as previous} from './prior-level.js';
import { prepareSteps, finishEntry } from './entry.js';
import { buildLevel, levelSteps, MOOD } from './level.js';
import {physicalCues} from './physicalCues.js';
import { initPeople, makePerson, forgetPeople } from './people.js';
import { makeFx } from './fx.js';
import { gunUp, makeSights } from './sights.js';
import { lampOn, laserOn, nightSight } from '../../shared/sim/beams.js';
import { makeTemporalInputs } from './temporalInputs.js';
import { jitterAt } from './temporal.js';
import { upscaling, sourceSize, setDisplayBounds, setUpscaling } from '../upscaling.js';
import { makeGlow } from './glow.js';
import { VISION, VIEW } from '../../shared/tuning.js';
import { castRay, lineOfSight } from '../../shared/sim/grid.js';
import { obscured } from '../../shared/sim/throws.js';
import { searchRank, lootAura } from './lootAura.js';
import { bodyVisible, visibilityOf, SEEN } from '../../shared/sim/vision.js';
import { inGunSight } from './brass.js';
import { isOpaque } from '../../shared/sim/materials.js';
import { wallsOf } from '../../shared/world/floors.js';
import { itemDef, RARITY } from '../../shared/items/registry.js';
import { angleDelta, clamp, damp } from '../../shared/core/mathx.js';

import { touchLayout } from '../touch.js';
import { apertures } from './apertures.js';
const CHEST = 1.25;
const LOOK = {
  fov: 32, tilt: .953, dist: 36, near: 0.72, far: 1.2,
  /** Metres the view leads towards the cursor, walking and aiming. */
  lead: 3.4, leadAds: 8.5,
  coneRays: 220, roundRays: 72, allRays: 480,
  /** Between two rays that disagree about how far away things are, look again, this many times. */
  corners: 6,
  /** How far the light soaks into a wall, so the wall you are looking at is lit. */
  soak: 0.72,
};
const RARITY_GLOW = ['#9aa7b4', '#6fc08d', '#6aa5ea', '#c58af0', '#ffb84a'];

const districts = {
  checkpoint:[0xffedca,0xc4ddfa,0xa69068], freight:[0xffe4c8,0xadcfee,0x938476],
  mill:[0xffe3ac,0xb5e0e3,0x827351], blackpine:[0xffefc0,0xb6dedc,0x748554], resort:[0xfff4eb,0xd9e8ff,0x9ea6b5],
  relay:[0xfff7ed,0xa5d4ff,0x8b9dbb], quarry:[0xffd8ae,0xaad5ea,0xb76f43]
};

export function makeView(canvas) {
  const gl = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  // Avoid repeatedly booting into a GPU memory failure on a smaller device.
  canvas.addEventListener('webglcontextlost',()=>{
    if(upscaling.ratio<1)setUpscaling('off',upscaling.strength);
    faults().note('The graphics card let go of the picture','graphics');
  });
  gl.outputColorSpace = THREE.SRGBColorSpace;
  gl.toneMapping = THREE.NoToneMapping;                      // glow.js does it, at the very end
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFShadowMap;

  const scene = new THREE.Scene();
  const drawTrail=trail(scene);
  const cam = new THREE.PerspectiveCamera(LOOK.fov, 1, 5, 120);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x000000, 1); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 1); scene.add(sun, sun.target);
  // The camera only ever sees the south side of things, so the south side is never left black.
  const fill = new THREE.DirectionalLight(0xffffff, 0.5); fill.position.set(2, 9, 12); scene.add(fill);
  sun.castShadow = true; sun.shadow.mapSize.setScalar(touchLayout ? 1024 : 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 2.1;
  Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 26, bottom: -26, near: 1, far: 70 });

  // --- what you can see, as a picture from directly above ---------------------------
  const clouds=cloudVolume(touchLayout);
  const maskSize = touchLayout ? 768 : 1536;
  const mask = new THREE.WebGLRenderTarget(maskSize, maskSize, { depthBuffer: false });
  U.uVis.value = mask.texture;
  const maskScene = new THREE.Scene(), maskCam = new THREE.Camera();
  const fanGeo = (rays) => { const n = rays * 5, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((n + 2) * 3), 3)); const i = []; for (let k = 1; k <= n; k++) i.push(0, k, k + 1); g.setIndex(i); return g; };
  const maskMat = (v) => new THREE.ShaderMaterial({ depthTest: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, vertexShader: 'void main(){gl_Position=vec4(position,1.);}', fragmentShader: `void main(){gl_FragColor=vec4(${v},0.,1.);}` });
  const cone = new THREE.Mesh(fanGeo(LOOK.coneRays), maskMat('1.,0.')), round = new THREE.Mesh(fanGeo(LOOK.roundRays), maskMat('.62,0.')), all = new THREE.Mesh(fanGeo(LOOK.allRays), maskMat('0.,1.'));
  cone.frustumCulled = round.frustumCulled = all.frustumCulled = false; maskScene.add(all, round, cone);
  const soften = blurPass(mask), finish = makeGlow(gl, syncResolution), linear = new THREE.Color();

  const view = {
    gl, scene, cam, level: null, fx: makeFx(scene,touchLayout), sights: makeSights(scene), w: 1, h: 1, zoom: 1, zoomTo: 1, target: new THREE.Vector3(), eye: new THREE.Vector3(),
    physical:physicalCues(), people: new Map(), corpses: new Map(), loose: new Map(), looks: new Map(), me: null, standing: 0, sharp: touchLayout && window.devicePixelRatio > 1.24 ? .8 : 1, pace: 16,
  };
  const air=airborne(scene,touchLayout);view.reportToAir=air.report;
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), v3 = new THREE.Vector3(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

  // Manual modes own the internal scale. The browser canvas stays at its
  // usual device-pixel cap, so the adaptive controller cannot downscale twice.
  let adaptive=view.sharp, activeMode;
  function syncResolution(){
    if(activeMode!==upscaling.mode)view.resize(view.w, view.h);
  }
  // Particle point sizes are measured in scene pixels before upscaling.
  function effectHeight(){
    syncResolution();
    return sourceSize(gl.domElement.height,finish.ratio());
  }
  view.resize = (w, h) => {
    view.w = w; view.h = h;
    if(activeMode==='off')adaptive=view.sharp;
    activeMode=upscaling.mode;
    const density=Math.min(window.devicePixelRatio || 1, touchLayout ? 1.35 : 1.75);
    setDisplayBounds(Math.floor(w*density),Math.floor(h*density),finish.maxSide);
    gl.setDrawingBufferSize(w,h,density*(activeMode==='off'?adaptive:1));
    view.sharp=activeMode==='off'?adaptive:1/finish.ratio();
    cam.aspect = w / h; cam.updateProjectionMatrix();
  };

  /**
   * A slower computer gets a softer picture, not a slower game. Goes down after a second or so of
   * missed frames, comes back up only after a long smooth spell, and never hunts between the two.
   */
  view.keepUp = (ms, now) => {
    syncResolution();
    if(activeMode!=='off')return;
    if (ms > 200) return;                                   // the tab was away
    view.pace += (ms - view.pace) * 0.04;
    if (now < (view.nextLook || 0)) return;
    const to = view.pace > 24 ? Math.max(0.55, view.sharp - 0.15) : view.pace < 17.5 && view.sharp < 1 && now > view.settled ? Math.min(1, view.sharp + 0.1) : view.sharp;
    view.nextLook = now + 1500;
    if (to === view.sharp) return;
    if (to < view.sharp) view.settled = now + 40000;
    view.sharp = to; view.pace = 18; view.resize(view.w, view.h);
  };

  /** World metres (and floor, and height) to CSS pixels. Third value is false behind the camera. */
  view.project = (x, y, z = 0, up = 0) => { v3.set(x, z * FLOOR_H + up + heightAt(view.level?.map,x,y), y).project(cam); return [(v3.x + 1) / 2 * view.w, (1 - v3.y) / 2 * view.h, v3.z < 1]; };
  view.unproject = (px, py, z = 0) => {
    ndc.set(px / view.w * 2 - 1, 1 - py / view.h * 2);
    ray.setFromCamera(ndc, cam);
    let elevation=view.target.y-z*FLOOR_H;
    for(let t=0;t<5;t++){
      plane.constant=-(z*FLOOR_H+CHEST+elevation);
      if(!ray.ray.intersectPlane(plane,v3))break;
      elevation=heightAt(view.level?.map,v3.x,v3.z);
    }
    plane.constant=-(z*FLOOR_H+CHEST+elevation);
    return ray.ray.intersectPlane(plane, v3) ? [v3.x, v3.z] : [view.target.x, view.target.z];
  };
  /**
   * Where the cursor is pointing. Somebody on another storey is drawn at another height, so
   * if the cursor is on them, measure at their floor or every shot upstairs would be high.
   */
  view.aimPoint = (px, py, me, others) => {
    for (const o of others) {
      if (o.z === me.z || o.alive === false) continue;
      const [ox, oy] = view.project(o.x, o.y, o.z, CHEST);
      if (Math.hypot(ox - px, oy - py) < 42) return view.unproject(px, py, o.z);
    }
    return view.unproject(px, py, me.z);
  };

  /**
   * The graphics chip needs its programs built before it can draw with them, and all of them at once is a
   * second or more of nothing, which used to be the first second of a raid. So draw one raid's first picture behind the
   * loading screen, with somebody in it, and then never let a program go: three throws away any that no
   * material is using, and between raids that is all of them.
   */
  const kept = new WeakSet();
  const keep = () => { for (const p of gl.info.programs) if (!kept.has(p)) { kept.add(p); p.usedTimes++; } };
  view.warm = (map) => {
    // Expanded districts are already prepared once during the countdown.
    if(map.land)return;
    if (view.level) return;
    const at = map.spawns[0], x = (at.x0 !== undefined ? (at.x0 + at.x1) / 2 : at.x) || map.w / 2, y = (at.y0 !== undefined ? (at.y0 + at.y1) / 2 : at.y) || map.h / 2;
    const me = { id: -1, x, y, z: 0, aim: 0, vx: 0, vy: 0, stance: 0, alive: true, zoomBy: 1 };
    // Shadows are drawn with the lights of the picture before. Without one, all of theirs get built for no lights and then again.
    gl.render(scene, cam);
    view.load(map, map.extracts); view.snapTo(me); view.ground([{ id: -9, item: 'l-tape', n: 1, x: x + 1, y, z: 0 }], []);
    const now = performance.now(), cursor = { x: view.w / 2, y: view.h / 2 }, them = [2, 1].map((perception, i) => ({ ...me, id: -2 - i, x: x + 1 + i, perception }));
    view.draw(me, them, cursor, 0.016, now);
    // Once more with nothing left out for being out of the picture: each kind of thing needs its own program.
    const culled = []; scene.traverse((o) => { if (o.frustumCulled) { culled.push(o); o.frustumCulled = false; } });
    view.scenic(now, 0.016); view.draw(me, them, cursor, 0.016, now); for (const o of culled) o.frustumCulled = true;
    keep(); view.unload();
  };

  view.load = (map, exits) => {
    view.unload();
    view.weather=clearSky;
    view.minute = minuteAt();
    installLevel((map.land?.entries?buildLevel:previous)(map,exits,touchLayout));
  };
  view.prepare=async(map,exits,active,progress,pause)=>{
    view.unload();
    // Let input and painting proceed without requiring a full refresh
    // interval for every batch on a slow or backgrounded display.
    const yieldTask=()=>globalThis.scheduler?.yield?.()??pause();
    const level=map.land?.entries
      ? await prepareSteps(levelSteps(map,exits,touchLayout),active,progress,yieldTask)
      : previous(map,exits,touchLayout);
    if(!level)return;
    if(!active()){level.dispose();return;}
    view.weather=clearSky;
    view.minute=minuteAt();
    installLevel(level);
    progress('Preparing lighting');
    await pause();
    if(!active())return;
    const now=performance.now();
    scenicCamera(now,.016);
    scene.updateMatrixWorld();
    cam.updateMatrixWorld();
    const frustum=new THREE.Frustum().setFromProjectionMatrix(
      new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    // Everything this floor can show, wherever the raid starts, and two people. What is left out here is built
    // in the middle of the first moment outdoors, with the picture standing still.
    const parallel=gl.extensions.has('KHR_parallel_shader_compile');
    const people=[{me:true},{}].map(o=>makePerson(scene,null,o)),variants=new Map();
    scene.traverseVisible(o=>{
      if(!(o.isMesh||o.isPoints||o.isLine)||!o.material||!o.layers.test(cam.layers))return;
      if(!parallel&&o.frustumCulled&&!frustum.intersectsObject(o))return;
      if(!variants.has(o.material))variants.set(o.material,o);
    });
    // A driver that builds beside the page takes them all at once and uses every core it has. A small device gets a few at a time.
    const objects=[...variants.values()],waiting=new Set(),most=touchLayout?4:64;
    let start=performance.now(),done=0;
    const breathe=async()=>{
      progress('Preparing lighting '+Math.round(100*done/objects.length)+'%');
      await yieldTask();
      start=performance.now();
    };
    try {
      for(const subject of objects){
        if(!active())return;
        const old=gl.getRenderTarget();
        try {
          finish.begin();
          if(parallel){
            const one=gl.compileAsync(subject,cam,scene).then(()=>{waiting.delete(one);done++;});
            waiting.add(one);
          } else {
            // Without parallel compilation three defers linking to the
            // first draw. Resolve just this variant before the next yield.
            for(const m of gl.compile(subject,cam,scene))gl.properties.get(m).currentProgram?.getUniforms?.();
            done++;
          }
        } finally {gl.setRenderTarget(old);}
        if(waiting.size>=most)await Promise.race(waiting);
        if(performance.now()-start>=12)await breathe();
      }
      // And the shapes that say what you can see.
      if(parallel){const old=gl.getRenderTarget();gl.setRenderTarget(mask);const one=gl.compileAsync(maskScene,maskCam).then(()=>{waiting.delete(one);});waiting.add(one);gl.setRenderTarget(old);}
      while(waiting.size){await Promise.race(waiting);if(!active())return;if(performance.now()-start>=100)await breathe();}
    } finally {for(const p of people)p.remove();}
    if(!active())return;
    progress('Drawing terrain');
    await pause();
    if(!active())return;
    scenicFrame(now);
    // The map has been submitted. The planner can accept input while
    // the GPU finishes it. Only the portraits need the shared renderer.
    const ctx=gl.getContext();
    if(ctx.isContextLost())throw Error('Graphics context unavailable');
    return {portraits:finishEntry(ctx,active,pause).then(active,()=>false)};
  };
  function installLevel(level){
    view.level=level;
    U.uReflection.value=mirrorField(THREE,level.map);
    scene.add(view.level.root);
    initPeople(view.level.floors.map((f) => f.lamp));
    view.fx.setMap(view.level);
    air.reset(view.level);
    standOn(0);
  }
  function standOn(z) {
    view.standing=z;
    view.level.standOn(z);
    view.fx.weather(view.level);
    view.time(view.minute, true);
  }
  // Reuse all materials, shadow maps and lights through sunrise and sunset.
  const blend = new THREE.Color(), direction = [0,0,0];
  const gentle=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  view.time = (minute, force = false, weather = view.weather) => {
    if (!force && weather===view.weather && Math.abs(view.minute-minute)<.025) return;
    view.weather=weather;
    view.fx.band=weather.band;
    const area=view.level.map;
    const priorClimate=area.light==='dark'?null:weather.climate??(area.id==='practice'?null:climate(area.id,calendarAt().day,minute));
    const load=priorClimate?weather.deposits:null;
    const c=view.climate=surfaceClimate(priorClimate,load);
    U.uSettled.value.set(load?.water??0,load?.powder??0);
    updateCrowns(c);
    updateShoots(c);
    if(view.level.roofDeposits)for(const settle of view.level.roofDeposits)settle(c?.pack??0,load?.powder??0);
    const cover=c?.snow??0;
    if(view.level.roofCover!==cover){
      view.level.roofCover=cover;
      for(const {geo,dry,ranges} of view.level.frozenRoofs||[]){
        const count=dry+roofSnowIndices(ranges,cover);
        if(geo.drawRange.count!==count)geo.setDrawRange(0,count);
      }
    }
    if(c){
      U.uYear.value.set(c.green,c.leaf,c.snow,c.bloom);
      U.uClimate.value.set(c.moisture,c.degrees,c.pack,1);
    }else{
      U.uYear.value.set(0,0,0,0);U.uClimate.value.set(0,0,0,0);
    }
    U.uSky.value.set(0,0,0,0);
    U.uFront.value.set(0,0,0,0);
    U.uStorm.value.set(0,0,0,0);
    view.minute = minute;
    const m = view.level.mood;
    if (!scene.background?.isColor) scene.background = new THREE.Color();
    scene.background.set(m.back);
    fill.color.set(m.sky); fill.intensity = m.fill;
    hemi.color.set(m.sky); hemi.groundColor.set(m.ground); hemi.intensity = m.hemi;
    sun.color.set(m.sun); sun.intensity = m.sunI;
    linear.setRGB(m.haze[0], m.haze[1], m.haze[2], THREE.SRGBColorSpace); U.uHaze.value.set(linear.r, linear.g, linear.b, m.haze[3]);
    if (force) U.uBeam.value.set(0,0,0,0);
    U.uMe.value.z = view.glow = m.torch; U.uMe.value.w = 190;
    [direction[0],direction[1],direction[2]] = m.from;
    U.uNight.value = 0;
    if(m===MOOD.dark){
      // Diffuse reflected light on the gallery walls, independent of outdoor weather.
      hemi.intensity=.78;fill.intensity=.51;
      return;
    }
    if(!c){
      // Loading frame, before the first sample of the range forecast.
      if(area.id==="practice")U.uStorm.value.w=1;
      return;
    }
    const {cloud,fog,rain,snow,wet,wind,flash}=weather;
    const front=stormPulse(weather);
    const pulse=gentle?0:front.lightning;
    U.uFront.value.set(front.gust,front.whiteout,front.downpour,pulse);
    U.uSky.value.set(cloud,fog,rain,snow);
    U.uStorm.value.set(Math.max(wet,U.uSettled.value.x),wind,gentle?0:flash,lightsAt(c.sun.daylight));
    const day = c.sun.daylight, warmth = 4*day*(1-day);
    // The moon completes the other half of the arc, continuous at midnight.
    const hour=c.sun.hour;
    const noon = Math.max(0,Math.sin(hour));
    const mix = (out, night, light, gold) => out.set(night).lerp(blend.set(light),day).lerp(blend.set(gold),warmth);
    // Reflected sky and ground tones keep the districts distinct at the same hour.
    const palette = districts[view.level.map.id] || districts.checkpoint;
    mix(sun.color,0xbddeff,palette[0],minute<720?0xffc88a:0xff9055);
    sun.color.lerp(blend.set(0xfff7e7),day*.52);
    mix(hemi.color,0x92b9ee,palette[1],0x91bbed);
    mix(hemi.groundColor,0x48485f,palette[2],0x805865);
    const deck=area.floors[view.fx.storey];
    if(deck && groundReturn(deck,view.target.x,view.target.z,cover,blend)){
      blend.multiply(sun.color);hemi.groundColor.lerp(blend,.36*day*(1-.78*cloud));
    }
    fill.color.copy(hemi.color);
    U.uNight.value=1-day;
    // The existing shadow light follows the moon at night. Under clouds
    // trade its directional contrast for a softer sky, retaining path detail.
    const moon=Math.max(0,-Math.sin(hour));
    const overcast=cloud*cloud, diffusion=fogDiffusion(fog,rain,snow);
    // Keep contact shadows legible at noon, soften them under low sun and cloud.
    sun.shadow.radius=(touchLayout?1.85:2.25)+.82*overcast+.48*(1-noon)+2.2*diffusion;
    sun.color.lerp(blend.set(0xc4d3e4),overcast*.58);
    // Night is dark enough to want a lamp or night vision. Snow and a high moon still give something back.
    sun.intensity=(.74+.62*moon+2.58*day+.71*noon)*(1-.82*overcast)*(1-.82*diffusion);
    fill.intensity=.18+.12*day+.14*overcast+(.07+.25*day)*diffusion;
    hemi.intensity=.47+.21*day+(.19+.45*day)*overcast+(.10+.48*day)*diffusion;
    // A diagonal solar arc leaves a readable cast shadow even at noon.
    direction[0]=24*Math.cos(hour)-15*Math.sin(hour);
    direction[1]=4.5+21*Math.max(0,c.sun.altitude)+14*moon;
    direction[2]=-15*Math.cos(hour)-24*Math.sin(hour);
    if(['checkpoint','freight'].includes(view.level.map.id)){
      direction[2]+=25*day;
      direction[1]+=4*day;
      sun.intensity*=1.-.16*day;
      hemi.intensity+=.26*day;
    }
    U.uMe.value.z = view.glow = .15-.06*day;
    U.uMe.value.w = 42+148*day;
    linear.setRGB(.16+.30*day+.11*warmth,.225+.295*day,.325+.255*day,THREE.SRGBColorSpace);
    blend.setRGB(.052+.27*day,.091+.29*day,.163+.27*day);
    linear.lerp(blend,Math.min(1,fog*.83+snow*.28));
    // Clouds absorb warm, directional light. Snow scatters diffuse light
    // back up from the ground. One cool flash colours both air and shadows.
    const squall=front.downpour, spindrift=front.whiteout;
    const deep=squall*(.48+.52*front.gust);
    const bolt=pulse*(1-.76*U.uIn.value);
    if(rain>0||snow>0||bolt>0){
      sun.intensity*=1-.34*deep-.24*spindrift;
      hemi.color.lerp(blend.set(0xacc5d8),.37*deep+.22*spindrift);
      hemi.groundColor.lerp(blend.set(0xb5cdd8),snow*(.09+.31*spindrift));
      hemi.intensity*=1-.22*deep+.08*spindrift;
      fill.color.lerp(blend.set(0xbed9ff),.4*deep+.53*bolt);
      fill.intensity+=.48*bolt;
      hemi.intensity+=.59*bolt;
      linear.lerp(blend.setRGB(.15+.14*day,.2+.16*day,.26+.18*day),.54*deep);
      linear.lerp(blend.setRGB(.18+.5*day,.24+.5*day,.32+.5*day),.26*snow+.50*spindrift);
      linear.lerp(blend.setRGB(.68,.8,1.),.55*bolt);
      scene.background.lerp(linear,.58*Math.max(snow,rain));
    }
    U.uHaze.value.set(linear.r,linear.g,linear.b,1-.05*day);
  };
  let toll=null;
  view.setToll=site=>{
    if(toll){scene.remove(toll);toll.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});toll=null;}
    if(site&&view.level){toll=tollPost(view.level.map,site,view.level.floors[0].lamp);scene.add(toll);}
  };
  view.unload = () => {
    U.uBrush.value.z=0;
    view.setToll(null);
    if (!view.level) return;
    keep();
    for (const p of [...view.people.values(), ...view.corpses.values()]) p.remove();
    for (const l of view.loose.values()) dropLoose(l);
    view.fx.clearWeather();
    air.reset(null);
    U.uReflection.value?.dispose();U.uReflection.value=null;U.uSettled.value.set(0,0);
    view.physical.clear();
    releaseDrops(); view.people.clear(); view.corpses.clear(); view.loose.clear(); view.looks.clear();
    if (view.me) { view.me.remove(); view.me = null; }
    forgetPeople();
    drawTrail(null); scene.remove(view.level.root); view.level.dispose(); view.level = null;
  };

  /** Taken, or left behind. Off the screen is not enough: the graphics chip keeps its shape until told. */
  const dropLoose = (l) => { scene.remove(l); l.traverse((o) => { if (o.isMesh && !o.userData.sharedDrop) o.geometry.dispose(); o.material?.dispose(); }); };

  view.setLook = (l) => { view.looks.set(l[0], l); };
  view.ground = (add, gone) => {
    for (const id of gone) { const l = view.loose.get(id); if (l) { dropLoose(l); view.loose.delete(id); } const c = view.corpses.get(id); if (c) { c.remove(); view.corpses.delete(id); } }
    for (const g of add) {
      if (g.item) { if (!view.loose.has(g.id)) { const m = looseMesh(g, view.level); scene.add(m); view.loose.set(g.id, m); } } else if (!view.corpses.has(g.id)) {
        const own=view.me?.look?.[0]===g.corpse;
        const live=own?view.me:view.people.get(g.corpse);
        const p=live||makePerson(scene,view.looks.get(g.corpse));
        if(own)view.me=null;
        if(p.ghost)p.ghost.visible=false;
        view.people.delete(g.corpse);
        p.at=view.physical.pose(view.level.map,p,{id:g.corpse,x:g.x,y:g.y,z:g.z,
          aim:live?-p.root.rotation.y:0,vx:0,vy:0,stance:2,alive:false,perception:2},g.fall);
        p.owner = g.corpse;
        p.bodyLabel = bodyLabel(g);
        view.corpses.set(g.id, p);
      }
    }
  };

  /** Behind the menus: the place you are about to go, with nobody in it. */
  // Static landscape inspection for the stand-alone map viewer only.
  // There are no actors or dynamic drops in this scene.
  view.inspectSite = ({x,y,height=1,distance=58,tilt=.61,angle=.26,minute=904,floor=null},now=5000) => {
    if(!view.level || view.me || view.people.size || view.loose.size) return;
    const {map}=view.level;
    view.time(minute,true);
    U.uGrade.value=heightAt(map,x,y);height+=U.uGrade.value;view.target.set(x,height,y);
    aimCamera(x,y,distance);
    U.uIn.value=0;
    U.uMe.value.set(x,y,0,0);
    U.uTime.value=now*.001;
    U.uWindow.value.set(0,0,map.w,map.h);
    view.level.surveyFloor(floor);
    cam.near=.65;cam.far=distance*2.6+310;
    cam.position.set(x+Math.sin(angle)*distance*Math.cos(tilt),height+Math.sin(tilt)*distance,y+Math.cos(angle)*distance*Math.cos(tilt));
    cam.lookAt(view.target);cam.updateProjectionMatrix();cam.updateMatrixWorld();
    const reach=Math.max(26,distance*.62),len=Math.max(58,distance*.94);
    sun.position.sub(sun.target.position).normalize().multiplyScalar(len).add(sun.target.position);
    Object.assign(sun.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,far:len*2.2});
    sun.shadow.camera.updateProjectionMatrix();
    gl.setRenderTarget(mask);gl.setClearColor(0xffffff,1);gl.clear();gl.setRenderTarget(null);
    U.uSurvey.value=1; U.uShownCount.value=0;
    try{
      finish.begin();
      const mist=U.uHaze.value;
      gl.setClearColor(['checkpoint','freight'].includes(map.id)?new THREE.Color(mist.x,mist.y,mist.z):0,1);
      gl.render(scene,cam);finish.finish(now,cam);
    }
    finally{
      U.uSurvey.value=0;
      cam.near=5;cam.far=120;cam.updateProjectionMatrix();
      Object.assign(sun.shadow.camera,{left:-30,right:30,top:26,bottom:-26,far:70});
      sun.shadow.camera.updateProjectionMatrix();
      for(const f of view.level.floors)f.glowing.visible=true;
    }
  };

  view.scenic = (now, dt) => {
    if (!view.level) return;
    scenicCamera(now,dt);
    scenicFrame(now);
  };
  function scenicCamera(now,dt){
    const map = view.level.map, t = now / 26000;
    driftFrame(U.uSnowDrift.value,dt,U.uStorm.value.y,U.uFront.value.x,gentle);
    U.uTime.value = now / 1000; U.uBeam.value.set(0,0,0,0); U.uMe.value.z = 0; U.uShownCount.value = 0;
    if (view.standing !== 0) standOn(0);
    if (view.me) view.me.root.visible = false;
    U.uIn.value = 0; view.level.shelter(-1, -1, dt);
    view.target.set(map.w * (0.5 + Math.sin(t) * 0.26), 0, map.h * (0.5 + Math.cos(t * 1.3) * 0.2));
    aimCamera(view.target.x, view.target.z, LOOK.dist * 1.1);
    U.uWindow.value.set(0,0,map.w,map.h);
    gl.setRenderTarget(mask); gl.setClearColor(0xffffff, 1); gl.clear(); gl.setRenderTarget(null);
    view.fx.base = 0; view.fx.update(dt, view.target, effectHeight());
  }
  function scenicFrame(now){
    finish.begin(); gl.setClearColor(0, 1); gl.render(scene, cam); finish.finish(now, cam);
  }

  /** Put the camera over a point, and the shadows with it. */
  function aimCamera(x, z, D) {
    clouds(gl,U,view.climate,view.minute,direction);
    cam.position.set(x, view.target.y + Math.sin(LOOK.tilt) * D, z + Math.cos(LOOK.tilt) * D);
    cam.lookAt(x, view.target.y, z);
    cam.updateMatrixWorld();
    // The shadow map moves in whole steps, or every shadow edge crawls as you walk.
    U.uFocus.value.set(x, z);
    view.level.centreLines(x,z,view.standing);
    const [sx, sy, sz] = direction, step = 60 / 2048 * 4;
    const tx = Math.round(view.target.x / step) * step, tz = Math.round(view.target.z / step) * step;
    const elev=heightAt(view.level?.map,tx,tz);sun.position.set(tx + sx, sy + 8+elev, tz + sz); sun.target.position.set(tx, elev, tz);
  }

  // Gathering frames: only in a raid or on the range. The menu and the Bivouac stand still or show the plain way.
  let capture = null, cameraCut = 0, frames = 0;
  function smart(now) {
    capture ??= makeTemporalInputs(gl, (f) => finish.finish(f.now, cam, f));
    jitterAt(frames++, upscaling.ratio, capture.jitter);
    capture.draw(view, now, cameraCut);
  }
  view.snapTo = (me) => { cameraCut++; view.target.set(me.x, me.z * FLOOR_H+heightAt(view.level?.map,me.x,me.y), me.y); view.standing = -1; };

  /**
   * One frame.
   *   me       your predicted actor, plus { ads, zoomBy, reload, busy, dead }
   *   others   interpolated remotes
   */
  const shown = [];
  view.draw = (me, others, cursor, dt, now) => {
    if (!view.level) return;
    if(toll){toll.visible=!me.z&&Math.hypot(toll.position.x-me.x,toll.position.z-me.y)<65;if(toll.visible)toll.userData.flicker(now);}
    const map = view.level.map;
    U.uBrush.value.set(me.x,me.y,gentle||me.z||me.dead||me.gone?0:1);
    view.level.controls(dt,me);
    air.update(dt,me,view.weather,view.climate,gentle,view.onFlock);
    driftFrame(U.uSnowDrift.value,dt,U.uStorm.value.y,U.uFront.value.x,gentle);
    U.uTime.value = now / 1000;

    if (view.standing !== me.z) {
      // The basement is stored last but sits one storey below ground.
      // Rebase the camera before damping so it travels one flight in the right direction.
      if (view.standing >= 0 && map.basement != null) {
        if (me.z === map.basement) view.target.y += (map.basement + 1)*FLOOR_H;
        if (view.standing === map.basement) view.target.y -= (map.basement + 1)*FLOOR_H;
      }
      standOn(me.z);
    }
    // Use the interpolated XY on the actual run for the body and camera.
    const climb=stairPose(map,me);
    const eyeDeck=me.z*FLOOR_H+heightAt(map,me.x,me.y)+(climb?.offset||0);
    U.uGrade.value=eyeDeck;
    drawTrail(map,view.tracks,me.z);
    view.fx.base = eyeDeck; view.fx.storey = me.z;

    // --- camera ---
    const nx = clamp(cursor.x / view.w * 2 - 1, -1, 1), ny = clamp(cursor.y / view.h * 2 - 1, -1, 1);
    const lead = me.dead ? 0 : (me.ads ? LOOK.leadAds * me.zoomBy : LOOK.lead);
    view.target.x = damp(view.target.x, me.x + nx * lead * 1.35, VIEW.CAMERA_SMOOTH * 0.6, dt);
    view.target.z = damp(view.target.z, me.y + ny * lead, VIEW.CAMERA_SMOOTH * 0.6, dt);
    view.target.y = damp(view.target.y, eyeDeck, 13, dt);
    view.zoom = damp(view.zoom, view.zoomTo, 9, dt);
    const D = LOOK.dist * view.zoom, s = view.fx.shake * view.fx.shake * 0.5;
    const jx = (Math.random() - 0.5) * s, jz = (Math.random() - 0.5) * s;
    aimCamera(view.target.x + jx, view.target.z + jz, D);

    // --- fog ---
    // --- night vision: down in a moment, and it tells what you may see of infrared ---
    const sight = !me.dead && !me.gone && me.nvg ? nightSight(me.gear) : null;
    if (sight) view.through = sight;
    view.lowered = damp(view.lowered || 0, sight ? 1 : 0, 12, dt); if (view.lowered < 0.004) view.lowered = 0;
    const tubes = view.lowered > 0 && view.through; U.uTubes.value.set(tubes ? tubes.gain : 1, tubes ? Math.cos(tubes.half) : 1, view.lowered, tubes ? 2.3 : 1);
    finish.tubes(tubes ? [view.lowered, tubes.white ? 1 : 0, tubes.grain, tubes.tubes] : null);
    // The glow you carry about with you is for finding your feet, and is no light at all.
    U.uMe.value.z = (view.glow ?? 0) * (1 - view.lowered);
    const lamp = !me.dead && !me.gone && !me.sprinting && !me.reload && lampOn(me.weapon, me.ads), lampId = lamp && (!lamp.ir || sight) && lamp.id;
    const beam = lampId && lamp.beam;
    U.uBeam.value.set(Math.cos(me.aim), Math.sin(me.aim), beam ? beam[0] : 0, beam ? beam[1] ** 2 : 0);
    const eye = shoulderOf(me);
    U.uMe.value.x = eye.x; U.uMe.value.y = eye.y;
    view.inside=view.level.shelter(me.x,me.y,dt);
    U.uIn.value=damp(U.uIn.value,view.inside?1:0,8,dt);
    const grid = wallsOf(map, me.z);
    // Render the visibility mask around the eye. Sampling over the whole
    // district would turn a one-metre door into less than one pixel on mobile.
    if(map.land)U.uWindow.value.set(eye.x-64,eye.y-64,128,128);
    else U.uWindow.value.set(0,0,map.w,map.h);
    fan(cone.geometry, grid, eye, me.aim - VISION.CONE_HALF_ANGLE, me.aim + VISION.CONE_HALF_ANGLE, VISION.CONE_RANGE, LOOK.coneRays, map);
    fan(all.geometry, grid, eye, 0, Math.PI * 2, map.land ? 94 : map.w + map.h, LOOK.allRays, map);
    fan(round.geometry, grid, eye, 0, Math.PI * 2, VISION.AWARENESS_RADIUS, LOOK.roundRays, map);
    gl.setRenderTarget(mask); gl.setClearColor(0, 1); gl.clear(); gl.render(maskScene, maskCam);
    soften(gl);
    gl.setRenderTarget(null);

    // --- people ---
    if (!view.me) view.me = makePerson(scene, view.looks.get(me.id), { me: true });
    const buried = new Set([...view.corpses.values()].map((c) => c.owner));
    view.me.root.visible = !me.gone && !buried.has(me.id);
    view.me.dress(view.looks.get(me.id) || view.me.look);
    view.me.update(view.physical.pose(map,view.me,{...me,climb,alive:!me.dead,perception:2}),dt,me);
    view.me.drawnAlive=!me.dead&&!me.gone;
    view.me.root.position.y+=heightAt(map,me.x,me.y);
    view.fx.poseFlame(view.me,!me.dead&&!me.gone);
    const seen = new Set();
    const sameSide = z => (z===map.basement)===(me.z===map.basement);
    for (const other of others) {
      let o=other;
      if (buried.has(o.id) || !sameSide(o.z)) continue;
      seen.add(o.id);
      let p = view.people.get(o.id);
      if (!p) { p = makePerson(scene, view.looks.get(o.id)); view.people.set(o.id, p); }
      o=view.physical.pose(map,p,o.alive===false?{...o}:o);
      p.drawnAlive=o.alive!==false&&o.perception===2;
      if (o.perception === 2) p.dress(view.looks.get(o.id) || p.look);
      p.remoteGun=!!(o.squadGun || o.enemyGun);
      if(o.enemyGun && !inGunSight(map,me,o))o={...o,enemyGun:null};
      if(o.enemyGun || (o.squadGun && p.drawnAlive && o.z===me.z && !me.dazzled && !obscured(me,o,me.clouds)))
        view.fx.remoteBrass(p,o,map,view.climate);
      const steps=stairPose(map,o);
      p.update({ ...o, climb:steps }, dt); p.root.position.y+=heightAt(map,o.x,o.y);
      if(o.perception===2&&o.z===me.z&&!me.dazzled&&!obscured(me,o,me.clouds))
        view.fx.tread(p,o,false,steps,dt);
      view.fx.poseFlame(p,o.perception===2&&o.alive!==false);
    }
    if(!me.dead&&!me.gone)view.fx.tread(view.me,me,true,climb,dt);
    shown.length = 0;
    view.physical.endFrame();
    for (const o of others) { const p = seen.has(o.id) && o.alive !== false && view.people.get(o.id); if (!p) continue; const at = p.root.position; p.open = damp(p.open || 0, 1, 9, dt); shown.push({ x: at.x, y: at.y, z: at.z, stance: o.stance, open: p.open }); }
    U.uShownCount.value = apertures(shown, view.target, U.uShown.value);
    for (const [id, p] of view.people) if (!seen.has(id)) { p.remove(); view.people.delete(id); }
    // What you left in the next room is still there. You just cannot see it from here.
    const inSight = (x, y, z) => sameSide(z) && z <= me.z && (Math.hypot(x - me.x, y - me.y) < 1.2 || bodyVisible(grid, eye.x, eye.y, x, y));
    // Even at arm's length a wall should block the flame. Its storey
    // and full actor perception were checked separately.
    view.fx.resolveFlames(now,(x,y)=>bodyVisible(grid,eye.x,eye.y,x,y));
    for (const c of view.corpses.values()) { c.update(c.at, dt); fallPool(c,dt); c.root.position.y+=heightAt(map,c.at.x,c.at.y); c.root.visible = inSight(c.at.x, c.at.y, c.at.z); }
    const rank=searchRank(me.training);
    for (const l of view.loose.values()) {
      const d=l.userData;
      l.position.y=d.z*FLOOR_H+.01+heightAt(map,d.x,d.y);
      l.visible=inSight(d.x,d.y,d.z);
      if(!l.visible)continue;
      // The close-range visibility allowance for the object must never
      // let its halo shine through a wall, floor or smoke.
      const show=rank>0 && d.z===me.z && !me.dazzled && !obscured(me,d,me.clouds)
        && lineOfSight(grid,eye.x,eye.y,d.x,d.y);
      if(show && d.glowRank!==rank)fitLootGlow(l,map,rank);
      if(d.glow){
        d.glow.visible=show;
        if(show)d.glow.material.opacity=d.brightness*(1+.09*Math.sin(now/750+d.x*3));
      }
    }

    // --- lasers and lamps, from the glass on the gun ---
    const near = others.filter((o) => o.alive !== false && o.z === me.z && !buried.has(o.id));
    view.sights.begin();
    if (lampId) { const at = view.me.lens('light'); if (at) { U.uTorch.value.set(at.x, at.z, at.y); view.sights.lamp(at, me.aim, beam, { grid, night: U.uNight.value }); } }
    else U.uTorch.value.set(eye.x, eye.y, eyeDeck);
    if (gunUp(me) && !me.gone && laserOn(me.weapon, me.ads)) shine(view.me, me.aim, near, null);
    for (const o of near) if (o.perception === 2 && gunUp(o) && (!view.people.get(o.id)?.look?.[13] || o.beam)) shine(view.people.get(o.id), o.aim, [me, ...near.filter((q) => q !== o)], eye);
    view.sights.end();
    function shine(p, aim, bodies, from) {
      const at = p?.lens('laser'); if (!at) return;
      const id = p.look?.[8]?.find((m) => itemDef(m).slot === 'laser'); if (id && itemDef(id).ir && !sight) return;
      view.sights.laser(at, aim, id && itemDef(id).dot, { grid, bodies, night: U.uNight.value, eye: from });
    }

    view.fx.update(dt, view.target, effectHeight(), me.z===map.basement,
      (x,y,c)=>{
        // A case can fly beyond a doorway while the shooter is still in sight.
        if(c?.enemy){
          if(c.z!==me.z)return visibilityOf(map,me,c,true)===SEEN.SEEN;
          if(obscured(me,c,me.clouds) || Math.abs(angleDelta(me.aim,Math.atan2(y-eye.y,x-eye.x)))>VISION.CONE_HALF_ANGLE)return false;
        }
        return lineOfSight(grid,eye.x,eye.y,x,y);
      });
    finish.begin(); gl.setClearColor(0, 1);
    if (upscaling.smart) try { smart(now); return; } catch (e) {
      console.warn('Smart upscaling is not available here', e); capture?.dispose(); capture = null; setUpscaling(upscaling.ratio > 1 ? 'quality' : 'native', upscaling.strength); finish.begin();
    } else if (capture) { capture.dispose(); capture = null; }
    gl.render(scene, cam); finish.finish(now, cam);
  };

  return view;
}

/**
 * Fill a fan of triangles with what can be seen from here. Where two neighbouring rays stop at
 * very different distances there is a corner between them, so split the gap until it is found:
 * the edge of a doorway has to be exactly where it is, or you see round it.
 */
function fan(geo, grid, me, from, to, range, n, map) {
  const a = geo.attributes.position.array, room = a.length / 3 - 1;
  let count = 0;
  const frame=U.uWindow.value;
  const put = (x, y) => { a[count * 3] = (x-frame.x) / frame.z * 2 - 1; a[count * 3 + 1] = (y-frame.y) / frame.w * 2 - 1; a[count * 3 + 2] = 0; count++; };
  const look = (t) => {
    const dx = Math.cos(t), dy = Math.sin(t), hit = castRay(grid, me.x, me.y, dx, dy, range, isOpaque);
    // Straight into the wall, however glancing the look, so its whole top is lit and nothing behind.
    const into = hit.hit ? LOOK.soak / Math.max(0.22, Math.abs(dx * hit.nx + dy * hit.ny)) : 0;
    return { t, dx, dy, dist: hit.dist, end: hit.dist + into };
  };
  const show = (r) => { if (count < room) put(me.x + r.dx * r.end, me.y + r.dy * r.end); };
  const between = (p, q, deep) => {
    if (!deep || Math.abs(p.dist - q.dist) < 0.4 + 0.05 * Math.min(p.dist, q.dist)) return;
    const m = look((p.t + q.t) / 2);
    between(p, m, deep - 1); show(m); between(m, q, deep - 1);
  };
  put(me.x, me.y);
  let last = look(from); show(last);
  for (let i = 1; i <= n; i++) { const r = look(from + (to - from) * i / n); between(last, r, LOOK.corners); show(r); last = r; }
  geo.setDrawRange(0, (count - 2) * 3);
  geo.attributes.position.needsUpdate = true;
}

/** Two small blurs, so the edge of sight is soft instead of a ruler line. */
function blurPass(target) {
  const tmp = new THREE.WebGLRenderTarget(target.width, target.height, { depthBuffer: false });
  const mat = new THREE.ShaderMaterial({
    depthTest: false, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() } },
    vertexShader: 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: 'varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec2 s=texture2D(t,v).rg*.3; s+=(texture2D(t,v+d).rg+texture2D(t,v-d).rg)*.23; s+=(texture2D(t,v+d*2.2).rg+texture2D(t,v-d*2.2).rg)*.12; gl_FragColor=vec4(s,0.,1.); }',
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); quad.frustumCulled = false;
  const s = new THREE.Scene(); s.add(quad); const c = new THREE.Camera();
  return (gl) => {
    mat.uniforms.t.value = target.texture; mat.uniforms.d.value.set(1.5 / target.width, 0); gl.setRenderTarget(tmp); gl.render(s, c);
    mat.uniforms.t.value = tmp.texture; mat.uniforms.d.value.set(0, 1.5 / target.height); gl.setRenderTarget(target); gl.render(s, c);
  };
}

const glowTex = (() => { let t = null; return () => { if (t) return t; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); t = new THREE.CanvasTexture(c); return t; }; })();
const LOOSE_COLOUR = { weapon: '#33383e', ammo: '#8a7a3a', med: '#d8dee0', body: '#56624a', helmet: '#56624a', backpack: '#5b523f', mod: '#22262b', key: '#d8b24a', doc: '#d9d2bc', cash: '#8fae88', money: '#7fa37a', wallet: '#875a3a', keyring: '#c8cfd4' };
const TAG_COLOUR = { streamer: '#c86bd0', tool: '#8a4a34', electronics: '#3d6a58', house: '#b9a98a', food: '#9a6b3d', value: '#d8b24a', medical: '#cfdde0', military: '#4d5638', tags: '#a9b3bd' };

// A camera-facing halo cuts through the floor. Clip its footprint to the
// same unit cells and diagonals as heightAt, once when the pickup appears.
function haloPatch(map,x,y,w,h) {
  if(!map.land?.heights)return new THREE.PlaneGeometry(w,h).rotateX(-Math.PI/2);
  const base=heightAt(map,x,y), positions=[],uv=[],indices=[];
  const point=(u,v)=>{
    positions.push(u-x,heightAt(map,u,v)-base,v-y);
    uv.push(.5+(u-x)/w,.5-(v-y)/h);
    return positions.length/3-1;
  };
  for(let j=Math.floor(y-h/2);j<y+h/2;j++)for(let i=Math.floor(x-w/2);i<x+w/2;i++){
    const l=Math.max(i,x-w/2),r=Math.min(i+1,x+w/2),t=Math.max(j,y-h/2),b=Math.min(j+1,y+h/2);
    const corners=[[l,t],[l,b],[r,b],[r,t]],k=i+j+1,low=[],high=[];
    for(let n=0;n<4;n++){
      const [u,v]=corners[n],[s,z]=corners[(n+1)%4],a=u+v-k,c=s+z-k;
      const p=point(u,v);
      if(a<=0)low.push(p);
      if(a>=0)high.push(p);
      if(a*c<0){
        const cut=u===s?point(u,k-u):point(k-v,v);
        low.push(cut);high.push(cut);
      }
    }
    for(const face of [low,high])for(let n=2;n<face.length;n++)indices.push(face[0],face[n-1],face[n]);
  }
  const patch=new THREE.BufferGeometry();
  patch.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  patch.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  patch.setIndex(indices);
  return patch;
}

/** Something small on the floor, with a glow that says roughly how good it is. */
function looseMesh(g, level) {
  const d = itemDef(g.item), b = new Builder(), c = LOOSE_COLOUR[d.type] || TAG_COLOUR[d.tag] || '#8d8d8d', a = Math.sin(g.x * 13 + g.y * 7) * .54;
  const lamp = level.floors[g.z].lamp;
  let m = droppedItem(d,lamp,a,g.parts,g.magShape);
  if(!m) {
  const w = dropSpan(d.w), h = dropSpan(d.h);
  // Build all the details into the same mesh, in the item's local coordinates.
  const cos = Math.cos(a), sin = Math.sin(a);
  function piece(x,z,y,sx,sz,sy,colour) {
    b.box(x*cos+z*sin, y, z*cos-x*sin, sx, sy, sz, colour, a);
  }
  const ink = '#26313b', metal = '#96a2a8', ivory = '#ece2c9';
  if (d.type === 'weapon') {
    piece(.09*w,0,0,w*.87,.068,.065,ink);
    piece(-.34*w,.025,0,w*.32,.11,.06,'#976540');
    piece(0,0,.033,w*.39,.096,.047,metal);
    piece(-.06*w,.088,0,.08,.13,.045,ink);
    piece(.23*w,0,.048,.22*w,.082,.027,'#725741');
  } else if (d.type === 'magazine') {
    const len=d.extended ? .31 : .23;
    piece(0,0,0,len,.12,.06,ink);
    piece(len*.4,0,.06,.043,.12,.01,d.extended?'#f2a932':metal);
    for(const z of [-.023,.023]) piece(-.02,z,.06,len*.54,.014,.012,'#637689');
  } else if (d.type === 'med') {
    piece(0,0,0,w,h,.12,'#367664');
    piece(0,0,.12,.15,.05,.01,ivory);
    piece(0,0,.12,.05,.15,.011,ivory);
  } else if (d.type === 'ammo') {
    piece(0,0,0,.26,.18,.09,ink);
    piece(0,0,.09,.26,.18,.018,/^(12g|20g)-/.test(d.id)?'#c35236':'#946339');
    for(const x of [-.07,0,.07]) piece(x,0,.108,.035,.13,.02,'#edbf66');
  } else if (d.type === 'doc' || d.type === 'key') {
    if (d.type === 'key') {
      piece(-.08,0,0,.11,.11,.04,c);
      piece(.035,0,0,.2,.038,.035,c);
      piece(.11,.025,0,.043,.07,.035,c);
    } else {
      piece(0,0,0,.28,.2,.033,'#bd965c');
      piece(.01,0,.033,.21,.17,.012,ivory);
      piece(-.036,0,.045,.022,.2,.006,'#b65939');
    }
  } else {
    const height=.1+Math.min(.2,d.h*.05);
    piece(0,0,0,w,h,height,c);
    const gear=['body','helmet','backpack'].includes(d.type);
    if(gear) piece(0,-h*.05,height,w*.64,h*.68,.07,ink);
    for(const x of [-.29,.29]) piece(w*x,0,height+(gear ? .07 : 0),w*.11,h,.016,gear?'#8d805e':ink);
    piece(0,h*.06,height+(gear ? .07 : 0),w*.27,h*.28,.018,d.tag==='electronics'?'#76b4b0':ivory);
  }
  m = new THREE.Mesh(b.build(), surface(matte(), { lamp, fogged: false, grime: true }));
  }
  const root = new THREE.Group();
  m.castShadow = m.receiveShadow = true;
  if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
  root.add(m);
  const reach=m.geometry.boundingBox.getSize(new THREE.Vector3());
  const wide=Math.max(reach.x*m.scale.x,reach.z*m.scale.z);
  root.position.set(g.x, g.z * FLOOR_H + 0.01, g.y);
  root.userData = { z:g.z, x:g.x, y:g.y, id:g.id, item:g.item, n:g.n, wide, rarity:d.rarity };
  return root;
}

// Build only for a trained viewer. Recut the footprint at a new rank
// instead of stretching vertices away from a slope. dropLoose owns disposal.
function fitLootGlow(root,map,rank) {
  const d=root.userData, style=lootAura(rank,d.wide,d.rarity);
  const patch=haloPatch(map,d.x,d.y,style.width,style.depth/Math.sin(LOOK.tilt));
  if(d.glow){
    d.glow.geometry.dispose();
    d.glow.geometry=patch;
  }else{
    const mat=new THREE.MeshBasicMaterial({map:glowTex(),color:RARITY_GLOW[d.rarity]||RARITY_GLOW[0],
      transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
    d.glow=new THREE.Mesh(patch,mat);
    d.glow.position.y=.012;
    root.add(d.glow);
  }
  d.glowRank=rank;
  d.brightness=style.opacity;
}
export { RARITY_GLOW, RARITY, WALL_H };
