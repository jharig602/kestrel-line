import assert from 'node:assert/strict';
import { presets, readUpscaling, sourceSize, setUpscaling, upscaling } from '../client/upscaling.js';

const sizes={
  off:[1920,1080],native:[1920,1080],ultra:[1477,831],quality:[1280,720],
  balanced:[1129,635],performance:[960,540]
};
assert.deepEqual(presets.map(([name])=>name),Object.keys(sizes));
for(const [mode,expected] of Object.entries(sizes)){
  const pref=readUpscaling({mode,ratio:500,strength:0});
  assert.equal(pref.mode,mode);
  assert.equal(pref.strength,0);
  assert.deepEqual([1920,1080].map(n=>sourceSize(n,pref.ratio)),expected);
  assert.equal(sourceSize(1,pref.ratio),1);
}
assert.equal(sourceSize(313,2),157);
for(const saved of [undefined,null,'bad',{mode:'invalid',strength:101}]){
  assert.deepEqual(readUpscaling(saved),{mode:'off',ratio:1,strength:50});
}
const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
const original={...upscaling};
try{
  const store=new Map();
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
    setItem:(k,v)=>store.set(k,v),getItem:k=>store.get(k)
  }});
  setUpscaling('quality',75);
  assert.deepEqual(upscaling,{mode:'quality',ratio:1.5,strength:75});
  const afterReload=await import('../client/upscaling.js?reload');
  assert.deepEqual(afterReload.upscaling,upscaling);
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
console.log('FSR 1 presets, source dimensions, storage and fallback preferences passed.');
