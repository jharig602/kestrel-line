import { headsetOf } from '../shared/items/headsets.js';
import {motorCues} from './activityAudio.js';
import { createQuestAudio } from './questAudio.js';
import { manualCycles, fireContacts } from './rifleEffects.js';
import {districtAudio} from './districtAudio.js';
import {streetSites} from './streetSites.js';
import { fieldAudio } from './fieldAudio.js';
import { createMenuAudio } from './menuAudio.js';
import { createFoley } from './foley.js';
import { bootContact } from './bootAudio.js';
import { soundtrack } from './score.js';
import {loadWeather} from './weatherBeds.js';
import { weatherAudio } from './weatherAudio.js';
import { footSurface } from '../shared/world/day.js';
/**
 * Raid sounds combine procedural effects with a short bank of injury samples. The menu streams a separate track. synth.js works out anything
 * with weight to it at the start, and the small stuff is filtered noise on the spot.
 *
 * World sounds are placed by what the SERVER said you heard - already displaced, already
 * muffled by walls - so nothing here knows more than you should.
 */

import { MAT } from '../shared/sim/materials.js';
import { release, contact } from './throwAudio.js';
import { NOISE, WOUND } from '../shared/sim/sound.js';
import { angleDelta } from '../shared/core/mathx.js';
import { surfaceAt, indoors, SURFACES } from '../shared/world/floors.js';
import { makeRng } from '../shared/core/rng.js';
import { EARS } from '../shared/tuning.js';
import { mechanism } from './ejection.js';
import { signature, timbre } from '../shared/sim/reportTone.js';
import { AMMO } from '../shared/items/ammo.js';
import { itemDef, magShape } from '../shared/items/registry.js';
import { HUSHED, WEAPONS } from '../shared/items/weapons.js';
import { impactKind, contactSound } from './shotDebris.js';
import * as synth from './synth.js';
import { acoustics } from './acoustics.js';

import { reportSpace, wallReturns } from './gunSpace.js';
import { reportMix } from './reports.js';
import { phoneMix, reflections, pressureMix } from './raidMix.js';

let mobile = false, selectSounds, pressure;
let ac = null, out = null, wet = null, soft = null, noiseBuf = null, veil = null, hush = null;
function savedLevel(key,fallback) {
  const level = Number(globalThis.localStorage?.getItem(key) ?? fallback);
  return Number.isFinite(level) && level>=0 && level<=1 ? level : fallback;
}
export const audio = {
  volume: savedLevel('kestrel.vol',0.7),
  music: savedLevel('kestrel.music',0.35),
  handling: savedLevel('kestrel.handling',.85),
  soundtrack: savedLevel('kestrel.soundtrack',1),
  ...Object.fromEntries(['deploy','results'].map(k=>[k,savedLevel('kestrel.'+k,savedLevel('kestrel.music',.35))])),
  environment: savedLevel('kestrel.environment',1), boss: savedLevel('kestrel.boss',.17)
};

let weather, field, district, foley, wetGround = 0, snowCover = 0;
const motor=motorCues();
export function motors(list,ear){
  if(!ac||ac.state!=='running')return;
  const t=ac.currentTime;
  motor(list,ear,t,({pan,level,moving,model})=>{
    const air=model==='moth',p=place(pan,level*.39,air?4500:2400,.03,soft);
    const f=air?(moving?269:213):132;
    // Narrow rotor harmonics over wider prop wash or tread noise.
    for(const h of [1,2,3.06])hiss(t,.29,{type:'bandpass',f:h*f,f2:h*f*1.015,q:17,g:.29/h,a:.072},p);
    hiss(t,.26,{type:'bandpass',f:air?1750:737,f2:air?1620:410,g:air?.07:.21,a:.061},p);
  });
}
export const handling=(kind,part)=>foley?.handling(kind,part);
// Burn pulses are already visibility-filtered on the server. Keep the
// crackle within the same floor and only within arm's reach.
export function fireContact(e,me){
  if(e.z!==me.z)return;
  const dx=e.x-me.x,d=Math.hypot(dx,e.y-me.y);
  if(d<2)foley?.burn(dx/3,1-d/2);
}
export const rangeImpact=(...args)=>foley?.target(...args);
let environmentBus, score, cue='lobby', theme=null, close=1;
export function syncMusic() { score?.select(cue);score?.lair(theme,close); }
/** A boss's own music, a live event's, or null. */
export function lair(id,near=1) { theme=id;close=near;score?.lair(id,near); }
export function musicScene(key) {
  cue=key==='menu' ? 'lobby' : key;
  theme=null;
  syncMusic();
}
function volumeFor(key,value) {
  if (!Number.isFinite(value)) return;
  audio[key]=Math.max(0,Math.min(1,value));
  localStorage.setItem('kestrel.'+key,audio[key]);
  if(key==='environment'){environmentBus?.gain.setTargetAtTime(audio.environment,ac.currentTime,.04);return;}
  if(key==='handling'){foley?.level(audio.handling);return;}
  score?.levelsChanged();
  syncMusic();
}
export function setBus(key,v) {
  if(Object.hasOwn(audio,key) && key!=='volume')volumeFor(key,v);
}
export const setMusic=v=>volumeFor('music',v);

/** Browsers only allow sound after a click, so this is called from the first one. */
export function wake(touch = false) {
  if (ac) { if (ac.state === 'suspended' || ac.state === 'interrupted') ac.resume().catch(() => {}); syncMusic(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  mobile = touch;
  selectSounds = phoneMix(mobile ? 1 : 3);
  ac = mobile ? new AC({ latencyHint: .04 }) : new AC();
  const squash = ac.createDynamicsCompressor(); squash.threshold.value = -9; squash.ratio.value = 4; squash.attack.value = mobile ? .004 : .012; squash.release.value = 0.12;
  // Slow enough to let the crack of a shot through whole. What is left over is rounded off, never cut.
  const round = ac.createWaveShaper(), curve = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const v = i / 512 - 2; curve[i] = Math.abs(v) < 0.6 ? v : Math.sign(v) * (0.6 + 0.38 * Math.tanh((Math.abs(v) - 0.6) / 0.38)); }
  round.curve = curve; const half = ac.createGain(); half.gain.value = 0.5; 
  // A magazine emptied indoors came to three times what one shot does, and rounding that off was a crackle. This holds it
  // down before it gets there. One shot is under it and goes through untouched. The browser makes a limiter louder; undone after.
  const hold = ac.createDynamicsCompressor(), even = ac.createGain(); hold.threshold.value = -7; hold.knee.value = 3; hold.ratio.value = 20; hold.attack.value = 0.002; hold.release.value = 0.09; even.gain.value = 0.64;
  squash.connect(hold); hold.connect(even); even.connect(half); half.connect(round); if (mobile) {
    const trim = ac.createGain(); trim.gain.value = .84;
    round.connect(trim); trim.connect(ac.destination);
  } else round.connect(ac.destination);
  out = ac.createGain(); out.gain.value = audio.volume; 
  // What gunfire does to your ears: everything softer and duller, and slowly back. Never a tone.
  capsule = headphones(); veil = ac.createBiquadFilter(); veil.type = 'lowpass'; veil.frequency.value = 20000; veil.Q.value = 0.3; hush = ac.createGain(); out.connect(capsule.low); capsule.level.connect(veil); veil.connect(hush); hush.connect(squash);
  noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // Every place there is to be, always listening. What is sent to each depends on where it is made.
  for (const name of Object.keys(synth.PLACES)) {
    const into = ac.createGain();
    rooms[name] = { into };
    if (mobile) reflections(ac, name, into, out);
    else {
      const conv = ac.createConvolver(); conv.normalize = false;
      into.connect(conv); conv.connect(out); rooms[name].conv = conv;
    }
  }
  wet = ac.createGain(); wet.gain.value = 0.8;
  for (const name of Object.keys(rooms)) { const g = ac.createGain(); g.gain.value = name === 'valley' ? 0.6 : 0; wet.connect(g); g.connect(rooms[name].into); rooms[name].mine = g; }
  soft = ac.createGain(); soft.connect(out);
  foley=createFoley(ac,soft,place,hiss,tone,play,audio.handling);
  // Separate trims so gunfire ducking can recover without undoing a mute.
  environmentBus=ac.createGain();
  environmentBus.gain.value=audio.environment;
  environmentBus.connect(out);
  const airBed=ac.createGain(); airBed.connect(environmentBus);
  pressure=pressureMix(airBed.gain,soft.gain);
  weather=weatherAudio(ac,airBed,noiseBuf,mobile,loadWeather);
  field=fieldAudio(ac,airBed,mobile);
  district=districtAudio(ac,airBed,soft,mobile,streetSites,hiss,tone);
  score=soundtrack(ac,out,audio);
  stock();
  // Decode once. Until then the complete procedural mix remains playable.
  fetch(new URL('./reports.mp3', import.meta.url)).then(r => r.arrayBuffer())
    .then(data => ac.decodeAudioData(data)).then(b => { if (b.duration >= 4.95) reports = b; })
    .catch(() => {});
  fetch(new URL('./wounds.mp3', import.meta.url)).then(r => r.arrayBuffer())
    .then(data => ac.decodeAudioData(data)).then(buffer => { wounds = buffer; })
    .catch(() => {}); // brief impact fallback below also covers offline and early hits
  syncMusic();
}

// ---------------------------------------------------------------------------
// The shelf: a few takes of each sound, so no two shots running are the same one
// ---------------------------------------------------------------------------

const shelf = new Map(), rng = makeRng(4127), TAKES = 4;
const GUN_LIST = Object.keys(WEAPONS), rooms = {};
/** What each sound is: which function in synth.js, and what to tell it. */
const RECIPES = new Map([
  ...GUN_LIST.map((id) => [id, ['shot', id]]), ...GUN_LIST.map((id) => [`quiet ${id}`, ['hushed', id]]), ['radio', ['squelch', 2]],
  ...Object.keys(manualCycles).map(id => ['cycle '+id, ['boltCycle', id]]),
  ['blast', ['blast']], ['crack', ['crack']], ['hard', ['impact', true]], ['soft', ['impact', false]], ['thud', ['thud']], ['deep', ['thud', 1.9]],
  ['mag', ['clack', { size: 1.5, body: 0.9 }]], ['bolt', ['clack', { size: 1, ring: 0.026 }]], ['tick', ['clack', { size: 0.7, ring: 0.007, body: 0.1 }]],
]);
const fragments = new Map([
  ...['wood','earth','steel','brick'].map(k => ['hit ' + k, ['debris', k]]),
  ...['wood','earth','steel','stone'].map(k => ['case ' + k, ['casing', k, true]]),
  ['skip', ['skip']],
]);
const menuCue = createMenuAudio({ place, play, hiss, tone });

const put = (key, fn, x) => {
  if (fn === 'place') { const b = ac.createBuffer(2, x[0].length, ac.sampleRate); b.copyToChannel(x[0], 0); b.copyToChannel(x[1], 1); rooms[key].conv.buffer = b; return; }
  [x] = x; const b = ac.createBuffer(1, x.length, ac.sampleRate); b.copyToChannel(x, 0); if (!shelf.has(key)) shelf.set(key, []); shelf.get(key).push(b); };

/** Fill the shelf on another thread, one take of everything before a second take of anything. */
function stock() {
  const jobs = mobile ? [] : Object.keys(rooms).map((name) => [name, 'place', [name]]); for (let k = 0; k < (mobile ? 2 : TAKES); k++) for (const [key, [fn, ...args]] of RECIPES) jobs.push([key, fn, args]);
  for (let k = 0; k < (mobile ? 2 : TAKES); k++) for (const [key, [fn, ...args]] of fragments) jobs.push([key, fn, args]);
  const w = new Worker(new URL('./synthwork.js', import.meta.url), { type: 'module' });
  // Give rooms and the first set of weapon sounds priority, then fill the
  // field without waiting for every alternative take of every weapon.
  const firstPass = (mobile ? 0 : Object.keys(rooms).length) + RECIPES.size;
  jobs.splice(firstPass, 0, ...field.jobs);
  let left = jobs.length;
  w.onmessage = ({ data }) => {
    if (data.fn === 'field') field.put(data.key,data.x[0]);
    else put(data.key,data.fn,data.x);
    if (!--left) w.terminate();
  };
  w.postMessage({ rate: ac.sampleRate, jobs });
}

/** Play one take, never quite at the same speed twice. */
function play(key, dest, { at = 0, g = 1, rate = 1, wobble = 0.035 } = {}) {
  if (!shelf.has(key)) { const [fn, ...args] = RECIPES.get(key) || fragments.get(key); put(key, fn, [synth[fn](ac.sampleRate, rng, ...args)]); }   // wanted before it was ready
  const takes = shelf.get(key);
  const s = ac.createBufferSource(), e = ac.createGain(); s.buffer = takes[Math.floor(Math.random() * takes.length)];
  s.playbackRate.value = rate * (1 + (Math.random() * 2 - 1) * wobble); e.gain.value = g; s.connect(e); e.connect(dest); s.start(ac.currentTime + at);
  return s;
}

/** Where YOU are, so that your own boots and hands ring the way they should. Called a few times a second. */
export function around(map, me) {
  if (!ac) return;
  const here = acoustics(map, me.x, me.y, me.z);
  for (const name of Object.keys(rooms)) rooms[name].mine.gain.setTargetAtTime((here[name] || 0) * 0.8, ac.currentTime, 0.12);
}
/** What is worn over the ears colours everything: bass, voice range, treble, and how loud. Flat without one. */
let capsule = null, worn = '';
function headphones() {
  const band = (type, f, q) => { const b = ac.createBiquadFilter(); b.type = type; b.frequency.value = f; if (q) b.Q.value = q; return b; };
  const low = band('lowshelf', 220), mid = band('peaking', 1400, .7), high = band('highshelf', 4200), level = ac.createGain();
  low.connect(mid); mid.connect(high); high.connect(level); worn = ''; return { low, mid, high, level };
}
export function headset(equip) {
  const id = equip?.ears?.id || ''; if (!ac || !capsule || id === worn) return; worn = id;
  const [low, mid, high, level] = headsetOf(equip).tone, to = (p, v) => p.setTargetAtTime(v, ac.currentTime, 0.12);
  to(capsule.low.gain, low); to(capsule.mid.gain, mid); to(capsule.high.gain, high); to(capsule.level.gain, level);
}
/** 0 is clear, 1 is as dull as it gets. Slides there, so nobody hears a step. */
export function dull(ears) {
  if (!ac) return;
  veil.frequency.setTargetAtTime(20000 * (EARS.VEIL / 20000) ** ears, ac.currentTime, 0.25);
  hush.gain.setTargetAtTime(1 - ears * EARS.SOFTER, ac.currentTime, 0.25);
}

export function setVolume(v) { if (!Number.isFinite(v) || v<0 || v>1) return; audio.volume = v; localStorage.setItem('kestrel.vol', v); if (out) out.gain.setTargetAtTime(v, ac.currentTime, 0.05); syncMusic(); }
// Only the current walk can fade its own weather. Entering a raid or a
// drill hands the mix back to the game before the old walk is disposed.
let campOwner;
export function campAir(owner,sky,inside){
  if(sky){
    campOwner=owner;
    weather?.update(sky,inside,false,'bivouac','wood');
  }else if(campOwner===owner){
    campOwner=null;
    weather?.ambience(.05);
  }
}
export function ambience(level) {
  campOwner=null;
  // A last shot on the way out must not land in the next scene.
  lastCase = -1;
  ringing=0; rangAt=0; mineLast=null;
  if (ac) {
    pressure?.reset(ac.currentTime);
    selectSounds=phoneMix(mobile ? 1 : 3);
  }
  weather?.ambience(level);
  field?.reset();
  district?.reset();
  foley?.reset();
  wetGround = snowCover = 0;
}

export function startledFlock(site,me){district?.scatter(site,me);}
export function weatherSound(sky,inside,below,map,me,kind){
  weather?.update(sky,inside,below,map?.id,kind,map,me);
  snowCover = map?.light==='dark' ? 0 : sky.deposits?.powder || 0;
  wetGround = map?.light === 'dark' ? 0 : Math.min(1, Math.max(
    sky.wet || 0, sky.rain || 0, sky.deposits?.water || 0, sky.climate?.moisture || 0));
  if (map && me) {
    field?.update(map,me,sky,inside,below);
    district?.update(map,me,sky,inside,below,audio.handling);
  }
}

/** A burst of filtered noise. The building block for almost everything. */
function hiss(t, dur, { type = 'lowpass', f = 1000, f2 = f, q = 0.7, g = 0.5, a = 0.001 }, dest) {
  const s = ac.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const b = ac.createBiquadFilter(); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
  const e = ac.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(g, t + a); e.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  s.connect(b); b.connect(e); e.connect(dest); s.start(t, Math.random()); s.stop(t + dur + 0.02);
}
function tone(t, dur, f, f2, g, dest, type = 'sine') {
  const o = ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  const e = ac.createGain(); e.gain.setValueAtTime(g, t); e.gain.exponentialRampToValueAtTime(0.0008, t + dur);
  o.connect(e); e.connect(dest); o.start(t); o.stop(t + dur + 0.02);
}

/** A place for a sound to come from: pan, level, and how much air is in the way. */
function place(pan, gain, muffle, echo = 0.2, bus = out) {
  const p = ac.createStereoPanner(); p.pan.value = Math.max(-0.9, Math.min(0.9, pan));
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = muffle;
  const g = ac.createGain(); g.gain.value = gain;
  lp.connect(g); g.connect(p); p.connect(bus);
  if (echo > 0) { const w = ac.createGain(); w.gain.value = echo; p.connect(w); w.connect(wet); }
  return lp;
}

/** How much each place sends back. A corridor is louder than the gun is; a valley only answers. */
const ANSWER = { room: 1.0, hall: 0.85, tunnel: 1.05, yard: 0.42, valley: 0.36 };

let reports;
const reportTakes = new Map();
function layer(dest, start, length, rate, gain, fade, offset = 0) {
  const src = ac.createBufferSource(), env = ac.createGain(), t = ac.currentTime + offset;
  src.buffer = reports;
  src.playbackRate.value = rate;
  // A compressed slice can start away from zero. Keep its attack, and
  // always leave room for a release even when playback is accelerated.
  const end = Math.min((Math.min(length,reports.duration-start)) / rate, fade + .24);
  if (!(end > .004)) return;
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(gain,t+.0015);
  env.gain.setValueAtTime(gain,t+Math.min(fade,end*.9));
  env.gain.exponentialRampToValueAtTime(.0001, t + end);
  src.connect(env); env.connect(dest);
  src.start(t, start, length);
  src.stop(t + end);
}

// How much echo is still in the air. Every shot brought a whole one with it, three seconds long, and at sixteen a second
// they were louder than the gun. Now they share: the first has all of its own, and those on top of it less and less.
let ringing = 0, rangAt = 0, mineLast = null;
function share(t) { ringing = ringing * Math.exp((rangAt - t) / 0.6) + 1; rangAt = t; return ringing ** -0.5; }

/**
 * A shot: the gun, and then wherever the gun is.
 *
 * `near` runs from 1 at the muzzle to 0 at the edge of hearing. The crack does not carry and the
 * echo does, so far off there is hardly any gun left in it. A wall between you and the room it was
 * fired in takes everything but the thump.
 */
function gunshot(tag, map, at, ear, pan, near, behind = 1) {
  const id = GUN_LIST[tag % HUSHED] || 'carbine-line', def=WEAPONS[id];
  const w=at===ear && ear.weapon?.id===id ? ear.weapon : null;
  const ammo=w && AMMO[w.firedAmmo || w.ammoId];
  const code=ammo ? signature(def,ammo,w.mods?.muzzle && itemDef(w.mods.muzzle.id)) : at.tone;
  const color=timbre(code,at!==ear && at.direction===0);
  // Quiet loads can lower the old audibility tag without a can fitted.
  const quiet=code==null ? tag>=HUSHED : (code&7)===1;
  const spot = map ? acoustics(map, at.x, at.y, at.z, ear) : { yard:.85, valley:.44 }, mine = at === ear ? spot : acoustics(map, ear.x, ear.y, ear.z);
  const space = reportSpace(at,ear,spot,mine,near,behind,mobile);
  const shutIn = space.blocked, t = ac.currentTime + space.delay, overlap = share(ac.currentTime);
  const p = ac.createStereoPanner(), air = ac.createBiquadFilter(), dry = ac.createGain(), send = ac.createGain();
  p.pan.value = Math.max(-0.9, Math.min(0.9, pan));
  air.type = 'lowpass'; air.Q.value = 0.3; air.frequency.value = Math.min(20000,space.cutoff*color.cut);
  dry.gain.value = (0.03 + 0.97 * near ** 1.5) * (quiet ? 1.3 : 1) * space.direct;
  send.gain.value = (0.05 + 0.8 * near ** 1.1) * (quiet ? 0.3 : 1) * overlap * space.wet;
  // Your own next round cuts the last one short.
  if (at === ear) { if (mineLast && t - mineLast.t < 0.3) mineLast.dry.gain.setTargetAtTime(mineLast.g * 0.3, t, 0.025); mineLast = { dry, t, g: dry.gain.value }; }
  setTimeout(() => { air.disconnect(); dry.disconnect(); send.disconnect(); p.disconnect(); }, 1600+space.delay*1000);
  air.connect(dry); air.connect(send); dry.connect(p); p.connect(out);
  wallReturns(ac, air, out, spot.early, mobile, dry.gain.value*overlap*(quiet?.55:1));
  for (const name of Object.keys(rooms)) if (spot[name] > 0.02) { const g = ac.createGain(); g.gain.value = spot[name] * ANSWER[name] * (shutIn && spot.inside ? 0.5 : 1); send.connect(g); g.connect(rooms[name].into); }
  // However far indoors it was, anything that gets out goes round the valley.
  if (spot.inside && !mine.inside && map.light !== 'dark') { const g = ac.createGain(); g.gain.value = 0.35; send.connect(g); g.connect(rooms.valley.into); }
  const spec = synth.GUNS[id];
  // Keep the muzzle onset immediate. The delayed mechanical return stays
  // on the same bus so a distant or obstructed action can't sound close.
  play(quiet ? `quiet ${id}` : id, air, { at:space.delay, g: (quiet || !reports ? .95 : .78)*color.gain, rate:color.rate, wobble:.019 });
  // Keep the mechanical cue on the same spatial path, at fixed speed.
  // The suppressor only damps the report. Reduce distant action detail.
  if (manualCycles[id]) play('cycle '+id, air, {
    at:space.delay, g:.135*spec.act[0]*near/(quiet?1.3:1), wobble:0
  });
  else if(near>.06)fireContacts(id,w?.mag===0 || at.slideLocked,(kind,when)=>{
    const [gain,size]=spec.act;
    const back=kind==='extract', wheel=kind==='index';
    const level=(wheel?.095:back?.165:.13)*gain*near/(quiet?1.3:1);
    play(wheel?'tick':'bolt',air,{at:space.delay+when,g:level,
      rate:(back?1.15:.93)/Math.sqrt(size),wobble:.012});
  });
  if (!quiet && reports) {
    const take = reportTakes.get(id) || 0;
    reportTakes.set(id,take^1);
    const mix = reportMix(WEAPONS[id], spec.burn, take, near, spot.inside);
    layer(air, mix.start, .65, mix.rate * color.rate * (.975 + Math.random()*.05), mix.gain*color.gain, mix.fade, space.delay);
  }
  if (color.edge>0) hiss(t,.067,{type:'bandpass',f:4400,f2:1350,q:.78,g:color.edge*1.45},air);
  if (quiet) {
    // A soft pressure pulse behind the escaping gas, with no full-power crack.
    play('deep', air, { at:space.delay, g:.15*spec.push, rate:1.27-.18*spec.burn, wobble:.05 });
    hiss(t, .105+.064*spec.burn, {type:'bandpass',f:1130,f2:330,q:.8,g:.16,a:.006}, air);
  }
  // Only a real audible report can set off a distant return. It follows the
  // original obstructed, directional path, including its propagation delay.
  if(!quiet&&!space.blocked&&space.delay>.05&&overlap>.41&&!mobile){
    const canyon=map?.id==='quarry'||map?.id==='relay';
    const time=spot.tunnel>.45?.081:canyon?.31:.18;
    hiss(t+time,canyon?.96:.56,{type:'lowpass',f:620,f2:134,q:.73,g:.28*overlap,a:.037},air);
  }
  if(!quiet&&near>=.35){field.heard(t);district?.heard(t);}
  if(!quiet&&!space.delay)pressure.hit(t,near);
}

export function footstep(surface, k, dest = null, {exposed=false, running=false, pan, crawl=false} = {}) {
  if (!ac) return;
  const to = dest || place(pan ?? (Math.random() - .5)*.15, .5, 8000, .03);
  const snow = exposed && (surface==='snow' ? 1 : snowCover);
  if(crawl) handling('crawl');
  const crunch = snow>.12 && foley.snow(k*snow,to);
  bootContact(surface,k*(crawl?.58:1)*(crunch?1-.34*snow:1),ac.currentTime,to,
    exposed ? wetGround*(1-snow) : 0,!dest && running,hiss,play);
}

/**
 * Nobody here has a voice: one made out of arithmetic only ever sounds wrong. Contractors talk on
 * radios, and what carries is the radio. Locals just get on with it, and you hear them move.
 */
function voice(tag, dest) { if (tag % 10 === 1) play('radio', dest, { g: mobile ? .24 : 0.5, wobble: 0.08 }); }

// Short transients cut through the report. The air filter still applies to the tail.
// One mono buffer. Immediate pain uses four 450 ms takes, ongoing
// bleeding uses four quieter voiced catches in 800 ms slots. The wire
// tag stays BREATH so existing servers and hearing distances still work.
let wounds;
const lastWound=[-1,-1];
function wounded(tag,dest){
  const bleed=Number(!!(tag&WOUND.BREATH));
  if(!wounds){
    play('soft',dest,{g:bleed?.35:.65,rate:.83});
    return;
  }
  const last=lastWound[bleed];
  const take=last<0?Math.floor(Math.random()*4):(last+1+Math.floor(Math.random()*3))%4;
  lastWound[bleed]=take;
  const src=ac.createBufferSource();
  src.buffer=wounds;
  src.playbackRate.value=bleed?.94+.09*Math.random():.89+.18*Math.random();
  src.connect(dest);
  src.start(ac.currentTime,bleed?1.8+take*.8:take*.45,bleed?.8:.45);
}

function strike(mat, dest) {
  const t = ac.currentTime;
  if (mat === MAT.GLASS) {
    play('hard', dest, { g: .5, rate: 1.32 });
    for (let i = 0; i < 3; i++) play('tick', dest, { at: .03 + i * .046, rate: 1.65 - i * .22, g: .43 - i * .12 });
  } else if (mat === MAT.SNOWBANK) {
    hiss(t, .21, { f: 1800, f2: 370, g: .8 }, dest);
    play('soft', dest, { rate: .78, g: .5 });
  } else {
    const kind = impactKind(mat);
    play('hit ' + kind, dest, { g: kind === 'steel' ? .72 : kind === 'earth' ? .77 : 1 });
    if (kind === 'wood') play('thud', dest, { g: .42, rate: 1.22 });
    // Cosmetic fragment skip. The network event carries material only.
    if ((kind === 'steel' || kind === 'brick') && Math.random() < .035)
      play('skip', dest, { at: .044, g: .21, wobble: .065 });
  }
}

// Only remote sounds are budgeted. Local shots, reloads and hit cues stay immediate.
export function hearSnapshot(sounds, me, map, climate) {
  if (!ac || !sounds?.length || ac.state === 'suspended' || ac.state === 'interrupted') return;
  for (const ev of selectSounds(sounds, ac.currentTime)) hearWorld(ev, me, map, climate);
}

// The owner's release is confirmed locally and excluded from the world mix.
export function throwRelease() {
  if (ac) release(hiss,tone,ac.currentTime,place(.06,.69,11500,.045,soft));
}

/** Something the server says you heard. */
export function hearWorld(ev, me, map, climate) {
  if (!ac) return;
  const surface = surfaceAt(map, ev.x, ev.y, ev.z);
  const dx = ev.x - me.x, dy = ev.y - me.y, d = Math.hypot(dx, dy);
  const pan = Math.max(-1, Math.min(1, dx / Math.max(6, d))), s = ev.strength;
  // Behind you is duller than in front, which is how a real head does it.
  const bearing = angleDelta(me.aim, Math.atan2(dy, dx));
  const behind = ev.kind === NOISE.GUNSHOT ? .86+.14*Math.cos(bearing) : Math.abs(bearing)>1.9 ? .72 : 1;
  const muffle = (500 + 15000 * s * s) * behind;
  const t = ac.currentTime;
  switch (ev.kind) {
    case NOISE.THROW:
      release(hiss,tone,t,place(pan,.59*s,muffle,.065,soft));
      break;
    case NOISE.LAND: {
      const material=footSurface(map.id,SURFACES[ev.tag>>4] || surface,climate);
      contact(hiss,tone,t,place(pan,.82*s,muffle,.09,soft),ev.tag,material);
      break;
    }
    case NOISE.BLAST: detonation(ev.tag,pan,s); break;
    case NOISE.GUNSHOT: gunshot(ev.tag, map, ev, me, pan, Math.min(0.99, s), behind); break;
    case NOISE.FOOTSTEP: {
      const floor = map.floors[ev.z];
      const exposed = floor && ev.z !== map.basement && !indoors(floor,ev.x,ev.y,map.w);
      footstep(footSurface(map.id,surface,climate), 0.35 + s * 0.8,
        place(pan, 0.2 + s * 0.8, muffle * 0.8, 0.05), {exposed});
      break;
    }
    case NOISE.IMPACT: strike(ev.tag, place(pan, s * 0.55, muffle, 0.08)); break;
    case NOISE.DOOR: {
      const p=place(pan,.18+s*.58,muffle,.1);
      hiss(t,.19,{type:'bandpass',f:580,q:.9,g:.36,a:.01},p);
      play('bolt',p,{at:.12,rate:.63,g:.78}); tone(t+.17,.13,134,51,.31,p);
      break;
    }
    case NOISE.POWER: {
      if(ev.tag===1){
        const alarm=place(pan,.36*s,muffle,.08);
        for(let i=0;i<4;i++)tone(t+.127*i,.093,1830,2360,.23,alarm,'triangle');
        break;
      }
      const p=place(pan,.22+s*.54,muffle,.08);
      play('mag',p,{rate:.76}); tone(t+.06,.24,121,58,.12,p,'triangle');
      hiss(t+.04,.09,{type:'highpass',f:2900,q:1,g:.28,a:.002},p);
      break;
    }
    case NOISE.RELOAD: {
      // This directional cue has no duration or stop message. Only play the
      // onset here, never schedule a fictitious seat or bolt after a cancel.
      const p=place(pan,.25+s*.6,muffle,.04);
      play('mag',p,{g:.7});
      hiss(t,.13,{type:'bandpass',f:1350,f2:640,g:.28,a:.012},p);
      break;
    }
    case NOISE.HANDLING: { const p = place(pan, 0.15 + s * 0.4, muffle, 0.03); for (let i = 0; i < 3; i++) hiss(t + i * 0.16 + Math.random() * 0.05, 0.1, { type: 'bandpass', f: 1200 + Math.random() * 900, q: 0.8, g: 0.35, a: 0.02 }, p); break; }
    case NOISE.WOUND: {
      const self = ev.tag & WOUND.SELF;
      if(self)district?.wound();
      const level = ev.tag & WOUND.BREATH ? .34 : .62;
      wounded(ev.tag, self ? place(0, level, 8200, .02) : place(pan, level*s*behind, muffle, .07));
      break;
    }
    case NOISE.VOICE: voice(ev.tag, place(pan, 0.2 + s * 0.5, muffle * 0.8, 0.16)); break;
    case NOISE.CRACK: {
      // A short pressure edge followed by a softer falling rush. The pass
      // point is local, so keep this separate from the delayed muzzle sound.
      const k = Math.min(1, Math.max(0, s ?? .9));
      const pass = place(Math.max(-.88,Math.min(.88,dx*.64)), .18+.58*k, 6600+11400*k, .06);
      if(ev.tag===1){
        hiss(t,.153,{type:'bandpass',f:1770,f2:440,q:2.5,g:.42*k,a:.023},pass);
        break;
      }
      play('crack', pass, {g:.57+.43*k, rate:.90+.15*k});
      hiss(t+.003,.084+.05*(1-k),{type:'bandpass',f:4200+1300*k,f2:790,q:2.4,g:.34,a:.007},pass);
      break;
    }
    default: break;
  }
}

let lastCase = -1;
export function caseContact(c,surface,energy,ear) {
  if(!ac || ac.currentTime-lastCase<(mobile?.038:.014))return;
  lastCase=ac.currentTime;
  const d=Math.hypot(c.x-ear.x,c.y-ear.y);
  const drop=contactSound(c.def,surface);
  const p=place((c.x-ear.x)/Math.max(3,d),1/(1+d*.48),surface==='snow'?1500:10000,0,soft);
  play(drop.key,p,{g:drop.g*energy*1.75,rate:drop.rate,wobble:.071});
  if(c.shell){
    const small=c.def.calibre==='20g';
    play('soft',p,{g:(small?.039:.049)*energy,rate:small?1.66:1.48});
  }
}
/** Your own hands and your own gun, which do not wait for the server. */
export const own = {
  shot(tag, map, me) {
    if(ac)gunshot(tag, map, me, me, 0, 1);
  },
  dry() { if (ac) play('tick', place(0, 0.45, 9000, 0)); },
  reload(id, phase, shells, w, contact) {
    if (!ac) return;
    const shape=magShape(w);
    const mass=shape==='drum'?1.32:shape==='reserve'?1.22:shape==='extended'?1.11:1;
    const rate = 1 / (mass*Math.sqrt(synth.GUNS[id]?.act[1] || 1));
    const p = place(phase === 1 ? -.13 : .04, .47, 10500, .035);
    const action=mechanism(WEAPONS[id]);
    const wheel=action==='cylinder', hinge=action==='hinge', slide=WEAPONS[id].sidearm;
    const brush=(length,lo,hi,g)=>hiss(ac.currentTime,length,
      {type:'bandpass',f:lo*rate,f2:hi*rate,q:.86,g,a:.009},p);
    switch(contact){
      case 'reach':
        brush(shells?.072:.135,1640,610,.28);
        break;
      case 'release':
        if(shape!=='out'){
          play('tick',p,{rate,g:.69});
          brush(.105,2370,860,.36);
        }
        break;
      case 'seat':
        play('mag',p,{rate,g:.89});
        play('thud',p,{rate:1/mass,g:.49*mass});
        if(shape==='drum')play('tick',p,{rate:.8,g:.26});
        break;
      case 'guide':
        play('tick',p,{rate:rate*(wheel?1.53:1.18),g:wheel?.36:.28});
        brush(.057,910,2280,.22);
        break;
      case 'feed':
        play(wheel?'tick':'mag',p,{rate:rate*(wheel?1.19:hinge?1.04:1.47),g:wheel?.67:.57});
        if(!wheel)play('tick',p,{rate:1.45*rate,g:.37});
        break;
      case 'grip':
        brush(.084,680,1280,.26);
        play('thud',p,{rate:1.46,g:.2});
        break;
      case 'pull':
        brush(slide?.071:.109,810,3120,.38);
        if(!wheel && !hinge)play(action==='pump'?'mag':'bolt',p,{rate:rate*(slide?1:.78),g:.6});
        break;
      case 'latch': case 'close':
        play(hinge?'mag':wheel?'tick':'bolt',p,{rate:rate*(wheel?.83:hinge?.81:slide?1.33:1.04),g:.82});
        play('thud',p,{rate:wheel?1.47:1,g:wheel?.18:.39});
        break;
    }
  },
  impact(e, me) {
    if (!ac) return;
    const dx = e.x - me.x, pan = dx / Math.max(4, Math.hypot(dx, e.y - me.y));
    strike(e.mat, place(pan, e.strength * .58, 700 + 14500 * e.strength ** 2, .08));
  },
  hurt() { if (!ac) return; const p = place(0, 0.9, 5000, 0.03); play('deep', p); play('soft', p, { g: 0.4 }); },
  hit(marker) {
    if (!ac) return;
    const p = place(0, .44, 9500, 0);
    if (marker === 'armor') {
      play('bolt', p, { rate: 1.3, g: .83 });
      tone(ac.currentTime, .11, 2260, 2260, .14, p);
    } else {
      play('thud', p, { at: .015 });
      if (marker === 'kill') play('deep', p, { at: .105, g: 1.1 });
    }
  },
  heart(k = 1) { if (!ac) return; const p = place(0, 0.7 * k, 260, 0); play('deep', p, { wobble: 0 }); play('deep', p, { at: 0.17, g: 0.65, wobble: 0 }); },
};

const questCue = createQuestAudio({ place, play, hiss, tone });
export function objective() { questCue(ac, 'objective'); }
export function questSound(op) { questCue(ac, op); }

/** Paper, cloth, and metal boxes. Nothing in a depot plays a tune. */
export function ui(kind) {
  if (!ac || ac.state !== 'running') return;
  if (!['dispatch','tick','cash','good','lost'].includes(kind)) return menuCue(ac, kind);
  const t = ac.currentTime, p = place(0, 0.24, 9000, 0);
  const paper = (at, g = 0.6) => hiss(t + at, 0.11, { type: 'bandpass', f: 2600, f2: 1300, q: 0.6, g, a: 0.02 }, p);
  if (kind === 'dispatch') {
    play('tick',p,{g:.52});
    play('radio',p,{g:mobile?.62:.82,at:.045});
    return;
  }
  if (kind === 'tick') play('tick', p, { g: 0.7 });
  else if (kind === 'cash') { paper(0); paper(0.09, 0.45); play('mag', p, { at: 0.2, g: 0.5 }); }
  else if (kind === 'good') { paper(0, 0.4); play('deep', p, { at: 0.12, g: 1.3 }); play('mag', p, { at: 0.13, g: 0.4 }); }
  else if (kind === 'lost') { play('deep', p, { g: 1.8 }); tone(t + 0.05, 2.4, 58, 55, 0.7, p); hiss(t, 2, { f: 380, f2: 90, g: 0.5, a: 0.3 }, p); }
}

// Strength already accounts for distance, cover and hearing loss. Low
// frequencies carry further than small debris. Smoke never gets a frag boom.
export function detonation(tag, pan, strength) {
  if (!ac || strength <= 0) return;
  const t = ac.currentTime, k = Math.min(1, strength);
  const dest = place(pan, .94 * k, 510 + 15800 * k * k, .34);
  if(tag===3||tag===4){
    const flare=tag===4;
    play('crack',dest,{g:flare?.32:.66,rate:flare?1.32:.75});
    hiss(t,.52,{f:flare?6500:2450,f2:470,g:.58},dest);
    hiss(t+.02,flare?3.6:1.6,{type:'bandpass',f:flare?4850:1520,f2:830,g:.32,a:.071},dest);
    for(let i=1;i<7;i++)hiss(t+i*.18,.06,{f:3700+Math.random()*3100,g:.15},dest);
  } else if (tag === 1) {
    play('mag', dest, { g:.44, rate:.71 });
    play('tick', dest, { at:.073, g:.34, rate:1.13 });
    hiss(t+.06, 3.3, { type:'bandpass', f:5100, f2:1380, g:.4, a:.13 }, dest);
    hiss(t+.12, 2.4, { type:'bandpass', f:1550, f2:600, g:.27, a:.19 }, dest);
  } else if (tag === 2) {
    play('crack', dest, {g:.77,rate:1.18});
    hiss(t, .33, { f:14500, f2:1600, g:.76 }, dest);
    play('deep', dest, {at:.016, g:.52, rate:1.41});
    if (k > .45) tone(t+.03, .76, 1850, 1810, .041*k, dest);
  } else {
    play('blast', dest, { g:reports ? .85 : 1.12, wobble:.065 });
    if (reports) layer(dest, 2.6, 2.4, .87 + Math.random()*.18, .86, 1.85);
    if (k > .33) {
      // A short spray of irregular fragments across the stereo field.
      for (const sign of [-1,1]) {
        const scatter = place(pan+sign*.23*k, .19*k*k, 9500*k, .12);
        for (let i=0; i<3; i++) play(i===1?'hard':'tick', scatter,
          {at:.092 + i*.145 + Math.random()*.12, rate:.69 + Math.random()*.81, g:1-i*.24});
      }
    }
    pressure.hit(t,k,true);
  }
}

// The distant whistle carries to the entire district. Brake shoes and the
// compressor are local to the platform. Use the effects bus and its limiter.
export function railSound(kind,phase,distance,pan=0,speed=0){
  if(!ac||ac.state!=='running')return;
  const t=ac.currentTime,near=Math.max(0,1-distance/55);
  if(phase==='approach'||phase==='leaving'){
    const p=place(pan*.68,.18+.23*near,2100+near*2500,.4,soft);
    if(kind==='train'){
      for(const f of [243,316,413]){
        hiss(t,2.6,{type:'bandpass',f:f*.96,f2:f,q:31,g:.77,a:.23},p);
        tone(t+.07,2.32,f,f*.984,.076,p,'triangle');
      }
      hiss(t,2.75,{f:1570,f2:350,g:.075,a:.29},p);
    }else for(const delay of [0,.24])for(const f of [1116,1682,2391])tone(t+delay,.95,f,f*.999,.073,p);
  }
  if(!near)return;
  const p=place(pan,.55*near,3370,.15,soft);
  if(phase==='standing')hiss(t,1.7,{type:'bandpass',f:2040,f2:590,q:.93,g:.26,a:.08},p);
  if(phase==='moving'||phase==='leaving'||phase==='approach'){
    // One second between service notes. Widen bogie spacing as the train brakes.
    const pace=kind==='train'?.72+.66*speed:1;
    hiss(t,1.35,{f:158*pace,g:.61+.09*speed,a:.08},p);
    if(kind==='train'&&speed<.32&&phase==='moving'&&!mobile)
      hiss(t,.86,{type:'bandpass',f:1060+speed*900,f2:830,q:18,g:.062,a:.18},p);
    for(const d of [0,.141,.59,.731])hiss(t+d/pace,.17,{type:'bandpass',f:580,f2:151,g:.34},p);
  }
}
