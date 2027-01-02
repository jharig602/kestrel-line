// Millrace has working porch sources at the centre of the first door cell.
// They use the elevation's own lamp housing and glass, including in cutaway.
import {THREE,matrixAt} from './surface.js';
import {box,slate,sides} from './blackpineJoinery.js';
import {depositGrid} from './roofDeposits.js';
import {sideIce} from './harborEaves.js';

const lens=new THREE.Color().setRGB(7,2.9,.66),metal='#383b3c',zinc='#7a8685';
export function lintel({level,turn,bays,trim}){
  if(level||turn)return;
  for(const {u,width,door} of bays)if(door){
    const centre=u-(width-1)/2;
    trim(centre,2.129,.282,1.421,.086,.621,metal);
    trim(centre,2.027,.423,1.217,.101,.068,zinc);
    trim(centre,2.022,.49,1.119,.1,.112,lens);
    for(const k of sides)trim(centre+k*.607,2.003,.486,.092,.151,.154,metal);
  }
}

// A solid wedge without the bevels used by the standard box builder.
const unit=new THREE.BoxGeometry();
export function wedge(b,x,y,z,w,d,H,dx,dz,c){
  const start=b.p.length,norm=Math.hypot(dx,1,dz);
  b.add(unit,matrixAt(x,y+.5,z,w,1,d),c);
  for(let j=start;j<b.p.length;j+=3){
    if(b.p[j+1]>y+.5)b.p[j+1]=H+dx*(b.p[j]-x)+dz*(b.p[j+2]-z);
    if(b.n[j+1]>.5){
      b.n[j]=-dx/norm;b.n[j+1]=1/norm;b.n[j+2]=-dz/norm;
    }
  }
}

// The ridge follows the long north-south axis. Rotate the slate, normals
// and material orientation together and close the two end walls at the rake.
export function millRidge({x,z,w,d,model},h,pitch,colour,rake,wall){
  const span=w/2+.364,run=d/2+.379,H=h+span*pitch,{skin,facade,bits}=model;
  const start=skin.p.length;
  slate(skin,{x:z,z:-x,span:run,run:span,eave:h,pitch,hip:false,tint:new THREE.Color(colour).toArray()});
  for(let i=start;i<skin.p.length;i+=3){
    const u=skin.p[i],nx=skin.n[i];
    skin.p[i]=-skin.p[i+2];skin.p[i+2]=u;
    skin.n[i]=-skin.n[i+2];skin.n[i+2]=nx;
    skin.uv[2*i/3+1]=1;
  }
  for(const k of sides){
    const v=z+k*d/2;
    for(const s of sides){
      wedge(facade,x+s*w/4,h-.16,v,w/2,.199,H-w*pitch/4-.035,-s*pitch,0,wall);
      bits.limb([x,H-.098,z+k*run],[x+s*span,h-.098,z+k*run],.221,rake);
    }
    box(bits,x+k*(span-.139),h-.177,z,.296,.187,2*run+.133,rake);
    box(bits,x+k*(span+.03),h-.149,z,.122,.156,2*run+.131,zinc);
  }
  box(bits,x,H-.06,z,.243,.169,2*run+.207,rake);
  depositGrid(model,Math.ceil(span*4)*2,Math.ceil(run*6),false,(u,v)=>{
    const X=span*(2*u-1),Z=run*(2*v-1);
    return {base:[x+X,H-Math.abs(X)*pitch-.019,z+Z],depth:.174+.028*Math.cos(X*2+Z)+.039*Math.sin(Z-3*X)};
  });
  sideIce(bits,x,z,span+.067,run,h-.139);
  return H;
}
