// Public animation data only. Both local feedback and squad playback come
// from the same simulated ticks, including delayed impacts and suppressed fire.
import { NOISE } from './sound.js';
import { magShape } from '../items/registry.js';
import { reloadPose } from './gestures.js';

export function lineKit({actor:{weapon:w}}){
  return [w.id,Object.values(w.mods||{}).filter(Boolean).map(m=>m.id),magShape(w)];
}
export function lineEffects(sim,emit){
  const shot=sim.world.sounds.find(s=>s.kind===NOISE.GUNSHOT);
  if(shot)emit({tag:shot.tag,aim:shot.aim,tone:shot.tone});
  for(const t of sim.targets)if(t.flash===sim.world.tick+5)
    emit({distance:t.distance,offset:t.base-14.5});
}
// Allow a delayed poll to catch up. Recipients discard event numbers
// they have seen, and leaving the line drops the report immediately.
export function lineReport(d,now){
  const {id,kit,events}=d.line;
  return {id,kit,reload:reloadPose(d.sim.actor),events:events.filter(e=>now-e.at<1100).map(e=>e.fx)};
}
