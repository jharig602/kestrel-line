import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {DECK} from '../shared/sim/deck.js';
import {Builder} from '../client/render/surface.js';
import {deckGeometry} from '../client/render/level.js';
import {shoreline,inPit} from '../client/render/perimeter.js';

const m=loadMap('quarry'),f=m.floors[0],{w}=f;
const water=m.land.overWater.slice(),tiles=f.deck.slice(),walls=f.walls.cells.slice();
const deck=deckGeometry(m,0),b=new Builder(),edges=new Set(),centres=new Set();
const wet=(x,y)=>water[y*w+x]||tiles[y*w+x]===DECK.NONE;
const key=(p,q)=>[p.join(','),q.join(',')].sort().join('/');
let shifted=0,lip=0,diagonal=0,caps=0;
for(let i=0;i<deck.p.length;i+=12){
  if(deck.n[i+1]!==1)continue;
  const points=[0,3,6,9].map(d=>deck.p.slice(i+d,i+d+3));
  const x=Math.round(points[3][0]),z=Math.round(points[3][2]);
  if(!inPit(x,z))continue;
  for(let j=0;j<4;j++){
    const p=points[j],q=points[(j+1)%4],dx=q[0]-p[0],dz=q[2]-p[2];
    const drift=Math.hypot(p[0]-Math.round(p[0]),p[2]-Math.round(p[2]));
    assert(drift<.4);
    if(drift>0)shifted++;
    assert((x+.5-p[0])*dz-(z+.5-p[2])*dx>0,'centre outside ground quad');
    const id=key(p,q);
    if(edges.has(id))edges.delete(id);else edges.add(id);
  }
  centres.add(z*w+x);
}
for(let z=46;z<115;z++)for(let x=56;x<150;x++)
  assert.equal(centres.has(z*w+x),!wet(x,z),'water or dry centre changed at '+x+','+z);
const quad=b.quad.bind(b);
const area=(p,q,r)=>(q[2]-p[2])*(r[0]-p[0])-(q[0]-p[0])*(r[2]-p[2]);
b.quad=(a,c,d,e,n,uv,...rest)=>{
  if(inPit(a[0],a[2])&&a[1]>0&&c[1]>0&&e[1]>0&&d[1]>0){
    assert(area(a,c,d)>0&&area(a,d,e)>0,'inverted soil cap');
    caps++;
  }
  if(uv[0][0]===220.5&&a[1]<0&&e[1]===0){
    assert(edges.has(key(d,e)),'ground and wall seam');
    if(Math.abs(e[0]-d[0])>.09&&Math.abs(e[2]-d[2])>.09)diagonal++;
    lip++;
  }
  return quad(a,c,d,e,n,uv,...rest);
};
shoreline(m,b,{add(){}},new Builder(),(x,y)=>Math.abs(Math.cos(x*65+y*91)));
assert.equal(lip,312);assert.equal(caps,lip*2);assert(diagonal>200&&shifted>200);
assert.deepEqual(m.land.overWater,water);assert.deepEqual(f.deck,tiles);assert.deepEqual(f.walls.cells,walls);
console.log({lip,diagonal,caps,checkedCentres:centres.size});
