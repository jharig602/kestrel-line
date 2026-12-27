import assert from 'node:assert/strict';
import {itemsWhere,itemDef} from '../shared/items/registry.js';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {makeRng} from '../shared/core/rng.js';
import {fillContainer} from '../server/loot.js';
import {TRADERS,offerFor} from '../shared/data/traders.js';
const missing=new Set(itemsWhere(d=>d.fieldStock).map(d=>d.id));
assert.equal(missing.size,63);
let opened=0;
for(let seed=1;missing.size&&seed<=300;seed++){
  for(const mapId of mapIds()){
    const map=loadMap(mapId);
    for (const c of map.containers){
      const g=fillContainer(c,makeRng(++opened),map.danger,null,{seed,mapId});
      for (const {item} of g.items)if(missing.delete(item.id)){
        assert(item.fir);
        assert(TRADERS.some(t=>offerFor(t,1,item)>0),item.id);
        if(itemDef(item.id).type==='ammo')assert(item.n>=6);
      }
    }
  }
}
assert.deepEqual([...missing],[]);
console.log('All 63 additions found and tradeable in',opened,'container samples.');
