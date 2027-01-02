// Exercise the browser's actual wound scheduler in isolation. The server
// test covers delivery but never touches the decoder's shared buffer.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {WOUND} from '../shared/sim/sound.js';

const code=readFileSync(new URL('../client/audio.js',import.meta.url),'utf8');
const source=code.slice(code.indexOf('function voice('),code.indexOf('function strike('));
const bank={duration:5},dest={},calls=[],fallback=[];
const ac={currentTime:12,createBufferSource:()=>({
  playbackRate:{},
  connect(node){assert.equal(node,dest);},
  start(t,offset,length){
    assert.equal(this.buffer,bank);
    assert.equal(t,ac.currentTime);
    assert(offset>=0&&offset+length<=bank.duration);
    calls.push({offset,length,rate:this.playbackRate.value});
  }
})};
const {wounded,decode}=runInNewContext(
  '"use strict";\n'+source+'\n({wounded,decode:buffer=>{wounds=buffer;}})',
  {ac,WOUND,play:(...args)=>fallback.push(args),Math:{floor:Math.floor,random:()=>0}}
);
// A cue can arrive before the first successful decode.
wounded(WOUND.BREATH|WOUND.SELF,dest);
assert.equal(fallback.length,1);
assert.equal(fallback[0][0],'soft');
assert.equal(fallback[0][1],dest);
decode(bank);
for(let i=0;i<12;i++){
  const self=i%2?WOUND.SELF:0;
  for(const type of [WOUND.GRUNT,WOUND.BREATH]){
    wounded(type|self,dest);
    const {offset,length,rate}=calls.at(-1);
    const bleed=type===WOUND.BREATH;
    assert.equal(length,bleed ? .8 : .45);
    assert.equal(offset,(bleed?1.8:0)+(i%4)*length);
    assert(rate>=(bleed ? .94 : .89)&&rate<=(bleed ? 1.03 : 1.07));
    if(i)assert.notEqual(offset,calls.at(-3).offset);
  }
}
assert.equal(calls.length,24);
assert.equal(fallback.length,1);
console.log('Early wound fallback, decoded bank, independent takes, slot lengths and playback rates passed');
