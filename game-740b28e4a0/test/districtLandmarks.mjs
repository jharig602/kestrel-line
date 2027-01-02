import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {millWheel} from '../client/render/districtLandmarks.js';
import {Builder} from '../client/render/surface.js';
import {landmark} from '../client/render/marks.js';
import {refit,monument} from '../client/render/specimen.js';
const maps={
 checkpoint:['scanner','marquee'],freight:['punchclock'],mill:['paddle','reels','press'],blackpine:['kilns'],
 resort:['pylon','score'],quarry:['shaft'],relay:['medevac','kiosk','radome','scope'],tunnels:['loco','liftcage','rotor','muckcart']
};
for(const [id,kinds] of Object.entries(maps)){
  const map=loadMap(id);
  for(const kind of kinds){
    const m=map.marks.find(a=>a.kind===kind);
    assert(m,kind);
    for(const winter of [true,false]){
      const b=new Builder();
      b.box(0,0,0,.5,.5,.5,'#ccc');
      const prefix=b.p.slice(),start=b.p.length;
      b.profile=monument[kind];landmark(b,m,winter);refit(b,start,b.profile);
      assert.deepEqual(b.p.slice(0,start),prefix);
      if(kind==='paddle'){
        const live=new Builder();
        live.profile=monument.paddle;
        millWheel(live,m.x+m.w/2,m.y+m.h/2);
        assert.deepEqual(b.p.slice(start),live.p);
      }
      const g=b.build();
      let low=Infinity,over=-Infinity;
      for(let i=start;i<b.p.length;i+=3){
        const x=b.p[i]-m.x,y=b.p[i+1],z=b.p[i+2]-m.y;
        over=Math.max(over,-x,-z,x-m.w,z-m.h);
        low=Math.min(low,y);
        assert(Math.abs(Math.hypot(...b.n.slice(i,i+3))-1)<.001,kind+' normal');
      }
      assert(over<=.0001,kind+' outside its collision footprint');
      assert(Math.abs(low)<.0001,kind+' ground contact');
      assert(b.i.length/3<7000,kind+' triangle budget');

      for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite),kind);
      assert(g.index.array.every(n=>n<g.attributes.position.count),kind);
    }
  }
}
console.log('Checked 18 landmarks in dry and winter conditions');
