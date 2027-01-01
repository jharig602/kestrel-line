import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {circuitAt,fixtures} from '../shared/world/controls.js';
import {lineOfSight} from '../shared/sim/grid.js';
import {spotlights,poolMap,duskSwitch} from '../client/render/spotlights.js';

if(!process.argv[2]){
  for(const scale of ['short','long']){
    const result=spawnSync(process.execPath,[fileURLToPath(import.meta.url),scale],{stdio:'inherit'});
    assert.equal(result.status,0,scale);
  }
  process.exit(0);
}
globalThis.location={search:'?scale='+process.argv[2]};
const {mapIds,loadMap}=await import('../shared/world/maps/index.js');
assert.deepEqual([0,300,420,720,1080,1200,1439].map(duskSwitch),[1,1,0,0,0,1,1]);
for(let i=0;i<120;i++){
  assert.ok(duskSwitch(1080+i)<=duskSwitch(1081+i));
  assert.ok(duskSwitch(300+i)>=duskSwitch(301+i));
}
let n=0;
for(const id of mapIds()){
  const map=loadMap(id),lamps=spotlights(map);
  if(map.light==='dark'){assert.equal(lamps.length,0);continue;}
  assert.ok(lamps.length>0,id);
  const mask=poolMap(map,lamps),original=mask.data.slice();
  const P=mask.width/map.w;
  for(const lamp of lamps){
    assert.equal(lamp.z,0);
    assert.equal(lamp.circuit,circuitAt(map,lamp).id);
    assert.ok(fixtures(map).panels.some(p=>p.id===lamp.circuit));
    const x=lamp.x+lamp.dx*2,y=lamp.y+lamp.dy*2;
    assert.ok(lineOfSight(map.grid,lamp.x,lamp.y,x,y));
    const index=Math.floor(x*P)+Math.floor(y*P)*mask.width;
    assert.ok(mask.data[index]>0,id);
    lamp.off=true;mask.refresh();
    assert.ok(mask.data[index]<original[index],id+' cut');
    lamp.off=false;mask.refresh();
    assert.deepEqual(mask.data,original);
    n++;
  }
}
console.log(process.argv[2],n,'spotlights, dusk, dawn and local power restoration passed');
