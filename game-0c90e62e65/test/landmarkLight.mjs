import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {placeLanterns} from '../client/render/level.js';
import {MARK_LIGHT} from '../client/render/marks.js';

let total=0,signals=0;
for(const id of mapIds()){
  const map=loadMap(id);
  for(let z=0;z<map.floors.length;z++){
    const fixtures=placeLanterns(map,z,map.extracts);
    for(const m of map.marks.filter(m=>(m.z||0)===z)){
      const l=fixtures.find(l=>l.mark&&l.x===m.x+m.w/2&&l.y===m.y+m.h+.3);
      assert(l,m.kind);
      assert.deepEqual([l.colour,l.r,l.power,l.up],MARK_LIGHT[m.kind]);
      const vehicle=['coach','lorry','ambulance','gateLorry','fieldWard','surveyCoach'].includes(m.kind);
      assert.equal(l.vehicleLight,vehicle);
      assert.equal(l.shaded,!vehicle,m.kind);
      total++;
    }
    for(const l of fixtures.filter(l=>l.exit)){
      assert(!l.shaded,l.exit.id);
      signals++;
    }
  }
}
assert(total>0&&signals>0);
console.log(total,'landmarks and',signals,'exit signals checked');
