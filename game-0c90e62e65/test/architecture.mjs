import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {buildings,roof} from '../client/render/roofs.js';
import {sections,elevation} from '../client/render/architecture.js';
import {structures} from '../client/render/works.js';
import {FLOOR_H} from '../client/render/surface.js';
import {upperRooms} from '../shared/world/maps/storeys.js';

const validate=b=>{
  assert(b && b.p.length && b.p.every(Number.isFinite));
  assert(b.p.length===b.n.length && b.c.length===b.n.length && b.c.every(Number.isFinite));
  assert(b.i.every(i=>i>=0&&i<b.p.length/3));
};
for(const id of mapIds()){
 if(!loadMap(id).land?.entries||['tram','mall'].includes(id))continue;
  const map=loadMap(id);
  validate(structures(map));
  if(map.light==='dark')continue;
  const plan=buildings(map),parts=sections(map,plan),tiles=new Set();
  const upper=parts.filter(b=>b.count>1);
  console.log(id,parts.length,upper.map(b=>b.q.id+' '+b.count).join(', '));
  for(const b of parts){
    for(const tile of b.tiles){
      assert.equal(plan.which[tile],b.id);
      assert(!tiles.has(tile));tiles.add(tile);
    }
    const model=elevation(map,b,roof(map,b,plan.which));
    validate(model.skin);
    for(const geo of [model.bits,model.facade,model.panes])if(geo&&!geo.empty)validate(geo);
    if(b.count>1){
      for(let i=1;i<model.skin.p.length;i+=3)
        assert(model.skin.p[i]>=b.count*FLOOR_H-.001,id+' low roof '+b.q.id);
    }
  }
  assert.equal(tiles.size,plan.list.reduce((n,b)=>n+b.tiles.length,0));
  for(const [key,floors] of Object.entries(upperRooms[id]||{}))
    assert(upper.some(b=>b.q.id===key&&b.count===floors.length+1),id+' '+key);
  if(id==='resort')assert(upper.some(b=>b.q.id==='hotel'&&b.count===2));
}
