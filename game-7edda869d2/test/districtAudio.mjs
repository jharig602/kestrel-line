import assert from 'node:assert/strict';
import {mapIds,loadMap} from '../shared/world/maps/index.js';
import {makeRng} from '../shared/core/rng.js';
import {streetSites} from '../client/streetSites.js';
import {fieldLevels} from '../client/fieldAudio.js';
import {landmarks,siteLevel,soundObject,districtAudio} from '../client/districtAudio.js';

const kinds=new Set(['gutter','wings','cart','ember']),rng=makeRng(137);
for(const id of mapIds()){
  const map=loadMap(id);
  assert(landmarks(map).length>0,id);
  for(const p of landmarks(map,streetSites(map))){
    kinds.add(p.kind);
    assert(Number.isFinite(p.x+p.y+p.z));
    assert(siteLevel(map,p,p,{wind:6},false,false,false)>0,id+' '+p.kind);
    assert.equal(siteLevel(map,p,{...p,z:p.z+1},{},false,false,false),0);
    fieldLevels(map,p,{wind:6},false,false);
  }
  if(id==='resort'){
    const me={x:126,y:124};
    assert(fieldLevels(map,me,{},false,false).lap.gain>0);
    assert.equal(fieldLevels(map,me,{climate:{season:'Winter'}},false,false).lap.gain,0);
  }
}
let n=0;
function tone(t,d,f,f2,g){assert(Number.isFinite(t+d+f+f2+g)&&d>0&&f>0&&f2>0&&g>0);n++;}
function hiss(t,d,p){assert(p.a<d);tone(t,d,p.f,p.f2,p.g);}
for(const kind of kinds)for(const mobile of [false,true]){
  n=0;soundObject(kind,0,{},rng,hiss,tone,mobile);
  assert(n>0&&n<=(mobile?5:8),kind);
}
const me={x:1,y:1},map={id:'test'};
const level=(kind,sky={},quiet=false)=>siteLevel(map,{...me,kind},me,sky,false,false,quiet);
assert.equal(level('crow',{},true),0);
assert.equal(level('gull',{rain:1}),0);
assert.equal(level('wire'),0);
assert.equal(level('gutter'),0);
map.outage=true;
assert.equal(level('pa'),0);
const node=()=>({gain:{},pan:{},connect(){},disconnect(){}});
const ac={state:'running',currentTime:0,createGain:node,createStereoPanner:node};
const mixer=districtAudio(ac,{}, {},false,()=>[{...me,kind:'cart',drop:0}],hiss,tone);
const tick=(t,wind)=>{ac.currentTime=t;mixer.update(map,me,{wind},false,false,.85);};
n=0;tick(0,0);assert.equal(n,0);
tick(.4,4);assert.equal(n,8);
tick(.8,4);assert.equal(n,8);
me.pulse=1;tick(1,4);assert.equal(n,10);
mixer.scatter(me,me);mixer.scatter(me,me);assert.equal(n,17);
mixer.reset();mixer.scatter(me,me);assert.equal(n,24);
console.log('District acoustics, weather, power, carts, breath, flock and voice limits passed');
