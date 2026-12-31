import {resortKestrelhorn} from '../client/render/resortKestrelhorn.js';
import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {Builder} from '../client/render/surface.js';
import {lanternRink} from '../client/render/outdoors.js';
const m=loadMap('resort'),b=new Builder();
lanternRink(b);
for(const z of [90,106]){
 for(const x of [59,60,61])assert.equal(m.grid.cells[z*m.w+x],0);
 for(const x of [58,62])assert(m.grid.cells[z*m.w+x]);
 for(let i=0;i<b.p.length;i+=3)if(Math.floor(b.p[i+2])===z)
   assert(b.p[i]<=59.01||b.p[i]>=61.99,'board narrows the gate');
}
console.log('Both Kestrelhorn gates align with the three open cells.');
const q=m.zones.find(room=>room.id==='hotel');
const {bits}=resortKestrelhorn(m,{q,count:2});
let panel=0;
for(let i=0;i<bits.p.length;i+=3){
 const [x,h,z]=bits.p.slice(i,i+3);
 assert(Number.isFinite(x+h+z));
 if(z>49.35&&x>96&&x<102){
   assert(h>=2.12,'awning headroom');
   panel++;
 }
}
assert(panel>80);
