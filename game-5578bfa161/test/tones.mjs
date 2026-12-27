import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { GUNS, shot } from '../client/synth.js';
import { makeRng } from '../shared/core/rng.js';

// A network client only has client/, shared/ and the vendor modules.
for (const root of ['client','shared']) {
  const dir=new URL('../'+root+'/',import.meta.url);
  for(const path of readdirSync(dir,{recursive:true}).filter(p=>p.endsWith('.js'))) {
    const source=readFileSync(new URL(path,dir),'utf8');
    assert.doesNotMatch(source, /(?:from\s*|import\s*\(?\s*)['"][^'"]*\/server\//,path);
  }
}

// First 100 ms, 10 Hz bins. Goertzel integration over each octave, with
// mean level removed so turning one gun up cannot improve the distance.
function energy(a,rate) {
  const n=rate/10;
  return [63,125,250,500,1000,2000,4000,8000].map(hz=>{
    let sum=0;
    for(let k=Math.ceil(hz/Math.SQRT2/10);k<hz*Math.SQRT2/10;k++) {
      const c=2*Math.cos(2*Math.PI*k/n);
      let u=0,v=0;
      for(let i=0;i<n;i++) { const y=a[i]+c*u-v; v=u; u=y; }
      sum+=u*u+v*v-c*u*v;
    }
    return sum;
  });
}
for(const rate of [44100,48000]) {
  const tones={};
  for(const id of Object.keys(GUNS)) {
    const bands=Array(8).fill(0);
    for(const seed of [1,3,71,142,419]) {
      const a=shot(rate,makeRng(seed),id);
      if(id==='rifle-signal') {
        let peak=0;
        for(let i=1;i<a.length;i++) if(Math.abs(a[i])>Math.abs(a[peak])) peak=i;
        assert(peak<=.012*rate);
        assert(a.findIndex(x=>Math.abs(x)>=.4*Math.abs(a[peak]))<=.003*rate);
      }
      energy(a,rate).forEach((v,i)=>bands[i]+=v);
    }
    const db=bands.map(x=>10*Math.log10(x)), mean=db.reduce((a,b)=>a+b)/8;
    tones[id]=db.map(x=>x-mean);
  }
  for(const [id,min] of [['carbine-rime',2],['shotgun-bell',2.7],['rifle-signal',3]]) {
    let nearest=Infinity;
    for(const [other,db] of Object.entries(tones)) if(other!==id) {
      const gap=Math.sqrt(db.reduce((s,v,i)=>s+(v-tones[id][i])**2,0)/8);
      assert(gap>min,id+' too close to '+other+' at '+rate+' Hz, '+gap+' dB');
      nearest=Math.min(nearest,gap);
    }
    console.log(rate,id,'nearest tone distance',nearest.toFixed(2),'dB');
  }
}
console.log('Passed octave separation, Signal onset and browser import boundaries.');
