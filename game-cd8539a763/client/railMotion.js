import {trainAt} from '../shared/world/rail.js';

// Same open coach origin for rendering and audio, even on the reverse siding.
export function coachX(rail,d){
  const {x}=rail.stop,dir=rail.direction;
  const entry=(dir===1?x-rail.from.x:rail.to.x-x)+29;
  const exit=(dir===1?rail.to.x-x:x-rail.from.x)+51;
  return x+d*dir*(d<=0?entry:exit);
}

export function railEar(rail,s,me){
  const d=s.kind==='train'?trainAt(s.now-s.start):null;
  const x=d==null?rail.stop.x:coachX(rail,d);
  const dx=x-me.x,dy=rail.stop.y-me.y,dist=Math.hypot(dx,dy);
  const speed=d==null?0:Math.sqrt(Math.abs(d));
  return {dist,pan:.79*dx/(dist+9),speed};
}
