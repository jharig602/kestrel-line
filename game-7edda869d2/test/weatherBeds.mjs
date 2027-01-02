import assert from 'node:assert/strict';
import {opening,weatherBeds,weatherPlayer,joinBed} from '../client/weatherBeds.js';
import {forecast} from '../shared/world/weather.js';
import {MAT} from '../shared/sim/materials.js';
import {DECK} from '../shared/sim/deck.js';
import {settle} from '../client/accumulation.js';
import {SURFACES} from '../shared/world/floors.js';
import {readFile} from 'node:fs/promises';

const run=forecast({id:'checkpoint'},0,0,0);
const frozen=run(199260),mixed=run(199380);
assert.equal(frozen.name,'Freezing rain');
assert.equal(mixed.name,'Rain and snow');
assert.ok(mixed.rain>0&&mixed.snow>0);
assert.ok(frozen.freezingRain>0&&frozen.climate.degrees<=0);
assert.equal(run(199260,undefined,true).freezingRain,frozen.freezingRain);
assert.ok(settle({water:0,powder:.5},frozen,20).powder>=.5);
const dry={wind:12,rain:0,snow:1},wet={wind:12,rain:1,snow:0};
for(const kind of ['canopy','shelter','steel','storey']){
  const m=weatherBeds(dry,true,false,kind);
  assert.equal(m.rain+m.roof+m.shelter,0);
  assert.ok(m.wind>0);
  for(const sky of [wet,frozen,mixed]){
    const room=weatherBeds(sky,true,false,kind);
    assert.ok(room.roof+room.shelter>0);
    assert.ok(room.roof===0||room.shelter===0);
    const below=weatherBeds(sky,true,true,kind);
    assert.equal(below.rain+below.shelter+below.roof,0);
  }
}
const hall=weatherBeds(wet,true,false,'shelter'),outside=weatherBeds(wet,false,false);
const near=weatherBeds(wet,true,false,'shelter',.8);
assert.ok(hall.wind<near.wind&&near.wind<outside.wind);
assert.ok(hall.windHz<near.windHz&&near.windHz<outside.windHz);
assert.ok(hall.shelter>weatherBeds(wet,true,false,'storey').shelter);
assert.equal(outside.shelter+outside.roof,0);

const cells=new Uint8Array(49),floor={w:7,h:7,surface:new Uint8Array(49).fill(SURFACES.indexOf('wood')),
  deck:new Uint8Array(49).fill(DECK.SOLID),walls:{cells}};
const leak=()=>opening({floors:[floor]},{x:3.5,y:3.5,z:0});
floor.surface[26]=SURFACES.indexOf('road');
const door=leak();cells[25]=MAT.GLASS;
assert.ok(leak()>0&&leak()<door);
cells[25]=MAT.SHEET;assert.equal(leak(),0);

function clip(){
  const data=Float32Array.from({length:5000},(_,i)=>Math.sin(i*.7));
  return {numberOfChannels:1,getChannelData:()=>data,sampleRate:1000,length:5000,duration:5};
}
const x=clip(),join=joinBed(x);
assert.ok(Math.abs(x.getChannelData(0)[Math.round(join.start*1000)]-x.getChannelData(0)[Math.round(join.end*1000)])<1e-6);
const param=()=>({setTargetAtTime(n){assert(Number.isFinite(n));this.value=n;}});
const node=()=>({connect(){},disconnect(){},gain:param(),frequency:param(),Q:param()});
for(const mobile of [false,true]){
  const sources=[],requested=[];
  const ac={currentTime:0,createGain:node,createBiquadFilter:node,createBufferSource(){
    const s={...node(),playbackRate:param(),start(t,offset){assert(offset>=this.loopStart&&offset<this.loopEnd);},stop(){this.stopped=true;}};
    sources.push(s);return s;
  }};
  const player=weatherPlayer(ac,node(),mobile,async(_,name)=>{requested.push(name);return clip();});
  const tick=(sky,kind)=>player.update(sky,true,false,kind,0);
  tick(dry,'steel');await Promise.resolve();tick(dry,'steel');
  assert.deepEqual(requested,['wind']);
  tick(wet,'steel');await Promise.resolve();tick(wet,'steel');
  assert.ok(player.thunder());
  tick(wet,'storey');await Promise.resolve();tick(wet,'storey');
  assert.equal(new Set(requested).size,5);
  ac.currentTime=4;tick(dry,'steel');
  assert.equal(sources.filter(s=>!s.stopped).length,1);
  player.reset();assert(sources.every(s=>s.stopped));
  for(const name of requested){
    const bytes=await readFile(new URL('../client/weather-'+name+'.mp3',import.meta.url));
    assert(bytes.length>30000&&bytes.length<250000);
  }
}
console.log('Checked weather playback, precipitation phases, roof isolation, doors, loops and voice retirement.');
