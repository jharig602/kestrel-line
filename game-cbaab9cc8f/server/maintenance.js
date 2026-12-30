import { BIVOUAC, rung } from '../shared/tuning.js';
import { locate,spendPoints,carriedGrids } from '../shared/items/inventory.js';
import { itemDef } from '../shared/items/registry.js';
import { credit } from '../shared/data/training.js';

export const cleaningFee=p=>rung(BIVOUAC.CLEANING,p.stations.armory);

/** As much of the fouling as the kits in there have points for. Returns what came off, which is what it teaches. */
export function scrub(grids,gun) {
  const came=Math.min(gun.fouling,spendPoints(grids,'l-clean',Math.ceil(gun.fouling)));
  gun.fouling-=came;
  return came;
}

export function cleanAtHome(p,{uid,kit}) {
  const gun=locate(p,uid)?.item;
  if(!gun||itemDef(gun.id).type!=='weapon')return 'Select a weapon';
  if(!(gun.fouling>=1))return 'Already clean';
  let came=gun.fouling;
  if(kit===true){
    came=scrub([p.stash,...carriedGrids(p.inv)],gun);
    if(!came)return 'You need a cleaning kit';
  } else {
    if(!p.stations.bench)return 'Build the Workbench first';
    const fee=cleaningFee(p);
    if(p.money<fee)return 'You need '+fee+' mk';
    p.money-=fee;gun.fouling=0;
  }
  credit(p.skills,{maintenance:Math.min(30,Math.floor(came))});
  return null;
}
