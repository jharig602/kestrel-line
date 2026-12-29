import { AMMO } from '../shared/items/ammo.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { rested, healthOf } from '../shared/data/recovery.js';
import { wornLook } from '../shared/data/clothing.js';
// Public pre-raid inspection. List fields explicitly so neither the login
// token nor inventory instances, bag contents or nested equipment can leak.
import { EQUIP_SLOTS, carriedGrids, carriedWeight } from '../shared/items/inventory.js';
import { levelAs } from '../shared/data/sides.js';
import { reviverIn } from './mates.js';

// The host resolves recovery in the lobby. Once assembled, read the actual
// starting actor, including issued scavenger kits and hired contractors.
function readiness(profile,actor){
  const body=actor?.health ? actor : profile?.body && rested(profile.body,Date.now(),profile.stations);
  if(!body)return;
  const {parts}=actor?.health||healthOf(body);
  const injuries=[];
  let hp=0,max=0;
  for(const [id,q] of Object.entries(parts)){
    hp+=q.hp;
    max+=q.max;
    if(q.hp<q.max||q.fractured)injuries.push([id,Math.floor(q.hp),q.max,!!q.fractured]);
  }
  return {health:Math.floor(100*hp/max),food:Math.floor(body.food),water:Math.floor(body.water),injuries};
}

export function inspection(profile,scav,inv,hireLevel,actor) {
  const role=profile ? (scav?'scav':'contractor') : 'hire';
  const record=profile?.sides?.[role];
  const card={role,level:profile?levelAs(profile,role):hireLevel||1};
  if(!profile&&scav)card.scav=true;
  if(record){
    const {raids,out,died,missing,kills,streak}=record;
    card.stats={raids,out,died,missing,kills,streak};
  }
  // The borrowed kit doesn't exist until the host has assigned it.
  if(!inv?.equip)return card;
  const vitals=readiness(scav?null:profile,actor);
  if(vitals)card.vitals=vitals;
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
      row.fouling=Math.floor(item.fouling||0);
      row.rounds=item.mag||0;
      row.reserve=0;
      for(const grid of carriedGrids(inv))for(const {item:it} of grid.items)
        if(AMMO[it.id]?.calibre===WEAPONS[item.id].calibre)row.reserve+=it.n;
      if(row.rounds)row.ammo=item.ammoId;
      row.magazine=item.magazine===null ? null : item.magazine?.id;
      row.mods=Object.values(item.mods).filter(Boolean).map(part=>part.id);
    }
    card.gear.push(row);
  }
  return card;
}
