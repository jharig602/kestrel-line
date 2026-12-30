// Battery House. Glazed high vents, ribbed electrical cabinets and three
// individually ducted extraction fans over an insulated cable race.
import {box,envelope,sides} from './blackpineJoinery.js';
import {can,disk,faces,iron,tin} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {deck} from './relayHardware.js';

const slate='#43515a',cement='#a19b87',yellow='#ce9137',rust='#945336';
function heatExchangers(a,h){
  const {model,x,z}=a,b=model.bits,H=deck(a,h,-.643,.717,cement,'#4e595c','#726f61');
  for(const k of sides){
    box(b,x,H-.497,z+k*2.754,16.363,.592,.738,iron);
    box(b,x,H+.028,z+k*2.754,16.463,.171,.806,tin);
    for(let i=-4;i<=4;i++)box(b,x+i*1.912,H-.049,z+k*2.754,.196,.321,.898,rust);
  }
  for(const j of [-1,0,1]){
    const X=x+j*5.863;
    box(b,X,H-.224,z,4.487,1.346,4.997,slate);
    box(b,X,H+1.016,z,4.627,.196,5.103,tin);
    for(let i=0;i<4;i++)box(b,X,H+.32+i*.168,z+2.541,4.138,.086,.137,iron);
    can(b,X,H+1.271,z,3.63,.208,yellow);
    can(b,X,H+1.374,z,3.311,.124,iron);
    for(let k=0;k<7;k++){
      const q=k*Math.PI*2/7;
      const point=(r,angle)=>[X+Math.cos(angle)*r,H+1.447,z+Math.sin(angle)*r];
      b.limb(point(.324,q),point(1.381,q+.265),.109,tin,.281);
    }
    for(let k=-3;k<=3;k++){
      const Z=z+.431*k,u=Math.sqrt(1.687**2-(Z-z)**2);
      b.limb([X-u,H+1.614,Z],[X+u,H+1.614,Z],.061,slate);
    }
    can(b,X,H+1.561,z,.694,.363,slate);
    model.vents.push([X,H+1.754,z]);
  }
}
export function relayBatteries(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,h=4.632;
  faces(map,p,a,h,cement,slate,tin,f=>{
    const {bays,L,front,trim}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      trim(u,.046,.104,width-.022,.534,.174,slate);
      for(let j=0;j<width;j++)trim(u-width/2+.37+j,.592,.129,.113,1.35,.164,'#877e6f');
    }
    trim(0,2.297,.137,L+.236,.176,.282,yellow);
    for(let j=-2;j<=2;j++)if(!front||Math.abs(j)>1){
      const U=j*L/5;
      light(model,f,U,2.867,L/5-.351,1.148,4,1,slate,'#5c706f');
      for(let k=0;k<3;k++)trim(U,3.059+k*.289,.26,L/5-.276,.064,.112,iron);
    }
    trim(0,4.328,.133,L+.248,.156,.266,slate);
  });
  const F=z+d/2;
  for(const k of sides){
    const X=x+(k<0?-3.521:3.038);
    box(b,X,.451,F+.263,2.507,1.351,.39,slate);
    for(const j of [-1,0,1]){
      const U=X+j*.814;
      box(b,U,.547,F+.489,.742,1.181,.104,tin);
      disk(b,U,1.455,F+.569,.235,.118,j?yellow:rust);
      for(let i=0;i<4;i++)box(b,U,.726+i*.108,F+.563,.586,.041,.102,iron);
    }
  }
  board(a,'BATTERY  HOUSE',3.022,.502,7.761,.936,slate);
  heatExchangers(a,h);
  return model;
}
