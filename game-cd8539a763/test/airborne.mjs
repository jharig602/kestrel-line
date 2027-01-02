import assert from 'node:assert/strict';
import {THREE} from '../client/render/surface.js';
import {airSites,airborne} from '../client/render/airborne.js';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {indoors} from '../shared/world/floors.js';
import {MAT} from '../shared/sim/materials.js';
const scene=new THREE.Scene(),mild={sun:{daylight:.9},leaf:.7,moisture:0,snow:0};
const dry={wind:10,snow:0,rain:0};
const prepare=map=>({map,floors:map.floors.map(()=>({lamp:{value:null}}))});
for(const mobile of [false,true]){
  const batch=airborne(scene,mobile),mesh=batch.mesh;
  assert.equal(scene.children.length,1);
  for(const id of mapIds()){
    const map=loadMap(id),f=map.floors[0],sites=airSites(map);
    batch.reset(prepare(map));
    if(map.light==='dark')assert.equal(sites.lips.length,0);
    else assert(sites.lips.length>0,id);
    for(const p of sites.engines){
      assert(map.floors[p.z]&&p.x>=0&&p.x<map.w&&p.y>=0&&p.y<map.h);
      batch.update(.016,p,dry,mild,false);
      assert(mesh.visible,id+' engine steam');
    }
    for(const p of sites.lips.slice(0,3)){
      const me={...p,z:0};
      for(const weather of [dry,{...dry,rain:1},{...dry,snow:1}]){
        batch.update(.016,me,weather,mild,false);
        if(!mesh.visible)continue;
        const g=mesh.geometry;
        assert(g.drawRange.count<=(mobile?92:188)*6);
        assert(g.attributes.position.array.every(Number.isFinite));
        assert(g.attributes.airTint.array.every(Number.isFinite));
      }
      batch.update(.016,me,dry,mild,true);assert(!mesh.visible);
    }
    if(id!=='blackpine')continue;
    const tree=sites.trees.find(q=>q.x>10&&q.y>10&&q.x+8<map.w&&!indoors(f,q.x+8,q.y,map.w));
    assert(tree);
    const me={x:tree.x+8,y:tree.y,z:0},calls=[];
    const tick=(weather=dry)=>batch.update(.02,me,weather,mild,false,p=>calls.push(p));
    tick();assert.equal(calls.length,0);
    batch.report();tick({...dry,rain:1});assert.equal(calls.length,0);
    batch.report();tick();
    assert.equal(calls.length,1);
    const bird=calls[0];assert.equal(f.walls.cells[(bird.x|0)+(bird.y|0)*f.w],MAT.TREE);
    for(let j=0;j<100;j++){batch.report();tick();}
    assert.equal(calls.length,1);
  }
  batch.reset(null);assert(!mesh.visible);batch.dispose();assert(!scene.children.length);
}
console.log('Airborne: eleven maps, desktop/mobile caps, indoor steam, storm suppression and heard-shot cooldown passed.');
