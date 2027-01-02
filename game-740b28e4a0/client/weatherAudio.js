import {opening,weatherPlayer} from './weatherBeds.js';
import { makeRng } from '../shared/core/rng.js';
import { stormPulse } from './storm.js';

// A subdued, unpitched patter during download or offline play.
function roofBuffer(ac,noise){
  const rate=12000,buffer=ac.createBuffer(1,rate*7,rate);
  const white=noise.getChannelData(0),data=buffer.getChannelData(0),rng=makeRng(35711);
  for(let start=0;start<data.length;start+=rng.int(17,215)){
    let amp=rng.range(.044,.23),read=rng.int(0,white.length-1);
    const decay=rng.range(.986,.996);
    for(let i=0;amp>.001;i++){
      data[(start+i)%data.length]+=amp*Math.min(1,i/31)*white[read++%white.length];
      amp*=decay;
    }
  }
  return buffer;
}

// A pressure front changes pitch and level together. Roof impacts become
// clearer as the direct rain recedes. Only the low air bed reaches a cellar.
export function weatherLevels(sky,inside,below){
  const {gust,whiteout,downpour}=stormPulse(sky);
  const speed=Math.min(1,(sky.wind||0)/13);
  const rain=sky.rain||0, cloud=sky.cloud||0, snow=sky.snow||0;
  // Leave room for short boot transients. Gusts, whistle and rain
  // share headroom as the storm builds instead of peaking independently.
  const bed=.68/(1+.72*speed+.74*speed*speed+.56*downpour+.53*whiteout);
  const drift=Math.sin((sky.seconds||0)*.49+1.21*gust);
  return {
    air:below?.028:bed*(inside?.38:1)*(.108+.159*speed+.164*gust+.074*snow),
    airHz:below?145:(inside?.68:1)*(226+72*cloud+185*gust+61*drift),
    whistle:below?0:bed*(inside?.49:1)*(.046*gust+.18*whiteout)*(.67+.43*gust),
    whistleHz:253+179*gust+82*whiteout+53*drift,
    sweep:below?0:bed*(inside?.18:1)*(.032*rain+.052*downpour+.034*whiteout),
    sweepHz:inside?1240:3550+1680*downpour+970*gust,
    roof:below?0:(inside?.165:.047)*(.35*rain+.65*downpour),
    roofHz:inside?2080+1080*downpour:4160,
    pace:.79+.21*downpour+.089*gust,
    pan:.48*drift*(gust+whiteout*.55),
    report:below?0:inside?.47:1,
    reportHz:below?130:inside?420:4300
  };
}

export function weatherAudio(ac,dest,noise,mobile,load){
  const beds=load&&weatherPlayer(ac,dest,mobile,load);
  const trim=mobile?.63:1;
  function source(buffer){
    const s=ac.createBufferSource();
    s.buffer=buffer;s.loop=true;
    return s;
  }
  function band(input,type,q,hz){
    const filter=ac.createBiquadFilter(), gain=ac.createGain();
    filter.type=type;filter.Q.value=q;filter.frequency.value=hz;
    gain.gain.value=0;
    input.connect(filter);filter.connect(gain);
    return {output:gain,gain:gain.gain,hz:filter.frequency};
  }
  const air=source(noise),taps=source(roofBuffer(ac,noise));
  const wind=band(air,'lowpass',.8,340), howl=band(air,'bandpass',5,320);
  const rain=band(air,'lowpass',-.8,3400),roof=band(taps,'lowpass',-.5,2400);
  const rumble=ac.createGain(),report=band(rumble,'lowpass',-.8,4300);
  const pan=!mobile && ac.createStereoPanner?.();
  for(const layer of [wind,rain,roof,report])layer.output.connect(dest);
  howl.output.connect(pan||dest);
  if(pan)pan.connect(dest);
  air.start();taps.start();
  let nextAir=0,lastRoll=null,active=null,sheltered;
  const move=(param,value,t,s=.29)=>param.setTargetAtTime(value,t,s);
  function ambience(level){
    const t=ac.currentTime;
    beds?.reset();
    nextAir=0;lastRoll=null;
    move(wind.gain,level*(mobile?.55:1),t,1.2);
    move(wind.hz,340,t,.65);
    for(const layer of [rain,roof,howl,report])move(layer.gain,0,t,.105);
    if(active)move(active.gain,0,t,.055);
    active=null;
  }

  // The raid clock has already applied distance / speed of sound. Start
  // only on the arrival event. The filter sweep removes the upper crack
  // first, leaving staggered swells reflected from distant terrain.
  function thunder(t,roll,basin){
    const far=Math.max(0,Math.min(1,(roll.range-215)/2760));
    const rng=makeRng(roll.id+1979);
    const group=ac.createGain();
    group.gain.value=roll.strength;group.connect(rumble);
    active=group;
    const clip=beds?.thunder();
    if(clip){
      const strike=ac.createBufferSource(),wave=band(strike,'lowpass',-.6,365+6600*(1-far)**2);
      strike.buffer=clip;strike.playbackRate.value=rng.range(.94,1.045)-.13*far-.034*basin;
      wave.gain.value=.73-.21*far;
      const side=!mobile&&ac.createStereoPanner?.();
      if(side){side.pan.value=roll.pan||0;wave.output.connect(side);side.connect(group);}
      else wave.output.connect(group);
      strike.onended=()=>{
        strike.disconnect();wave.output.disconnect();if(side)side.disconnect();group.disconnect();
        if(active===group)active=null;
      };
      strike.start(t);
      return;
    }
    let remaining=0;
    function front(delay,hz,endHz,rate,contour){
      const s=source(noise), start=t+delay;
      s.playbackRate.value=rate;
      const wave=band(s,'lowpass',1.3,hz);
      wave.output.connect(group);
      const end=start+contour.at(-1)[0];
      wave.hz.setValueAtTime(hz,start);
      wave.hz.exponentialRampToValueAtTime(endHz,end);
      wave.gain.setValueAtTime(0,start);
      for(const [time,gain] of contour)wave.gain.linearRampToValueAtTime(gain,start+time);
      remaining++;
      s.onended=()=>{
        s.disconnect();wave.output.disconnect();
        if(!--remaining){
          group.disconnect();
          if(active===group)active=null;
        }
      };
      s.start(start,rng.range(0,noise.duration));s.stop(end+.02);
    }
    front(0,1070-786*far,86,1.03,[
      [.026+.094*far,.47-.31*far],[.21,.19-.1*far],[.55,.059],[1.4,0]
    ]);
    const scatter=rng.range(.78,1.19);
    front(.045,181-41*far,41,.82,[
      [.18,.94],[.54,.42],[.93*scatter,.77],[1.47,.35],
      [2.16*scatter,.45],[3.43,.13],[5.45,0]
    ]);
    if(!mobile)front(.37+.32*far+.21*basin,249-48*basin,59,.68,[
      [.37,.34],[.88,.13],[1.58*scatter,.36],[2.7,.15+.06*basin],[4+.38*basin,.09],[5.9+.68*basin,0]
    ]);
  }
  function update(sky,inside,below,district,kind,map,me){
    const t=ac.currentTime;
    const shelter=below ? 2 : inside ? 1 : 0;
    const arrival=sky.thunder && sky.thunder.id!==lastRoll;
    // Do not quantise a short thunder event or a doorway crossing to the
    // mobile weather refresh interval. Steady-state work stays throttled.
    if(t<nextAir && shelter===sheltered && !arrival)return;
    sheltered=shelter;
    nextAir=t+(mobile?.18:.12);
    const mix=weatherLevels(sky,inside,below);
    const leak=inside&&!below?opening(map,me):0;
    const ready=beds?.update(sky,inside,below,kind,leak);
    // Crossfade the synthesis out as each layer arrives. Air remains a
    // quiet low-frequency foundation. Never play snow as a rain shower.
    if(ready?.wind){mix.air*=.21;mix.whistle*=.09;}
    if(ready?.rain||!sky.rain)mix.sweep=0;
    if(ready?.roof||ready?.shelter||!inside)mix.roof=0;
    move(wind.gain,trim*mix.air,t,.42);move(wind.hz,mix.airHz+130*leak,t,.43);
    move(howl.gain,trim*mix.whistle,t,.38);move(howl.hz,mix.whistleHz,t,.37);
    if(pan)move(pan.pan,mix.pan,t,.55);
    move(rain.gain,trim*mix.sweep,t);move(rain.hz,mix.sweepHz,t);
    move(roof.gain,trim*mix.roof,t);move(roof.hz,mix.roofHz,t);
    // Continuously move the read position against the two-second source
    // period without another source, buffer or audible change of pitch.
    move(air.playbackRate,.98+.026*Math.sin(t*.83)+.013*Math.sin(t*1.76),t,.41);
    move(taps.playbackRate,mix.pace,t,.69);
    move(report.gain,trim*mix.report,t,.18);move(report.hz,mix.reportHz,t,.19);
    const roll=sky.thunder;
    if(!roll||roll.id===lastRoll)return;
    lastRoll=roll.id;
    // Scatter the late reflection across the quarry and summit walls.
    if(!below&&!active)thunder(t,roll,Number(district==='quarry'||district==='relay'));
  }
  return {ambience,update};
}
