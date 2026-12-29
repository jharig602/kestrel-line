import { EVIDENCE } from '../../shared/data/evidence.js';
import { evidenceSites } from '../../shared/world/evidenceSites.js';
import { canGive } from '../../shared/items/inventory.js';
import { containerStyles } from '../render/containerStyles.js';

// A hand-in can outlive its visit goal. Keep a separate trackable pin until
// the evidence is recovered. It never grants credit or supplies container data.
export function evidenceTask(map,p,side,g,carried=new Set()) {
  if(g.do!=='give') return;
  const clue=EVIDENCE.find(c=>c.map===map.id && c.id===g.item && c.side===side);
  if(!clue || carried.has(g.item) || (p.stash && p.inv && canGive(p,g.item))) return;
  const site=evidenceSites(map).sites.get(g.item);
  if(!site) return {text:clue.name+' · Pickup unavailable on this layout'};
  const {at,zone,box}=site;
  const via=containerStyles(map).get(box.id)?.name || box.name;
  return {track:'zone/proof/'+g.item,at,via,text:zone.name+' · Search '+via+' for '+clue.name+' and extract'};
}
