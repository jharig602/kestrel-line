import assert from 'node:assert/strict';
import {Wild,updateShoots,undergrowth} from '../client/render/wild.js';
import {updateCrowns} from '../client/render/linden.js';
import {THREE} from '../client/render/surface.js';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {outcrop,scree} from '../client/render/scree.js';

function checkRock(geo){
  const {position,normal}=geo.attributes;
  const at=i=>new THREE.Vector3().fromBufferAttribute(position,i);
  const edges=new Map();
  for(let i=0;i<geo.index.count;i+=3){
    const [a,b,c]=[0,1,2].map(j=>at(geo.index.getX(i+j)));
    const n=b.clone().sub(a).cross(c.clone().sub(a));
    assert(n.length()>1e-7,'collapsed shale face');
    assert(n.normalize().dot(new THREE.Vector3().fromBufferAttribute(normal,geo.index.getX(i)))>.998);
    for(const [s,t] of [[a,b],[b,c],[c,a]]){
      const key=[s.toArray().join(),t.toArray().join()].sort().join('/');
      edges.set(key,(edges.get(key)||0)+1);
    }
  }
  assert([...edges.values()].every(n=>n===2),'open fracture');
}
for(let seed=1;seed<=3;seed++){
  const dry=scree(seed,true),snow=scree(seed,false);
  assert.deepEqual(dry.attributes.position.array,snow.attributes.position.array);
  assert.deepEqual(dry.index.array,snow.index.array);
  checkRock(dry);
}
for(const seed of [5,14,17])checkRock(outcrop(seed));

// Every variant shares a single geometry across instance patches. Height
// limits are in model metres, before the world's existing size multipliers.
const caps={
  fir:[1480,4.74],juniper:[250,.61],thicket:[580,.89],stone:[160,.26],
  grass:[96,.39],birch:[925,4.26],grove:[100,8.1],linden:[1120,7.49]
};
for(const bare of [true,false]){
  const w=new Wild(bare);
  for(const id in caps)for(let i=0;i<4;i++){
    const r=(i+.01)/997;
    w.add(id,2,5,0,{r});w.add(id,3,7,0,{r});
  }
  let faces=0;
  for(const {kind,geo,at} of w.beds.values()){
    assert(at.length>=2);
    for(const a of Object.values(geo.attributes))assert(a.array.every(Number.isFinite),kind);
    assert(geo.index.array.every(i=>i<geo.attributes.position.count));
    assert(geo.index.count/3<=caps[kind][0],kind+' triangle budget');
    geo.computeBoundingBox();
    assert(geo.boundingBox.min.y<0,kind+' rooted');
    assert(geo.boundingBox.max.y<caps[kind][1],kind+' scale');
    faces+=geo.index.count/3;
    if(kind==='grove')assert(geo.userData.wood/3>=60,'winter grove has no limbs');
  }
  for(const fraction of [0,.5,1]){
    const c={green:fraction,bloom:0,leaf:0};
    updateShoots(c);updateCrowns(c);
    for(const {geo} of w.beds.values())if(geo.userData.wood){
      const {wood}=geo.userData;
      assert.equal(geo.drawRange.count,wood+6*Math.round((geo.index.count-wood)*fraction/6));
    }
  }
  console.log(bare?'dry':'snow',w.beds.size,'variants',faces,'triangles');
}
for(const id of mapIds()){
  const m=loadMap(id),f=m.floors[0];
  const before=[f.walls.cells,f.deck,f.surface].map(a=>a.slice());
  const wild=new Wild();
  undergrowth(m,wild);
  assert.deepEqual([f.walls.cells,f.deck,f.surface],before,id+' changed the grid');
  for(const {at} of wild.beds.values())for(const [matrix] of at)assert(matrix.elements.every(Number.isFinite));
}
console.log('Undergrowth preserves every district grid');
