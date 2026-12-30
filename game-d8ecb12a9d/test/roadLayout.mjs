import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {clipRoads,roadLayout,roadKnots} from '../client/render/roadLayout.js';

for(const id of mapIds()){
  const m=loadMap(id),f=m.floors[0];
  const saved=structuredClone(m.land.lines),grid=f.surface.slice(),walls=f.walls.cells.slice();
  const paths=roadLayout(m),surface=f.surface;
  assert.deepEqual(paths.filter(l=>l.kind==='rail'),saved.filter(l=>l.kind==='rail'));
  for(const l of paths){
    const points=roadKnots(l);
    assert(points.length>=2&&points.every(p=>p.every(Number.isFinite)),id);
  }
  if(id!=='freight'){assert.deepEqual(paths,saved);continue;}
  const rectangles=[];
  clipRoads({beginPath(){},rect(...args){rectangles.push(args)},clip(rule){assert.equal(rule,'evenodd')}},m);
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
assert(distance('freight',86,63)>9,'Dockers Hall aprons');
