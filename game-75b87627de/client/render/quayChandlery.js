// Chandler’s shop. The anchor, line and blocks hang on the two blind
// display bays. The offset skylights face the working quay.
import {THREE} from './surface.js';
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,disk,cream,iron,tin,frost,gutters} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
import {board,light} from './basinDetails.js';

const marine='#23485c',blue='#426678',rope='#b58951',cloth='#e2d9bc',red='#a04329';
function loop(bits,x,y,z,r,d,c){
  bits.add(new THREE.TorusGeometry(r,d,6,24),new THREE.Matrix4().makeTranslation(x,y,z),c);
}
function gear(bits,x,F){
  const U=x-4,V=x+2.5;
  box(bits,U,.276,F+.137,2.607,1.469,.155,blue);
  disk(bits,U,1.736,F+.209,.086,.31,tin);
  box(bits,U,1.349,F+.288,1.594,.099,.135,iron);
  loop(bits,U,1.634,F+.329,.142,.051,tin);
  box(bits,U,.453,F+.319,.131,1.049,.127,iron);
  for(const s of sides){
    bits.limb([U,.427,F+.332],[U+.48*s,.563,F+.332],.129,iron);
    bits.limb([U+.48*s,.563,F+.332],[U+.745*s,.961,F+.332],.137,iron);
    bits.limb([U+.511*s,.891,F+.332],[U+.74*s,.942,F+.332],.117,iron);
    disk(bits,U+.611*s,1.349,F+.369,.092,.038,tin);
    box(bits,V+.436*s,1.378,F+.263,.137,.148,.402,iron);
    for(let i=0;i<4;i++)loop(bits,V+s*.423,1.156,F+.246,.169+i*.075,.043,rope);
    bits.limb([V+s*.432,.932,F+.353],[V+s*.528,.348,F+.399],.07,rope);
    disk(bits,V+s*.423,1.422,F+.46,.182,.088,tin);
  }
}
function roof(a,h){
  const {model,x,z,w,d}=a,{bits}=model;
  const span=w/2+.334,run=d/2+.342,ridge=z-1.664,H=h+2.942,rise=(h-H)/(z+run-ridge);
  valleySheet(model,x,span,z-run,ridge,h,H,h,marine,blue,cream);
  valleySheet(model,x,span,ridge,z+run,H,h,h,'#617a7a',blue,cream);
  box(bits,x,H-.062,ridge,w+.891,.182,.356,marine);
  for(const s of sides){
    const X=x+s*2.74,Z=z+1.428,Y=H+(Z-ridge)*rise;
    slope(bits,X,Y+.029,Z,3.14,.244,3.486,rise,marine);
    slope(model.panes,X,Y+.189,Z,2.886,.081,3.264,rise,'#476571');
    for(let i=-2;i<=2;i++)slope(bits,X+.723*i,Y+.244,Z,.083,.094,3.428,rise,tin);
    for(let i=-1;i<=1;i++)box(bits,X,Y+.196+1.62*i*rise,Z+i*1.62,3.036,.111,.115,cream);
    frost(model,X,Y+.24,Z,3.088,3.411,.18,rise);
  }
  gutters(a,span,run,h,marine);
}
export function quayChandlery(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,{bits}=model,F=z+d/2,h=3.863;
  faces(map,p,a,h,blue,marine,cream,f=>{
    const {trim,bays,front,L}=f;
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      for(let j=0;j<8;j++)trim(u,.173+.215*j,.084,width-.018,.201,.084,j%4?cream:cloth);
    }
    trim(0,1.995,.119,L,.218,.231,marine);
    trim(0,3.561,.149,L+.117,.177,.286,marine);
    if(!front)for(let j=-1;j<=1;j++)light(model,f,j*L/3,2.493,L/3-.431,.788,4,1,cream,'#4e7685');
  });
  gear(bits,x,F);
  board(a,'CHANDLERY',2.784,.444,6.617,.712,marine);
  for(let j=-9;j<=9;j++){
    const X=x+.536*j,c=(j%2)?marine:cloth;
    slope(bits,X,2.431,F+.731,.538,.093,1.532,-.232,c);
    box(bits,X,2.071,F+1.478,.535,.191,.079,c);
  }
  frost(model,x,2.476,F+.731,10.178,1.521,.121,-.232);
  for(const s of sides){
    bits.limb([x+4.841*s,1.967,F+.156],[x+4.841*s,2.29,F+1.488],.071,iron);
    loop(bits,x+4.44*s,3.029,F+.163,.396,.111,red);
    for(const k of sides)box(bits,x+4.44*s+k*.393,2.944,F+.211,.234,.173,.233,cloth);
  }
  roof(a,h);
  return model;
}
