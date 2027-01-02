import assert from 'node:assert/strict';
import {MAT} from '../shared/sim/materials.js';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {raidMap,setOutage,setControl} from '../shared/world/controls.js';
import {THREE} from '../client/render/surface.js';
import {mapFixtures} from '../client/render/mapFixtures.js';
import {bakeLight,MOOD} from '../client/render/level.js';
import {wireLights,updateControls} from '../client/render/controls.js';
import {lightsAt} from '../client/render/spotlights.js';
import {solar} from '../shared/world/year.js';

// An opaque wall cuts a wall pack's throw. Removing the obstruction restores
// the far texel. The street optic reaches farther along its axis than across.
const w=17, h=17,cells=new Uint8Array(w*h),base={w,h,floors:[{w,h,walls:{w,h,cells}}]};
const p={x:8.5,y:8.5,up:4,fixture:'cobra',dx:1,dy:0,r:8,power:1,colour:[1,.55,.23],kind:'street'};
const sample=(a,x,y)=>a.image.data[(Math.floor(y*5)*a.image.width+Math.floor(x*5))*4];
const field=()=>bakeLight(base,0,[p],MOOD.night);
const open=field();
assert(sample(open,13.5,8.5)>sample(open,8.5,13.5));
assert(sample(open,13.5,8.5)>sample(open,3.5,8.5));
for(let i=0;i<h;i++)cells[i*w+10]=MAT.BRICK;
assert.equal(sample(field(),13.5,8.5),0);
cells[8*w+10]=MAT.OPEN;
assert.equal(sample(field(),13.5,8.5),sample(open,13.5,8.5));
for(const date of [18,96,186,289]){
  const {sunset}=solar(date,1080);
  let last=-1;
  for(let t=-55;t<=55;t++){
    const power=lightsAt(solar(date,sunset+t).daylight);
    assert(power>=last&&power<=1);
    if(t===-55)assert.equal(power,0);
    if(t===55)assert.equal(power,1);
    last=power;
  }
}
let total=0;
for(const id of mapIds()){
  const base=loadMap(id),map=raidMap(base),mood=MOOD[map.light];
  const lights=mapFixtures(map,0);
  assert(lights.some(l=>l.kind==='interior'));
  assert.equal(lights.some(l=>l.kind==='street'),id!=='tunnels'&&id!=='tram');
  const wired=lights.length;
  // Shaded task light before another circuit, as in the Resort lobby.
  lights.unshift({...lights[0],shaded:true,fixture:null});
  wireLights(base,0,lights);
  const panel=map.fixtures.panels.find(p=>lights.some(l=>l.fixture&&l.circuit===p.id));
  assert(panel,id);
  const tint=new THREE.Float32BufferAttribute(new Float32Array(4*lights.length),4);
  const uv=new THREE.Float32BufferAttribute(new Float32Array(2*lights.length),2);
  for(const [i,l] of lights.entries()){
    l.lensStart=i;l.lensEnd=i+1;
    tint.setXYZW(i,...l.colour,l.shaded?0:1);
    uv.setXY(i,Number(!!l.exterior),1);
  }
  const atlas=bakeLight(base,0,lights,mood),original=atlas.image.data.slice();
  const floor={hardware:[],animating:new Set(),mood,lanterns:lights,
    lamp:{value:atlas},lampGlass:uv,glowing:{geometry:{attributes:{tint}}}};
  const check=()=>{
    updateControls({floors:[floor],map},0,bakeLight);
    for(const [i,l] of lights.entries()){
      const lit=l.circuit&&(map.changed.has(l.circuit)||map.outage)?0:1;
      if(l.fixture)assert.equal(uv.getY(i),lit);
      assert.equal(tint.getW(i),l.shaded?0:lit);
    }
  };
  setControl(map,panel,true);check();
  assert(atlas.image.data.some((v,i)=>original[i]!==v));
  setOutage(map,panel.id);check();
  const after=bakeLight(base,0,lights,mood);
  assert(Buffer.from(atlas.image.data).equals(Buffer.from(after.image.data)),id);
  setOutage(map,null);check();
  setControl(map,panel,false);check();
  assert(Buffer.from(atlas.image.data).equals(Buffer.from(original)),id);
  total+=wired;
}
console.log('Passed wall occlusion, street throw, seasonal fade and circuit restoration on all maps.',total,'candidate lamps.');
