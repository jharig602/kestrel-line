// A water perimeter would route the entire mountainside around the seasonal
// ground shader. Check the live district instead of the classic hotel's grid.
import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {DECK} from '../shared/sim/deck.js';
import {country,hasRiver} from '../client/render/country.js';

const map=loadMap('resort'),{w,h,land,floors:[floor]}=map;
const original={deck:floor.deck.slice(),walls:floor.walls.cells.slice(),surface:floor.surface.slice()};
for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
  assert.notEqual(floor.deck[y*w+x],DECK.NONE,'recheck the shoreline if water is added');
}
const {sheet}=country(map,{tree(){},add(){}},(x,y)=>Math.abs(Math.sin(x*41+y*17))%1);
assert.equal(hasRiver(map.id,land),false,'hotel slopes should use seasonal alpine ground');
const edges=new Set();
for(let i=0;i<sheet.p.length/3;i++){
  assert.equal(sheet.uv[2*i],0,'unexpected hotel water depth');
  const x=sheet.p[3*i],y=sheet.p[3*i+2];
  if(x===1||x===w-1||y===1||y===h-1)edges.add(x+','+y);
}
for(let x=1;x<w;x++)for(const y of [1,h-1])assert(edges.has(x+','+y));
for(let y=1;y<h;y++)for(const x of [1,w-1])assert(edges.has(x+','+y));
assert.deepEqual(floor.deck,original.deck);
assert.deepEqual(floor.walls.cells,original.walls);
assert.deepEqual(floor.surface,original.surface);
for(const id of ['checkpoint','mill','blackpine','quarry','freight'])assert(hasRiver(id,loadMap(id).land),id);
console.log('Kestrelhorn • dry seasonal hills on four sides, intact raid grid and water districts');
