import assert from 'node:assert/strict';
import { presets, readUpscaling, renderRatio, samplingPreview, setDisplayBounds, sourceSize, setUpscaling, upscaling } from '../client/upscaling.js';

const sizes={
  off:[1920,1080],native:[1920,1080],
  ss125:[2400,1350],ss150:[2880,1620],ss200:[3840,2160],
  smartnative:[1920,1080],smartquality:[1280,720],smartbalanced:[1129,635],smartperformance:[960,540],
  ultra:[1477,831],quality:[1280,720],
  balanced:[1129,635],performance:[960,540]
};
assert.deepEqual(presets.map(([name])=>name),Object.keys(sizes));
for(const [mode,expected] of Object.entries(sizes)){
  const pref=readUpscaling({mode,ratio:500,strength:0});
  assert.equal(pref.mode,mode);
  assert.equal(pref.strength,0);
  assert.deepEqual([1920,1080].map(n=>sourceSize(n,pref.ratio)),expected);
  assert.equal(sourceSize(1,pref.ratio),['ss150','ss200'].includes(mode)?2:1);
}
assert.equal(sourceSize(313,2),157);
// Never allocate a supersampling target larger than the renderer supports.
// The user's requested mode survives a temporary window size change.
assert.equal(renderRatio(.5,1920,1080,4096),.5);
assert.equal(renderRatio(.5,2560,1440,8192),1/1.5);
assert.equal(renderRatio(.5,1440,2560,3500),1/1.25);
assert.equal(renderRatio(.5,3840,2160,8192),1);
assert.equal(renderRatio(.5,1920,1080,2048),1);
assert.equal(renderRatio(1/1.25,1920,1080,8192),1/1.25);
assert.equal(renderRatio(1.3,3840,2160,4096),1.3);
assert.equal(renderRatio(.5,1920,1080,4096,3500000),1/1.25);
setDisplayBounds(2560,1440,4096);
assert.deepEqual(samplingPreview(.5),{width:3840,height:2160,scale:1.5,limited:true});
setDisplayBounds(1920,1080,4096);
assert.deepEqual(samplingPreview(.5),{width:3840,height:2160,scale:2,limited:false});
for(const saved of [undefined,null,'bad',{mode:'invalid',strength:101}]){
  assert.deepEqual(readUpscaling(saved),{mode:'off',ratio:1,smart:false,strength:50});
}
const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
const original={...upscaling};
try{
  const store=new Map();
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)
  }});
  setUpscaling('quality',75);
  assert.deepEqual(upscaling,{mode:'quality',ratio:1.5,smart:false,strength:75});
  const afterReload=await import('../client/upscaling.js?reload');
  assert.deepEqual(afterReload.upscaling,upscaling);
  setUpscaling('ss150',50);
  assert.deepEqual((await import('../client/upscaling.js?ss')).upscaling,
    {mode:'ss150',ratio:1/1.5,smart:false,strength:50});
  store.set('kestrel.fsr1','{');
  const broken=await import('../client/upscaling.js?malformed');
  assert.equal(broken.upscaling.mode,'off');
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw Error('blocked')}});
  setUpscaling('native',25);
  assert.equal(upscaling.mode,'native');
}finally{
  Object.assign(upscaling,original);
  if(previous)Object.defineProperty(globalThis,'localStorage',previous);
  else delete globalThis.localStorage;
}
console.log('FSR 1 and supersampling presets, source dimensions, storage and fallback preferences passed.');
