// Haul Garage. Rolled shutter pockets, impact guards and inspection
// windows under two glazed, drained sawtooth bays.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {can,disk,faces,frost,gutters,iron,tin} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';
import {lintel} from './millJoinery.js';

const ox='#9f462f',chalk='#bfae8c',teal='#385452',silver='#888c81';
function garageRoof(a,h){
  const {x,z,w,d,model}=a,{bits:b}=model,S=w/2+.354,R=d/2+.318;
  for(const k of sides){
    const low=z+(k-1)*R/2,high=low+1.775,H=h+1.69;
    valleySheet(model,x,S,low,high,h,H,h,teal,chalk,ox);
    valleySheet(model,x,S,high,low+R,H,h,h,'#796d5d',chalk,teal);
    box(b,x,H-.087,high,S*2+.07,.221,.319,tin);
    const rise=(H-h)/(high-low),Y=(H+h)/2,Z=(low+high)/2;
    for(let i=-2;i<=2;i++){
      const X=x+i*3.364;
      slope(b,X,Y+.04,Z,3.181,.172,1.521,rise,iron);
      slope(model.panes,X,Y+.155,Z,2.988,.116,1.355,rise,'#6f8e93');
      for(const u of [-1,0,1])slope(b,X+u*.746,Y+.253,Z,.077,.074,1.477,rise,silver);
      frost(model,X,Y+.298,Z,3.053,1.413,.144,rise);
    }
    const U=x+k*6.826,V=high+2.661;
    can(b,U,h+1.154,V,.937,1.391,teal);
    can(b,U,h+2.139,V,.554,.825,tin);
    can(b,U,h+2.507,V,.713,.119,ox);
    can(b,U,h+2.579,V,.511,.039,iron);
    model.vents.push([U,h+2.603,V]);
  }
  box(b,x,h+.017,z,2*S,.081,.32,iron);
  gutters(a,S,R,h,teal);
}
export function quarryShop(map,p){
  const a=envelope(p.q),{model}=a,h=4.968;
  faces(map,p,a,h,chalk,teal,silver,f=>{
    const {front,trim,bays,L}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      trim(u,.023,.098,width-.022,.528,.14,teal);
      if(width>=3){
        for(let i=0;i<7;i++)trim(u,.551+i*.192,.127,width-.46,.166,.088,silver);
        for(const k of sides)trim(u+(width/2-.116)*k,.014,.107,.187,2.269,.215,teal);
      }
    }
    trim(0,2.253,.106,L+.18,.207,.24,ox);
    for(let j=-2;j<=2;j++){
      if(front&&!j)continue;
      light(model,f,L*j/5,2.787,L/5-.379,1.34,3,2,teal,'#577578');
    }
    trim(0,4.513,.129,L+.231,.169,.275,teal);
    if(front)for(const k of sides){
      const U=1+1.222*k;
      trim(U,.011,.231,.231,2.795,.419,iron);
      for(let i=0;i<4;i++)trim(U,.181+i*.36,.45,.211,.157,.071,'#d49e36');
    }
  });
  // Retractable compressed-air hose on the solid west jamb.
  const X=a.x-2.974,F=a.z+a.d/2,b=model.bits;
  disk(b,X,1.161,F+.244,1.341,.274,iron);
  disk(b,X,1.161,F+.416,1.148,.172,ox);
  disk(b,X,1.161,F+.513,.821,.076,teal);
  disk(b,X,1.161,F+.587,.352,.141,tin);
  b.limb([X-.592,1.124,F+.352],[X-.617,.183,F+.352],.082,iron);
  b.limb([X-.624,.204,F+.352],[X-.909,.539,F+.356],.099,tin);
  board(a,'HAUL  GARAGE',3.044,.493,3.345,.648,ox);
  garageRoof(a,h);
  return model;
}
