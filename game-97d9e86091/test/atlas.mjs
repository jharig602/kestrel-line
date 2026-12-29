import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {extent} from '../client/ui/terrainChart.js';
globalThis.localStorage={getItem:()=>null};
const {camera}=await import('../client/ui/raidAtlas.js');
import {DECK} from '../shared/sim/deck.js';

let count=0;
for(const id of mapIds()){
  const map=loadMap(id);
  for(const [z,f] of map.floors.entries()){
    const bounds=extent(f);
    const points=[...map.spawns,...map.extracts].filter(e=>(e.z||0)===z);
    for(let i=0;i<f.deck.length;i++)if(f.deck[i]!==DECK.NONE){
      const x=i%f.w,y=Math.floor(i/f.w);
      assert(x>=bounds.x&&x<bounds.x+bounds.w&&y>=bounds.y&&y<bounds.y+bounds.h);
      if(f.deck[i]!==DECK.SOLID)points.push({x:x+.5,y:y+.5});
    }
    for(const [w,h] of [[414,236],[960,650],[308,330]]){
      const fit=camera(bounds,w,h);
      for(const p of points){
        const a=fit.screen(p);
        assert(a.x>=15&&a.x<=w-15&&a.y>=15&&a.y<=h-15,id+' clipped marker');
        for(const zoom of [1,2.5,10]){
          const cam=camera(bounds,w,h,zoom,p);
          const b=cam.world(cam.screen(p));
          assert(Math.hypot(b.x-p.x,b.y-p.y)<1e-6);
          count++;
        }
      }
    }
  }
}
console.log('Map projection passed',count,'position checks across every floor.');
