import assert from 'node:assert/strict';
import {loadMap} from '../shared/world/maps/index.js';
import {sections,elevation} from '../client/render/architecture.js';
import {buildings,roof} from '../client/render/roofs.js';
import {THREE} from '../client/render/surface.js';
import {fitDeposit} from '../client/render/roofDeposits.js';
import {climate} from '../shared/world/year.js';

const area=loadMap('blackpine'),plan=buildings(area),lots=sections(area,plan);
const layer=new THREE.MeshStandardMaterial();
for(const name of ['outfit','payroll']){
  const lot=lots.find(s=>s.q?.id===name);
  const part=elevation(area,lot,roof(area,lot,plan.which));
  const {mesh,settle}=fitDeposit(area,part.deposit,layer);
  const g=mesh.geometry,p=g.attributes.position;
  assert(mesh.castShadow&&mesh.receiveShadow&&!mesh.visible);
  assert.equal(mesh.material,layer);
  const bare=p.array.slice();
  assert(g.index.count%3===0&&g.index.array.every(i=>i>=0&&i<p.count));
  const deep=climate('blackpine',18,780),partial=climate('blackpine',103,780),dry=climate('blackpine',201,780);
  assert(deep.pack>partial.pack&&partial.pack>0&&dry.pack===0);
  settle(deep.pack);
  assert(mesh.visible);
  const full=p.array.slice();
  const version=p.version;
  settle(deep.pack);
  assert.equal(p.version,version);
  settle(partial.pack);
  const mid=p.array.slice();
  let changed=0;
  for(let k=0;k<p.count;k++){
    const y=3*k+1;
    assert.equal(p.getX(k),bare[y-1]);
    assert.equal(p.getZ(k),bare[y+1]);
    assert(bare[y]<=mid[y]&&mid[y]<=full[y]&&full[y]-bare[y]<.28);
    if(full[y]>mid[y]&&mid[y]>bare[y])changed++;
  }
  assert(changed>p.count*.65);
  // The dry collar beneath the finial is higher than the first millimetres of snow.
  const deepest=part.deposit.load.indexOf(Math.max(...part.deposit.load));
  const rise=[];
  for(let step=0;step<=64;step++){
    settle(step);
    rise.push(p.getY(deepest));
    if(step)assert(rise[step]>rise[step-1]);
    assert(g.attributes.normal.array.every(Number.isFinite));
    assert(p.array.every(Number.isFinite));
    assert(g.boundingSphere.radius>0&&g.boundingSphere.radius<6);
    for(let k=0;k<p.count;k++)assert(g.attributes.normal.getY(k)>0);
  }
  assert(new Set(rise).size===65);
  settle(partial.pack);
  assert.deepEqual(p.array,mid);
  settle(dry.pack);
  assert(!mesh.visible);
  assert.deepEqual(p.array,bare);
  console.log(name,changed,'changing vertices, 65 distinct heights, stable thaw and dry states.');
  g.dispose();
}
layer.dispose();
