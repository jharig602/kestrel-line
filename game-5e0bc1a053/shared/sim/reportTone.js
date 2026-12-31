// Presentation only. Send a coarse sound signature with the existing
// audible report, never a magazine, an ammo ID, or a list of attachments.
import { AMMO } from '../items/ammo.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const reference=new Map();
for (const a of Object.values(AMMO)) if(!reference.has(a.calibre)) reference.set(a.calibre,a.velocity);

// Signed pressure / brightness in the middle two fields. Bit 7 marks a
// slow projectile. The legacy gun tag still selects the basic recording.
const ports = {
  'mod-talon':2, 'mod-ember':2, 'mod-fins':2, 'fit-wye-compensator':2,
  'mod-brake':3, 'fit-crown-brake':3,
  'mod-veil':4, 'mod-willow':5,
  'fit-foundry-barrel-kit':6, 'fit-highline-barrel-kit':6, 'fit-barrel-shroud':6,
  'mod-baffle':7
};
export function signature(def,round,muzzle) {
  const loud=muzzle?.loud??1;
  const port=!muzzle?0:ports[muzzle.id]??(loud<.75?1:0);
  const speed=round.velocity*def.velocityFactor;
  const load=round.velocity/reference.get(round.calibre);
  const punch=clamp(Math.round(4+(load-1)*12+(loud-1)*5+(round.single?.6:0)
    +(round.id.endsWith('-magnum')?1:0)),0,7);
  return port | (punch<<3) | (speed<=343?64:0) | (round.loud<.7?128:0);
}

export function timbre(code,side=false) {
  if(!Number.isInteger(code)||code<0||code>255)return {gain:1,rate:1,edge:0,cut:1,body:0};
  const port=code&7, pressure=((code>>3)&7)-4, slow=!!(code&64);
  // Brakes have more side blast, vents less. A choke or flash hider
  // changes very little. Quiet ammunition alone still has muzzle blast.
  const edge=[0,-.16,.12,side?.29:.17,-.055,.03,.08,-.11][port];
  const body=pressure*.036;
  return {
    gain:clamp(1+body+edge*.48-(code&128?.12:0),.68,1.23),
    rate:clamp(1+pressure*.019+edge*.25-(slow?.04:0),.82,1.15),
    cut:clamp(1+edge+body-(slow?.17:0),.48,1.10),
    edge,body
  };
}
