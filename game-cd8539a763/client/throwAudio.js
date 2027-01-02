// Short, procedural handling sounds. Times are relative to actual release
// or contact, independent of fuse time, game speed and network latency.
import { CONTACT } from '../shared/sim/sound.js';

export function release(hiss,tone,t,out) {
  const k=.95+.1*Math.random();
  // Pin scrape, ring against the casing and the sharper lever snap.
  hiss(t,.05,{type:'bandpass',f:2100,f2:4900,q:1.3,g:.28},out);
  tone(t+.009,.066,3190*k,3100*k,.048,out);
  tone(t+.032,.055,2260*k,2240*k,.065,out);
  hiss(t+.048,.036,{type:'highpass',f:3400,g:.32},out);
  tone(t+.048,.044,860*k,620*k,.103,out);
  // Sleeve following the hand through the throw.
  hiss(t+.012,.19,{type:'bandpass',f:1680,f2:320,q:.72,g:.48,a:.052},out);
}

export function contact(hiss,tone,t,out,tag,material) {
  const object=tag&7, can=object===CONTACT.CAN, gear=object===CONTACT.GEAR;
  const soft=object===CONTACT.SOFT || material==='snow' || material==='grass';
  const wood=material==='wood', gravel=material==='gravel';
  const k=.94+.12*Math.random();
  if (tag&CONTACT.WALL) {
    hiss(t,.055,{type:'bandpass',f:2900,f2:940,q:.8,g:.48},out);
    tone(t,.08,560*k,210*k,.17,out);
    t+=.061;
  }
  if (soft) {
    const cloth=object===CONTACT.SOFT, damp=material==='snow' ? .5 : .76;
    tone(t,.12,cloth?105:165,63,.16*damp,out);
    hiss(t,.17,{f:cloth?880:material==='snow'?1280:2010,f2:370,g:.65*damp,a:.005},out);
    if (!cloth) hiss(t+.025,.075,{type:'bandpass',f:2800,f2:1230,g:.13*damp},out);
    return;
  }
  // One solid contact followed by decreasing chatter as it settles.
  const pitch=gear?350:can?1140:670;
  const ring=material==='metal'?1640:material==='tile'?2510:wood?238:0;
  const taps=object===CONTACT.DROP || gear ? [1,.24] : can ? [1,.42,.21,.1] : [1,.36,.13];
  let at=t;
  for (const gain of taps) {
    tone(at,.084,pitch*k,pitch*k*.78,.12*gain,out);
    hiss(at,.056,{type:'bandpass',f:wood?1330:3540,f2:800,q:.84,g:.42*gain},out);
    if (ring) tone(at,wood?.11:.165,ring*k,ring*k*.985,.068*gain,out);
    at+=.09*k*Math.sqrt(gain);
  }
  tone(t,.108,gear?173:251,gear?69:105,.18,out);
  if (gravel) hiss(t+.01,.2,{type:'highpass',f:2900,f2:950,g:.136,a:.012},out);
}
