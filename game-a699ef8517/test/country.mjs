// Legacy geometry and prop fixtures. Rebuilt districts have their own architecture, route and stair suites.
import assert from 'node:assert/strict';
import { mapIds,loadMap } from '../shared/world/maps/classic.js';
import { DECK } from '../shared/sim/deck.js';
import { apron,country,hasRiver } from '../client/render/prior-country.js';

for(const id of mapIds()){
  const map=loadMap(id),{w,h,grid:{cells},floors:[{deck}]}=map;
  const before=cells.slice(),floor=deck.slice();
  const open=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&deck[x+y*w]!==DECK.NONE;
  let count=0;
  function plant(x,y,z){
    assert(Number.isFinite(z)&&!open(Math.floor(x),Math.floor(y)),id);
    count++;
  }
  const {sheet:b,afloat}=country(map,{tree:plant,add:(_,x,y,z)=>plant(x,y,z)},(x,y)=>Math.abs(Math.sin(x*41+y*17))%1);
  for(const v of [b.p,b.n,b.c,b.uv])assert(v.every(Number.isFinite));
  assert.equal(b.n.length,b.p.length);
  assert.equal(b.c.length,b.p.length);
  assert.equal(b.uv.length*3,b.p.length*2);
  const verts=new Set(),tiles=new Set();
  let water=0;
  for(let i=0;i<b.p.length;i+=3){
    const key=b.p[i]+','+b.p[i+2];
    assert(!verts.has(key),id+' split vertex '+key);
    verts.add(key);
    if(b.uv[i/3*2]>1)water++;
    assert(Math.abs(Math.hypot(b.n[i],b.n[i+1],b.n[i+2])-1)<1e-5);
  }
  assert.equal(water>0,hasRiver(id));
  assert(!afloat(-1,-1)&&!afloat(w,h));
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(afloat(x,y))assert(!open(x,y)&&hasRiver(id));
  assert.equal(count>0,id!=='tunnels');
  for(let i=0;i<b.i.length;i+=6){
    const [a,c,d,e,f,g]=b.i.slice(i,i+6);
    assert(a===e&&d===f);
    const x=b.p[g*3],y=b.p[g*3+2];
    assert(b.p[a*3]===x&&b.p[d*3+2]===y&&b.p[c*3]>x&&b.p[c*3+2]>y);
    assert(!open(x,y),id+' deck overlap');
    tiles.add(x+','+y);
  }
  for(let y=-apron+2;y<h+apron-2;y++)for(let x=-apron+2;x<w+apron-2;x++){
    assert.equal(tiles.has(x+','+y),!open(x,y),id+' gap '+x+','+y);
  }
  assert.deepEqual(cells,before);
  assert.deepEqual(deck,floor);
  console.log(id,tiles.size,'terrain quads,',water,'water vertices,',count,'plants and rocks');
}
