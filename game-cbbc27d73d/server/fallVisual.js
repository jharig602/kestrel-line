// Decide on a resting pose once, while everyone shares the same doors.
// Never replicate shooter ID, ballistic direction or the victim's route.
import {planFall} from '../shared/world/fallClearance.js';
import {PARTS} from '../shared/items/body.js';
import {EVENT} from '../shared/net/protocol.js';
import {STANCE} from '../shared/sim/actor.js';

export function fallVisual(raid,a){
  const hit=raid.events.findLast(e=>e.kind===EVENT.HIT && e.targetId===a.id && e.killed);
  const part=PARTS[hit?.part],stance=a.fallen?STANCE.PRONE:a.stance;
  const seed=(Math.imul(a.id,73856093)^Math.imul(raid.world.tick,19349663)^((hit?.part??-1)+1))>>>0;
  const cue={seed,aim:a.aim,vx:a.vx,vy:a.vy,stance,dir:hit?.dir,part};
  const {angle,side,shift,compact,slope,lateral,constrained}=planFall(raid.map,a,cue);
  const mm=n=>Math.round(n*1000);
  // One cosmetic cue. Only the side of a buckling knee and carry speed
  // affect the transition. The settled body needs neither.
  const knee=/Thigh|Calf|Foot/.test(part)?(part.startsWith('left')?-1:1):0;
  return [seed,mm(angle),side,mm(shift),mm(compact),mm(slope),stance,mm(lateral||0),Number(!!constrained),knee,Math.min(50,Math.round(10*Math.hypot(a.vx,a.vy)))];
}
