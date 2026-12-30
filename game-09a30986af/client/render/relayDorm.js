// Night Quarters. Live upper windows and narrower ground shutters sit
// behind a covered threshold. Three projecting dormers share the slate hip.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {can,faces,frost,iron,tin} from './depotFabric.js';
import {board,hip,light} from './basinDetails.js';
import {lintel} from './millJoinery.js';

const claret='#803e39',cream='#d7c8ac',plum='#523d42',timber='#89624b';
function dormers(a,h){
  const {x,z,model}=a,b=model.bits,H=hip(a,h,.398,'#47505a',claret,[32,20]);
  for(let j=-1;j<=1;j++){
    const X=x+5.747*j,V=z+4.117,Y=H-.249;
    box(b,X,Y-2.113,V,3.484,2.087,3.476,timber);
    box(model.panes,X,Y-1.597,V+1.773,2.996,1.267,.134,'#5b727e');
    box(b,X,Y-1.727,V+1.806,3.326,.142,.336,cream);
    for(const i of [-1,0,1])box(b,X+i*.749,Y-1.651,V+1.889,.093,1.372,.109,cream);
    slope(b,X,Y+.112,V,3.961,.196,3.956,-.085,plum);
    frost(model,X,Y+.223,V,3.894,3.91,.171,-.085);
  }
  for(const k of sides){
    const X=x+4.37*k,V=z-1.286;
    box(b,X,H-1.467,V,1.371,2.366,1.321,claret);
    box(b,X,H+.813,V,1.53,.17,1.51,cream);
    can(b,X,H+1.206,V,.822,.533,tin);
    can(b,X,H+1.459,V,.967,.147,iron);
    model.vents.push([X,H+1.547,V]);
  }
}
export function relayDorm(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,b=model.bits,h=5.931;
  faces(map,p,a,h,cream,plum,timber,f=>{
    const {front,level,y,bays,L,trim}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door&&!glass){
      for(const k of width===1?[0]:sides){
        const U=u+k*(width/2-.294);
        trim(U,y+.554,.134,.463,1.371,.176,level?claret:timber);
        for(const v of [.731,1.626])trim(U,y+v,.205,.433,.108,.092,plum);
      }
    }
    trim(0,y+2.017,.106,L+.178,.139,.222,plum);
    if(!level)return;
    for(let j=-3;j<=3;j++)if(!front||Math.abs(j)>1)
      light(model,f,j*L/7,4.692,L/7-.728,.817,3,1,timber,'#5e7073');
    trim(0,5.681,.129,L+.162,.114,.219,claret);
  });
  // Keep the snow hood below the upstairs apertures.
  const F=z+d/2;
  slope(b,x+.5,2.529,F+1.014,4.73,.167,2.129,-.114,claret);
  frost(model,x+.5,2.622,F+1.014,4.698,2.097,.167,-.114);
  box(b,x+.5,2.282,F+2.073,4.883,.212,.171,cream);
  for(const k of sides)b.limb([x+.5+k*2.069,2.014,F+.121],[x+.5+k*2.069,2.403,F+1.985],.154,timber);
  board(a,'NIGHT  QUARTERS',4.621,.46,7.496,.868,claret);
  dormers(a,h);
  return model;
}
