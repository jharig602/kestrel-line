import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {DECK} from '../shared/sim/deck.js';
import {Builder} from '../client/render/surface.js';
import {streamCulvert} from '../client/render/districtDetails.js';
const m=loadMap('blackpine'),b=new Builder();
streamCulvert(b);
const banks=new Set();
for(let i=0;i<b.p.length;i+=3){
 const [x,y,z]=b.p.slice(i,i+3);
 assert(Number.isFinite(x+y+z));
 if(y>0){
   assert.equal(m.floors[0].deck[Math.floor(x)+Math.floor(z)*m.w],DECK.NONE,[x,y,z].join(','));
   banks.add(z>88);
 }
}
assert.equal(banks.size,2);
console.log('Both Blackpine culvert heads clear the trail.');
