import { isInsured } from './insurance.js';
import { AMMO } from '../../shared/items/ammo.js';
import { WEAPONS } from '../../shared/items/weapons.js';
import { treatmentKinds } from './treatment.js';
import { readiness } from '../../shared/data/logistics.js';
import { everyItem } from '../../shared/items/inventory.js';
import { itemDef, fitsMag } from '../../shared/items/registry.js';

// Local advice only. The host decides whether deployment is allowed.
export function loadoutReport(p) {
  const {inv}=p,bag=[...everyItem({inv})],warnings=readiness(inv);
  const gear=Object.values(inv.equip).filter(Boolean);
  const covered=gear.filter(it=>isInsured(p,it));
  if(!inv.equip.body)warnings.push('No body armour');
  for(const it of gear){
    const d=itemDef(it.id);
    if(it.maxDurability>0 && it.durability<it.maxDurability)
      warnings.push(d.name+' · '+Math.floor(100*it.durability/it.maxDurability)+'% condition');
    if(it.mods && it.fouling>=50)warnings.push(d.name+' · '+Math.floor(it.fouling)+'% fouling');
    if(it.mods){
      const packed=bag.some(i=>itemDef(i.id).type==='magazine'&&fitsMag(it,i)&&i.mag);
      if(d.magId&&!packed)warnings.push(d.name+' · no packed spare');
      const ammo=bag.filter(i=>AMMO[i.id]?.calibre===WEAPONS[it.id].calibre);
      const rounds=ammo.reduce((n,i)=>n+i.n,it.mag||0);
      if(!packed&&rounds>0&&rounds<20)warnings.push(d.name+' · only '+rounds+' rounds');
    }
  }
  const meds=bag.filter(i=>i.left!==0).flatMap(i=>treatmentKinds(itemDef(i.id)));
  if(!meds.includes('heavy')&&!meds.includes('light'))warnings.push('No bleed treatment');
  else if(!meds.includes('heavy'))warnings.push('No heavy bleed treatment');
  else if(!meds.includes('light'))warnings.push('No light bleed treatment');
  if(!bag.some(i=>i.left!==0&&itemDef(i.id).eat?.water>0))warnings.push('Nothing to drink');
  return {warnings:[...new Set(warnings)],covered};
}

// The caller supplies the counting rule. Upgrades require raid finds, recipes don't.
/** `given` is what has been handed in already, by item: it counts as had. */
export function supplies(needs,count,given={}) {
  const parts=Object.entries(needs).map(([id,need])=>{
    const done=given[id]||0,stock=count(id),have=done+stock;
    return {id,need,have,done,stock,missing:Math.max(0,need-have)};
  });
  const total=parts.reduce((n,p)=>n+p.need,0);
  const owned=total-parts.reduce((n,p)=>n+p.missing,0);
  return {parts,total,owned,full:total===owned};
}
