import assert from 'node:assert/strict';
import {loadMap,mapDef} from '../shared/world/maps/index.js';
import {assignments} from '../server/longRoutes.js';
import {inspect} from '../tools/check-maps.mjs';
const map=loadMap('garrison');
assert.equal(mapDef(map.id).minutes,15);
assert.equal(map.spawns.length,6);
assert.equal(map.extracts.length,6);
for(const p of map.spawns)for(const role of ['pmc','scav'])for(let seed=0;seed<32;seed++){
  const exits=assignments(map,p.x,p.y,seed,role);
  assert.equal(new Set(exits.map(e=>e.id)).size,role==='pmc'?4:3);
  assert.ok(exits.filter(e=>!e.require).length>=2);
}
const result=await inspect('garrison');
assert.equal(result.buildings,20);
assert.ok(result.walks>=400);
assert.deepEqual(result.found,[]);
console.log(result);
