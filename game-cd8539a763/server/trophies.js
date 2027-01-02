import { BOSSES } from '../shared/data/threat.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { everyItem } from '../shared/items/inventory.js';

const gun = id=>typeof id==='string' && Object.hasOwn(WEAPONS,id);
export function mendWall(wall) {
  return {
    bosses:Object.fromEntries(Object.keys(BOSSES).filter(k=>gun(wall?.bosses?.[k])).map(k=>[k,wall.bosses[k]])),
    rivals:Array.isArray(wall?.rivals)?[...new Set(wall.rivals.filter(gun))]:[]
  };
}

// Stamp the original instance before it can change hands. An intermediate
// journey keeps the stamp. Only taking it home retires that provenance.
export function takeTrophies(p,player) {
  const wall=p.trophies=mendWall(p.trophies);
  for (const it of everyItem({inv:player.inv})) {
    const mark=it.trophy;
    if(!mark||!gun(it.id))continue;
    delete it.trophy;
    if(mark.uid!==it.uid)continue;
    if(Object.hasOwn(BOSSES,mark.boss)) wall.bosses[mark.boss]??=it.id;
    if(mark.rival===player.profileId && !wall.rivals.includes(it.id))wall.rivals.push(it.id);
  }
}
