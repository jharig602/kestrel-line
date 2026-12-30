// Drill stock house. Racks of fluted cutters and carbide crowns set into
// the sales wall. Repeating north lights have a steep, glazed return.
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,can,tin,iron,gutters,frost} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {valleySheet} from './valleySheet.js';
import {lintel} from './millJoinery.js';
const tan='#b39c71',peat='#534638',blue='#284a5d',mustard='#e0a238';
function cutters(a,u,n){
  const {x,z,d,model}=a,b=model.bits,X=x+u,F=z+d/2;
  box(b,X,.139,F+.163,n*.7+.24,1.733,.19,blue);
  for(const y of [.211,1.691])box(b,X,y,F+.357,n*.7+.276,.136,.58,tin);
  for(let i=0;i<n;i++){
    const U=X+(i-(n-1)/2)*.7,Y=.827+.117*(i%3);
    can(b,U,.982,F+.402,.249,1.287,iron);
    can(b,U,Y-.287,F+.402,.384,.213,mustard);
    for(let j=0;j<4;j++){
      const rad=.16;
      const end=t=>[U+Math.sin(t)*rad,Y+.16*(t-j*1.571),F+.402+Math.cos(t)*rad];
      b.limb(end(j*1.571-1.163),end(j*1.571+1.083),.096,tin);
    }
    can(b,U,1.466,F+.402,.456,.244,'#696555');
    for(const k of sides)can(b,U+k*.122,1.614,F+.478,.119,.143,tan);
  }
}
function clerestories(a,h){
  const {model,w,d,x,z}=a,{bits:b}=model,s=w/2+.331,r=d/2+.34,L=2*r/3;
  for(let i=0;i<3;i++){
    const A=z-r+i*L,B=A+1.261,H=h+1.346,k=(H-h)/(B-A);
    valleySheet(model,x,s,A,B,h,H,h,blue,tan,iron);
    valleySheet(model,x,s,B,A+L,H,h,h,'#6a7674',tan,iron);
    const V=(A+B)/2,Y=(h+H)/2;
    slope(model.panes,x,Y+.138,V,w-.877,.108,B-A-.193,k,'#708c94');
    for(let j=-6;j<=6;j++)slope(b,x+1.248*j,Y+.238,V,.095,.125,1.145,k,tin);
    frost(model,x,Y+.229,V,w-.899,1.015,.11,k);
    box(b,x,H-.028,B,w+.762,.213,.319,mustard);
  }
  gutters(a,s,r,h,blue);
}
export function quarryBits(map,p){
  const a=envelope(p.q),{model}=a,h=4.133;
  faces(map,p,a,h,tan,blue,iron,f=>{
    lintel(f);
    const {trim,L,front,bays}=f;
    for(const {u,width,glass,door} of bays)if(!glass&&!door){
      if(front&&width>=4)cutters(a,u,width===4?4:7);
      else for(let i=0;i<width;i++)trim(u-width/2+i+.5,.178,.094,.109,1.756,.136,peat);
    }
    trim(0,2.259,.138,L+.117,.196,.247,blue);
    trim(0,3.671,.169,L+.236,.195,.287,peat);
    for(let j=-2;j<=2;j++)if(!front||Math.abs(j)===2)
      light(model,f,L*j/5,2.741,L/5-.447,.691,4,1,blue,'#587680');
    for(let i=0;i<Math.floor(L);i++)trim(i-L/2+.5,3.786,.24,.233,.18,.292,mustard);
  });
  board(a,'BIT  STORE',2.702,.448,6.663,.828,blue);
  clerestories(a,h);
  return model;
}
