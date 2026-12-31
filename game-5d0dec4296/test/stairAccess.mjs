import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {flights,landing,along,across,COUNT,STEP,RUN} from '../shared/world/flights.js';
import {Builder,THREE} from '../client/render/surface.js';
import {stairFlight} from '../client/render/steps.js';

let entries=0,triangles=0,rides=0;
const directions=new Set();
for(const id of mapIds()){
  const map=loadMap(id);
  const original=map.floors.map(f=>[f.deck.slice(),f.walls.cells.slice()]);
  for(const flight of flights(map).list)for(const z of [flight.lo,flight.hi]){
    const up=z===flight.lo,sign=up?1:-1;
    const tag=[id,z,flight.mid,up?'up':'down'].join(' ');
    const entry=landing(flight,z),u=along(flight,entry.x,entry.y);
    const mesh=new Builder();
    stairFlight(mesh,map,z,Math.floor(flight.x),Math.floor(flight.y),up);
    const g=mesh.build(),{position,normal,color,uv}=g.attributes;
    for(const attr of [position,normal,color,uv]){
      assert.equal(attr.count,position.count,tag);
      assert(attr.array.every(Number.isFinite),tag);
    }
    const amberOrAqua=new THREE.Color(up?'#ffc664':'#79ddd5');
    const tips=[],tails=[],heights=new Set();
    for(let i=0;i<position.count;i++){
      const x=position.getX(i),y=position.getZ(i),h=position.getY(i);
      const a=along(flight,x,y),v=Math.abs(across(flight,x,y));
      assert(v<=.5001,tag+' crosses the adjacent lane');
      if(Math.abs(a)>RUN/2+.0001){
        assert(Math.abs(a-u)<.5 && h>=0 && h<.02,tag+' above landing');
        if(Math.abs(h-.014)<1e-5 && (v<.001||Math.abs(v-.27)<.001)){
          const c=new THREE.Color().fromBufferAttribute(color,i);
          if(Math.abs(c.r-amberOrAqua.r)<1e-5 && Math.abs(c.g-amberOrAqua.g)<1e-5){
            (v<.001?tips:tails).push(sign*(a-u));
          }
        }
      }
      if(up&&normal.getY(i)>.999&&Math.abs(h/STEP-Math.round(h/STEP))<1e-4&&h>0)
        heights.add(Math.round(h/STEP));
    }
    assert.equal(tips.length,8,tag+' two complete chevrons');
    assert.equal(tails.length,8,tag);
    const mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
    assert(mean(tips)>mean(tails)+.16,tag+' points onto flight');
    if(up){
      for(let i=1;i<=COUNT;i++)assert(heights.has(i),tag+' missing tread '+i);
      rides++;
    }
    const index=g.index.array,at=i=>new THREE.Vector3().fromBufferAttribute(position,index[i]);
    for(let i=0;i<index.length;i+=3){
      const p=at(i),q=at(i+1),r=at(i+2);
      const centre=p.clone().add(q).add(r).multiplyScalar(1/3);
      if(sign*along(flight,centre.x,centre.z)<-1.26 && Math.abs(across(flight,centre.x,centre.z))<.34)
        assert(centre.y<(up?STEP:0)+.02,tag+' blocked entry');
      assert(q.sub(p).cross(r.sub(p)).lengthSq()>1e-13,tag+' zero area');
    }
    directions.add(flight.dx+','+flight.dy);
    entries++; triangles+=index.length/3;
    g.dispose();
  }
  map.floors.forEach((f,i)=>{
    assert.deepEqual(f.deck,original[i][0]);
    assert.deepEqual(f.walls.cells,original[i][1]);
  });
}
assert.equal(directions.size,4);
assert.equal(entries,2*rides);
assert(triangles<rides*1900);
console.log(rides,'flights,',entries,'open entries in all four orientations,',triangles,'triangles');
