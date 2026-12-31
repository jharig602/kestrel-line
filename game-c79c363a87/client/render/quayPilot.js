// The pilot station overlooks the channel. Offset the boarding
// gallery from the mast, with the chart room’s glass below both.
import {THREE} from './surface.js';
import {box,envelope,sides,eaveIce} from './blackpineJoinery.js';
import {faces,can,disk,frost,cream,iron,tin} from './depotFabric.js';
import {flat} from './arcadeJoinery.js';
import {depositGrid} from './roofDeposits.js';
import {board,light} from './basinDetails.js';

const sea='#23525c',coat='#e2dcca',copper='#8f5e32',blue='#365665',red='#983724';
function octagon(b,x,y,z,r,h,c,flare=0){
  const geometry=new THREE.CylinderGeometry(r+flare,r,h,8);
  b.add(geometry,new THREE.Matrix4().makeRotationY(Math.PI/8).setPosition(x,y+h*.5,z),c);
}
function lookout(model,x,h,z){
  const {bits,panes}=model;
  octagon(bits,x,h+.049,z,2.507,1.127,cream);
  octagon(bits,x,h+.825,z,3.542,.226,sea);
  octagon(bits,x,h+1.074,z,2.592,.312,blue);
  octagon(panes,x,h+1.364,z,2.571,1.659,'#4d7781',.284);
  octagon(bits,x,h+2.967,z,2.922,.207,coat);
  octagon(bits,x,h+3.149,z,3.248,.215,sea);
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,b=a+Math.PI/8;
    const point=(t,r,y)=>[x+r*Math.sin(t),h+y,z+r*Math.cos(t)];
    bits.limb(point(b,2.56,1.351),point(b,2.896,3.087),.167,coat);
    bits.limb(point(a,2.417,1.351),point(a,2.667,3.087),.069,cream);
    bits.limb(point(b,3.411,1.021),point(b,3.411,1.953),.074,tin);
    for(const y of [1.496,1.909])
      bits.limb(point(b,3.411,y),point(b+Math.PI/4,3.411,y),.057,tin);
    bits.limb(point(b,2.399,.069),point(b,3.251,.854),.127,sea);
  }
  // Divide the drum roof into octagonal strips to keep the snow edge
  // over the fascia. The inner edge disappears into the radar base.
  depositGrid(model,32,9,false,(u,v)=>{
    const a=u*Math.PI*2,b=(u*8)%1,r=.16+2.813*v;
    const X=Math.sin(a)*r,Z=Math.cos(a)*r;
    const gain=1/Math.cos((Math.min(b,1-b))*Math.PI/4);
    return {base:[x+X*gain,h+3.341,z+Z*gain],depth:.129+.064*v};
  });
  can(bits,x,h+3.918,z,.628,1.219,blue);
  can(bits,x,h+4.535,z,1.267,.241,iron);
  bits.box(x,h+4.604,z,3.834,.297,.382,cream,.412);
  bits.box(x,h+4.697,z,3.879,.061,.397,red,.412);
}
export function quayPilot(map,p){
  const a=envelope(p.q),{model,x,z,d,w}=a,{bits}=model,h=4.233,F=z+d/2;
  faces(map,p,a,h,'#b1b7ac',sea,cream,f=>{
    const {trim,front,L,bays}=f;
    trim(0,2.006,.083,L,.171,.202,sea);
    trim(0,3.919,.161,L+.116,.212,.236,sea);
    for(const {u,width,glass,door} of bays){
      if(glass||door)continue;
      for(let i=0;i<6;i++)trim(u,.179+i*.288,.074,width-.023,.267,.068,i===0?sea:coat);
    }
    if(front){
      for(const k of sides){
        const X=x+4.684*k;
        disk(bits,X,3.066,F+.188,1.534,.246,sea);
        disk(bits,X,3.066,F+.338,1.295,.092,cream);
        for(let j=0;j<8;j++){
          const t=j*Math.PI/4;
          bits.limb([X,3.066,F+.403],[X+.576*Math.sin(t),3.066+.576*Math.cos(t),F+.403],j%2?.063:.112,copper);
        }
        disk(bits,X,3.066,F+.465,.271,.133,blue);
      }
    }else for(let j=0;j<4;j++)light(model,f,(j-1.5)*L/4,2.524,L/4-.374,1.146,4,2,sea,'#65838a');
  });
  board(a,'HARBOUR PILOT',2.858,.444,7.28,.861,sea);
  box(bits,x+1,2.202,F+.582,3.651,.162,1.304,blue);
  box(bits,x+1,2.364,F+.607,3.723,.107,1.321,cream);
  frost(model,x+1,2.471,F+.607,3.721,1.319,.159);
  flat({...a,h},'#768885',sea);
  eaveIce(bits,x,z,w/2+.076,d/2+.104,h+.039);
  lookout(model,x,h,z+.861);
  const X=x-3.714,Z=z-4.716;
  can(bits,X,h+2.745,Z,.211,5.491,iron);
  for(let j=0;j<4;j++)can(bits,X,h+3.142+j*.551,Z,.243,.264,red);
  for(const k of sides){
    bits.limb([X,h+4.693,Z],[X+k*1.863,h+.019,Z+1.48],.057,tin);
    box(bits,X,h+3.464,Z+k*.492,.154,.162,1.104,cream);
  }
  return model;
}
