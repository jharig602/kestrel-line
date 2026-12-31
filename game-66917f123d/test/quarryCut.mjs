import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {Builder} from '../client/render/surface.js';
import {equipment} from '../client/render/outdoors.js';
import {quarryCut} from '../client/render/quarryCut.js';
import {localWorks} from '../client/render/districtDetails.js';
import {shoreline} from '../client/render/perimeter.js';
const m=loadMap('quarry');
const wall=(x,y)=>{
 const b=new Builder();
 quarryCut(b,[x,0,y],[x+1,0,y],()=>{});
 return b;
};
const a=wall(101,48),c=wall(102,48);
assert(a.p.includes(0)&&a.p.includes(-12.91));
for(let j=0;j<a.p.length;j+=12){
 assert.deepEqual(a.p.slice(j+3,j+6),c.p.slice(j,j+3));
 assert.deepEqual(a.p.slice(j+6,j+9),c.p.slice(j+9,j+12));
 assert(a.n[j+2]>0);
}
const bank=new Builder(),works=new Builder();
shoreline(m,bank,{add(){}},new Builder(),(x,y)=>Math.abs(Math.cos(x*65+y*91)));
localWorks(works,m);
for(const b of [bank,works])for(const attr of [b.p,b.n,b.c,b.uv])assert(attr.every(Number.isFinite));
assert(works.p.some((x,i)=>i%3===0&&x>157&&works.p[i+1]>6));
const heights=[];
for(const f of m.fittings.filter(f=>f.kind==='excavator')){
 const b=new Builder();
 equipment(b,f);
 let h=0;
 for(let i=0;i<b.p.length;i+=3){
   assert(b.p[i]>=f.x&&b.p[i]<=f.x+f.w&&b.p[i+2]>=f.y&&b.p[i+2]<=f.y+f.h);
   h=Math.max(h,b.p[i+1]);
 }
 heights.push(h);
}
assert(heights.length>1);
console.log('Redwater',bank.i.length/3,'shore triangles and',heights.length,'excavators');
