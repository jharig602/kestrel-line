import {deckGeometry} from '../client/render/level.js';
import assert from 'node:assert/strict';
import { mapIds, loadMap, mapDef } from '../shared/world/maps/index.js';
import { navFor, indexOf } from '../server/ai/nav.js';
import { MAT, isSolid } from '../shared/sim/materials.js';
import { DECK } from '../shared/sim/deck.js';
import { Builder } from '../client/render/surface.js';
import { shoreline } from '../client/render/perimeter.js';
const distinct=new Set();
for(const id of mapIds()){
  const map=loadMap(id), nav=navFor(map), floor=map.floors[0], {w,h,contour}=map;
  let extra=0, outside=0;
  for(let i=0;i<w*h;i++){
    const x=i%w,y=Math.floor(i/w);
    if(mapDef(id).floors[0][y][x]==='!'){
      outside++;
      assert(floor.deck[i]===DECK.NONE && floor.walls.cells[i]===MAT.VOID && !nav.walk[i]);
    }
    if(!x || !y || x===w-1 || y===h-1)assert(isSolid(map.grid.cells[i]));
    if((x>=contour.W || y>=contour.H) && nav.main[i])extra++;
  }
  assert.equal(contour.area,w*h-outside);
  // Verify the visible mesh leaves the same holes as movement and the map.
  const deck=deckGeometry(map,0);
  let area=0;
  for(let j=0;j<deck.p.length;j+=12)if(deck.n[j+1]===1)area+=(deck.p[j+3]-deck.p[j])*(deck.p[j+2]-deck.p[j+8]);
  assert.equal(area,contour.area);
  assert(outside>w*h*.08 && extra>400,id);
  for(const [, ...path] of contour.runs) for(const [x,y] of path){
    assert([0,1,-1,w,-w].some(d=>nav.main[indexOf(nav,x,y,0)+d]),id+' '+[x,y]);
  }
  const land=new Builder(), props=new Builder();
  shoreline(map,land,{add(){}},props,()=>.25);
  assert(land.p.every(Number.isFinite)&&props.p.every(Number.isFinite));
  if(id!=='tunnels')assert(land.p.length>0);
  const site=map.zones.at(-1);distinct.add(site.name);
  console.log(id,site.name,extra,'connected extension tiles',outside,'off map');
}
assert.equal(distinct.size,mapIds().length);
