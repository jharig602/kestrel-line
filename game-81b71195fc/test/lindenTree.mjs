import assert from 'node:assert/strict';
import {THREE} from '../client/render/surface.js';
import {lindens,updateCrowns} from '../client/render/linden.js';

const trees=lindens();
assert.equal(trees.length,4);
assert.strictEqual(lindens(),trees);
for(const tree of trees){
  const {index,attributes:{position,normal,uv},userData:{wood}}=tree;
  assert.ok(index.count/3<=1080 && position.count<=1524);
  assert.equal((index.count-wood)/6,96);
  const at=i=>new THREE.Vector3().fromBufferAttribute(position,i);
  const branches=[...new Set(index.array.slice(0,wood))].map(i=>{
    assert.ok(uv.getX(i)<.055,'wood must stay on the solid atlas strip');
    const v=at(i);
    if(v.y>=.3&&v.y<=1.5)assert.ok(Math.hypot(v.x,v.z)<.3,'trunk too wide');
    return v;
  });
  for(let i=0;i<normal.count;i++){
    const n=new THREE.Vector3().fromBufferAttribute(normal,i);
    assert.ok(Math.abs(n.length()-1)<1e-5);
  }

  // Fall removes whole quads in randomized order. Every card should grow
  // from a real tip, including the last one left before winter.
  const tips=new Set();
  for(let j=wood;j<index.count;j+=6){
    const corners=new Set(index.array.slice(j,j+6));
    assert.equal(corners.size,4);
    const center=new THREE.Vector3();
    for(const i of corners){
      assert.ok(uv.getX(i)>.08&&position.getY(i)>2);
      center.addScaledVector(at(i),.25);
    }
    const tip=branches.findIndex(v=>v.distanceToSquared(center)<1e-9);
    assert.ok(tip>=0,'detached leaf spray');
    tips.add(tip);
  }
  assert.ok(tips.size>=72,'crowns need distinct outer and inner sprays');
}

for(const [green,leaf,bloom] of [[0,0,0],[0,0,.5],[0,.75,.2],[1,0,0]]){
  updateCrowns({green,leaf,bloom});
  for(const tree of trees){
    const {wood}=tree.userData;
    assert.equal(tree.drawRange.count,wood+(tree.index.count-wood)*Math.max(green,leaf,bloom));
  }
}
console.log('Linden trunk clearance, spray attachment, seasonal ranges and mesh budgets passed');
