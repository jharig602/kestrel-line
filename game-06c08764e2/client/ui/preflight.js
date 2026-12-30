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
  // Preserve the original warnings API. Keep exact item references for
  // repair and servicing even when two equipped weapons share a name.
  const issues=[];
  const warn=(text,action='gear',item)=>issues.push({text,action,item});
  const guns=gear.filter(i=>i.mods);
  for(const text of new Set(warnings)){
    const gun=guns.find(i=>text.startsWith(itemDef(i.id).name+' · ')&&
      (text.endsWith('magazine missing')?!i.magazine:!i.mag));
    if(gun&&/magazine missing|unloaded/.test(text))warn(text,'bench',gun);
    else if(text.endsWith('no reserve ammo'))warn(text,'ammo');
    else if(text==='No medical supplies')warn(text,'med');
    else warn(text);
  }
  if(!inv.equip.body)warn('No body armour');
  for(const it of gear){
    const d=itemDef(it.id);
    if(it.maxDurability>0 && it.durability<it.maxDurability)
      warn(d.name+' · '+Math.floor(100*it.durability/it.maxDurability)+'% condition','repair',it);
    if(it.mods && it.fouling>=50)warn(d.name+' · '+Math.floor(it.fouling)+'% fouling','clean',it);
    if(it.mods){
      const packed=bag.some(i=>itemDef(i.id).type==='magazine'&&fitsMag(it,i)&&i.mag);
      if(d.magId&&!packed)warn(d.name+' · no packed spare','magazine');
      const ammo=bag.filter(i=>AMMO[i.id]?.calibre===WEAPONS[it.id].calibre);
      const rounds=ammo.reduce((n,i)=>n+i.n,it.mag||0);
      if(!packed&&rounds>0&&rounds<20)warn(d.name+' · only '+rounds+' rounds','ammo');
    }
  }
  const meds=bag.filter(i=>i.left!==0).flatMap(i=>treatmentKinds(itemDef(i.id)));
  if(!meds.includes('heavy')&&!meds.includes('light'))warn('No bleed treatment','med');
  else if(!meds.includes('heavy'))warn('No heavy bleed treatment','med');
  else if(!meds.includes('light'))warn('No light bleed treatment','med');
  if(!bag.some(i=>i.left!==0&&itemDef(i.id).eat?.water>0))warn('Nothing to drink','food');
  return {warnings:[...new Set(issues.map(i=>i.text))],covered,issues};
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
