// Legacy geometry and prop fixtures. Rebuilt districts have their own architecture, route and stair suites.
import {deckGeometry} from '../client/render/prior-level.js';
import assert from 'node:assert/strict';
import { mapIds, loadMap, mapDef } from '../shared/world/maps/classic.js';
import { navFor, indexOf } from '../server/ai/nav.js';
import { MAT, isSolid } from '../shared/sim/materials.js';
import { DECK } from '../shared/sim/deck.js';
import { Builder } from '../client/render/surface.js';
import { shoreline } from '../client/render/prior-perimeter.js';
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

// Guard the shape of the whole district, not just its decoration.
const yard=loadMap('freight'),woods=loadMap('blackpine');
assert(yard.w>=3*yard.h && yard.h<=130);
assert(yard.spawns.filter(s=>s.x>yard.w/2).length>=3);
assert(yard.zones.find(q=>q.id==='hold').x0>yard.w*.72);
assert.equal(woods.w,woods.h);
const nav=navFor(woods);
for(let i=0;i<360;i++){
  const t=i*Math.PI/180;
  let radius=0;
  for(let r=85;r<=102;r++){
    const x=Math.round(101+r*Math.cos(t)), y=Math.round(100+r*Math.sin(t));
    if(nav.main[x+woods.w*y])radius=r;
  }
  assert(radius>=89 && radius<=101,'shore at '+i+' deg: '+radius);
}
for(const m of [yard,woods]){
  const n=navFor(m);
  for(const [, ...path] of m.contour.runs)for(let j=1;j<path.length;j++){
    const [x,y]=path[j-1],[u,v]=path[j];
    for(let k=0;k<=80;k++){
      const a=Math.round(x+(u-x)*k/80),b=Math.round(y+(v-y)*k/80);
      assert(n.main[indexOf(n,a,b,0)],m.name+' blocked route '+[a,b]);
    }
  }
}
