// No trunk grows out of a road, no landmark stands in one, and nothing is left lying across a track.
import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {offLine} from '../shared/world/maps/roadside.js';
import {MAT} from '../shared/sim/materials.js';
let roads=0;
for(const id of mapIds()){
  const map=loadMap(id),cells=map.floors[0].walls.cells;
  const lines=kind=>map.land.lines.filter(l=>l.kind===kind);
  roads+=lines('road').length;
  for(let y=1;y<map.h-1;y++)for(let x=1;x<map.w-1;x++)if(cells[y*map.w+x]===MAT.TREE)
    assert(!lines('road').some(l=>offLine(l.points,x,y)<l.r),`${id}: a tree in the road at ${x},${y}`);
  for(const q of map.fittings.filter(q=>q.roadside&&!q.z))for(let y=q.y;y<q.y+q.h;y++)for(let x=q.x;x<q.x+q.w;x++)
    assert(!lines('rail').some(l=>offLine(l.points,x,y)<l.r+.2),`${id}: ${q.kind} on the track at ${x},${y}`);
}
const hotel=loadMap('resort'),stand=hotel.marks.find(m=>m.id==='stand');
for(let y=stand.y;y<stand.y+stand.h;y++)for(let x=stand.x;x<stand.x+stand.w;x++){
  assert(hotel.floors[0].walls.cells[y*hotel.w+x],'the stand is solid where it is drawn');
  assert(!hotel.land.lines.some(l=>l.kind==='road'&&offLine(l.points,x,y)<l.r),'the stand is off the road');
}
console.log(roads,'roads and every track are clear');
