import assert from 'node:assert/strict';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
import {trafficPlan} from '../client/render/trafficPlan.js';
import {vehicle} from '../client/render/crossingKit.js';
import {Builder} from '../client/render/surface.js';
import {furniture} from '../client/render/specimen.js';
import {roadFilm} from '../client/render/roadFilm.js';

function build(f){
  const b=new Builder();b.profile=furniture[f.kind];vehicle(b,f);
  return b;
}
const lot=[];
let cars=0,parked=0;
for(const id of mapIds()){
  const map=loadMap(id),snapshot=JSON.stringify(map.fittings);
  const plan=trafficPlan(map);
  for(const slot of map.fittings){
    if(!['sedan','saloon','pickup','van','semi','tow','wreck'].includes(slot.kind))continue;
    const f=plan.get(slot)||slot,b=build(f);
    let contact=Infinity;
    const glass=[];
    for(let i=0;i<b.p.length;i+=3){
      const x=b.p[i]-slot.x,z=b.p[i+2]-slot.y;
      if(!(x>=-.0001&&x<=slot.w+.0001&&z>=-.0001&&z<=slot.h+.0001))
        assert.fail(id+' car outside its original collider at '+slot.x+','+slot.y);
      contact=Math.min(contact,b.p[i+1]);
      const u=b.uv[2*i/3];
      if(u>=174&&u<=175)glass.push([x-slot.w/2,z-slot.h/2]);
    }
    assert(Math.abs(contact)<.001);
    cars++;
    if(!f.parked)continue;
    parked++;
    assert(f.motor&&!f.roadside&&f.body!=='patrol');
    assert.equal(glass.length,55,'one curved windshield');
    if(id!=='checkpoint'||f.x<130||f.x>142||![37,45].includes(f.y))continue;
    // Upper edge across the glass is perpendicular to the vehicle axis.
    const [x,z]=glass[0],[X,Z]=glass[10];
    const yaw=Math.atan((Z-z)/(X-x))*180/Math.PI;
    assert(Math.abs(yaw)<=3.73);
    lot.push({yaw,front:Math.sign(glass[27][1])});
    const again=build(f);
    assert.deepEqual(again.p,b.p);
    assert.deepEqual(again.c,b.c);
  }
  assert.equal(JSON.stringify(map.fittings),snapshot);
}
assert.equal(lot.length,9);
assert.deepEqual(new Set(lot.map(f=>f.front)),new Set([-1,1]));
assert(lot.some(f=>f.yaw>.5)&&lot.some(f=>f.yaw<-.5));
const sample={kind:'sedan',x:112,y:70,w:2,h:4};
function film(body){
  const b=new Builder();
  for(const finish of [42,43,44,45]){
    const start=b.uv.length;
    b.box(0,1,0,1,.1,1.4,'white').finish(start,finish);
  }
  roadFilm(b,0,{...sample,body});
  return b;
}
const old=film('car'),plain=film('patrol');
assert.notDeepEqual(old.c,plain.c);
for(let i=0;i<old.c.length;i+=3)if(Math.floor((old.uv[i*2/3]+.25)/4)!==42)
  assert.deepEqual(old.c.slice(i,i+3),plain.c.slice(i,i+3));
console.log(cars,'vehicles inside original slots,',parked,'in rows, both parking directions at Crossing');
