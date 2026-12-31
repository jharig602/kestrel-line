import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {Builder} from '../client/render/surface.js';
import {MAT} from '../shared/sim/materials.js';
import {DECK} from '../shared/sim/deck.js';
import {hotelFixture,hotelThresholds} from '../client/render/hotelFinish.js';
import {furniture,refit} from '../client/render/specimen.js';
const map=loadMap('resort'),inventory=JSON.stringify([map.fittings,map.containers]);
const validate=b=>{
 for(const field of [b.p,b.n,b.c,b.uv])assert(field.every(Number.isFinite));
 assert(b.i.every(i=>i>=0&&i<b.p.length/3));
 return b.i.length/3;
};
const counts={},profiles=new Set();
let triangles=0;
for(const f of map.fittings){
 const b=new Builder();b.profile=furniture[f.kind];
 if(!hotelFixture(b,Object.freeze({...f}))){
   assert.equal(b.p.length,0);continue;
 }
 const key=f.model??f.kind;
 counts[key]=(counts[key]??0)+1;
 assert(['lobby','hotel','upstairs'].includes(f.venue));
 refit(b,0,b.profile);
 triangles+=validate(b);
 if(key==='dining')profiles.add(b.p.length);
 for(let j=0;j<b.p.length;j+=3){
   const [x,h,z]=b.p.slice(j,j+3);
   assert(x>=f.x&&x<=f.x+f.w&&z>=f.y&&z<=f.y+f.h&&h>=0&&h<2,JSON.stringify([f,x,h,z]));
 }
}
assert.deepEqual(counts,{pew:1,dining:12,host:1,bags:1,dough:3,wash:1,bed:10,bath:10});
assert.equal(profiles.size,3);
for(const z of [0,1]){
 const b=new Builder();
 hotelThresholds(b,map,z);
 triangles+=validate(b);
 for(let j=0;j<b.p.length;j+=3){
   const [x,h,y]=b.p.slice(j,j+3),p=Math.floor(x)+Math.floor(y)*map.w,f=map.floors[z];
   assert(![DECK.STAIR_UP,DECK.STAIR_DOWN].includes(f.deck[p]));
   if(h>.045)assert(f.walls.cells[p]===MAT.PLYWOOD,'wall trim outside existing cell '+[x,h,y]);
 }
}
assert(inventory===JSON.stringify([map.fittings,map.containers]));
console.log(counts,triangles,'triangles, all additions confined to existing furniture, walls or floor trim.');
