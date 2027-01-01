// Dust Clinic. Porcelain apron, shaded stretcher entrance and three broad
// wired roof lights. Filter stacks draw from the rear, clear of the canopy.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {can,faces,frost,gutters,iron,tin,sunshade} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';
import {lintel} from './millJoinery.js';

const tile='#b1c7bc',teal='#356460',white='#dedac4',verdigris='#547672';
function clinicRoof(a,h){
  const {model,x,z,w,d}=a,{bits:b}=model,S=w/2+.35,R=d/2+.37,H=h+1.204,C=z-1.921,k=(h-H)/(z+R-C);
  valleySheet(model,x,S,z-R,C,h,H,h,'#677f80',tile,teal);
  valleySheet(model,x,S,C,z+R,H,h,h,verdigris,tile,teal);
  gutters(a,S,R,h,teal);
  box(b,x,H-.059,C,2*S+.15,.174,.286,white);
  for(const j of [-1,0,1]){
    const X=x+j*5.841,V=z+2.485,Y=H+(V-C)*k;
    slope(b,X,Y+.091,V,4.614,.25,4.694,k,teal);
    slope(b,X,Y+.256,V,4.465,.128,4.539,k,white);
    slope(model.panes,X,Y+.343,V,4.217,.102,4.296,k,'#85a2a6');
    for(let i=-2;i<=2;i++)slope(b,X+i*.703,Y+.412,V,.061,.076,4.477,k,white);
    for(const s of sides)box(b,X,Y+.388+s*k*1.062,V+s*1.062,4.362,.087,.085,tin);
    frost(model,X,Y+.428,V,4.409,4.421,.152,k);
  }
  for(const s of sides){
    const X=x+s*7.38,V=z-4.131;
    box(b,X,h+.261,V,2.639,1.152,2.129,iron);
    for(let i=0;i<3;i++)box(b,X,h+.978+i*.148,V+1.079,2.374,.073,.109,tin);
    box(b,X,h+1.383,V,2.719,.151,2.201,white);
    can(b,X,h+1.818,V,1.363,.63,teal);
    can(b,X,h+2.151,V,1.581,.173,tin);
    model.vents.push([X,h+2.259,V]);
  }
}
export function quarryWard(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=4.152;
  faces(map,p,a,h,tile,teal,white,f=>{
    const {trim,front,L,bays}=f;
    if(front)lintel(f);
    for(const {u,width,door,glass} of bays)if(!door){
      trim(u,.079,.111,width-.031,.51,.114,teal);
      trim(u,.579,.131,width-.034,.071,.116,white);
      if(glass){
        trim(u,1.889,.132,1.364,.164,.289,white);
      }else for(let i=1;i<width;i++)trim(u-width/2+i,.674,.072,.024,1.233,.046,white);
    }
    trim(0,2.218,.12,L+.172,.126,.247,teal);
    for(let j=-3;j<=3;j++)if(!front||Math.abs(j)===3)
      light(model,f,L*j/7,2.818,L/7-.572,.834,3,1,white,'#719698');
    trim(0,3.847,.147,L+.182,.122,.264,white);
    if(front)for(const k of sides){
      trim(k*5.62,2.604,.153,1.38,1.17,.217,white);
      trim(k*5.62,3.041,.322,.923,.271,.121,teal);
      trim(k*5.62,2.74,.315,.294,.891,.144,teal);
    }
  });
  sunshade(model,x+.5,z+d/2,2.547,6.934,2.123,teal,white);
  board(a,'DUST   CLINIC',2.939,.5,7.3,.86,'#812f20');
  clinicRoof(a,h);
  return model;
}
