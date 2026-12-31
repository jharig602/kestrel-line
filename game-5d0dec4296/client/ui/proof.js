import { EVIDENCE } from '../../shared/data/evidence.js';
import { goalText } from '../../shared/data/quests.js';
import { itemDef } from '../../shared/items/registry.js';
import { evidenceSites } from '../../shared/world/evidenceSites.js';
import { canGive } from '../../shared/items/inventory.js';
import { personalSites } from '../render/personalSites.js';
import { containerStyles } from '../render/containerStyles.js';

// A hand-in can outlive its visit goal. Keep a separate trackable pin until
// the evidence is recovered. It never grants credit or supplies container data.
export function evidenceTask(map,p,side,g,carried=new Set()) {
  const place=q=>({...q,via:personalSites(map).get(q.box.id)?.name || containerStyles(map).get(q.box.id)?.name || q.box.name});
  if(g.do==='plant'){
    const site=evidenceSites(map).sites.get(g.site);
    if(!site)return;
    const {at,via}=place(site);
    return {boxId:site.box.id,pickup:'Plant here',track:'zone/'+g.site,at,via,placeId:site.zone.id,text:site.zone.name+' · '+goalText(g,id=>itemDef(id).name,()=>'',()=>via,false)};
  }
  if(g.do!=='give') return;
  const clue=EVIDENCE.find(c=>c.map===map.id && c.id===g.item && c.side===side);
  if(!clue || carried.has(g.item) || (p.stash && p.inv && canGive(p,g.item))) return;
  const site=evidenceSites(map).sites.get(g.item);
  if(!site) return {text:clue.name+' · Pickup unavailable on this layout'};
  // The key first, for as long as they have not got it.
  const lock=clue.lock && !carried.has(clue.lock) && evidenceSites(map).sites.get(clue.lock);
  if(lock){
    const {at,via}=place(lock);
    return {boxId:lock.box.id,pickup:itemDef(clue.lock).name,track:'zone/'+clue.lock,at,via,placeId:lock.zone.id,nextPlaceId:site.zone.id,text:lock.zone.name+' · Inspect '+via+' for the '+itemDef(clue.lock).name+', then '+site.zone.name+' for '+clue.name};
  }
  const {at,zone,box,via}=place(site);
  return {boxId:box.id,pickup:clue.name,track:'zone/proof/'+g.item,at,via,placeId:zone.id,text:zone.name+' · Inspect '+via+' for '+clue.name+' and extract'};
}
