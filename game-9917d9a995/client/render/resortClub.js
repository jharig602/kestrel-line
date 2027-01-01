// Curling Club. A curved zinc barrel over the ice hall with exposed
// end ribs, a continuous clerestory and a pair of enamel house emblems.
import {THREE} from './surface.js';
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,gutters,iron,tin,disk,cream} from './depotFabric.js';
import {board,light} from './basinDetails.js';
import {lintel,wedge} from './millJoinery.js';
import {depositGrid} from './roofDeposits.js';

const blue='#355a76',red='#a64236',stone='#bbb29e';
function vault(a,h){
  const {x,z,w,d,model}=a,{bits,skin,facade}=model,S=w/2+.34,R=d/2+.341;
  const rise=2.768,at=v=>h+rise*(1-(v/R)**2);
  model.steel=true;
  const paint=new THREE.Color('#536873').toArray();
  for(let i=0;i<14;i++){
    const lo=(i-7)*R/7,hi=(i-6)*R/7,L=at(lo),H=at(hi);
    const gradient=(H-L)/(hi-lo),r=Math.hypot(1,gradient);
    const edge=v=>[Math.min(3,R-Math.abs(v)),0];
    for(let k=0;k<6;k++){
      const X=x-S+k*S/3,U=x-S+(k+1)*S/3;
      skin.quad([X,H,z+hi],[U,H,z+hi],[U,L,z+lo],[X,L,z+lo],
        [0,1/r,-gradient/r],[edge(hi),edge(hi),edge(lo),edge(lo)],paint);
      bits.limb([X,L+.041,z+lo],[X,H+.041,z+hi],.079,k===0?blue:tin);
    }
    bits.limb([x+S,L+.041,z+lo],[x+S,H+.041,z+hi],.079,blue);
    for(const k of sides){
      wedge(facade,x+k*w/2,h-.114,z+(lo+hi)/2,.174,hi-lo,(L+H)/2-.039,0,gradient,cream);
      bits.limb([x+k*(S-.1),L-.097,z+lo],[x+k*(S-.1),H-.097,z+hi],.184,blue);
    }
  }
  depositGrid(model,22,14,false,(u,v)=>{
    const X=S*(2*u-1),Z=R*(2*v-1);
    return {base:[x+X,at(Z)-.016,z+Z],depth:.197+.031*Math.cos(3*X+Z)+.041*(1-(Z/R)**2)};
  });
  gutters(a,S,R,h,iron);
}
export function resortClub(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,h=3.974;
  faces(map,p,a,h,stone,blue,iron,f=>{
    const {front,bays,trim,L}=f;
    if(front)lintel(f);
    for(const {u,width,glass,door} of bays)if(!glass&&!door){
      trim(u,.028,.102,width-.032,.409,.148,blue);
      if(width>2)for(const k of sides)trim(u+k*(width/2-.241),.059,.112,.219,2.196,.201,cream);
    }
    trim(0,2.233,.132,L+.309,.207,.238,blue);
    trim(0,3.619,.124,L+.284,.151,.232,blue);
    if(front)for(const k of sides)light(model,f,4.788*k,2.662,2.879,.741,3,1,blue,'#628790');
    else light(model,f,0,2.664,L-.932,.738,8,1,blue,'#628790');
  });
  const F=z+d/2;
  for(const s of sides){
    const X=x+5.427*s;
    disk(model.bits,X,1.306,F+.164,1.618,.178,blue);
    disk(model.bits,X,1.306,F+.274,1.179,.079,cream);
    disk(model.bits,X,1.306,F+.331,.718,.087,red);
    disk(model.bits,X,1.306,F+.404,.299,.084,cream);
  }
  board(a,'CURLING  CLUB',2.676,.459,5.902,.678,blue);
  vault(a,h);
  return model;
}
