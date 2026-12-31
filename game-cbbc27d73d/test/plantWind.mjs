import assert from 'node:assert/strict';
import {THREE} from '../client/render/surface.js';
import {Wild,fitPatch} from '../client/render/wild.js';
import {stormAir,windSway,windReach} from '../client/render/stormAir.js';

// Check front travel in world space across patch boundaries.
assert.doesNotMatch(windSway,/uMe|uFocus|cameraPosition|fract\(|gl_InstanceID|texture|discard|transformed\.y/);
assert.match(windSway,/instanceMatrix\[3\]\.xz/);
assert.match(windSway,/heightWind = max\(position.y,0\.\)/);
assert.equal(windSway.match(/travelWind=[.\d]+\*heightWind/g).length,3);
assert.match(windSway,/bendWind=heightWind\*heightWind/);
assert.match(windSway,/flutterWind=min\(heightWind,1\.2\)/);
const pulses=[...windSway.matchAll(/sin\(\(([.\d]+)\*clockWind-alongWind\)\*([.\d]+)/g)];
assert.equal(pulses.length,2);
for(const [,speed] of pulses)assert(stormAir.includes(speed+'*uTime'));
const profiles=[...windSway.matchAll(/lagWind=([.\d]+),wakeWind=([.\d]+)/g)];
assert.equal(profiles.length,4);
assert.match(windSway,/clockWind=uTime-lagWind/);
assert.match(windSway,/\.55\+\(\.45-wakeWind\)\*sheetWind\+wakeWind\*eddyWind/);
let last=-1;
for(const [,delay,mix] of profiles){
  const lag=Number(delay),wake=Number(mix);
  assert(lag>last&&wake>0&&wake<.45);
  last=lag;
  // At the same instant in the gust, the crest at each plant must lag the
  // preceding one by its distance downwind divided by the front speed.
  const wave=(n,x,t)=>Math.sin((pulses[n][1]*(t-lag)-x)*pulses[n][2]);
  const load=(x,t)=>.55+(.45-wake)*wave(0,x,t)+wake*wave(1,x,t);
  for(let i=0;i<600;i++){
    const t=i/30;
    for(const n of [0,1]){
      const arrive=t+4.2/pulses[n][1];
      assert(Math.abs(wave(n,46.5,t)-wave(n,50.7,arrive))<1e-12);
    }
    assert(load(48,t)>.09999&&load(48,t)<=1);
    assert(Math.abs(load(48,t+1/30)-load(48,t))<.04);
    assert(Math.abs(load(47.999,t)-load(48.001,t))<.001);
  }
}

// Exercise the real material defines and the instanced culling spheres.
const doc=globalThis.document;
const ink=new Proxy({getImageData:()=>({data:new Uint8ClampedArray(512*256*4)})},{get:(o,k)=>o[k]||(()=>{})});
globalThis.document={createElement:()=>({getContext:()=>ink})};
try{
  const kinds=['grass','thicket','juniper','birch','linden','grove','fir','stone'];
  const group=new THREE.Group(),wild=new Wild(),disposables=[];
  for(const kind of kinds)for(const x of [1,31])wild.add(kind,x,8,0,{size:1.2,tall:2,r:.07});
  wild.build(group,{},disposables);
  assert.equal(group.children.length,kinds.length);
  for(const [i,mesh] of group.children.entries()){
    const kind=kinds[i],flags=mesh.material.defines;
    assert.equal(mesh.count,2);
    assert.equal(!!flags.SWAY,kind!=='stone');
    assert.equal(!!flags.UNDERSTORY,i<3);
    assert.equal(!!flags.BLADE,kind==='grass');
    assert.equal(!!flags.DOGWOOD,kind==='thicket');
    const {center,radius}=mesh.geometry.boundingSphere;
    const h=center.y+radius;
    const padded=mesh.boundingSphere.radius;
    fitPatch(mesh,false);
    const extra=padded-mesh.boundingSphere.radius;
    assert.equal(windReach(0,flags),0);
    assert(Math.abs(extra-(flags.SWAY?2*windReach(h,flags):0))<1e-6);
    if(i<3){
      const limit=[...windSway.matchAll(/travelWind=([.\d]+)\*heightWind/g)][i][1];
      assert.equal(windReach(h,flags),h*Number(limit));
    }
  }
  for(const item of disposables)item.dispose();
}finally{
  if(doc===undefined)delete globalThis.document;else globalThis.document=doc;
}
console.log('Shared wind travel, response timing, patch boundaries and plant culling margins passed');
