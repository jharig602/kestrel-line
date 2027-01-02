// Bread Kitchen. Only the solid front piers carry the glazed loaf cases.
// Group the oven flues at the ridge, above the occupied flour store.
import {THREE,matrixAt} from './surface.js';
import {box,envelope,slope,sides} from './blackpineJoinery.js';
import {faces,can,cream,frost,iron} from './depotFabric.js';
import {board,hip,light} from './basinDetails.js';
import {wedge,lintel} from './millJoinery.js';

const jam='#713327',wood='#7a4930',stone='#ad9a77',clay='#a25635',gold='#bc8c49';
const bun=new THREE.SphereGeometry(.5,12,7);
function loaves(model,x,F){
  const {bits,panes}=model;
  box(bits,x,.132,F+.134,3.574,1.726,.214,wood);
  box(panes,x,.249,F+.26,3.312,1.452,.078,'#574433');
  for(let j=0;j<3;j++){
    const h=.247+j*.466;
    box(bits,x,h,F+.326,3.477,.096,.634,stone);
    for(let i=-2;i<=2;i++){
      const u=x+.611*i;
      bits.add(bun,matrixAt(u,h+.219,F+.474,.546,.271,.33),i%2===0?'#bd6f31':'#d49c58');
      for(let k=-1;k<=1;k++)bits.limb([u+k*.117-.042,h+.332,F+.494],[u+k*.117+.028,h+.258,F+.622],.024,'#f5d099');
    }
  }
  for(const s of sides)box(bits,x+s*1.706,.208,F+.413,.119,1.574,.531,jam);
  box(bits,x,1.719,F+.367,3.621,.157,.686,jam);
}
function oven(model,x,y,z){
  const {bits}=model;
  box(bits,x,y-.792,z,1.856,.952,1.383,iron);
  for(let j=0;j<9;j++)box(bits,x,y+.148+j*.176,z,1.677,.182,1.067,j%3?clay:'#8d4833');
  box(bits,x,y+1.677,z,1.913,.156,1.316,stone);
  frost(model,x,y+1.831,z,1.906,1.31,.151);
  for(const s of sides){
    const X=x+.418*s;
    can(bits,X,y+2.152,z,.486,.761,jam);
    can(bits,X,y+2.529,z,.617,.145,clay);
    can(bits,X,y+2.601,z,.424,.013,iron);
    model.vents.push([X,y+2.664,z]);
  }
}
export function millKitchen(map,p){
  const a=envelope(p.q),{x,z,d,model}=a,{bits}=model,F=z+d/2,h=5.874;
  faces(map,p,a,h,'#a56b4a',wood,stone,f=>{
    const {level,trim,front,L,bays,y}=f;
    lintel(f);
    if(!level)trim(0,2.258,.101,L,.186,.234,jam);
    for(const {u,width,door,glass} of bays){
      if(door)continue;
      if(glass){
        for(const s of sides){
          if(bays.some(b=>b.door&&Math.abs(u+s*.879-b.u)<b.width/2+.246))continue;
          trim(u+s*.879,y+.784,.131,.441,1.004,.132,jam);
          for(let j=0;j<5;j++)trim(u+s*.879,y+.834+j*.181,.21,.379,.101,.045,wood);
        }
      }else if(!level&&front&&width>=4)loaves(model,x+u,F);
      else for(let j=0;j<6;j++)trim(u,y+.22+j*.272,.079,width-.018,.253,.092,j<1?wood:cream);
    }
    if(!level)return;
    trim(0,4.221,.126,L,.183,.252,wood);
    trim(0,5.546,.122,L+.185,.193,.268,jam);
    const n=front?5:4;
    for(let j=0;j<n;j++){
      if(front&&j>0&&j<4)continue;
      light(model,f,L*((j+.5)/n-.5),4.601,L/n-.765,.736,4,2,wood,'#696662');
    }
  });
  board(a,'FLOUR  &  BREAD',4.536,.434,8.631,.855,'#805329');
  for(let j=-8;j<=8;j++){
    const X=x+.621*j,c=j%2?cream:jam;
    slope(bits,X,2.603,F+.723,.621,.096,1.536,-.212,c);
    box(bits,X,2.335,F+1.483,.621,.131,.085,c);
  }
  frost(model,x,2.651,F+.723,10.549,1.525,.115,-.212);
  const H=hip(a,h,.47,'#9e4d33',wood);
  for(const s of sides){
    oven(model,x+s*1.332,H,z);
    const X=x+4.064*s,Z=z+4.664;
    box(bits,X,h+.762,Z,2.595,1.629,2.111,wood);
    box(model.panes,X,h+1.257,Z+1.084,2.248,.924,.097,'#66777c');
    for(let i=-2;i<=2;i++)box(bits,X+i*.541,h+1.202,Z+1.156,.087,1.046,.093,cream);
    box(bits,X,h+1.642,Z+1.172,2.307,.087,.094,cream);
    wedge(bits,X,h+2.294,Z,2.593,2.109,h+2.644,0,-.211,wood);
    slope(bits,X,h+2.698,Z-.243,2.942,.167,3.117,-.211,jam);
    frost(model,X,h+2.781,Z-.243,2.932,3.108,.181,-.211);
    box(bits,X,h+2.228,Z+1.26,2.974,.207,.203,gold);
  }
  return model;
}
