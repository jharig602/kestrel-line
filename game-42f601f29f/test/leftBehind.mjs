import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {MAT} from '../shared/sim/materials.js';
import {DECK} from '../shared/sim/deck.js';
import {fixtures} from '../shared/world/controls.js';
import {indoors} from '../shared/world/floors.js';
import {Builder} from '../client/render/surface.js';
import {roomTraces,traceProps,traceWear} from '../client/render/leftBehind.js';

let total=0,triangles=0;
for(const id of mapIds()){
  const map=loadMap(id), kinds=new Set(), orig=JSON.stringify(map.containers);
  let count=0;
  for(const [z,floor] of map.floors.entries()){
    const {w,deck,walls}=floor,original=walls.cells.slice();
    const positions=roomTraces(map,z),used=new Set();
    const host=Object.create(map);
    host.baseMap=map;host.changed=new Set(fixtures(map).doors.map(d=>d.id));
    assert.equal(roomTraces(host,z),positions);
    for(const p of positions){
      const i=Math.floor(p.y)*w+Math.floor(p.x);
      assert.equal(deck[i],DECK.SOLID);
      assert.equal(walls.cells[i],MAT.OPEN);
      assert(indoors(floor,p.x,p.y,w));
      assert(!fixtures(map).doors.some(d=>d.z===z&&d.gap.some(a=>[0,1,-1,w,-w].includes(a-i))));
      assert(!map.fittings.some(f=>(f.z||0)===z&&p.x>=f.x&&p.y>=f.y&&p.x<f.x+f.w&&p.y<f.y+f.h));
      assert(!map.containers.some(c=>(c.z||0)===z&&Math.floor(c.x)+Math.floor(c.y)*w===i));
      assert(!used.has(i));used.add(i);kinds.add(p.scene);
    }
    const b=new Builder(),check=new Builder();
    traceProps(b,map,z);traceProps(check,host,z);
    for(const key of ['p','n','uv','c','i']){
      assert(b[key].every(Number.isFinite));assert.deepEqual(b[key],check[key]);
    }
    for(let i=0;i<b.p.length;i+=3){
      const [x,y,v]=b.p.slice(i,i+3);
      assert(y>=0&&y<.13);
      assert(used.has(Math.floor(v)*w+Math.floor(x)),id+' crossed a cell');
      assert(Math.abs(Math.hypot(...b.n.slice(i,i+3))-1)<1.e-5);
    }
    assert(b.i.length/3<=positions.length*90);
    const stack=[],marked=[];
    const ctx={save(){stack.push(1);},restore(){assert(stack.pop());},
      translate(x,y){if(stack.length===1)marked.push([x,y]);},
      createRadialGradient:()=>({addColorStop(){}}),arc(){},beginPath(){},stroke(){},rotate(){},fillRect(){}};
    traceWear(ctx,map,z);
    assert.equal(stack.length,0);
    assert.deepEqual(marked,positions.map(p=>[p.x,p.y]));
    assert.deepEqual(walls.cells,original);
    count+=positions.length;triangles+=b.i.length/3;
  }
  assert.deepEqual(kinds,new Set(['jacket','forms','carton','belt']));
  assert.equal(JSON.stringify(map.containers),orig);
  total+=count;
  console.log(id,count);
}
console.log({total,triangles});
