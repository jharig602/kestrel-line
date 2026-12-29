import { wornLook } from '../shared/data/clothing.js';
// Public pre-raid inspection. List fields explicitly so neither the login
// token nor inventory instances, bag contents or nested equipment can leak.
import { EQUIP_SLOTS, carriedWeight } from '../shared/items/inventory.js';
import { levelAs } from '../shared/data/sides.js';
import { reviverIn } from './mates.js';

export function inspection(profile,scav,inv,hireLevel,actor) {
  const role=profile ? (scav?'scav':'contractor') : 'hire';
  const record=profile?.sides?.[role];
  const card={role,level:profile?levelAs(profile,role):hireLevel||1};
  if(record){
    const {raids,out,died,missing,kills,streak}=record;
    card.stats={raids,out,died,missing,kills,streak};
  }
  // The borrowed kit doesn't exist until the host has assigned it.
  if(!inv?.equip)return card;
  card.kg=Number(carriedWeight(inv).toFixed(1));
  card.revive=!!reviverIn(inv);
  card.gear=[];
  // Only the public visual fields used on the raid character.
  if(role==='contractor')card.wear=actor?.wear ?? wornLook(profile);
  if(actor)card.face=actor.face||0;
  for(const slot of EQUIP_SLOTS){
    const item=inv.equip[slot];
    if(!item)continue;
    const row={slot,id:item.id};
    if(item.maxDurability>0)row.condition=[Math.round(item.durability),Math.round(item.maxDurability)];
    if(item.mods){
      row.rounds=item.mag||0;
      if(row.rounds)row.ammo=item.ammoId;
      row.magazine=item.magazine===null ? null : item.magazine?.id;
      row.mods=Object.values(item.mods).filter(Boolean).map(part=>part.id);
    }
    card.gear.push(row);
  }
  return card;
}
