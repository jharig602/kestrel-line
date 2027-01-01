import { AMMO } from './ammo.js';
import { weapon } from './weapons.js';
import { fitsMag,capacityOf,itemDef } from './registry.js';
import { gridsIn } from './inventory.js';

// Plan only the next fill. Inventory, magazine identity and available
// rounds can change while a previous fill is in progress.
export function nextRepack(inv,gun){
  if(!inv || !gun || !weapon(gun.id))return null;
  const {calibre}=weapon(gun.id), loose=new Map(), mags=[];
  for(const [,grid,root] of gridsIn({inv})) for(const {item} of grid.items){
    if(AMMO[item.id]?.calibre===calibre && item.n>0){
      loose.set(item.id,(loose.get(item.id)||0)+item.n);
    }else if(fitsMag(gun,item) && item.mag<capacityOf(item)){
      mags.push({item,root});
    }
  }
  if(!loose.size)return null;
  const priority={rig:0,pockets:1,bag:2,secure:3};
  mags.sort((a,b)=>priority[a.root]-priority[b.root] || b.item.mag-a.item.mag);
  // The magazine in the gun is not one of them. See seatedShut() in magazines.js.
  const seated=!itemDef(gun.id).magId && gun.mag<capacityOf(gun);
  const target=seated?gun:mags[0]?.item;
  if(!target)return null;
  // Retain the top load when possible, then the weapon's load. Prefer
  // common rounds to rare ones if a different compatible load is needed.
  const ammo=[target.ammoId,gun.ammoId].find(id=>loose.has(id)) ||
    [...loose.keys()].sort((a,b)=>itemDef(a).rarity-itemDef(b).rarity || loose.get(b)-loose.get(a))[0];
  return {uid:target.uid,ammo,id:target.id,seated};
}
