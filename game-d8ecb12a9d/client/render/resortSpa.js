// Bathhouse. An oxidised copper roof wraps the glazed steam lantern.
// The flues are capped and vent through slots above the snow line.
import {THREE} from './surface.js';
import {box,envelope,sides,slope} from './blackpineJoinery.js';
import {faces,can,iron,tin,cream,gutters} from './depotFabric.js';
import {valleySheet} from './valleySheet.js';
import {board,light} from './basinDetails.js';
import {depositGrid} from './roofDeposits.js';
import {lintel,wedge} from './millJoinery.js';

const jade='#396964',copper='#579184',bronze='#846247',limestone='#ccbfa3';
// Glazed tiles inset just ahead of the face, with no hidden back faces.
const tile=new THREE.Color(jade).toArray(),uv=[[0,0],[1,0],[1,1],[0,1]];
function steam(b,face,u){
  const {point,turn,side}=face;
  const sign=turn?-side:side,normal=turn?[side,0,0]:[0,0,side];
  for(const j of [-1,0,1]){
    const P=(i,k)=>point(u+.383*j+.118*Math.sin(i*Math.PI/4)+sign*k*.052,.812+i*.131,.084);
    for(let i=0;i<8;i++)b.quad(P(i,-1),P(i,1),P(i+1,1),P(i+1,-1),normal,uv,tile);
  }
}
function lantern(a,h){
  const {x,z,d,w,model}=a,{bits}=model,S=w/2+.34,R=d/2+.34;
  const H=h+1.72;
  // Low central deck below the lantern leaves a dry perimeter walkway.
  for(const [u,v,lo,hi] of [[-R,-2.23,h,H],[-2.23,2.23,H,H],[2.23,R,H,h]])
    valleySheet(model,x,S,z+u,z+v,lo,hi,h,copper,limestone,bronze,[24,5]);
  gutters(a,S,R,h,bronze);
  box(bits,x,H-.056,z,11.62,.384,3.91,bronze);
  box(model.panes,x,H+.272,z,11.344,1.223,3.663,'#59868b');
  for(const s of sides){
    for(let i=-5;i<=5;i++)box(bits,x+i*1.132,H+.194,z+s*1.848,.131,1.364,.143,cream);
    for(let j=-1;j<=1;j++)box(bits,x+s*5.685,H+.194,z+j*.938,.158,1.364,.122,cream);
    slope(bits,x,H+1.919,z+s*1.065,12.042,.172,2.13,-s*.45,jade);
    depositGrid(model,17,4,false,(u,v)=>{
      const X=12*(u-.5),Z=1.065*s+(v-.5)*2.126;
      return {base:[x+X,H+2.452-Math.abs(Z)*.45,z+Z],depth:.169+.023*Math.sin(X+Z)};
    });
    for(const k of sides)wedge(bits,x+s*5.68,H+1.422,z+k*.918,.175,1.836,H+1.97,0,-k*.45,bronze);
    const u=x+s*8.04;
    can(bits,u,H+.607,z,1.101,1.383,bronze);
    can(bits,u,H+1.241,z,1.27,.131,iron);
    for(let j=0;j<3;j++)can(bits,u,H+1.38+j*.136,z,1.188,.063,tin);
    can(bits,u,H+1.593,z,.819,.671,iron);
    can(bits,u,H+1.881,z,1.306,.127,copper);
    model.vents.push([u,H+1.986,z]);
  }
  box(bits,x,H+2.407,z,12.157,.129,.213,bronze);
}
export function resortSpa(map,p){
  const a=envelope(p.q),{model}=a,h=3.853;
  faces(map,p,a,h,limestone,jade,bronze,f=>{
    const {front,trim,bays,L}=f;
    if(front)lintel(f);
    for(const {u,width,glass,door} of bays)if(!glass&&!door){
      trim(u,.084,.095,width-.046,.526,.173,jade);
      for(const k of sides){
        const U=u+k*(width/2-.271);
        trim(U,.149,.132,.299,2.081,.226,cream);
        trim(U,1.883,.163,.411,.189,.298,bronze);
      }
      if(width>=3)steam(model.bits,f,u);
    }
    trim(0,2.258,.12,L+.281,.221,.244,jade);
    trim(0,3.522,.138,L+.284,.176,.232,bronze);
    if(front)for(const s of sides)light(model,f,s*6.63,2.706,5.576,.592,6,1,jade,'#649197');
    else light(model,f,0,2.706,L-1.367,.592,Math.floor(L*.58),1,jade,'#649197');
  });
  board(a,'BATHHOUSE',2.664,.494,6.067,.67,jade);
  lantern(a,h);
  return model;
}
