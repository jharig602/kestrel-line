// Legacy geometry and prop fixtures. Rebuilt districts have their own architecture, route and stair suites.
import assert from 'node:assert/strict';
import { mapIds,loadMap } from '../shared/world/maps/classic.js';
import { yardLines, yardEnd } from '../shared/world/maps/landscape.js';
import { MAT } from '../shared/sim/materials.js';
import { Builder } from '../client/render/surface.js';
import { fitting } from '../client/render/fittings.js';
for(const id of mapIds()){
  const map=loadMap(id);
  const seen=new Set();
  for(const f of map.fittings){
    const b=new Builder();
    fitting(b,f);
    assert(b.p.length&&b.p.every(Number.isFinite),id+' '+f.kind);
    for(let y=f.y;y<f.y+f.h;y++)for(let x=f.x;x<f.x+f.w;x++){
      const key=[f.z,x,y].join();
      assert(!seen.has(key),id+' '+key);
      seen.add(key);
      assert.equal(map.floors[f.z].walls.cells[y*map.w+x],(f.kind==='wagon'||f.tall)?MAT.TALL:MAT.LOW,id+' '+key);
    }
  }
  assert(map.fittings.length>20);
  if(['checkpoint','freight'].includes(id))assert(!map.grid.cells.includes(MAT.ROCK));
  if(id==='freight'){
    for(const lane of yardLines)for(let y=lane-1;y<=lane;y++)for(let x=1;x<yardEnd(lane);x++){
      const solid=map.grid.cells[y*map.w+x]!==MAT.OPEN;
      assert.equal(solid,seen.has([0,x,y].join())||(lane===28&&x>=6&&x<12),'rail conflict '+x+','+y);
    }
  }
  if(id==='blackpine'){
    assert(map.grid.cells.filter(m=>m===MAT.TREE).length>350);
    assert(map.trails.length>=5);
  }
  console.log(id,map.fittings.length,'fixtures');
}
