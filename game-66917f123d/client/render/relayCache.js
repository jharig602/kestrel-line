// Avalanche Cache. A split pole board, paired hauling lines and rescue
// skis beneath a steep slate hip. Two rows of rails arrest sliding snow.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {disk,faces,frost,iron,tin} from './depotFabric.js';
import {board,hip,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';

const cedar='#7d5841',bark='#483832',fir='#365044',white='#d4c7a8',red='#b24b36';
function snowRails(a,h){
  const {model,x,z}=a,b=model.bits,H=hip(a,h,.497,'#454e53',fir,[22,20]);
  for(const k of sides){
    const Z=z+k*5.377,y=H-.497*5.377;
    for(let j=-3;j<=3;j++){
      const X=x+2.014*j;
      box(b,X,y-.146,Z,.139,.886,.148,iron);
      b.limb([X,y+.576,Z],[X,y+.131,Z-.783*k],.084,tin);
    }
    for(const dy of [.314,.625])box(b,x,y+dy,Z,12.884,.108,.143,tin);
  }
  // Contrasting depth gauges remain visible through the winter pack.
  for(const k of sides){
    const X=x+1.172*k;
    box(b,X,H-.224,z,.207,1.614,.214,red);
    for(let i=0;i<3;i++)box(b,X,H+.237+i*.432,z,.236,.221,.243,white);
  }
}
export function relayCache(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,h=4.143;
  faces(map,p,a,h,cedar,fir,white,f=>{
    const {trim,bays,front,L}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      for(let j=0;j<6;j++)trim(u,.068+j*.313,.073,width-.022,.262,.085,j%2?cedar:'#94694b');
      for(const s of sides)trim(u+s*(width/2-.143),.023,.111,.209,2.184,.227,bark);
    }
    trim(0,2.229,.106,L+.162,.183,.233,fir);
    for(let i=-2;i<=2;i++)if(!front||Math.abs(i)===2)
      light(model,f,i*L/5,2.752,L/5-.663,.891,3,1,bark,'#587374');
    trim(0,3.873,.136,L+.217,.164,.276,white);
  });
  const F=z+d/2;
  for(const s of sides){
    const U=x+.5+s*2.682;
    for(const v of [.357,1.411])box(b,U,v,F+.21,2.389,.149,.264,fir);
    for(let j=-1;j<=1;j++){
      const X=U+.28*j;
      b.limb([X-.14,.159,F+.363],[X+.141,1.827,F+.363],.171,j?red:white,.083);
      b.limb([X+.141,1.796,F+.363],[X+.181,2.043,F+.507],.168,bark,.083);
      box(b,X,.875,F+.432,.182,.324,.115,iron);
    }
    const X=U+s*.874;
    disk(b,X,1.071,F+.342,.971,.324,red);
    disk(b,X,1.071,F+.536,.603,.118,bark);
    disk(b,X,1.071,F+.624,.228,.111,tin);
  }
  slope(b,x+.5,2.554,F+.772,4.243,.159,1.629,-.16,fir);
  frost(model,x+.5,2.643,F+.772,4.183,1.599,.161,-.16);
  board(a,'AVALANCHE  CACHE',2.905,.472,7.773,.819,fir);
  snowRails(a,h);
  return model;
}
