import assert from 'node:assert/strict';
import {THREE as T,U} from '../client/render/surface.js';
import {stormPulse} from '../client/storm.js';
import {precipitation,weatherGrades} from '../client/render/precipitation.js';
import {forecast,clearSky} from '../client/weather.js';
import {loadMap,mapIds} from '../shared/world/maps/index.js';
for(const id of mapIds()){
 const m=loadMap(id), g=weatherGrades(m);
 const grid=m.land?.heights;
 if(grid){
   assert.equal(g.image.width,m.w+1);assert.equal(g.image.height,m.h+1);
   assert.equal(g.image.data.length,grid.length);
   let error=0;
   for(let i=0;i<grid.length;i++)error=Math.max(error,Math.abs(grid[i]-T.DataUtils.fromHalfFloat(g.image.data[i])));
   assert(error<.018,id+' height error '+error);
 }
 g.dispose();
}
assert.deepEqual(stormPulse(clearSky),{gust:0,whiteout:0,downpour:0,lightning:0});
const mountain=loadMap('relay');
for(const mobile of [true,false]){
 const scene=new T.Scene(),sky=precipitation(scene,mobile),target=new T.Vector3(131,18,22);
 const level={map:mountain,floors:[{lamp:{value:{}}}]};
 sky.reset(level);
 const pass=scene.getObjectByName('Weather');
 assert(!pass.visible && !pass.material.uniforms.terrain.value);
 const skyAt=forecast(mountain,1,780);
 for(let sec=0;sec<900;sec+=.5){
   const w=skyAt(sec),pulse=stormPulse(w);
   assert.deepEqual(pulse,stormPulse({...w}));
   for(const x of Object.values(pulse))assert(x>=0&&x<=1);
   U.uSky.value.set(w.cloud,w.fog,w.rain,w.snow);
   U.uStorm.value.set(w.wet,w.wind,w.flash,0);
   U.uFront.value.set(...Object.values(pulse));
   sky.update(.025,target);
   if(pass.visible)assert(pass.geometry.instanceCount<=(mobile?5700:9500));
 }
 U.uSky.value.set(.9,.2,.88,0);sky.update(.02,target);
 assert(pass.visible);
 const {offset}=pass.material.uniforms;
 const travel=gust=>{
   U.uFront.value.x=gust;
   U.uStorm.value.y=8;
   const start=offset.value;
   sky.update(.025,target);
   return offset.value-start;
 };
 assert(travel(1)>travel(0)*1.3);
 assert.match(pass.material.vertexShader,/edge\*=mix\(1\.,smoothstep\(\.02,\.65,cut\),uIn\)/);
 const grid=pass.material.uniforms.terrain.value;
 assert(grid.image.data.some(x=>T.DataUtils.fromHalfFloat(x)>15));
 sky.update(.02,target,true);assert(!pass.visible);
 sky.reset(level);sky.update(.02,target);
 assert.equal(pass.material.uniforms.terrain.value,grid);
 let disposed=0;grid.addEventListener('dispose',()=>disposed++);
 sky.clear();sky.clear();assert.equal(disposed,1);assert(!pass.visible);
}
console.log('All terrain elevations, mobile and desktop limits, basement, reset, weather clock and texture release passed');
