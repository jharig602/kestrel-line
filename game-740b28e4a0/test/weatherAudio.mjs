import assert from 'node:assert/strict';
import { weatherAudio, weatherLevels } from '../client/weatherAudio.js';
import { clearSky, forecast } from '../client/weather.js';
import { makeRng } from '../shared/core/rng.js';

const shower={...clearSky,rain:.96,wind:7,cloud:.91,seconds:4};
const exterior=weatherLevels(shower,false,false);
const interior=weatherLevels(shower,true,false);
const cellar=weatherLevels(shower,true,true);
assert(exterior.sweep>interior.sweep && exterior.sweepHz>interior.sweepHz);
assert(interior.roof>3*exterior.roof && interior.roofHz<exterior.roofHz);
assert(interior.report<exterior.report && interior.reportHz<exterior.reportHz);
for(const key of ['whistle','sweep','roof','report'])assert.equal(cellar[key],0);
assert(cellar.air<interior.air && interior.air<exterior.air);
let low=Infinity,high=0;
for(let seconds=0;seconds<120;seconds+=.2){
  const gale=weatherLevels({...shower,rain:0,wind:12,snow:.99,seconds},false,false);
  assert(Object.values(gale).every(Number.isFinite));
  assert(gale.whistle>exterior.whistle && Math.abs(gale.pan)<=1);
  assert.equal(gale.roof,0);
  low=Math.min(low,gale.whistleHz);high=Math.max(high,gale.whistleHz);
}
assert(high-low>100);

function fakeContext(){
  const sources=[],targets=[];
  function param(){
    const points=[];
    const push=(v,t)=>{assert(Number.isFinite(v)&&Number.isFinite(t));points.push([v,t]);};
    return {points,setValueAtTime:push,linearRampToValueAtTime:push,
      exponentialRampToValueAtTime(v,t){assert(v>0);push(v,t);},
      setTargetAtTime(v,t,ramp){assert(ramp>=.05);push(v,t);targets.push(v);}};
  }
  const node=()=>({connect(n){this.dest=n;},disconnect(){this.dest=null;}});
  return {sources,targets,currentTime:0,
    createGain:()=>({...node(),gain:param()}),
    createBiquadFilter:()=>({...node(),frequency:param(),Q:param()}),
    createStereoPanner:()=>({...node(),pan:param()}),
    createBufferSource(){
      const s={...node(),playbackRate:param(),
        start(at=0,offset=0){assert(offset>=0&&offset<this.buffer.duration);this.at=at;},
        stop(t){assert(t>this.at);this.end=t;}};
      sources.push(s);return s;
    },
    createBuffer(channels,n,rate){
      assert.equal(channels,1);
      const data=new Float32Array(n);
      return {duration:n/rate,getChannelData:()=>data};
    }};
}

// Find a real delayed report on the raid clock, without prescribing a strike.
let event;
for(let seed=0;seed<10&&!event;seed++){
  const sky=forecast({id:'freight'},seed,700);
  for(let seconds=0;seconds<1200;seconds+=.1){
    const sample=sky(seconds);
    if(sample.thunder){
      const flash=sky(seconds-sample.thunder.range/343+.09);
      if(flash.flash>0){event={sample,flash};break;}
    }
  }
}
assert(event&&!event.flash.thunder);
for(const mobile of [true,false]){
  const ac=fakeContext(),rng=makeRng(631);
  const noise=ac.createBuffer(1,88200,44100);
  const data=noise.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=rng.range(-1,1);
  const air=weatherAudio(ac,ac.createGain(),noise,mobile);
  const taps=ac.sources[1].buffer.getChannelData(0);
  const rms=Math.sqrt(taps.reduce((sum,x)=>sum+x*x,0)/taps.length);
  assert(rms>.035&&rms<.11 && taps.every(v=>Math.abs(v)<1));
  assert(taps.byteLength<350000);
  air.ambience(.05);
  for(let i=0;i<600;i++){
    ac.currentTime=i/60;
    air.update(shower,i>=240,i>=420);
  }
  assert(ac.targets.length<(mobile?900:1300),'bounded automation');
  ac.currentTime=10;air.update(event.flash,false,false);
  assert.equal(ac.sources.length,2,'rain, roof, wind and flash share two sources');
  ac.currentTime+=event.sample.thunder.range/343;
  const arrival=ac.currentTime;
  for(let i=0;i<6;i++){
    air.update(event.sample,false,false);ac.currentTime+=.2;
  }
  const roll=ac.sources.slice(2);
  assert.equal(roll.length,mobile?2:3);
  assert.equal(roll[0].at,arrival);
  for(const s of roll){
    const envelope=s.dest.dest.gain.points;
    assert.equal(envelope[0][0],0);assert.equal(envelope.at(-1)[0],0);
    assert(envelope.every(([v,t],i)=>v>=0 && t<s.end && (!i||t>envelope[i-1][1])));
    s.onended();assert.equal(s.dest,null);
  }
  air.ambience(.05);
  air.update(event.sample,true,true);
  ac.currentTime+=.3;air.update(event.sample,false,false);
  assert.equal(ac.sources.length,2+roll.length,'never replay a strike heard below');
}
console.log('Weather audio passed shelter, gust, roof signal, delayed thunder and mobile cost checks.');

// Rain automation throttling must not swallow a one-frame thunder event.
for(const mobile of [false,true]){
  const ac=fakeContext(),noise=ac.createBuffer(1,88200,44100);
  const skyMix=weatherAudio(ac,ac.createGain(),noise,mobile);
  skyMix.update(shower,false,false);
  ac.currentTime=.01;
  skyMix.update(event.sample,false,false);
  assert.equal(ac.sources[2].at,.01);
  const before=ac.targets.length;
  ac.currentTime=.02;
  skyMix.update(event.sample,true,true);
  assert(ac.targets.length>before);
  assert.equal(ac.sources.length,mobile?4:5);
}

// Bound the combined steady wash, including fronts between the gust peaks.
for(let seconds=0;seconds<120;seconds+=.25){
  for(const snow of [0,1]){
    const storm=weatherLevels({...shower,rain:1-snow,snow,wind:14,seconds},false,false);
    assert(storm.air<.14&&storm.sweep<.03&&storm.whistle<.07);
  }
}
