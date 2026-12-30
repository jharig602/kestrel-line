// Survey Cabin. Timber weatherboard, a sun hood over the drawing room,
// and a braced observation platform carrying a small sighting instrument.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,can,iron,cream,frost,sunshade} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel,millRidge} from './millJoinery.js';
const cedar='#88553a',wood='#b17c51',paint='#e1d1aa',fern='#314e43',yellow='#f2a425';
function observation(a,h){
  const {model,x,z}=a,b=model.bits,H=millRidge(a,h,.279,'#524e47',fern,cedar),Z=z-1.195;
  for(const k of sides){
    for(const j of sides){
      const U=x+2.467*k,V=Z+1.89*j;
      box(b,U,H-.773,V,.233,2.263,.242,fern);
      b.limb([U,H-.619,V],[U,H+.264,Z-1.89*j],.115,iron);
    }
    for(const Y of [H+.911,H+1.478]){
      box(b,x+2.467*k,Y,Z,.096,.085,3.882,paint);
      box(b,x,Y,Z+k*1.89,5.001,.085,.093,paint);
    }
  }
  box(b,x,H+.187,Z,5.285,.255,4.201,fern);
  for(let i=-7;i<=7;i++)box(b,x+i*.344,H+.313,Z,.323,.102,4.148,wood);
  frost(model,x,H+.407,Z,5.232,4.158,.146);
  for(let i=0;i<3;i++){
    const A=2*Math.PI*i/3;
    b.limb([x+Math.sin(A)*.967,H+.426,Z+Math.cos(A)*.967],[x,H+2.019,Z],.134,yellow);
  }
  can(b,x,H+2.021,Z,.846,.227,iron);
  can(b,x,H+2.289,Z,.667,.346,yellow);
  b.limb([x-.693,H+2.527,Z+.144],[x+.728,H+2.527,Z-.144],.321,fern);
  for(const k of sides){
    const U=x+4.425*k,V=z+3.383,Y=H-1.235;
    box(b,U,Y-.394,V,2.916,1.044,1.599,cedar);
    box(model.panes,U,Y-.158,V+.857,2.646,.687,.112,'#547984');
    for(const j of [-1,0,1])box(b,U+j*.678,Y-.157,V+.944,.081,.692,.098,paint);
    box(b,U,Y+.64,V,3.281,.138,2.026,fern);
    frost(model,U,Y+.775,V,3.277,2.019,.112);
  }
}
export function quarrySurvey(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=3.926,F=z+d/2;
  faces(map,p,a,h,cedar,fern,cream,f=>{
    lintel(f);
    const {bays,trim,L,front}=f;
    for(const {u,width,door,glass} of bays){
      if(!door&&!glass)for(let j=0;j<9;j++)trim(u,.207+j*.187,.093,width-.035,.151,.126,j%3?cedar:wood);
      if(glass)for(const k of sides)trim(u+k*(width/2+.279),.723,.192,.432,1.197,.121,fern);
    }
    trim(0,2.238,.116,L+.18,.117,.194,fern);
    for(const k of sides){
      trim(k*(L/2-.151),.072,.167,.207,3.754,.241,paint);
      light(model,f,k*L*.347,2.74,L*.216,.578,3,1,fern,'#69858c');
    }
    if(!front)light(model,f,0,2.74,L*.277,.578,4,1,fern,'#69858c');
  });
  board(a,'SURVEY  CABIN',2.794,.484,6.519,.691,fern);
  sunshade(model,x+1,F,2.509,5.452,1.561,fern,cream);
  observation(a,h);
  return model;
}
