import assert from 'node:assert/strict';
import {soundtrack,gainFor} from '../client/score.js';
import {mapIds} from '../shared/world/maps/index.js';
const levels={volume:1,music:.35,soundtrack:1,boss:.17,landscape:1};
const requests=[],started=[],stopped=[],themes=[];
globalThis.document={hidden:false};
let tick;
globalThis.setInterval=fn=>{tick=fn;};
globalThis.fetch=async (url,{signal})=>{
  requests.push({url,signal});
  return {ok:true,arrayBuffer:async()=>url};
};
globalThis.Audio=class {
  play(){themes.push(this.src);return Promise.resolve();}
  pause(){} removeAttribute(){} load(){}
};
const node={connect(){},disconnect(){}};
const ac={currentTime:0,
  createGain:()=>({...node,gain:{value:1,cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){}}}),
  createMediaElementSource:()=>node,
  createBufferSource:()=>({...node,start(){started.push(this.buffer);},stop(){stopped.push(this.buffer);}}),
  decodeAudioData:async url=>url
};
const score=soundtrack(ac,node,levels);
const settle=()=>new Promise(r=>setImmediate(r));
score.select('lobby');await settle();
score.select('deploy');await settle();
score.select('raid');
ac.currentTime=.14;tick();
assert.deepEqual(stopped.sort(),started.slice().sort());
assert.equal(stopped.length,2);
score.select('deploy');score.select('raid');
assert.ok(requests.at(-1).signal.aborted);
await settle();assert.equal(started.length,2);
for(const map of mapIds()){
  assert.equal(gainFor(map,levels),0);
  score.select(map);score.select('raid');score.levelsChanged();tick();
}
assert.equal(requests.length,3);assert.deepEqual(themes,[]);
score.lair('boss');await settle();
assert.equal(themes.length,1);assert.match(themes[0],/theme-boss\.mp3$/);
score.select('extracted');await settle();
assert.match(started.at(-1),/extracted\.mp3$/);
score.select('raid');ac.currentTime+=.15;tick();
assert.equal(stopped.length,3);
console.log('Silent map transitions, deployment cancellation, event and result channels passed');
