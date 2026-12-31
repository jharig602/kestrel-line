// Tape Library. Two recessed archival spool emblems flank the drop
// counter. Indirect skylights and screened air inlets protect the stacks.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {can,disk,faces,frost,iron,tin} from './depotFabric.js';
import {board,hip,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';

const oat='#c4b595',walnut='#633e34',plum='#553444',brass='#b68a57';
function stacks(a,h){
  const {model,x,z}=a,b=model.bits,H=hip(a,h,.378,'#644a48',walnut,[28,18]);
  for(const k of sides){
    const X=x+k*3.274,V=z+3.469,Y=H-1.312;
    slope(b,X,Y+.081,V,4.536,.247,3.468,-.378,plum);
    slope(model.panes,X,Y+.214,V,4.271,.112,3.217,-.378,'#718184');
    for(let j=-2;j<=2;j++)slope(b,X+.728*j,Y+.281,V,.061,.095,3.338,-.378,brass);
    frost(model,X,Y+.309,V,4.314,3.259,.161,-.378);
    const U=x+k*4.126;
    box(b,U,H-1.262,z-1.244,1.877,1.729,1.967,walnut);
    for(let i=0;i<3;i++)box(b,U,H-.144+i*.167,z-.217,1.662,.082,.164,tin);
    can(b,U,H+.663,z-1.244,1.241,.511,iron);
    can(b,U,H+.957,z-1.244,1.787,.207,brass);
    model.vents.push([U,H+1.063,z-1.244]);
  }
}
export function relayRecords(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,h=4.19;
  faces(map,p,a,h,oat,walnut,brass,f=>{
    const {front,bays,L,trim}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      trim(u,.026,.095,width-.044,.643,.171,walnut);
      for(let i=1;i<width;i++)trim(u-width/2+i,.612,.112,.067,1.314,.083,'#a18d71');
    }
    trim(0,2.211,.108,L+.209,.182,.245,plum);
    for(let j=-2;j<=2;j++)if(!front||Math.abs(j)>1)
      light(model,f,L*j/5,2.781,L/5-.615,.946,4,1,walnut,'#647371');
    trim(0,3.864,.134,L+.218,.191,.266,brass);
  });
  const F=z+d/2;
  for(const U of [x-3.138,x+3.483]){
    disk(b,U,1.137,F+.184,1.553,.27,plum);
    disk(b,U,1.137,F+.362,1.325,.161,brass);
    disk(b,U,1.137,F+.477,.413,.171,iron);
    for(let j=0;j<3;j++){
      const t=j*Math.PI*2/3;
      disk(b,U+.433*Math.sin(t),1.137+.433*Math.cos(t),F+.466,.284,.091,walnut);
    }
    box(b,U,.292,F+.261,2.082,.111,.461,walnut);
  }
  board(a,'TAPE  LIBRARY',2.876,.451,6.518,.791,plum);
  stacks(a,h);
  return model;
}
