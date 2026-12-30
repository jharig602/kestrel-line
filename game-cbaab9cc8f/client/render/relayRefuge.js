// Storm Shelter. The projecting storm hood carries a snow load and stays
// above the real entry. A squat ventilator and timber splitters break the hip.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {can,faces,frost,iron,tin} from './depotFabric.js';
import {board,hip,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';

const ochre='#b66e32',charcoal='#3e4140',stone='#9b9789',timber='#795844';
function shelterRoof(a,h){
  const {x,z,model}=a,b=model.bits,H=hip(a,h,.458,'#4f5454',timber,[28,18]);
  for(const k of sides){
    const U=x+3.311*k;
    for(const j of sides){
      const V=z+3.491*j;
      b.limb([U,H-1.08,V-.772*j],[U+1.184,H-1.736,V+.639*j],.197,ochre);
      b.limb([U,H-1.08,V-.772*j],[U-1.184,H-1.736,V+.639*j],.197,ochre);
      box(b,U,H-1.405,V-.772*j,.29,.427,.311,iron);
    }
  }
  box(b,x,H-1.194,z,2.311,2.067,2.157,timber);
  for(let i=0;i<4;i++)box(b,x,H+.148+i*.177,z,2.469,.103,2.289,charcoal);
  box(b,x,H+.774,z,2.628,.181,2.437,tin);
  can(b,x,H+1.251,z,1.033,.748,iron);
  can(b,x,H+1.559,z,1.484,.204,ochre);
  model.vents.push([x,H+1.689,z]);
}
export function relayRefuge(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,h=3.986;
  faces(map,p,a,h,stone,timber,charcoal,f=>{
    const {front,bays,L,trim}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      trim(u,.044,.105,width-.021,.482,.178,charcoal);
      for(let i=1;i<5;i++)trim(u,.416+i*.276,.074,width-.031,.053,.074,'#777568');
      for(const k of sides){
        trim(u+k*(width/2-.228),.112,.116,.341,1.984,.232,timber);
        if(width>=3)trim(u+k*(width/2-.649),.624,.132,.537,1.287,.175,ochre);
      }
    }
    trim(0,2.236,.119,L+.187,.184,.266,charcoal);
    for(let i=-2;i<=2;i++)if(!front||Math.abs(i)>1)
      light(model,f,i*L/5,2.818,L/5-.887,.666,3,1,timber,'#6a7b7e');
    trim(0,3.719,.131,L+.214,.133,.238,timber);
  });
  const F=z+d/2;
  slope(b,x+1,2.573,F+.897,5.174,.178,1.926,-.137,charcoal);
  frost(model,x+1,2.665,F+.897,5.147,1.857,.177,-.137);
  for(const k of sides){
    const U=x+1+1.829*k;
    box(b,U,.049,F+.254,.342,2.533,.607,timber);
    b.limb([U,1.942,F+.537],[U,2.437,F+1.733],.147,ochre);
    for(const v of [.136,.542,1.986])box(b,U,v,F+.568,.35,.129,.095,iron);
  }
  board(a,'STORM  SHELTER',2.927,.474,7.422,.71,'#84412c');
  shelterRoof(a,h);
  return model;
}
