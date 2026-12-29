// Legacy geometry and prop fixtures. Rebuilt districts have their own architecture, route and stair suites.
import assert from 'node:assert/strict';
import { loadMap, mapIds } from '../shared/world/maps/classic.js';
import { links, alleys } from '../shared/world/maps/passages.js';
import { zoneAt } from '../shared/world/floors.js';
import { navFor, indexOf } from '../shared/world/nav.js';
import { MAT } from '../shared/sim/materials.js';
import { Builder } from '../client/render/surface.js';
import { cinemaSeats } from '../client/render/prior-aurora.js';
import { fitting } from '../client/render/fittings.js';
import { venue } from '../client/render/prior-venues.js';
let tiles=0, rooms=0, sites=0, seats=0;
for (const id of mapIds()) {
  const m=loadMap(id),nav=navFor(m);
  const main=(x,y)=>assert(nav.main[indexOf(nav,x,y,0)],id+' isolated at '+x+','+y);
  for (const [z,f] of m.floors.entries()) {
    const n=m.w*m.h;
    assert.equal(f.walls.cells.length,n);
    assert.equal(f.surface.length,n);
    for(let i=0;i<n;i++) {
      assert.equal(nav.walk[z*n+i],nav.main[z*n+i],id+' disconnected '+i);
      tiles++;
    }
  }
  for (const q of m.zones) {
    const v=venue(m,q);
    if(q.name && !q.openAir && ['tile','wood','metal'].includes(q.surface))assert(v,id+' '+q.id);
    if(v && !q.openAir) {
      assert.match(v.tone,/^#[a-f0-9]{6}$/);
      assert.match(v.trim,/^#[a-f0-9]{6}$/);
      rooms++;
    }
  }
  const link=links[id];
  if(link){
    const [key,,,,w,h]=link;
    const {x0:x,y0:y}=m.zones.find(q=>q.id===key);
    const a=x+Math.floor(w/2),b=y+Math.floor(h/2);
    assert.equal(zoneAt(m,a+.5,b+.5,0).id,key);
    // Both long and crossing paths must stay open.
    for(let i=x;i<x+w;i++)main(i,b);
    for(let j=y;j<y+h;j++)main(a,j);
  } else {
    assert.equal(id,'tunnels');
    for(let x=22;x<=29;x++)main(x,69);
  }
  for(const [x,y,n] of alleys[id]||[])for(let j=y;j<y+n;j++) {
    assert.notEqual(m.grid.cells[j*m.w+x],MAT.OPEN);
    main(x-1,j);main(x+1,j);
  }
  for(const f of m.fittings) {
    const b=new Builder();
    if(f.venue==='cinema') {
      assert([32,35,38,41].includes(f.y));
      assert([149,156].includes(f.x));
      cinemaSeats(b,f);seats+=f.w;
    } else fitting(b,f,id);
    assert(b.p.length>0&&b.p.every(Number.isFinite));
    sites++;
  }
}
for(let y=29;y<44;y++)for(const x of [148,154,155,161])
  assert.equal(loadMap('checkpoint').grid.cells[y*loadMap('checkpoint').w+x],MAT.OPEN);
assert.equal(seats,40);
console.log({tiles,rooms,sites,seats});
