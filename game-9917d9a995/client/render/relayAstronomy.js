// Astronomers' Lodge. Dark fir shutters and a red night-vision hood on
// the porch. A narrow viewing gallery rises between the two ridge pots.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {can,disk,faces,frost,iron,tin} from './depotFabric.js';
import {board,hip,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';

const fir='#493930',cedar='#8c6247',paint='#3c5263',cream='#d2bf9d',red='#954337';
function nightGallery(a,h){
  const {model,x,z}=a,b=model.bits,H=hip(a,h,.488,'#414959',fir,[46,26]);
  // The gallery wall meets the slate inside its footprint. Its timber
  // eyebrow projects over the opening and drops towards the outer sill.
  const V=z+2.521,Y=H+.831;
  box(b,x,H-2.487,V,7.732,3.286,3.542,cedar);
  box(model.panes,x,Y-1.477,V+1.798,7.363,1.237,.139,'#4d636d');
  for(let j=-4;j<=4;j++)box(b,x+j*.884,Y-1.528,V+1.901,.104,1.347,.182,cream);
  box(b,x,Y-1.619,V+1.904,7.836,.181,.311,paint);
  slope(b,x,Y+.128,V,8.183,.196,4.288,-.138,paint);
  frost(model,x,Y+.229,V,8.162,4.241,.227,-.138);
  for(const k of sides){
    const X=x+k*6.311;
    box(b,X,H-2.122,z-.321,1.406,2.944,1.462,'#895441');
    box(b,X,H+.713,z-.321,1.577,.192,1.644,cream);
    can(b,X,H+1.136,z-.321,.864,.491,iron);
    can(b,X,H+1.364,z-.321,1.019,.146,tin);
    model.vents.push([X,H+1.451,z-.321]);
  }
}
export function relayAstronomy(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,h=4.632;
  faces(map,p,a,h,cedar,fir,cream,f=>{
    const {bays,front,L,trim}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      for(let i=0;i<7;i++)trim(u,.087+.263*i,.079,width-.024,.214,.099,i%3?cedar:'#77533e');
      if(width>=2)for(const k of sides){
        const U=u+k*(width/2-.341);
        trim(U,.562,.183,.525,1.347,.158,paint);
        for(let j=0;j<4;j++)trim(U,.701+j*.318,.268,.46,.071,.047,fir);
      }
    }
    trim(0,2.226,.141,L+.248,.177,.268,cream);
    trim(0,2.378,.146,L+.193,.173,.274,fir);
    for(let j=-3;j<=3;j++)if(!front||Math.abs(j)>1)
      light(model,f,L*j/7,3.007,L/7-.929,1.047,3,2,paint,'#546575');
    for(let j=1;j<L;j++)trim(j-L/2,4.135,.223,.156,.271,.449,fir);
  });
  const F=z+d/2;
  slope(b,x+1,2.769,F+.894,4.581,.154,1.866,-.17,red);
  frost(model,x+1,2.856,F+.894,4.546,1.842,.174,-.17);
  box(b,x+1,2.537,F+1.818,4.742,.189,.217,fir);
  for(const k of sides){
    const U=x+1+2.021*k;
    b.limb([U,2.067,F+.171],[U,2.597,F+1.688],.149,cedar);
    disk(b,U,2.621,F+1.962,.198,.113,cream);
  }
  board(a,"ASTRONOMERS' LODGE",3.236,.43,8.76,.819,paint);
  nightGallery(a,h);
  return model;
}
