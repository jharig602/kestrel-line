import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {sections,elevation} from '../client/render/architecture.js';
import {buildings,roof} from '../client/render/roofs.js';
import {THREE} from '../client/render/surface.js';
import {fitDeposit} from '../client/render/roofDeposits.js';

const map=loadMap('blackpine'),plan=buildings(map),lots=sections(map,plan);
const material=new THREE.MeshStandardMaterial(),point=new THREE.Vector3();
for(const name of ['outfit','payroll']){
  const lot=lots.find(s=>s.q?.id===name);
  const {deposit}=elevation(map,lot,roof(map,lot,plan.which));
  const {mesh,settle}=fitDeposit(map,deposit,material);
  const geo=mesh.geometry,{position:p,normal}=geo.attributes;
  const bare=p.array.slice(),loads=deposit.load.slice();
  geo.computeBoundingBox();
  assert.ok(loads.some(x=>x===0),'expected a dry edge or finial collar');
  // Original one-argument curve, including quarter-unit rounding.
  for(const pack of [0,.125,8.33,23.71,61,64]){
    settle(pack);
    const amount=(1-Math.exp(-Math.round(pack*4)/92))/(1-Math.exp(-64/23));
    for(let i=0;i<p.count;i++)assert.equal(p.getY(i),Math.fround(bare[3*i+1]+amount*loads[i]));
    const version=p.version;
    settle(pack,0);
    assert.equal(p.version,version);
  }
  const saturated=p.array.slice(),index=geo.index;
  let previous=saturated;
  for(let step=1;step<=32;step++){
    settle(64,step/32);
    const version=p.version,normalVersion=normal.version;
    settle(64.1,step/32+.001);
    assert.equal(p.version,version);
    assert.equal(normal.version,normalVersion);
    assert.strictEqual(geo.index,index);
    assert.ok(mesh.visible&&mesh.castShadow&&mesh.receiveShadow);
    let peak=0;
    for(let i=0;i<p.count;i++){
      const j=3*i+1,delta=p.getY(i)-previous[j];
      assert.equal(p.getX(i),bare[j-1]);
      assert.equal(p.getZ(i),bare[j+1]);
      if(loads[i]===0)assert.equal(p.getY(i),bare[j]);
      assert.ok(delta>=0&&delta<.0016);
      assert.ok(normal.getY(i)>0);
      point.fromBufferAttribute(p,i);
      assert.ok(geo.boundingBox.containsPoint(point));
      assert.ok(geo.boundingSphere.distanceToPoint(point)<1e-6);
      peak=Math.max(peak,p.getY(i)-saturated[j]);
    }
    assert.ok(peak>.04*step/32&&peak<.05001);
    previous=p.array.slice();
  }
  settle(64);
  assert.deepEqual(p.array,saturated);
  settle(0,1);
  assert.ok(mesh.visible&&p.array.some((x,i)=>x>bare[i]));
  settle(0,-1);
  assert.ok(!mesh.visible);
  assert.deepEqual(p.array,bare);
  assert.deepEqual(deposit.load,loads);
  geo.dispose();
  console.log(name,'32 fresh increments above saturation, dry margins and reversible thaw');
}
material.dispose();
