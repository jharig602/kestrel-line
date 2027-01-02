import {MAT,isSolid} from '../shared/sim/materials.js';
import {indoors} from '../shared/world/floors.js';
import {DECK} from '../shared/sim/deck.js';
import {stormPulse} from './storm.js';

// Look a few metres down open paths on the listener's floor. Closed
// shutters and walls block the gust. A closed pane passes a softer rush.
export function opening(map,me){
  const f=map?.floors?.[me?.z??0];
  if(!f?.walls?.cells||!f.surface||!me)return 0;
  let leak=0;
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    for(let i=0;i<=5;i++){
      const x=Math.floor(me.x)+dx*i,y=Math.floor(me.y)+dy*i;
      if(x<0||y<0||x>=f.w||y>=f.h)break;
      const k=y*f.w+x,m=f.walls.cells[k],reach=1-i/6;
      if(m===MAT.GLASS)leak=Math.max(leak,.38*reach);
      if(isSolid(m))break;
      if(!indoors(f,x,y,f.w)&&f.deck?.[k]!==DECK.NONE){leak=Math.max(leak,reach);break;}
    }
  }
  return leak;
}

// Source levels differ by material. Keep the narrow, close sounds of drops
// on sheet metal out of sheltered rooms. Snow on the roof damps impacts.
export function weatherBeds(sky,inside,below,roofKind,leak=0){
  const {gust,whiteout,downpour}=stormPulse(sky);
  const wind=Math.min(1,(sky.wind||0)/13);
  const rain=Math.min(1,sky.rain||0);
  const cover=Math.min(1,sky.deposits?.powder||0);
  const canopy=roofKind==='canopy',buried=roofKind==='storey';
  const under=inside||canopy;
  const impact=(.49*rain+.51*downpour)*(1-.64*cover)*(1-.23*(sky.snow||0));
  const exposure=below?0:buried?.22:canopy?.72:1;
  const intensity=(.026+.044*wind+.061*gust+.022*whiteout)*(1-.28*rain);
  return {
    wind:below?0:intensity*(inside?(buried?.27:.42)+.47*leak:1),
    rain:below?0:(.07*rain+.07*downpour)*(inside?(buried?.07:.16)+.38*leak:canopy?.59:1),
    roof:under&&(roofKind==='steel'||canopy)?.118*exposure*impact:0,
    shelter:inside&&!canopy&&roofKind!=='steel'?.103*exposure*impact:0,
    // Dry snow has no impact layer. Gusts still pass through the building.
    windHz:inside?(buried?360:560)+2500*leak:10500
  };
}

// Some MP3 decoders expose padding and others trim it. Make the join
// inside the decoded recording, away from both ends, on both channels.
export function joinBed(buffer){
  const pad=Math.round(buffer.sampleRate*.09),n=Math.round(buffer.sampleRate*.32);
  const end=buffer.length-pad-n;
  for(let ch=0;ch<buffer.numberOfChannels;ch++){
    const x=buffer.getChannelData(ch);
    for(let i=0;i<n;i++){
      const a=i/(n-1)*Math.PI/2;
      x[pad+i]=Math.cos(a)*x[end+i]+Math.sin(a)*x[pad+i];
    }
  }
  return {start:pad/buffer.sampleRate,end:end/buffer.sampleRate};
}

export async function loadWeather(ac,name){
  const res=await fetch(new URL('./weather-'+name+'.mp3',import.meta.url));
  if(!res.ok)throw Error('Weather audio unavailable');
  return ac.decodeAudioData(await res.arrayBuffer());
}

export function weatherPlayer(ac,dest,mobile,load){
  const cache=new Map(),playing=new Map();
  const trim=mobile?.69:1;
  function request(name){
    if(cache.has(name))return cache.get(name);
    cache.set(name,null);
    load(ac,name).then(buffer=>{
      if(buffer.duration<2)return;
      cache.set(name,{buffer,...(name==='thunder'?{}:joinBed(buffer))});
    }).catch(()=>{}); // The live synthesis keeps playing if a download fails.
    return null;
  }
  function reset(){
    for(const v of playing.values()){
      v.gain.gain.setTargetAtTime(0,ac.currentTime,.055);
      v.source.stop(ac.currentTime+.36);
    }
    playing.clear();
  }
  function update(sky,inside,below,kind,leak){
    const levels=weatherBeds(sky,inside,below,kind,leak),t=ac.currentTime;
    const ready={};
    if(!below&&(sky.rain>.06||sky.cloud>.67||sky.flash))request('thunder');
    for(const name of ['wind','rain','roof','shelter']){
      const level=levels[name];
      let v=playing.get(name);
      if(!v&&level<.0005)continue;
      if(!v){
        const clip=request(name);
        if(!clip)continue;
        const source=ac.createBufferSource(),gain=ac.createGain(),filter=ac.createBiquadFilter();
        source.buffer=clip.buffer;source.loop=true;
        source.loopStart=clip.start;source.loopEnd=clip.end;
        gain.gain.value=0;filter.type='lowpass';filter.Q.value=-2;
        source.connect(filter);filter.connect(gain);gain.connect(dest);
        source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();};
        source.start(t,clip.start+Math.random()*(clip.end-clip.start));
        v={source,gain,filter,last:t};playing.set(name,v);
      }
      if(level>0)v.last=t;
      else if(t-v.last>2.7){v.source.stop(t);playing.delete(name);continue;}
      ready[name]=true;
      const hz=name==='wind'?levels.windHz:inside&&name==='rain'?1460+2000*leak:
        kind==='storey'?830:name==='roof'?3950+2250*(sky.freezingRain||0):10500;
      v.filter.frequency.setTargetAtTime(hz,t,.18);
      v.gain.gain.setTargetAtTime(trim*level,t,.26);
      const contact=name==='roof'||name==='shelter'?.10*(sky.freezingRain||0)-.06*(sky.snow||0):0;
      const drift=contact+.019*Math.sin(t*.29+name.length)+.014*Math.sin(t*.77);
      v.source.playbackRate.setTargetAtTime(.98+drift+.046*(name==='rain'?sky.rain||0:Math.min(1,(sky.wind||0)/14)),t,.74);
    }
    return ready;
  }
  return {reset,update,thunder:()=>request('thunder')?.buffer};
}
