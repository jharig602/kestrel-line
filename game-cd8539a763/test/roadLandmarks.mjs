// Refit on the same batch as neighbouring props. Vehicle-local transforms
// must not disturb a previous building, or leave an invisible collision bay.
import assert from 'node:assert/strict';
import { loadMap } from '../shared/world/maps/index.js';
import { Builder } from '../client/render/surface.js';
import { landmark } from '../client/render/marks.js';
import { monument,refit } from '../client/render/specimen.js';

const placements={checkpoint:['lorry','bus','ambulance'],resort:['coach']};
for(const [id,kinds] of Object.entries(placements)){
  const m=loadMap(id);
  for(const kind of kinds){
    const slot=m.marks.find(q=>q.kind===kind);
    assert(slot,kind);
    for(const winter of [false,true]){
      const b=new Builder();
      b.box(-2,0,-2,1,1,1,'#dedede');
      const front=b.p.slice(),start=front.length;
      b.profile=monument[kind];
      landmark(b,slot,winter);
      refit(b,start,b.profile);
      assert.deepEqual(b.p.slice(0,start),front);
      const deck=new Set(),contacts=new Set();
      let low=Infinity;
      for(let i=start;i<b.p.length;i+=3){
        const x=b.p[i]-slot.x,y=b.p[i+1],z=b.p[i+2]-slot.y;
        assert(x>=0 && z>=0 && x<=slot.w && z<=slot.h,kind+' overhang');
        assert(Math.abs(Math.hypot(b.n[i],b.n[i+1],b.n[i+2])-1)<.001,kind+' normal');
        low=Math.min(low,y);
        if(y<.001)contacts.add(x>slot.w/2);
        if(y>.35)deck.add(Math.floor(x));
      }
      assert(Math.abs(low)<.001,kind+' not resting at grade');
      assert.equal(contacts.size,2,kind+' must rest on both ends');
      assert.equal(deck.size,slot.w,kind+' body coverage');
      assert(b.i.every(i=>i>=0&&i*3<b.p.length));
      for(const arr of [b.c,b.n,b.uv])assert(arr.every(Number.isFinite),kind+' non-finite material');
      console.log(kind,winter?'winter':'dry',b.i.length/3,'triangles',low,'ground');
    }
  }
}
