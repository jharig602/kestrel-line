import {landing,flightAt} from '../shared/world/flights.js';
import {MAT} from '../shared/sim/materials.js';
import assert from 'node:assert/strict';
import {loadMap,mapIds,stairTarget} from '../shared/world/maps/index.js';
import {upperRooms} from '../shared/world/maps/storeys.js';
import {stairsOf} from '../shared/sim/deck.js';
import {navFor,findPath,indexOf} from '../shared/world/nav.js';
import {walkFlight,checkTreads} from './walkStairs.js';

let landings=0,buildings=0;
for(const id of mapIds()){
 if(!loadMap(id).land?.entries)continue;
  const m=loadMap(id),nav=navFor(m);
  const stairs=m.floors.map(stairsOf);
  for(const [z,points] of stairs.entries())for(const p of points){
    const next=stairTarget(m,z,p.dir);
    assert(stairs[next]?.some(t=>t.x===p.x && t.y===p.y && t.dir===-p.dir),id+' unmatched stair');
    const entry=landing(flightAt(m,p.x,p.y,z),z);
    assert(nav.main[indexOf(nav,entry.x,entry.y,z)],id+' unreachable landing');
    assert.equal(findPath(nav,{...p,z},{...p,z:next})?.length,2);
    walkFlight(m,p,z,next,true);
    checkTreads(m,p,z,next);
    landings++;
  }
  for(const [base,rooms] of Object.entries(upperRooms[id]||{})){
    buildings++;
    const zone=m.zones.find(q=>q.id===base);
    if(id==='blackpine')for(let y=zone.y0;y<=zone.y1;y++)for(let x=zone.x0;x<=zone.x1;x++)
      assert(![MAT.TREE,MAT.ROCK].includes(m.grid.cells[y*m.w+x]),base+' indoor grove');
    const inside=p=>p.x>zone.x0&&p.x<zone.x1&&p.y>zone.y0&&p.y<zone.y1;
    for(let z=1;z<=rooms.length;z++){
      assert.notEqual(z,m.basement);
      assert(m.zones.some(q=>q.id===base+'-level-'+(z+1)&&q.z===z));
      const down=stairs[z].filter(p=>inside(p)&&p.dir<0);
      assert.equal(down.length,2,base);
      assert([...m.containers,...m.furniture].filter(c=>c.z===z&&inside(c)).length>=2);
      // Each stair must reach the other without leaving this floor.
      const flat={...nav,stair:new Int8Array(nav.walk.length)};
      assert(findPath(flat,{...down[0],z},{...down[1],z}),base+' disconnected landings');
      for(const p of down)assert(findPath(nav,{...p,z},{...p,z:0}),base+' no way out');
    }
  }
}
console.log(buildings,'buildings with paired stairs;',landings,'physical stair round trips passed across all maps.');
