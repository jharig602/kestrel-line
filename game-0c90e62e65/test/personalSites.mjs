import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { loadMap,mapIds } from '../shared/world/maps/index.js';
import { EVIDENCE } from '../shared/data/evidence.js';
import { KEYS } from '../shared/data/fieldwork.js';
import { ACTION } from '../shared/tuning.js';
import { canTouch } from '../shared/sim/vision.js';
import { relayStations } from '../shared/world/dispatchRelays.js';
import { personalSites,buildPersonal } from '../client/render/personalSites.js';
import { dispatchRadio } from '../client/render/dispatchRadio.js';
import { Builder } from '../client/render/surface.js';
import { navFor,indexOf } from '../shared/world/nav.js';

const ids=new Set(),fixtures=new Set(),parts=new Set();
let count=0;
function geometry(builder,c,r){
  assert(!builder.empty);
  const points=[];
  for(let i=0;i<builder.p.length;i+=3){
    const x=builder.p[i]-c.x,y=builder.p[i+1],z=builder.p[i+2]-c.y;
    assert(Math.abs(x)<=r&&Math.abs(z)<=r&&y>=-.01&&y<2.3,c.id);
    points.push(x.toFixed(4),y.toFixed(4),z.toFixed(4));
  }
  assert(builder.i.every(i=>i>=0&&i*3<builder.p.length));
  return createHash('sha256').update(points.join(',')).digest('hex');
}
for(const mapId of mapIds()){
  const map=loadMap(mapId),sites=personalSites(map),radios=relayStations(map),nav=navFor(map);
  // Nothing anybody is asked to fetch lies in Hawksgate yet.
  assert((sites.size||['garrison','tram','mall'].includes(mapId))&&radios.size>=3);
  assert.equal(personalSites({baseMap:map}),sites);
  assert.equal(relayStations({baseMap:map}),radios);
  for(const s of sites.values()){
    const b=new Builder(),p=buildPersonal(b,s);
    assert(canTouch(map,s.at,s.box,ACTION.REACH));
    assert(s.name&&s.name!==s.box.name);
    ids.add(s.id);
    fixtures.add(geometry(b,s.box,.49));
    parts.add(geometry(p,s.box,.49));
  }
  for(const r of radios.values()){
    assert(nav.main[indexOf(nav,Math.floor(r.at.x),Math.floor(r.at.y),r.z)]);
    assert(canTouch(map,r.at,r,ACTION.REACH));
    assert(!map.containers.some(c=>c.id===r.id||c.z===r.z&&Math.hypot(c.x-r.x,c.y-r.y)<2.5));
    const b=new Builder();dispatchRadio(b,r);geometry(b,r.at,.55);
    count++;
  }
  console.log(mapId,sites.size,radios.size);
}
assert.deepEqual(ids,new Set([...EVIDENCE,...KEYS].map(q=>q.id)));
assert.equal(fixtures.size,ids.size);
assert.equal(parts.size,ids.size);
console.log(ids.size,'separate fixtures and pieces,',count,'distinct reachable radios');
