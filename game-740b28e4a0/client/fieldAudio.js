import { makeRng } from '../shared/core/rng.js';
import { dock } from '../shared/world/maps/harbor.js';
import {streetSites} from './streetSites.js';
import {unpowered} from '../shared/world/controls.js';
import { MAT } from '../shared/sim/materials.js';

// Use the same banks, bridge spans, trunks and machinery the player sees.
// Never scan actors, movement, containers or the state of a mission.
const machines = /^(generators|pumps|pump-hall|turbines|compressor|boiler|engine|batteries|power|rectifier|iceplant|cooling|switchgear|cold|outer-cold-store|outer-power-yard|outer-generator-yard)$/;
// Rates and levels for still water. Use the same surface mask as the renderer,
// subtracting the interior of Freight's drained graving dock.
const basins = { freight:[.73,.00055], quarry:[.54,.00022], tunnels:[.46,.00032] };
const streams = new Set(['checkpoint', 'mill', 'blackpine']);
const unit = x => Math.max(0, Math.min(1, x));

export function fieldLevels(map, me, sky, inside, below) {
  const { x, y } = me, { w, h, land } = map;
  const cells = map.floors[0].walls.cells;
  const trees = { weight:0, dx:0 }, water = { weight:0, dx:0 };
  const motor = { weight:0, dx:0 }, sump = { weight:0, dx:0 };
  function add(group, px, py, r) {
    const dx = px - x, dy = py - y;
    const weight = unit(1 - (dx*dx + dy*dy)/(r*r)) ** 2;
    group.weight += weight;
    group.dx += weight * dx;
  }
  // Distant lakeshore behind the Lake Club, muted in winter.
  if(map.id==='resort'&&!below&&sky.climate?.season!=='Winter'){
    const club=map.zones?.find(q=>q.id==='outer-lake-club');
    if(club)add(water,(club.x0+club.x1+1)/2,h,58);
  }
  const mine = map.id === 'tunnels', basin = basins[map.id];
  if (!below || (mine && me.z===0)) {
    const river = streams.has(map.id);
    // The one-cell VOID perimeter is the map edge, never water.
    for (let j = Math.max(1, Math.floor(y)-20); j <= Math.min(h-2, y+20); j++) {
      for (let i = Math.max(1, Math.floor(x)-20); i <= Math.min(w-2, x+20); i++) {
        const n = i + j*w;
        if (!below && cells[n] === MAT.TREE) add(trees, i+.5, j+.5, 16);
        if (!(river || basin) || !(cells[n]===MAT.VOID || land?.overWater?.[n])) continue;
        if (map.id==='freight' && i>=dock.left && i<dock.right && j>=dock.gate && j<dock.end) continue;
        add(water, i+.5, j+.5, 20);
      }
    }
  }
  const floor = me.z || 0;
  if(!below&&!floor&&map.fittings&&land){
    for(const p of streetSites(map))if(p.kind==='engine')add(motor,p.x,p.y,18);
  }
  if (!below || mine || floor !== 0) {
    for (const p of land?.props || []) if (p.type === 'transformer' && (p.z||0) === floor && !map.outage && !unpowered(map,p)) add(motor,p.x,p.y,15);
    for (const q of map.zones || []) {
      if ((q.z||0)!==floor || !machines.test(q.id)) continue;
      const cx = (q.x0 + q.x1 + 1)/2, cy = (q.y0 + q.y1 + 1)/2;
      if(!map.outage&&!unpowered(map,{x:cx,y:cy,z:floor}))add(motor,cx,cy,20);
      if (mine && q.id.startsWith('pump')) add(sump,cx,cy,25);
    }
  }
  const { season, sun, degrees = 0, green = 0 } = sky.climate || {};
  const day = sun?.daylight ?? 1;
  const air = below ? 0 : inside ? .17 : 1;
  const calm = air * unit(1 - (sky.rain || 0) - (sky.snow || 0) - (sky.wind || 0)/12);
  const grove = 1 - Math.exp(-trees.weight/6);
  const layer = (group, gain) => ({ gain, pan: .72*Math.tanh(group.dx/(6*group.weight || 1)) });
  return {
    river: layer(water, basin || map.id==='resort' ? 0 : .00050 * air * (1-Math.exp(-water.weight/80))),
    lap: layer(water, map.id==='resort'?.00085*air*water.weight:basin ? basin[1] * (mine && me.z===0 ? 1 : air) * (1-Math.exp(-water.weight/80)) : 0),
    pine: layer(trees, .00037 * air * grove * (.32 + .24*green + .44*unit((sky.wind||0)/8))),
    fan: layer(motor, .00038 * unit(motor.weight)),
    insects: layer(trees, season === 'Summer' ? .00016 * calm * grove * (1-day) * unit((degrees-8)/8) : 0),
    crow: layer(trees, season === 'Winter' ? .00024 * calm * grove * day : 0),
    drip: layer(sump, .00024 * unit(sump.weight))
  };
}

// Original mono textures. Fixed resonances, no pitch sweeps. Render at most
// once per texture; a short overlap folds the noise tails into the loop.
const rate = 12000;
const lengths = { river:4, pine:5, fan:3, insects:4, crow:.40, drip:.23, lap:3.5 };
function resonance(hz, width) {
  const d = Math.exp(-Math.PI*width/rate);
  const c = 2*d*Math.cos(2*Math.PI*hz/rate);
  let a = 0, b = 0;
  return noise => {
    const v = c*a - d*d*b + (1-d)*noise;
    b = a; a = v;
    return v;
  };
}

export function fieldTexture(kind, rng) {
  const n = Math.round(lengths[kind]*rate), data = new Float32Array(n);
  const loop = kind !== 'crow' && kind !== 'drip';
  const fold = loop ? 1200 : 0;
  const tau = Math.PI*2;
  const low = resonance(270,290), high = resonance(1690,860);
  const rasp = resonance(1260,390), wings = resonance(3380,420);
  const base = rng.range(406,476), drop = rng.range(740,1100);
  let energy = 0;
  for (let i = 0; i < n+fold; i++) {
    const t = i/rate, p = tau*t, u = i/n, noise = 2*rng.next()-1;
    let v;
    switch (kind) {
      case 'river':
        v = (.36*low(noise) + high(noise)) * (.83+.12*Math.sin(1.25*p)+.07*Math.sin(3*p));
        break;
      case 'lap': {
        const swell = .5-.5*Math.cos(p/3.5);
        v = low(noise)*(.44+.56*swell) + high(noise)*(.05+.38*swell**4+.09*Math.sin(3*p));
        break;
      }
      case 'pine':
        v = (high(noise) + .55*wings(noise)) * (.60+.27*Math.sin(.2*p)+.14*Math.sin(.6*p));
        break;
      case 'fan':
        v = .28*low(noise) + .16*Math.sin(120*p) + .055*Math.sin(240*p);
        break;
      case 'insects':
        v = wings(noise) * (.55+.34*Math.sin(26*p)) * (.64+.25*Math.sin(1.5*p)+.1*Math.sin(2*p));
        break;
      case 'crow':
        // A coarse reed with noisy, irregular excitation and a soft trailing rasp.
        v = (rasp(noise) + .16*Math.sin(base*p) + .24*Math.sin(2*base*p) + .11*Math.sin(3*base*p))
          * (.76+.15*Math.sin(33*p)+.07*noise) * Math.sin(Math.PI*u)**2;
        break;
      case 'drip':
        v = (.68*Math.sin(drop*p) + .25*Math.sin(1.81*drop*p) + high(noise))
          * Math.min(1,t/.004)*Math.exp(-t*41);
        break;
    }
    if (i < fold) data[i] = v*i/fold;
    else if (i >= n) data[i-n] += v*(1-(i-n)/fold);
    else data[i] = v;
  }
  for (const value of data) energy += value*value;
  const scale = Math.sqrt(n/energy);
  for (let i=0; i<n; i++) data[i] *= scale;
  return data;
}

export function fieldAudio(ac, dest, mobile) {
  const rng = makeRng(24471), buffers = new Map(), voices = new Map();
  // Unit-RMS textures were ~30 dB below even the calm wind bed.
  // Bring nearby landmarks forward, still well under movement cues.
  const trim = mobile ? 1.52 : 2.4;
  let next = 0, birdAt = 0, dripAt = 0, lastFloor, sheltered;
  const jobs = [];
  for (const kind of Object.keys(lengths)) {
    if (kind === 'crow' || kind === 'drip') {
      for (let i=0; i<3; i++) jobs.push([kind+i,'field',[kind]]);
    } else jobs.push([kind,'field',[kind]]);
  }
  function put(key,data) {
    const b = ac.createBuffer(1,data.length,rate);
    b.copyToChannel(data,0);
    buffers.set(key,b);
  }
  function start(kind, level, loop) {
    const key = loop ? kind : kind + rng.int(0,2);
    if (!buffers.has(key)) return null;
    const s = ac.createBufferSource(), volume = ac.createGain();
    const side = mobile ? null : ac.createStereoPanner();
    s.buffer = buffers.get(key);
    s.loop = loop;
    s.connect(volume);
    if (side) { side.pan.value = level.pan; volume.connect(side); side.connect(dest); }
    else volume.connect(dest);
    volume.gain.value = loop ? 0 : trim*level.gain;
    const voice = { s, volume, side };
    voices.set(kind,voice);
    s.onended = () => {
      if (voices.get(kind) === voice) voices.delete(kind);
      s.disconnect(); volume.disconnect(); side?.disconnect();
    };
    s.start();
    return voice;
  }
  function fade(kind, voice, t) {
    voice.volume.gain.setTargetAtTime(0,t,.075);
    voice.s.stop(t+.48);
    voices.delete(kind);
  }
  function reset() {
    const t = ac.currentTime;
    for (const [kind, voice] of voices) fade(kind,voice,t);
    next = 0; birdAt = t+rng.range(6,14); dripAt = t+rng.range(1,4);
  }
  function update(map, me, sky, inside, below) {
    const t = ac.currentTime;
    const shelter = below ? 2 : inside ? 1 : 0;
    if (t < next && lastFloor === me.z && shelter === sheltered) return;
    lastFloor = me.z; sheltered = shelter;
    next = t+(mobile ? .48 : .28);
    const levels = fieldLevels(map,me,sky,inside,below);
    for (const kind of ['river','lap','pine','fan','insects']) {
      const level = levels[kind], active = voices.get(kind);
      if (level.gain < .000005) {
        if (active) fade(kind,active,t);
        continue;
      }
      const v = active || start(kind, level, true);
      if (!v) continue;
      if (kind==='lap') {
        const chop = Math.min(1,(sky.wind||0)/12);
        v.s.playbackRate.setTargetAtTime((basins[map.id]?.[0]??.84)+.1*chop,t,.48);
        level.gain *= .84+.28*chop+.16*Math.sin(.72*t);
      }
      v.volume.gain.setTargetAtTime(trim*level.gain,t,.35);
      v.side?.pan.setTargetAtTime(level.pan,t,.4);
    }
    if (t >= birdAt && levels.crow.gain > .000055) {
      if (start('crow',levels.crow,false)) birdAt = t+rng.range(23,54);
    }
    if (t >= dripAt && levels.drip.gain > .000025) {
      if (start('drip',levels.drip,false)) dripAt = t+rng.range(2.5,9);
    }
  }
  reset();
  // Only local and already-audible close shots quiet the nearby birds.
  return { jobs, put, update, reset, heard(t) { birdAt = Math.max(birdAt,t+rng.range(13,21)); } };
}
