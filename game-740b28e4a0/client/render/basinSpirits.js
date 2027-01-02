// Bonded Spirits. Riveted copper kiln hood, vent slats and a weather vane.
import {THREE} from './surface.js';
import {box,envelope,sides} from './blackpineJoinery.js';
import {faces,disk,can,iron,tin,cream,sunshade} from './depotFabric.js';
import {board,hip,light} from './basinDetails.js';
import {depositGrid} from './roofDeposits.js';

const copper='#b66539',bronze='#83522b',bark='#543925',moss='#357266';
function bonnet(model,x,z,y,R,r,h,colour){
  const {bits}=model;
  const hood=new THREE.CylinderGeometry(r*Math.SQRT2,R*Math.SQRT2,h,4);
  bits.add(hood,new THREE.Matrix4().makeRotationY(Math.PI/4).setPosition(x,y+h/2,z),colour);
  for(const s of sides)for(const k of sides){
    bits.limb([x+s*R,y+.041,z+k*R],[x+s*r,y+h+.041,z+k*r],.095,bronze);
  }
  depositGrid(model,24,24,false,(u,v)=>{
    const a=2*u-1,b=2*v-1,t=R*Math.max(Math.abs(a),Math.abs(b));
    return {base:[x+a*R,y+h*Math.min(1,(R-t)/(R-r))-.021,z+b*R],depth:.139+.03*a*b};
  });
}
export function basinSpirits(map,p){
  const a=envelope(p.q),{model,x,z,d}=a,{bits}=model,h=4.192,F=z+d/2;
  faces(map,p,a,h,'#88432a',bark,cream,f=>{
    const {trim,L,front,bays}=f;
    for(const {u,width,door,glass} of bays){
      if(door||glass||width<2)continue;
      for(let i=0;i<width*3;i++)trim(u-width*.5+(i+.5)/3,.215,.087,.309,1.576,.102,i%2?bronze:bark);
      for(const H of [.375,1.476])trim(u,H,.121,width-.049,.108,.105,iron);
    }
    trim(0,2.001,.098,L,.184,.194,bronze);
    trim(0,3.747,.165,L+.217,.263,.299,bark);
    if(!front){
      for(const s of sides)light(model,f,s*L/4,2.495,L/2-.671,.994,5,2,bronze,'#426569');
      return;
    }
    // Two iron-bound barrel heads with radial bolts.
    for(const s of sides){
      const X=x+s*4.739;
      disk(bits,X,2.914,F+.219,1.368,.281,iron);
      disk(bits,X,2.914,F+.361,1.168,.116,bronze);
      for(let i=-2;i<=2;i++)trim(s*4.739+i*.207,2.914-Math.sqrt(.282-(i*.207)**2),.418,.161,2*Math.sqrt(.282-(i*.207)**2),.055,copper);
      for(let i=0;i<12;i++){
        const angle=i*Math.PI/6;
        disk(bits,X+.618*Math.cos(angle),2.914+.618*Math.sin(angle),F+.367,.064,.066,tin);
      }
    }
  });
  board(a,'BONDED SPIRITS',2.722,.51,7.291,.823,bark);
  sunshade(model,x+1,F,2.312,3.561,1.11,moss,copper);
  const r=hip(a,h,.539,'#4b4e50',bronze);
  box(bits,x,r-1.531,z,4.172,1.694,4.172,'#783c2b');
  bonnet(model,x,z,r+.052,2.623,1.288,1.573,copper);
  box(bits,x,r+1.604,z,2.259,1.094,2.259,iron);
  for(const s of sides){
    for(let i=0;i<5;i++){
      box(bits,x,r+1.697+i*.185,z+s*1.159,2.38,.083,.224,moss);
      box(bits,x+s*1.159,r+1.697+i*.185,z,.224,.083,2.38,moss);
    }
    for(const t of sides)box(bits,x+s*1.143,r+1.615,z+t*1.143,.189,1.068,.189,bronze);
  }
  bonnet(model,x,z,r+2.637,1.691,.116,1.243,moss);
  can(bits,x,r+4.426,z,.092,1.352,bronze);
  bits.limb([x-1.046,r+4.718,z],[x+.959,r+4.718,z],.067,copper);
  for(const s of sides)bits.limb([x-1.046,r+4.718,z],[x-.693,r+4.718+s*.17,z],.087,bronze);
  box(bits,x+.732,r+4.521,z,.388,.398,.069,copper);
  return model;
}
