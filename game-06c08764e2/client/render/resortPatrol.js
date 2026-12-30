// Ski Patrol. A traceable run map and a rescue pulk sit on either side
// of the entrance. The radio whip and its stays follow the slate ridge.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,iron,cream,tin} from './depotFabric.js';
import {light,board} from './basinDetails.js';
import {gable,flue} from './resortTimber.js';
import {lintel} from './millJoinery.js';

const fir='#365148',pine='#926037',dark='#472f27',rescue='#e47523';
export function resortPatrol(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,F=z+d/2,h=3.87;
  faces(map,p,a,h,pine,dark,cream,f=>{
    const {front,L,trim,bays}=f;
    if(front)lintel(f);
    for(const {u,width,glass,door} of bays)if(!glass&&!door){
      trim(u,.038,.099,width-.03,.58,.152,'#71675a');
      for(let i=1;i<5;i++)trim(u,.47+i*.338,.081,width-.017,.051,.043,'#6d4227');
      if(width>1.6)for(const s of sides)trim(u+s*(width/2-.148),.015,.124,.186,2.214,.182,dark);
    }
    trim(0,2.238,.146,L+.21,.227,.292,dark);
    if(!front)light(model,f,0,2.783,L-2.31,.618,Math.ceil(L/1.74),1,dark,'#596e76');
  });
  board(a,'SKI  PATROL',2.773,.471,5.48,.648,fir);
  // Raised relief map with two drop lines and a marked junction.
  box(b,x-2.5,.762,F+.164,2.74,1.316,.164,dark);
  box(b,x-2.5,.84,F+.256,2.59,1.152,.05,'#c9cdb6');
  for(const k of sides){
    b.limb([x-2.5+k*.957,1.789,F+.31],[x-2.547,1.337,F+.31],.082,k>0?fir:'#385e84');
    b.limb([x-2.547,1.337,F+.31],[x-2.5+k*.594,.969,F+.31],.074,'#a03421');
  }
  // Curved nose, folded handles, two high-visibility webbing straps.
  const X=x+3.94;
  box(b,X,.88,F+.247,3.19,.765,.252,rescue);
  box(b,X,1.004,F+.358,2.977,.512,.124,'#713d28');
  for(const k of sides){
    b.limb([X-1.554,1.261+k*.349,F+.284],[X-1.974,1.261+k*.131,F+.492],.131,rescue);
    b.limb([X+1.477,1.261+k*.281,F+.266],[X+2.071,1.261+k*.134,F+.266],.066,tin);
    box(b,X+k*.824,.806,F+.411,.155,.903,.117,iron);
    box(b,X+k*.824,1.208,F+.481,.19,.123,.041,cream);
  }
  const H=gable(a,h,.418,'#425450',dark,fir);
  flue(model,x-3.18,H-1.321,z+2.071,1.72,'#8b6757',iron);
  const Z=z-2.73;
  box(b,x,H-.202,Z,.827,.391,.864,iron);
  box(b,x,H+.139,Z,.103,3.281,.103,tin);
  for(const k of sides){
    b.limb([x,H+2.04,Z],[x+2.3*k,H-.94,Z-.672],.038,tin);
    box(b,x,H+2.3+k*.408,Z,1.252,.074,.082,iron);
  }
  box(b,x,H+3.32,Z,.137,.238,.137,rescue);
  return model;
}
