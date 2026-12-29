// Slates on a roof that changes pitch at a specified distance from the
// gutter. The mansard turns a mitred corner, the boathouse ends at a rake.
import {sides} from './blackpineJoinery.js';

export function foldedSlate(skin,{x,z,span,run,bend,at,tint,hip}){
  for(const turn of hip?[false,true]:[false])for(const side of sides){
    const origin=(turn?x:z)+side*(turn?span:run);
    const length=turn?run:span,sign=turn?-side:side;
    const half=v=>hip?length-v+.026*Math.min(1,(run-v)*5):length;
    const point=(u,v,h)=>turn?[origin-side*v,at(v)+h,z+u]:[x+u,at(v)+h,origin-side*v];
    const uv=(u,v)=>[Math.min(3,v,half(v)-Math.abs(u)),turn?1:0];
    for(let v=0;v<run;){
      // Split the crossing course exactly at the change in pitch. Its
      // folding metal cap covers the partial tile.
      const i=Math.floor((origin-side*(v+.00001))/.47);
      const end=Math.min(v<bend?bend:run,side*(origin-(i+(side<0?1:0))*.47));
      const pitch=(at(end)-at(v))/(end-v),norm=Math.hypot(1,pitch);
      const normal=[turn?side*pitch/norm:0,1/norm,turn?0:side*pitch/norm];
      const lip=Math.min(.023+.005*Math.sin(i*7.7),(end-v)*.12);
      for(let j=0;j<8;j++){
        const l=sign*(j*.25-1),r=sign*((j+1)*.25-1);
        const a=l*half(v),b=r*half(v),c=r*half(end),d=l*half(end);
        const colour=tint.map(v=>v*(1+.054*Math.sin(i*12.74+j*17.03)));
        skin.quad(point(a,v,0),point(b,v,0),point(b,v,lip),point(a,v,lip),
          [turn?side:0,0,turn?0:side],[uv(a,v),uv(b,v),uv(b,v),uv(a,v)],colour);
        skin.quad(point(a,v,lip),point(b,v,lip),point(c,end,0),point(d,end,0),normal,
          [uv(a,v),uv(b,v),uv(c,end),uv(d,end)],colour);
        if(c===d)skin.i.length-=3;
      }
      v=end;
    }
  }
}
