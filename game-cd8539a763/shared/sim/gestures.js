// Presentation only. Timed work stays in the simulation, even if a frame or a
// snapshot is skipped. Never send item IDs, labels, targets or inventory slots.
import { PARTS } from '../items/body.js';
import { weapon } from '../items/weapons.js';
import { reloadWork } from './weapon.js';

const types = ['reload','shell','pack','unload','search','eat','drink','pills','stim',
  'dress','wrap','tighten','splint','stitch','defib','revive','take','drop','throw','draw','drone','sort','exchange','sling'];
const clamp = n => Math.max(0, Math.min(1,n));

export function treatment(def) {
  if (def.revive) return def.id === 'med-defib' ? 'defib' : 'revive';
  if (def.buff) return def.buff === 'pain' ? 'pills' : 'stim';
  if (def.keep) return 'stitch';
  if (def.fixes?.includes('fracture') && !def.pool) return 'splint';
  if (def.id === 'med-tourniquet') return 'tighten';
  return def.pool ? 'dress' : 'wrap';
}

export function actionPose(a, left = a.left) {
  const kind = a.motion || (a.kind === 'pack' && a.op === 'unload' ? 'unload' : a.kind);
  const cycles = a.each ? (a.time-left)/a.each : 0;
  if (kind==='reload') return {kind,t:clamp(1-left/a.time),cycle:a.rack?clamp(a.rack/a.time):a.empty?.28:0};
  return { kind, t:clamp(1-left/a.time), beat:cycles-Math.floor(cycles),
    part:a.kind === 'heal' ? a.part : undefined, other:!!(a.to || a.other) };
}

export function reloadPose(actor, total) {
  const w = actor.weapon;
  if (!(w?.reloading > 0)) return null;
  const duration=total || reloadWork(actor,w);
  const shell=!!weapon(w.id).shellTime || w.id==='shotgun-farm';
  // Reuse the gesture beat channel. An empty mag normally includes a
  // release in the base time. A dry trigger has a separate trained delay.
  const cycle=w.mag ? 0 : w.needsRack ? clamp(Number(w.needsRack)/duration) : shell ? 0 : .28;
  const t=clamp(1-w.reloading/duration);
  if (!shell) return {kind:'reload',t,cycle};
  const pair=w.id==='shotgun-farm' && !w.mag && (actor.reserve??2)>1;
  const more=!!weapon(w.id).shellTime && w.mag+1<weapon(w.id).magSize &&
    (actor.reserve??2)>1 && !actor.handsWanted;
  return {kind:'shell',t,cycle,more,pair};
}

export function encodePose(g) {
  // Reload poses have no treatment target. Use that slot for the two
  // motion flags and keep full byte precision on the cycling fraction.
  if (g.kind==='shell' || g.kind==='reload') return [types.indexOf(g.kind),Math.round(g.t*255),
    (g.more?1:0) | (g.pair?2:0),Math.round((g.cycle||0)*255)];
  return [types.indexOf(g.kind),Math.round(g.t*255),PARTS.indexOf(g.part)+1,
    g.other ? 256 : Math.round((g.beat || 0)*255)];
}
export function decodePose([id,t,part,beat]) {
  if (types[id]==='reload') return {kind:'reload',t:t/255,cycle:beat/255};
  if (types[id]==='shell') return {kind:'shell',t:t/255,cycle:beat/255,more:!!(part&1),pair:!!(part&2)};
  return {kind:types[id],t:t/255,part:PARTS[part-1],other:beat===256,beat:beat%256/255};
}

export function tweenPose(a,b,k) {
  if (!a || !b || a.kind!==b.kind || a.t>b.t) return b;
  if (b.kind==='reload' || b.kind==='shell') return {...b,t:a.t+(b.t-a.t)*k};
  const span=b.beat-a.beat;
  return {...b,t:a.t+(b.t-a.t)*k,beat:(a.beat+(span<0 ? span+1 : span)*k)%1};
}
