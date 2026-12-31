import assert from 'node:assert/strict';
import { loadMap, mapIds } from '../shared/world/maps/index.js';
import { castRay, circleFits, matAtWorld, lineOfSight, resolveCircle } from '../shared/sim/grid.js';
import { traceGeometry } from '../shared/sim/ballistics.js';
import { MAT, material } from '../shared/sim/materials.js';
import { BODY, THIN_WALL } from '../shared/tuning.js';
import { fixtures, raidMap, setControl } from '../shared/world/controls.js';
import { WALL_WIDTH } from '../shared/world/wallProfiles.js';

const near=(x,y)=>assert(Math.abs(x-y)<1e-7,[x,y].join(' vs '));
const counts=new Map();
let checked=0, corners=0, exits=0;
for (const id of mapIds()) {
  const map=loadMap(id);
  for(const {walls:g} of map.floors) {
    for(const [i,parts] of (g.parts||[]).entries()) {
      if(!parts) continue;
      const x=i%g.w, y=Math.floor(i/g.w), mat=g.cells[i];
      for(const p of parts){
        assert(p.x0>=x&&p.y0>=y&&p.x1<=x+1&&p.y1<=y+1&&p.x0<p.x1&&p.y0<p.y1);
        assert.equal(matAtWorld(g,(p.x0+p.x1)/2,(p.y0+p.y1)/2),mat);
      }
      if(parts.length>1){corners++;continue;}
      const p=parts[0], horizontal=p.x1-p.x0>.99;
      const width=horizontal?p.y1-p.y0:p.x1-p.x0;
      const margin=(1-width)/2;
      const key=width.toFixed(2);
      counts.set(key,(counts.get(key)||0)+1);
      for(const sign of [-1,1]) {
        const dx=horizontal?0:sign, dy=horizontal?sign:0;
        const sx=x+.5-dx*.499, sy=y+.5-dy*.499;
        const hit=castRay(g,sx,sy,dx,dy,.998);
        assert(hit.hit&&hit.mat===mat);
        near(hit.dist,margin-.001);
        near(hit.nx,-dx); near(hit.ny,-dy);
        assert.equal(matAtWorld(g,sx,sy),MAT.OPEN);
        assert.equal(lineOfSight(g,sx,sy,sx+.998*dx,sy+.998*dy),mat===MAT.GLASS);
        const shot=traceGeometry(g,sx,sy,dx,dy,.998,200);
        near(shot.solidMetres,width);
        if(mat===MAT.CONCRETE)near(shot.stop.dist,hit.dist);
        else near(shot.penLeft,200-width*THIN_WALL*material(mat).stop);
        const ax=hit.x-dx*(BODY.RADIUS+.005),ay=hit.y-dy*(BODY.RADIUS+.005);
        const inside=(v)=>[ax+dx*v,ay+dy*v];
        assert(!circleFits(g,...inside(.02),BODY.RADIUS));
        if(circleFits(g,ax,ay,BODY.RADIUS)){
          const [u,v]=resolveCircle(g,...inside(.03),BODY.RADIUS);
          near(Math.hypot(u-hit.x,v-hit.y),BODY.RADIUS+.001);
          exits++;
        }
        const ox=sx-dy*.21,oy=sy+dx*.21;
        assert.equal(castRay(g,ox,oy,dy,-dx,.42).hit,false);
        checked++;
      }
    }
  }
  const a=raidMap(map),b=raidMap(map);
  for(const door of fixtures(map).doors) {
    setControl(a,door,true);
    for(const i of door.gap) {
      const grid=a.floors[door.z].walls, peer=b.floors[door.z].walls;
      assert.equal(peer.cells[i],MAT.OPEN);
      assert.equal(peer.parts?.[i],undefined);
      const dx=door.horizontal?0:1,dy=1-dx;
      const hit=castRay(grid,i%grid.w+.5-.49*dx,Math.floor(i/grid.w)+.5-.49*dy,dx,dy,.98);
      near(hit.dist,.49-door.depth/2);
    }
    setControl(a,door,false);
    assert(door.gap.every(i=>!a.floors[door.z].walls.parts[i]));
  }
}
for(const width of Object.values(WALL_WIDTH))assert(counts.get(width.toFixed(2))>0);
assert(checked>5000&&corners>100&&exits>1000);
console.log({counts,checked,corners,exits});