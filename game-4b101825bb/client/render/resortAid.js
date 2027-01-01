// First Aid Hut. The square pharmacy beacon and folded rescue stretcher
// are on the windowless bay. Matching white crosses identify the roof.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,cream,iron,tin,frost,sunshade} from './depotFabric.js';
import {light,hip,board} from './basinDetails.js';
import {lintel} from './millJoinery.js';
import {flue} from './resortTimber.js';

const green='#1c6256',chalk='#ede8cd',timber='#6c4930',canvas='#b88547';
export function resortAid(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,F=z+d/2,b=model.bits,h=3.718;
  faces(map,p,a,h,cream,green,timber,f=>{
    const {front,L,trim,bays}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      trim(u,.096,.092,width-.026,.476,.107,green);
      trim(u,1.361,.071,width-.038,.174,.073,green);
    }
    trim(0,2.254,.091,L+.151,.118,.163,green);
    if(!front)light(model,f,0,2.593,L-1.881,.694,Math.ceil(L/1.52),1,green,'#65898d');
  });
  sunshade(model,x,F,2.491,5.642,1.168,green,cream);
  board(a,'FIRST  AID',2.733,.463,4.418,.564,green);
  // Two canvas slings span the folded stretcher rails.
  const X=x+4.985;
  for(const k of sides){
    box(b,X+k*.743,.293,F+.144,.115,1.428,.237,timber);
    box(b,X,1.015+k*.273,F+.302,3.36,.082,.079,tin);
    for(const s of sides)box(b,X+s*1.501,1.003+k*.273,F+.302,.426,.103,.098,iron);
    box(b,X+k*.581,.719,F+.376,.11,.681,.075,iron);
  }
  box(b,X,.818,F+.271,2.542,.503,.121,canvas);
  box(b,x-2.51,.732,F+.211,1.411,1.411,.309,green);
  for(const [w,t] of [[1.063,.356],[.356,1.063]])box(b,x-2.51,1.437-t/2,F+.371,w,t,.059,chalk);
  const H=hip(a,h,.397,'#395751',timber,[26,18]);
  flue(model,x-4.882,H-1.16,z-1.26,1.603,'#9a6956',iron);
  // A raised square cap keeps the white arms legible on the green field.
  box(b,x,H-.85,z,2.645,.967,2.644,timber);
  box(b,x,H+.083,z,3.12,.197,3.119,green);
  for(const [w,t] of [[2.34,.774],[.774,2.34]])box(b,x,H+.274,z,w,.124,t,chalk);
  frost(model,x,H+.319,z,3.104,3.1,.154);
  return model;
}
