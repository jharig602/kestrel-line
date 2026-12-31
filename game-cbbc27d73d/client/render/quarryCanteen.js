// Copper Canteen. A roof falling to a central gutter shelters a tall
// dining room. Grease extractors vent over the rear kitchen line.
import {THREE} from './surface.js';
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,can,disk,cream,tin,iron,gutters,frost} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';
import {lintel} from './millJoinery.js';
const copper='#a85834',green='#255851',verdigris='#5f8e7d',brick='#924a38',buff='#c2a178',coal='#393e40';
function cup(model,X,Y,V){
  const {bits}=model;
  disk(bits,X,Y,V,.762,.111,green);
  disk(bits,X,Y,V+.073,.649,.087,cream);
  const loop=new THREE.TorusGeometry(.081,.022,6,14);
  bits.add(loop,new THREE.Matrix4().makeTranslation(X+.188,Y,V+.158),copper);
  box(bits,X,Y-.107,V+.129,.349,.218,.084,copper);
  box(bits,X,Y-.176,V+.137,.514,.069,.094,coal);
  for(const s of sides)bits.limb([X+s*.101,Y+.149,V+.129],[X+s*.062,Y+.272,V+.129],.036,coal);
}
function service(a,f,u){
  const {bits}=a.model,{trim}=f,F=a.z+a.d/2;
  trim(u,.236,.149,4.514,1.597,.182,green);
  trim(u,.733,.274,4.189,.937,.123,coal);
  for(let j=-1;j<=1;j++){
    const p=u+j*1.359;
    for(let i=0;i<7;i++)trim(p,.81+i*.113,.354,1.296,.092,.084,i%3?verdigris:green);
    trim(p,.779,.417,.307,.086,.087,tin);
    for(const k of sides)trim(p+k*.637,.779,.389,.047,.863,.074,tin);
  }
  trim(u,.618,.383,4.411,.132,.577,copper);
  trim(u,.559,.658,4.348,.101,.079,cream);
  for(const k of sides)bits.limb([a.x+u+k*1.798,.273,F+.209],[a.x+u+k*1.798,.65,F+.607],.097,coal);
}
function kitchen(a,h,H){
  const {x,z,w,d,model}=a,{bits}=model,span=w/2+.357,run=d/2+.336;
  // Form the internal drain with two pitches and a covered access strip.
  valleySheet(model,x,span,z-run,z,H,h,h,verdigris,brick,copper);
  valleySheet(model,x,span,z,z+run,h,H,h,'#627976',brick,copper);
  gutters(a,span,run,H,copper);
  box(bits,x,h-.021,z,2*span+.173,.179,.557,iron);
  for(let i=-7;i<=7;i++)box(bits,x+i*1.561,h+.121,z,.211,.131,.586,tin);
  const k=(H-h)/run,Y=h+3.833*k,Z=z-3.833;
  box(bits,x,Y-.48,Z,15.22,1.181,2.928,coal);
  box(bits,x,Y+.661,Z,15.406,.186,3.115,copper);
  frost(model,x,Y+.846,Z,15.399,3.102,.184);
  for(let j=-1;j<=1;j++){
    const X=x+j*5.423;
    can(bits,X,Y+1.733,Z,1.883,1.927,tin);
    for(let i=0;i<5;i++)can(bits,X,Y+1.659+i*.206,Z,2.126,.118,green);
    can(bits,X,Y+2.728,Z,2.427,.161,copper);
    can(bits,X,Y+2.813,Z,1.859,.061,iron);
    model.vents.push([X,Y+2.902,Z]);
    for(const s of sides)bits.limb([X+s*.971,Y+1.401,Z],[X+s*1.582,Y+.713,Z],.138,tin);
  }
  for(const s of sides){
    const X=x+s*5.387,V=z+3.863,A=h+3.863*k;
    slope(bits,X,A+.133,V,8.992,.331,3.739,k,coal);
    slope(model.panes,X,A+.378,V,8.764,.166,3.539,k,'#597982');
    for(let i=-5;i<=5;i++)slope(bits,X+.872*i,A+.472,V,.106,.075,3.579,k,tin);
    for(let i=-1;i<=1;i++)box(bits,X,A+.416+1.749*i*k,V+1.749*i,8.871,.095,.119,cream);
    frost(model,X,A+.466,V,8.902,3.644,.167,k);
  }
}
export function quarryCanteen(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=3.784,H=5.891,F=z+d/2,{bits}=model;
  faces(map,p,a,h,brick,green,buff,f=>{
    lintel(f);
    const {bays,front,turn,trim,fill,L}=f;
    for(const {u,width,door,glass} of bays){
      if(door||glass)continue;
      if(front&&width===5){service(a,f,u);continue;}
      for(let i=0;i<width;i++){
        const U=u-width/2+i+.5;
        trim(U,.211,.093,.962,.521,.115,green);
        trim(U,.751,.078,.962,1.087,.092,buff);
      }
      if(front&&width===6){
        trim(u,.278,.164,4.879,1.467,.174,green);
        trim(u,.386,.264,4.712,1.234,.117,coal);
        for(let j=0;j<6;j++){
          const v=1.437-j*.171;
          trim(u-.446,v,.329,2.132+.644*Math.sin(j*1.6)**2,.052,.05,cream);
          trim(u+1.682,v,.329,.517,.053,.051,buff);
        }
      }
    }
    trim(0,2.232,.098,L,.197,.222,copper);
    trim(0,3.584,.143,L+.15,.155,.251,green);
    if(turn){
      for(let j=-2;j<=2;j++)light(model,f,L*j/5,2.684,L/5-.422,.671,3,1,cream,'#5e7978');
      return;
    }
    fill(model.facade,0,h-.083,0,L,H-h+.071,.219,brick);
    for(let j=-4;j<=4;j++)light(model,f,L*j/9,4.059,L/9-.317,1.311,3,2,green,'#60777b');
    trim(0,5.577,.157,L+.173,.17,.259,copper);
    if(front)for(const k of sides)for(let j=0;j<3;j++)cup(model,x+k*(6.148+j*1.646),3.054,F+.139);
  });
  board(a,'COPPER CANTEEN',2.695,.443,9.558,.752,green);
  slope(bits,x+1,2.368,F+.841,6.134,.135,1.819,-.097,copper);
  frost(model,x+1,2.437,F+.841,6.128,1.812,.157,-.097);
  box(bits,x+1,2.161,F+1.699,6.187,.167,.129,green);
  kitchen(a,h,H);
  return model;
}
