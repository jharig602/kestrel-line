import assert from 'node:assert/strict';
import { makeRng } from '../shared/core/rng.js';
import { MAT } from '../shared/sim/materials.js';
import { bootContact } from '../client/bootAudio.js';
import { fieldLevels, fieldAudio, fieldTexture } from '../client/fieldAudio.js';

const w=80,h=70, cells=new Uint8Array(w*h);
for(let y=0; y<h; y++) {
  cells[y*w]=MAT.VOID;
  for(let x=35; x<=42; x++) cells[y*w+x]=MAT.VOID;
  for(let x=10; x<26; x+=3) cells[y*w+x]=MAT.TREE;
}
const map={id:'checkpoint',w,h,floors:[{walls:{cells}}],land:{}};
const winter={climate:{season:'Winter',sun:{daylight:1}}};
const summer={climate:{season:'Summer',degrees:17,sun:{daylight:0}}};
const me={x:26,y:33};
const left=fieldLevels(map,me,winter,false,false);
assert(left.river.gain>0 && left.river.pan>0 && left.pine.pan<0);
assert(left.crow.gain>0 && !left.insects.gain);
assert(fieldLevels(map,{x:47,y:32},winter,false,false).river.pan<0);
assert.equal(fieldLevels(map,{x:1,y:32},winter,false,false).river.gain,0);
assert(fieldLevels(map,me,winter,true,false).river.gain < .2*left.river.gain);
assert.equal(fieldLevels(map,me,winter,true,true).river.gain,0);
assert.equal(fieldLevels(map,me,{...winter,snow:1},false,false).crow.gain,0);
const night=fieldLevels(map,me,summer,false,false);
assert(night.insects.gain>0 && !night.crow.gain);
const mine={...map,id:'tunnels',zones:[{id:'pump-hall',x0:18,x1:33,y0:24,y1:42,z:0}]};
const tunnel=fieldLevels(mine,me,winter,true,true);
assert(tunnel.fan.gain && tunnel.drip.gain && !tunnel.pine.gain && !tunnel.crow.gain);
const relay={...map,id:'relay',land:{props:[{type:'transformer',x:31,y:33}]}};
assert(fieldLevels(relay,me,winter,false,false).fan.pan>0);

const rng=makeRng(819);
for(const mobile of [false,true]){
  const sources=[];
  const node=()=>({connect(){},disconnect(){}});
  const param=()=>({setTargetAtTime(v,t){assert(Number.isFinite(v+t));this.value=v;}});
  const ac={
    currentTime:0,createGain:()=>({...node(),gain:param()}),
    createStereoPanner(){assert(!mobile);return {...node(),pan:param()};},
    createBuffer:(_channels,n,rate)=>({duration:n/rate,copyToChannel(){}}),
    createBufferSource(){
      const src={...node(),start(){this.started=true;},stop(t){this.stopAt=t;}};
      sources.push(src);return src;
    }
  };
  const field=fieldAudio(ac,node(),mobile);
  field.update(map,me,winter,false,false);
  assert(!sources.length); // never synthesize a missing texture on the frame thread
  let bytes=0;
  for(const [key,fn,[kind]] of field.jobs){
    assert.equal(fn,'field');
    const x=fieldTexture(kind,rng);
    const rms=Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length);
    assert(Math.abs(1-rms)<.00001 && x.every(v=>Math.abs(v)<12));
    field.put(key,x); bytes+=x.byteLength;
  }
  assert(bytes<1024*1024);
  ac.currentTime=5;
  field.update(map,me,winter,false,false);
  assert.equal(sources.length,2);
  field.heard(5);
  ac.currentTime=15;
  field.update(map,me,winter,false,false);
  assert.equal(sources.length,2);
  ac.currentTime=29;
  field.update(map,me,winter,false,false);
  assert.equal(sources.length,3);
  assert(!sources.at(-1).loop);
  field.reset();
  assert(sources.every(s=>s.started && s.stopAt>29 && s.stopAt<29.5));
  ac.currentTime=37;
  field.update(mine,me,winter,true,true);
  assert.equal(sources.length,5);
  field.reset();
  assert(sources.every(s=>s.stopAt<37.5));
}

for(const surface of ['road','grass','snow','wood','gravel','metal','tile','rock']){
  const hits=(wet,run)=>{
    const pulses=[];
    bootContact(surface,.32,1,null,wet,run,(t,d,opt)=>pulses.push({t,d,...opt}),()=>{});
    assert.equal(pulses[0].t,1);
    assert(pulses[1].t>1.025 && pulses[1].t<1.08);
    assert(pulses.every(p=>Number.isFinite(p.g+p.f+p.t+p.d) && p.t+p.d < 1.23));
    return pulses.length;
  };
  assert.equal(hits(1,false)-hits(0,false),surface==='snow'?0:1);
  assert.equal(hits(1,true)-hits(1,false),1);
}
console.log('Field audio passed source placement, seasons, shot suppression, reset, phone cost and eight boot surfaces.');

const mall={...map,id:'mall',zones:[{id:'iceplant',x0:20,x1:32,y0:25,y1:37,z:2}]};
assert.equal(fieldLevels(mall,{...me,z:0},winter,true,false).fan.gain,0);
assert(fieldLevels(mall,{...me,z:2},winter,true,true).fan.gain>0);
assert.equal(fieldLevels(relay,{...me,z:1},winter,true,false).fan.gain,0);
