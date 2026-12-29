import { visibleWear } from '../../shared/items/lineSupply.js';
import { magShape } from '../../shared/items/registry.js';

// Rebuild just enough of the public equipment to use the same meshes and
// magazine shapes as the raid. Never create inventory items or allocate UIDs.
export const publicMag=gun=>gun?magShape({id:gun.id,magazine:gun.magazine ? {id:gun.magazine} : gun.magazine}):null;
export function rosterLook(card){
  const equip=Object.fromEntries(card.gear.map(row=>[row.slot,row]));
  const gun=equip.primary||equip.secondary||equip.sidearm;
  const kind=(card.scav||card.role==='scav')?'scav':'contractor';
  return [1,kind,gun?.id,equip.helmet?.id,equip.body?.id,equip.backpack?.id,null,0,
    gun?.mods||[],card.face||0,card.wear||null,publicMag(gun),visibleWear(equip)];
}
