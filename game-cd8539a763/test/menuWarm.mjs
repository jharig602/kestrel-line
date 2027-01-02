import assert from 'node:assert/strict';
import { shelterRenderer } from '../client/render/shelter.js';
import { newProfile } from '../server/profiles.js';
import { mapDef, loadMap } from '../shared/world/maps/index.js';
import { survey } from '../client/ui/recon.js';

globalThis.innerWidth=1280;
const p=newProfile('Test');
let passes=0;
const bake=async (gl,levels,width,current)=>{
  passes++;
  assert(current());
  assert(levels.grounds);
  return {result:{width,height:width/2},points:{stove:[50,50]},
    projection:{origin:[100,100],south:[0,1],up:[0,-1],frame:90}};
};
const shelter=shelterRenderer(null,bake);
const canvas={isConnected:true,getContext:()=>({drawImage(){}})};
const show=()=>shelter(canvas,p,()=>{});
const initial=shelter.warm(p);
assert.equal(shelter.warm(p),initial);
const open=show();
shelter.cancelWarm(); // a click adopted that frame
assert((await open).stove);
assert.equal(passes,1);
p.money++;
await show();
assert.equal(passes,1);
p.stations.stove=1;
const stale=shelter.warm(p);
p.stations.stove=2;
await show();
assert.equal(await stale,null);
assert.equal(passes,2);
globalThis.innerWidth=844;
const hidden=shelter.warm(p);
shelter.cancelWarm();
assert.equal(await hidden,null);
assert.equal(passes,2);
await show();
assert.equal(passes,3);
canvas.isConnected=false;
assert.equal(await show(),null);
let attempts=0;
const retry=shelterRenderer(null,(...args)=>{
  if(!attempts++) throw Error('Context lost');
  return bake(...args);
});
await assert.rejects(retry.warm(p),/Context lost/);
assert((await retry.warm(p)).result);
let requests=0,decodes=0;
globalThis.Image=class {
  set src(url){requests++;this.naturalWidth=(map.w+32)*8;this.naturalHeight=(map.h+32)*8;this.onload();}
  async decode(){decodes++;}
};
const map=mapDef('mall'), first=survey(map);
assert(await first.ready);
assert.equal(survey(loadMap('mall')),first);
assert.equal(requests,1);
assert.equal(decodes,1);
console.log('Menu cache passed for early clicks, upgrades, resize, cancellation, retry and map reuse.');

// A foreground click reuses the prepared terrain only while its surface
// is still recent. The age is based on server time, including offline saves.
const dated=shelterRenderer(null,bake);
const firstFrame=dated.warm(p,0);
await firstFrame;
assert.equal(dated.warm(p,599999),firstFrame);
const refreshed=dated.warm(p,600000);
assert.notEqual(refreshed,firstFrame);
await refreshed;
