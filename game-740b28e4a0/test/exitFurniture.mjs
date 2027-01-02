import assert from 'node:assert/strict';
import { mapIds, loadMap } from '../shared/world/maps/index.js';
import { Builder } from '../client/render/surface.js';
import { exitFurniture } from '../client/render/exitFurniture.js';

const counts={},seen=new Set();
for(const id of mapIds()){
  const m=loadMap(id);
  for(const e of m.extracts){
    const state=JSON.stringify(e), b=new Builder();
    const built=exitFurniture(b,id,e);
    assert.equal(JSON.stringify(e),state);
    if(!built){
      assert.fail('Missing exit model '+id+'/'+e.id);
    }
    counts[id]=(counts[id]||0)+1;
    assert(b.p.length>0 && b.i.every(i=>Number.isInteger(i)&&i>=0&&i*3<b.p.length));
    for(const a of [b.p,b.n,b.c,b.uv])assert(a.every(Number.isFinite),e.id);
    const shape=[];
    let min=Infinity,feet=0;
    for(let j=0;j<b.p.length;j+=3){
      const x=b.p[j]-e.x,y=b.p[j+1],z=b.p[j+2]-e.y;
      min=Math.min(y,min);
      if(Math.abs(y)<1e-4)feet++;
      assert(Math.abs(x)<e.radius && Math.abs(z)<e.radius && y<=2.5,[id,e.id,x,y,z]);
      // No uprights in the approach lane, including at the raised lift.
      if(y>.12 && y<2.08)assert(Math.abs(x)>.57,[id,e.id,x,y,z]);
      shape.push(x.toFixed(4),y.toFixed(4),z.toFixed(4));
    }
    assert(feet>=6 && Math.abs(min)<1e-4,[id,e.id,min]);
    const key=shape.join(',')+'|'+b.c.join(',');
    assert(!seen.has(key),e.id+' repeated a route fixture');
    seen.add(key);
  }
}
assert.deepEqual(counts,{blackpine:6,checkpoint:7,freight:6,mill:6,quarry:6,relay:6,resort:7,tunnels:7,garrison:6,tram:4,mall:5});
console.log(seen.size,'marked exits, grounded fixtures, clear walking lanes, unchanged conditions');
