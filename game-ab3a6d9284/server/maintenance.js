import { locate,consume,carriedGrids } from '../shared/items/inventory.js';
import { itemDef } from '../shared/items/registry.js';
import { credit } from '../shared/data/training.js';

export function cleanAtHome(p,{uid,kit}) {
  const gun=locate(p,uid)?.item;
  if(!gun||itemDef(gun.id).type!=='weapon')return 'Select a weapon';
  if(!(gun.fouling>=1))return 'Already clean';
  if(kit===true){
    if(!consume([p.stash,...carriedGrids(p.inv)],'l-clean',1))return 'You need a cleaning kit';
  } else {
    if(!p.stations.bench)return 'Build the Workbench first';
    const fee=450-100*Math.min(2,p.stations.armory||0);
    if(p.money<fee)return 'You need '+fee+' mk';
    p.money-=fee;
  }
  credit(p.skills,{maintenance:Math.min(30,Math.floor(gun.fouling))});
  gun.fouling=0;
  return null;
}
