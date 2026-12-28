import { surfaceAt } from '../../shared/world/floors.js';
import { STANCE } from '../../shared/sim/actor.js';
import { outfitOf } from '../../shared/data/fabric.js';
import { clamp } from '../../shared/core/mathx.js';

// Representative daylight cloth colours for each ground finish. Surface
// 'snow' is also the legacy outdoor tile for five thawed districts.
const grass=[99,108,73], gravel=[105,105,100], shale=[113,94,70], snow=[177,183,183];
const outdoors={blackpine:grass,checkpoint:grass,mill:grass,freight:gravel,quarry:shale};
const surfaces={metal:[77,85,89],road:[89,91,89],wood:[112,84,61],tile:[133,134,125],rock:[93,90,84]};
function blend(hex,ground){
  const c=parseInt(hex.slice(1),16);
  const r=(c>>16)-ground[0], g=((c>>8)&255)-ground[1], b=(c&255)-ground[2];
  return Math.max(0,1-(r*r+g*g+b*b)/3900);
}

// This scales the rate at which a bot notices an already visible target.
// No changes to sight rays, snapshots, hearing, or accuracy after contact.
export function recognitionRate(map,a,d,speed){
  if(d<=5 || speed>=.65 || a.sprinting || a.weapon?.sinceShot<1 || a.stanceT<1 ||
    !map.floors?.[a.z]?.surface || (!a.wear && a.face==null)) return 1;
  const tile=surfaceAt(map,a.x,a.y,a.z);
  const ground=tile==='snow' ? outdoors[map.id] || snow : surfaces[tile];
  if(!ground) return 1;
  const [coat,legs]=outfitOf(a);
  const match=.62*blend(coat,ground)+.38*blend(legs,ground);
  const pose=a.stance===STANCE.PRONE ? .28 : a.stance===STANCE.CROUCH ? .21 : .10;
  return 1-pose*match*clamp((d-5)/10,0,1)*(1-speed/.65);
}
