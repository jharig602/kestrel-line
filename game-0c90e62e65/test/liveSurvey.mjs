import assert from 'node:assert/strict';
import {surveyWeather,surveyField,tintSurvey,liveSurvey} from '../client/ui/liveSurvey.js';
import {surfaceClimate} from '../client/accumulation.js';
import {climate} from '../shared/world/year.js';
import {mapIds,loadMap} from '../shared/world/maps/index.js';

const map={id:'checkpoint',w:3,h:1,floors:[{deck:[1,1,0],surface:[0,1,0],openAir:[1,1,1]}]};
const bare=climate(map.id,183,720);
const conditions=(powder,water=0,name='Clear')=>surveyWeather(map,{
  climate:surfaceClimate({...bare,snow:0,moisture:0},{powder,water}),weather:{name}
});
const field=surveyField(map,{x:0,y:0,w:3,h:1},[111,152,62,255,88,90,91,255,14,48,63,255],3,1);
function grade(state){
  const rgba=new Uint8ClampedArray(field.length);
  tintSurvey(field,rgba,state);
  assert.equal(rgba[11],0,'river is still open');
  return rgba;
}
const dry=grade(conditions(0)),deep=grade(conditions(1));
assert(deep[3]>deep[7]&&deep[7]>dry[7],'pavement stays legible');
assert(grade(conditions(.25))[3]<deep[3]);
assert.deepEqual(grade(conditions(1,0,'Blizzard')),deep,'clear skies retain the pack');
assert.deepEqual(grade(conditions(0)),dry,'thaw removes the pack');
assert(grade(conditions(0,1))[7]>dry[7]);
assert.equal(conditions(.65).key,conditions(.650001).key);
assert.notEqual(conditions(0).key,conditions(.5).key);
assert.equal(surveyWeather(map,null),null);
assert.equal(surveyWeather({id:'practice'},{climate:bare}),null);
for(const id of mapIds()){
  const m=loadMap(id);
  const at=day=>surveyWeather(m,{climate:climate(id,day,780)});
  // The enclosed Depot and Tunnels have no open ground beyond the building.
  if(id==='tunnels'||id==='tram'){assert.equal(at(15),null);continue;}
  assert.equal(new Set([15,105,180,277].map(d=>at(d).key)).size,4,id);
  assert(at(15).snow>at(180).snow);
}
let reads=0,writes=0;
globalThis.document={createElement:()=>({getContext:()=>({
  drawImage(){},getImageData(x,y,w,h){reads++;return {data:new Uint8ClampedArray(4*w*h)};},
  putImageData(){writes++;}
})})};
const chart={x:0,y:0,w:3,h:1,canvas:{}};
const layer=liveSurvey(map);
layer(chart,conditions(1));
liveSurvey(map)({...chart},conditions(1));
layer(chart,conditions(.25));
assert.deepEqual([reads,writes],[1,2]);
layer({...chart,canvas:{}},conditions(.25));
assert.deepEqual([reads,writes],[2,3]);
console.log('Live survey seasons, deposits, water, roads and image invalidation passed.');
