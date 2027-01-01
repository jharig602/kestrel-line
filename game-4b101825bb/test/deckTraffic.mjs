import assert from 'node:assert/strict';
import { loadMap } from '../shared/world/maps/index.js';
import { SURFACES } from '../shared/world/floors.js';
import { DECK } from '../shared/sim/deck.js';
import { MAT } from '../shared/sim/materials.js';
import { deckTraffic } from '../client/render/deckTraffic.js';
import { groundStudy } from '../client/render/surfaceStudy.js';

assert(!groundStudy.includes('swatch(47.,p)'));
assert.equal(groundStudy.split('swatch(47.,').length,2);
for(const id of ['mill','tunnels']) {
  const map=loadMap(id);
  const hall=map.zones.find(q=>q.name==='Paper Machine Hall');
  for(const [z,f] of map.floors.entries()) {
    const at=(x,y)=>SURFACES[f.surface[y*f.w+x]];
    const paint=()=>{
      const ops=[];
      let saves=0;
      deckTraffic({
        save(){saves++},scale(){},restore(){saves--},
        fillRect(x,y,w,h) {
          for(const dx of [0,w-.0001]) for(const dy of [0,h-.0001]) {
            const a=Math.floor(x+dx),b=Math.floor(y+dy),i=b*f.w+a;
            assert.equal(at(a,b),'metal');
            assert.equal(f.walls.cells[i],MAT.OPEN);
            assert.equal(f.deck[i],DECK.SOLID);
            if(map.light!=='dark' && !f.basement) assert(!f.openAir?.[i]);
          }
          ops.push([x,y,w,h,this.fillStyle]);
        }
      },map,z,24,at);
      assert.equal(saves,0);
      return ops;
    };
    const ops=paint();
    assert.deepEqual(ops,paint());
    if(z===0) {
      const room=ops.filter(([x,y])=>!hall || (x>hall.x0&&x<hall.x1&&y>hall.y0&&y<hall.y1));
      const dust=room.filter(a=>a[4]==='#1a161464').length;
      const wear=room.filter(a=>a[4]==='#ab9d841c').length;
      assert(dust>20 && wear>20);
      console.log(hall?.name||id, dust,'dirty edges,',wear,'worn strips');
    }
  }
}
