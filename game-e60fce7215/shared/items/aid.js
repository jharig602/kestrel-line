import { AMMO } from './ammo.js';
import { itemDef } from './registry.js';

// A handoff is one medical item or up to 20 loose rounds, never a loaded mag.
export function shareCount(at,request) {
  if(!at?.entry||!request||!['rig','pockets','bag'].includes(at.root))return 0;
  const {item}=at;
  const d=itemDef(item.id);
  if(request.kind==='meds')return d.type==='med'&&item.left!==0?1:0;
  return request.kind==='ammo'&&request.calibre&&d.type==='ammo'&&AMMO[item.id]?.calibre===request.calibre?Math.min(20,item.n):0;
}
