// Offline only. Run as a fresh Node process so actor IDs begin at the
// same value. No player profiles, saved inventories or telemetry are used.
import {fillFurniture} from '../server/furnishings.js';
import {createRaid} from '../server/raid.js';
import {fillContainer} from '../server/loot.js';
import {mapIds} from '../shared/world/maps/index.js';
import {everyItem} from '../shared/items/inventory.js';
import {ITEMS} from '../shared/items/registry.js';
import {pathToFileURL} from 'node:url';

export function openingLoads(rounds=32){
  if(!Number.isSafeInteger(rounds)||rounds<1)throw Error('Expected a positive integer sample count');
  const maps=mapIds(),actors={},items={};
  for(const def of Object.values(ITEMS)){
    items[def.id]={ground:0,box:0,worn:0,pack:0,installed:0};
  }
  // Count each stack once, including installed magazines and mods, not
  // each round or banknote. A box denotes possible finds if fully searched.
  const add=(id,kind)=>{
    if(!Object.hasOwn(items,id))throw Error('Missing catalog ID '+id);
    items[id][kind]++;
  };
  function record(it,kind){
    add(it.id,kind);
    if(it.magazine)add(it.magazine.id,'installed');
    for(const part of Object.values(it.mods??{}))if(part)add(part.id,'installed');
  }
  for(let round=0;round<rounds;round++)for(const [index,map] of maps.entries()){
    const seed=Math.imul(round*maps.length+index+1,0x9e3779b1)>>>0;
    const raid=createRaid(map,seed,{populate:true,startMinute:780,startDay:201});
    for(const bot of raid.bots){
      const {kind,bossId,inv}=bot.actor;
      const key=bossId?kind+'/'+bossId:kind;
      actors[key]=(actors[key]||0)+1;
      const worn=new Set(Object.values(inv.equip));
      for(const it of everyItem({inv}))record(it,worn.has(it)?'worn':'pack');
    }
    for(const {item} of raid.ground.values())if(item)record(item,'ground');
    for(const box of raid.containers.values()){
      if(box.rations){add('l-water','box');add('l-rusks','box');continue}
      const region={mapId:map,seed,map:raid.map};
      const grid=box.grid??(box.soft?fillFurniture(box,seed,map):null)??fillContainer(box,raid.rng,raid.map.danger,null,region);
      for(const {item} of grid.items)record(item,'box');
    }
  }
  return {rounds,maps,actors,items};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  console.log(JSON.stringify(openingLoads(Number(process.argv[2]??32))));
}
