import assert from 'node:assert/strict';
import { reportSpace, wallReturns } from '../client/gunSpace.js';
import { WEAPONS } from '../shared/items/weapons.js';
import { reportMix } from '../client/reports.js';
import { GUNS, shot, hushed } from '../client/synth.js';
import { makeRng } from '../shared/core/rng.js';
const ear={x:0,y:0,z:0},outside={inside:false,blocked:false};
const mix=(distance,direction,spot=outside)=>reportSpace({x:distance,y:0,z:0,direction},ear,spot,outside,.82,1,false);
const far=mix(120), open=mix(20), wall=mix(20,1,{...outside,blocked:true});
assert.equal(mix(0).delay,0);
assert(far.delay>open.delay && far.direct<open.direct);
assert(wall.direct<open.direct && wall.wet<open.wet && wall.cutoff<open.cutoff);
assert(mix(20,1).direct>mix(20,0).direct && mix(20,0).direct>mix(20,-1).direct);
assert.equal(mix(20,0).direct,open.direct);
for(const mobile of [false,true]) {
  const local=room=>reportSpace(ear,ear,room,room,1,1,mobile);
  assert(local({room:1,inside:true}).direct>local(outside).direct);
  const taps=[];
  const node=()=>({connect(){},frequency:{},Q:{},pan:{},gain:{}});
  const ac={createGain:node,createStereoPanner:node,createBiquadFilter:node,
    createDelay(max){let delayTime={};taps.push(delayTime);return {...node(),delayTime}}};
  wallReturns(ac,node(),node(),Array(8).fill({delay:.02,pan:.9,gain:.2}),mobile,1);
  assert.equal(taps.length,mobile?2:3);
  assert(taps.every(t=>t.value===.02));
}
for(const w of Object.values(WEAPONS)) {
  const spec=GUNS[w.id];assert(spec);
  for(const fn of [shot,hushed]){
    const samples=fn(44100,makeRng(109),w.id);
    assert(samples.every(v=>Number.isFinite(v)&&Math.abs(v)<1),w.id);
  }
  assert.notEqual(reportMix(w,spec.burn,0,1,false).start,reportMix(w,spec.burn,1,1,false).start);
}
console.log('Gunshot mix, room pressure, stereo reflection limits, distance and procedural voices passed.',Object.keys(WEAPONS).length);
