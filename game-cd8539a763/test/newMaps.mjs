import { besides } from '../shared/world/furniture.js';
import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {navFor,indexOf} from '../shared/world/nav.js';
import {lineOfSight} from '../shared/sim/grid.js';
import {QUESTS,SCAV_QUESTS} from '../shared/data/quests.js';
import {taskPin} from '../client/ui/courier.js';
import {assignments} from '../server/longRoutes.js';
import {plans} from '../shared/world/maps/plans.js';
assert.equal(mapIds().length,11);
for(const id of mapIds()){
 if(!loadMap(id).land?.entries||['tram','mall'].includes(id))continue; // one building, test/tramDepot.mjs
 const m=loadMap(id),n=navFor(m),door=new Map();
 const main=p=>n.main[indexOf(n,p.x,p.y,p.z||0)];
 for(const p of m.land.entries)if(main(p))door.set(p.k,(door.get(p.k)||0)+1);
 for(const [k] of plans[id].rooms)assert(door.get(k)>=2,id+' inaccessible '+k);
 for(const c of m.containers)assert(besides(c).some(([x,y])=>n.main[indexOf(n,x,y,c.z)]),id+' '+c.id);
 for(const p of [...m.posts,...m.extracts,...m.spawns])assert(main(p),id+' '+p.name);
 for(const p of m.spawns){
  assert(!m.posts.some(t=>!t.z&&lineOfSight(m.grid,p.x,p.y,t.x,t.y)),id+' exposed '+p.name);
  for(const role of ['scav','pmc'])for(let s=0;s<8;s++){
   const exits=assignments(m,p.x,p.y,s,role);
   assert.equal(exits.length,role==='scav'?Math.max(3,m.active-1):m.active,id+' extraction count');
   assert(exits.every(main));
  }
 }
 for(const [side,qs] of [['contractor',QUESTS],['scav',SCAV_QUESTS]])for(const q of qs)for(const g of q.goals){
  if(g.map!==id||!g.zone)continue;
  const pin=taskPin(m,{zone:g.zone,action:g.do,side});
  assert(pin&&main(pin),id+' '+g.do+' '+g.zone);
 }
 console.log(id,door.size,'structures,',m.containers.length,'containers,',m.spawns.length,'entries');
}
