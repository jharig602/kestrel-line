// A service shop. The hose pumps bolt to the masonry either side of
// the original door. Two extractor fans occupy the lower roof terrace.
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,disk,can,gutters,iron,tin,cream,sunshade,frost} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
import {board,light} from './basinDetails.js';
import {arc} from './arcadeJoinery.js';

const blue='#294757',ochre='#d29a3c',fuel='#923f29',steel='#687781';
function station({x,z,d,model},face,u,paint){
  const {trim}=face,{bits}=model,X=x+u,F=z+d/2;
  trim(u,.195,.139,1.222,1.45,.239,blue);
  trim(u,.269,.256,1.083,.799,.167,paint);
  trim(u,1.067,.249,1.13,.519,.187,cream);
  trim(u,1.593,.182,1.258,.116,.39,tin);
  for(const k of sides){
    disk(bits,X+k*.252,1.337,F+.352,.398,.072,iron);
    disk(bits,X+k*.252,1.337,F+.394,.312,.022,cream);
    bits.limb([X+k*.252,1.337,F+.414],[X+k*.291,1.462,F+.414],.031,fuel);
  }
  arc(bits,t=>[X+.62+t*.223,.884-.523*Math.sin(t*Math.PI),F+.293],0,1,13,.055,iron);
  trim(u+.84,.871,.29,.108,.37,.122,ochre);
  trim(u+.753,1.196,.283,.292,.071,.118,iron);
  for(let j=-1;j<=1;j++)trim(u,.454+j*.092,.34,.876,.049,.049,iron);
}
export function basinDiesel(map,p){
  const a=envelope(p.q),{model,x,z,w,d}=a,{bits}=model,h=4.145;
  const F=z+d/2,span=w/2+.323,reach=d/2+.384;
  faces(map,p,a,h,'#804131',blue,tin,f=>{
    const {trim,front,L}=f;
    trim(0,1.973,.118,L,.184,.241,blue);
    trim(0,3.846,.132,L+.094,.223,.324,blue);
    trim(0,3.763,.15,L+.089,.068,.332,ochre);
    if(front){
      station(a,f,-3,fuel);station(a,f,3,ochre);
      for(const u of [-3.796,3.796])light(model,f,u,2.472,1.692,1.081,3,2,blue,'#64797e');
    }else{
      const n=Math.ceil(L/3);
      for(let j=0;j<n;j++){
        const u=L*((j+.5)/n-.5);
        light(model,f,u,2.478,L/n-.386,1.029,3,2,blue,'#546873');
      }
    }
  });
  board(a,'DIESEL SHOP',2.891,.554,5.409,.717,blue);
  sunshade(model,x+1,F,2.342,3.319,1.206,blue,ochre);
  // One long rising pitch behind a separate, lower fan deck.
  const shoulder=z+1.22;
  valleySheet(model,x,span,z-reach,shoulder,h,h+1.998,h,steel,blue,tin);
  valleySheet(model,x,span,shoulder,F+.384,h+.59,h,h,blue,blue,tin);
  box(bits,x,h+.509,shoulder,w,1.493,.173,blue);
  for(let j=-4;j<=4;j++){
    box(model.panes,x+j*1.046,h+.789,shoulder+.109,.972,.992,.087,'#6f8c97');
    box(bits,x+j*1.046,h+1.286,shoulder+.174,.989,.059,.051,cream);
  }
  box(bits,x,h+1.944,shoulder,w+.774,.154,.348,tin);
  for(const s of sides){
    const X=x+s*2.394,Z=z+4.693;
    box(bits,X,h+.104,Z,3.731,.896,3.629,steel);
    box(bits,X,h+.974,Z,3.836,.142,3.733,tin);
    frost(model,X,h+1.116,Z,3.83,3.71,.196);
    can(bits,X,h+1.163,Z,3.205,.19,blue);
    can(bits,X,h+1.254,Z,2.954,.058,iron);
    for(let i=0;i<8;i++){
      const angle=i*Math.PI/4;
      bits.box(X+.804*Math.sin(angle),h+1.281,Z+.804*Math.cos(angle),.495,.108,1.091,steel,angle+.292);
    }
    can(bits,X,h+1.386,Z,.583,.241,tin);
    for(let i=0;i<7;i++)bits.box(X,h+1.403,Z,.046,.068,3.083,tin,i*Math.PI/7);
    for(let i=0;i<4;i++)box(bits,X,h+.48+i*.121,Z+1.829,3.412,.068,.102,iron);
  }
  gutters(a,span,reach,h,blue);
  return model;
}
