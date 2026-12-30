// The existing Basin suite traces every live opening and lamp. These
// checks tie the ship-only finish to the assembled bulkhead and deck gear.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {THREE,FLOOR_H} from '../client/render/surface.js';
import {loadMap} from '../shared/world/maps/index.js';
import {sections,elevation} from '../client/render/architecture.js';
import {buildings,roof} from '../client/render/roofs.js';
const source=name=>readFileSync(new URL('../client/render/'+name+'.js',import.meta.url),'utf8');
const level=source('level'),shader=source('surface');
assert(level.includes('[facade,{grime:true,roof:facade?.plated ? 3 : 4}]'));
assert(level.includes('m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; group.add(m)'));
assert(shader.includes('#if ROOF == 4')&&shader.includes('kTrim=float(finish==5.)'));
const map=loadMap('freight'),plan=buildings(map);
let ship;
for(const s of sections(map,plan)){
  const m=elevation(map,s,roof(map,s,plan.which));
  const engine=s.q?.id==='engine';
  assert.equal(!!m.facade?.plated,engine);
  if(engine){
    assert.equal(s.id,12);
    assert.equal(s.count,2);
    ship=m;
  }
}
const {facade,bits,skin,panes,vents,deposit}=ship;
assert(facade.p.length&&skin.p.length&&panes.p.length&&deposit.load.length&&bits.frozen.length);
for(let i=0;i<facade.uv.length;i+=2)assert.equal(Math.floor((facade.uv[i]+.25)/4),5);
assert.equal(vents.length,2);
const m=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
const hull=new THREE.Mesh(bits.build(),m);
const probe=(x,h)=>new THREE.Raycaster(new THREE.Vector3(202+x,h,46),new THREE.Vector3(0,0,1),0,1).intersectObject(hull)[0];
for(const s of [-1,1]){
  for(const deck of [0,FLOOR_H]){
    for(const side of [-1,1]){
      const u=s*4+side*1.104;
      const rail=probe(u,deck+1.039);
      assert(rail&&rail.point.z<46.701,'missing hazard rail');
      assert(probe(u+side*.184,deck+1.039).point.z<46.65,'grab handle');
    }
  }
  for(const side of [-1,1])assert(probe(s*6.5+side*.573,FLOOR_H+1.052).point.z<46.7,'scuttle');
  assert(probe(s*1.607,.832).point.z<46.641,'lower air intake');
}
assert(probe(.394,1.037).point.z<46.64,'lifebuoy');
const roi=bits.p.filter((v,i)=>!(i%3)&&bits.p[i+2]<47&&bits.p[i+1]<4.932);
assert(roi.length>0);
assert.equal(plan.which[46*map.w+198],0);
assert.equal(plan.which[49*map.w+202],12);
hull.geometry.dispose();
m.dispose();
console.log('Only Marine Engines uses the plated wall pass. Both deck coamings, rails, scuttles, intake banks, lifebuoy and cutaway cells passed.');
