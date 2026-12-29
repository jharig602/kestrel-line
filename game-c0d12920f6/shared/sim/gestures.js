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
  return { kind, t:clamp(1-left/a.time), beat:cycles-Math.floor(cycles),
    part:a.kind === 'heal' ? a.part : undefined, other:!!(a.to || a.other) };
}

export function reloadPose(actor, total) {
  const w = actor.weapon;
  if (!(w?.reloading > 0)) return null;
  return {kind:weapon(w.id).shellTime ? 'shell' : 'reload', t:clamp(1-w.reloading/(total || reloadWork(actor,w)))};
}

export function encodePose(g) {
  return [types.indexOf(g.kind),Math.round(g.t*255),PARTS.indexOf(g.part)+1,
    g.other ? 256 : Math.round((g.beat || 0)*255)];
}
export function decodePose([id,t,part,beat]) {
  return {kind:types[id],t:t/255,part:PARTS[part-1],other:beat===256,beat:beat%256/255};
}

export function tweenPose(a,b,k) {
  if (!a || !b || a.kind!==b.kind || a.t>b.t) return b;
  const span=b.beat-a.beat;
  return {...b,t:a.t+(b.t-a.t)*k,beat:(a.beat+(span<0 ? span+1 : span)*k)%1};
}
