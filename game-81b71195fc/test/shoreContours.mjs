import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {DECK} from '../shared/sim/deck.js';
import {Builder} from '../client/render/surface.js';
import {bankOffsets,shoreline} from '../client/render/perimeter.js';
import {quarryCut} from '../client/render/quarryCut.js';

const map=loadMap('quarry'),{w}=map,{deck}=map.floors[0];
const wet=(x,y)=>!!map.land.overWater[y*w+x]||deck[y*w+x]===DECK.NONE;
const offsets=bankOffsets(wet);
assert.deepEqual(bankOffsets(x=>x<0)(0,0),[0,0]);
assert.deepEqual(bankOffsets((x,y)=>(x<0)===(y<0))(0,0),[0,0]);
const ends=new Map();
let segments=0,diagonal=0;
for(let y=45;y<116;y++)for(let x=55;x<150;x++){
  if(!wet(x,y))continue;
  for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
    if(wet(x+dx,y+dy))continue;
    const a=[x+.5+(dx+dy)/2,0,y+.5+(dy-dx)/2],b=[a[0]-dy,0,a[2]+dx];
    const slab=new Builder(),benches=[];
    quarryCut(slab,a,b,(j,p,q)=>benches.push(j),offsets);
    assert.deepEqual(benches,[4,8,14]);
    assert.deepEqual(slab.p.slice(9,12),a);
    assert.deepEqual(slab.p.slice(6,9),b);
    for(let j=0;j<slab.p.length;j+=12){
      assert(slab.p[j+1]<slab.p[j+10],'inverted bed');
      assert(Math.abs(Math.hypot(...slab.n.slice(j,j+3))-1)<1e-5);
      assert.equal(slab.uv[2*j/3],220.5);
    }
    // A single shared corner at every depth, including the submerged toe.
    for(const [q,v] of [[a,0],[b,3]]){
      const key=q.join(','),column=benches.map(j=>slab.p.slice((j-1)*12+v,(j-1)*12+v+3));
      assert.equal(column[2][1],-12.91);
      if(ends.has(key)){assert.deepEqual(column,ends.get(key));ends.delete(key)}
      else ends.set(key,column);
    }
    const toe=slab.p.slice(-12);
    assert((toe[3]-toe[0])*(-dy)+(toe[5]-toe[2])*dx>0,'fold in submerged rim');
    if(Math.abs(toe[0]-toe[3])>.1&&Math.abs(toe[2]-toe[5])>.1)diagonal++;
    segments++;
  }
}
assert.equal(ends.size,0);
assert(diagonal>segments*.65);
console.log('Redwater joined rim:',segments,'edges;',diagonal,'oblique toe segments');
const river=loadMap('mill'),f=river.floors[0];
const saved=f.deck.slice(),walls=f.walls.cells.slice();
const bank=new Builder();
shoreline(river,bank,{add(){}},new Builder(),(x,y)=>Math.abs(Math.cos(x*73+y*71)));
const shelf=new Set();
for(let i=1;i<bank.p.length;i+=3)if(bank.p[i]<-.106&&bank.p[i]>-.18)shelf.add(bank.p[i]);
assert(shelf.size>100);
assert(bank.p.includes(-.313));
assert.deepEqual(f.deck,saved);assert.deepEqual(f.walls.cells,walls);
console.log('Millrace shoreline: submerged toe, irregular gravel shelf, unchanged routes');
