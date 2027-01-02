import assert from 'node:assert/strict';
import {rollingForecast} from '../client/accumulation.js';
import {movingBand,sampleBand} from '../shared/world/stormBand.js';
import {through,thickness,outdoors} from '../server/ai/murk.js';
import {loadMap} from '../shared/world/maps/index.js';
import {MURK,SIM} from '../shared/tuning.js';
import {THREE,U} from '../client/render/surface.js';
import {precipitation} from '../client/render/precipitation.js';
const map=loadMap('freight'),when={startMinute:896,startDay:112};
const sky=()=>rollingForecast(map,29,896,112);
const run=sky(),west={x:12,y:map.h/2},east={x:map.w-12,y:map.h/2};
const input={map,...when,seed:29,world:{tick:0}};
const mid=map.w/2;
const a=run(45,null,west),b=run(45,null,east);
assert(a.rain>.7&&b.rain===0);
assert(a.deposits.water>.4&&b.deposits.water===0);
const c=run(220,null,west),d=run(220,null,east);
assert(c.rain===0&&d.rain>.7&&c.deposits.water>0);
assert.deepEqual(sky()(220,null,east),d);
for(const t of [0,15,60,100,190,225,303]){
  input.world.tick=t*SIM.HZ;
  let n=0;
  for(let x=2;x<map.w;x+=8){
    const actor={x,y:10,z:0};
    if(!outdoors(map,actor))continue;
    const weather=run(t,null,actor);
    assert.ok(Math.abs(through(input,actor)-(1-MURK.MOST*thickness(weather)))<1e-6);
    n++;
  }
  assert.ok(n);
}
assert.equal(movingBand(loadMap('tunnels'),0,0),null);
const scene=new THREE.Scene(),shower=precipitation(scene,true);
shower.reset({map,floors:[{lamp:{value:null}}]});
const mesh=scene.getObjectByName('Weather');
U.uSky.value.set(0,0,0,0);
shower.update(.05,new THREE.Vector3(east.x,0,east.y),false,b.band);
assert.equal(mesh.visible,false);
shower.update(.05,new THREE.Vector3(west.x,0,west.y),false,a.band);
assert(mesh.visible&&mesh.geometry.instanceCount<=5700);
assert.equal(mesh.material.uniforms.axis.value.y,a.band.scale);
assert.equal(sampleBand(b.band,west.x,west.y).rain,a.rain);
console.log('Passing rain, drainage, late joining, AI and mobile storm positions agree');

// The weather edge is drawn in map metres and reprojects through zoom.
const {drawStorm,surveyWeather,tintSurvey}=await import('../client/ui/liveSurvey.js');
function edges(band,k){
  const points=[];
  const g={createLinearGradient:()=>({addColorStop(){}}),save(){},beginPath(){},rect(){},
    clip(){},fillRect(){},setLineDash(){},restore(){},lineTo(){},stroke(){},moveTo(x){points.push(x/k);}};
  drawStorm(g,{dx:0,dy:0,k},map,band);
  return points;
}
assert.deepEqual(edges(a.band,2),edges(a.band,1));
assert.ok(edges(a.band,1).length);
assert.ok(edges(run(75,null,west).band,1)[0]>edges(a.band,1)[0]);
const field=new Uint8Array([123,0,255,0,123,0,255,0]),ground=new Uint8ClampedArray(8);
const state=surveyWeather(map,{weather:a,climate:a.climate});
tintSurvey(field,ground,state,{x:0,y:0,w:map.w,h:map.h},2,1);
assert(ground[3]>ground[7]);
