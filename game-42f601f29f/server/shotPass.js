// Only an actual passage gets a fly-by cue. The tracer is clipped separately
// for each viewer, so never use its visible endpoints to manufacture a pass.
import {SOUND} from '../shared/tuning.js';
import {NOISE} from '../shared/sim/sound.js';
import {castRay} from '../shared/sim/grid.js';
import {MAT,isOpaque} from '../shared/sim/materials.js';
import {ground} from '../shared/sim/anatomy.js';
import {STANCE} from '../shared/sim/actor.js';

const blocks = mat => mat===MAT.GLASS || isOpaque(mat);

export function hearPass(map, player, e) {
  const me=player.actor, volley=e.passListeners;
  if(!volley || me.id===e.shooterId || !me.alive || e.z!==me.z ||
     player.heard.length>=SOUND.MARKER_MAX || volley.has(me.id)) return;
  const dx=e.x2-e.x, dy=e.y2-e.y, length2=dx*dx+dy*dy;
  if(length2<.0001)return;
  const t=((me.x-e.x)*dx+(me.y-e.y)*dy)/length2;
  // If the closest point lands exactly on a tick boundary, the continuing
  // segment owns it. A terminal impact has no continuing segment.
  if(t<0 || t>=1 || (t===0 && e.first))return;
  const x=e.x+t*dx, y=e.y+t*dy, a=x-me.x, b=y-me.y, d=Math.hypot(a,b);
  if(d>=SOUND.CRACK_RADIUS)return;
  let distance=d;
  if(e.endHeight!=null){
    const h=e.endHeight-(1-t)*Math.sqrt(length2)*e.slope;
    const ear=ground(map,me)+(me.stance===STANCE.PRONE ? .34 : me.stance===STANCE.CROUCH ? 1.36 : 1.75);
    distance=Math.hypot(d,h-ear);
    if(distance>=SOUND.CRACK_RADIUS)return;
  }
  if(d>.0001 && castRay(map.floors[e.z].walls,me.x,me.y,a/d,b/d,d,blocks).hit)return;
  // A burst of pellets shares one fly-by across ticks.
  volley.add(me.id);
  player.heard.push({kind:NOISE.CRACK,x,y,z:e.z,strength:.16+.80*(1-distance/SOUND.CRACK_RADIUS),tag:e.slow?1:0});
}
