import {hasRoomDetails} from '../shared/world/maps/roomPlans.js';
import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {clipRoads,roadLayout,roadKnots,roadSurface} from '../client/render/roadLayout.js';

for(const id of mapIds()){
  const m=loadMap(id),f=m.floors[0];
  const saved=structuredClone(m.land.lines),grid=f.surface.slice(),walls=f.walls.cells.slice();
  const paths=roadLayout(m),surface=roadSurface(m,0);
  assert.deepEqual(paths.filter(l=>l.kind==='rail'),saved.filter(l=>l.kind==='rail'));
  for(const l of paths){
    const points=roadKnots(l);
    assert(points.length>=2&&points.every(p=>p.every(Number.isFinite)),id);
  }
  const rectangles=[];
  clipRoads({beginPath(){},rect(...args){rectangles.push(args)},clip(rule){assert.equal(rule,'evenodd')}},m);
  if(!hasRoomDetails(id)){
    assert.deepEqual(paths,saved);assert.deepEqual(surface,grid);assert.equal(rectangles.length,0);continue;
  }
  const inside=(x,y)=>rectangles.reduce((n,[a,b,w,h])=>n^Number(x>=a&&y>=b&&x<a+w&&y<b+h),0);
  const rooms=m.zones.filter(q=>!q.z&&!q.openAir);
  for(let y=0;y<m.h;y++)for(let x=0;x<m.w;x++){
    const i=y*m.w+x;
    const room=rooms.some(q=>x>=q.x0&&y>=q.y0&&x<=q.x1&&y<=q.y1);
    assert.equal(inside(x+.5,y+.5),Number(!room),id+' '+x+','+y);
    if(room||grid[i]>1)assert.equal(surface[i],grid[i],id+' protected flooring');
  }
  assert.deepEqual(m.land.lines,saved);
  assert.deepEqual(f.surface,grid);
  assert.deepEqual(f.walls.cells,walls);
  console.log(id,rooms.length,'ground-floor footprints excluded from road markings');
}

function distance(id,x,y,kind='road'){
  let d=Infinity;
  for(const l of roadLayout(loadMap(id)).filter(l=>l.kind===kind)){
    const p=roadKnots(l);
    for(let i=1;i<p.length;i++){
      const [a,b]=p[i-1],[u,v]=p[i],dx=u-a,dy=v-b;
      const t=Math.max(0,Math.min(1,((x-a)*dx+(y-b)*dy)/(dx*dx+dy*dy||1)));
      d=Math.min(d,Math.hypot(x-a-t*dx,y-b-t*dy));
    }
  }
  return d;
}
if(hasRoomDetails('checkpoint')){
for(const [x,y] of [[5,81],[74,107],[181,93],[201,93]])assert(distance('checkpoint',x,y)>2.1,'verge '+x);
assert(distance('checkpoint',144,103)>2.6);
}
if(hasRoomDetails('blackpine')){
for(const [x,y] of [[44,36],[195,37],[55,28],[200,32]])assert(distance('blackpine',x,y,'trail')>2.4,'forest '+x);
}
if(hasRoomDetails('quarry')){
assert(distance('quarry',12,125)>11,'Test Pit');
assert(distance('quarry',66,112)>1.9,'Shaft Seven');
}
if(hasRoomDetails('relay')){
for(const x of [203,204])for(let y=8;y<=11;y++){
  assert(distance('relay',x,y)>1.89,'granite '+x+','+y);
  assert.equal(roadSurface(loadMap('relay'),0)[y*220+x],0,'granite verge');
}
}
if(hasRoomDetails('resort')){
for(const x of [147,148])for(const y of [88,89]){
  assert(distance('resort',x,y)>=1.9,'Winter Garden stand');
  assert.equal(roadSurface(loadMap('resort'),0)[y*196+x],0);
}
}
if(hasRoomDetails('freight'))assert(distance('freight',86,63)>9,'Dockers Hall aprons');
