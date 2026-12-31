// The same air mass drives the light, trees, sound and precipitation. All
// inputs belong to the raid clock, including the delayed thunder report.
const sat=x=>Math.min(1,Math.max(0,x));
function ramp(lo,hi,x){
  const f=sat((x-lo)/(hi-lo));
  return f*f*(3-2*f);
}
export function stormPulse(sky){
  const t=sky.seconds||0;
  const wind=sky.wind||0;
  const front=.5+.27*Math.sin(.337*t+.58*Math.sin(t*.071))+
    .155*Math.sin(.79*t+.8)+.075*Math.sin(t*1.73+1.9);
  const gust=ramp(1.6,11.8,wind)*(.43+.57*front);
  const whiteout=ramp(.39,.93,sky.snow||0)*ramp(3.2,8.4,wind)*(.46+.54*gust);
  const downpour=ramp(.05,.97,sky.rain||0)*(.70+.20*front+.10*gust);
  // The forecast provides a single soft sheet flash. Avoid repeating
  // strobes when the flash falls between two low frame rate updates.
  return {gust,whiteout,downpour,lightning:sat((sky.flash||0)*1.72)};
}
